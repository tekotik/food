'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Camera,
  Check,
  ImagePlus,
  Loader2,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { formatRub } from '@/lib/baton-data';

export interface ScannedPriceTagResult {
  priceRub: number;
  weightGrams: number;
  pricePerKgRub: number;
  productName: string;
  note: string;
  packGramsRaw?: string;
}

interface PriceTagScannerModalProps {
  open: boolean;
  onClose: () => void;
  onApplyToCalculator: (result: ScannedPriceTagResult) => void;
  onOpenManual: () => void;
}

type ScannerPhase =
  | 'starting'
  | 'camera'
  | 'processing'
  | 'result'
  | 'camera_error'
  | 'scan_error';

const MAX_DIMENSION = 800;
const JPEG_QUALITY = 0.72;
const CLIENT_TIMEOUT_MS = 22_000;

function parsePositiveNumber(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s+/g, '').replace(',', '.');
  if (!cleaned) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num <= 0) return null;
  return num;
}

function formatCompactNumber(val: number): string {
  return Number.isInteger(val)
    ? val.toLocaleString('ru-RU')
    : val.toLocaleString('ru-RU', { maximumFractionDigits: 2 });
}

function drawToJpegDataUrl(
  canvas: HTMLCanvasElement,
  source: HTMLVideoElement | HTMLImageElement,
  srcWidth: number,
  srcHeight: number
): string | null {
  if (!srcWidth || !srcHeight) return null;
  const scale = Math.min(1, MAX_DIMENSION / Math.max(srcWidth, srcHeight));
  const width = Math.max(1, Math.round(srcWidth * scale));
  const height = Math.max(1, Math.round(srcHeight * scale));
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(source, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
}

export default function PriceTagScannerModal({
  open,
  onClose,
  onApplyToCalculator,
  onOpenManual,
}: PriceTagScannerModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <PriceTagScannerDialog
          onClose={onClose}
          onApplyToCalculator={onApplyToCalculator}
          onOpenManual={onOpenManual}
        />
      )}
    </AnimatePresence>
  );
}

function PriceTagScannerDialog({
  onClose,
  onApplyToCalculator,
  onOpenManual,
}: Omit<PriceTagScannerModalProps, 'open'>) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);

  const [phase, setPhase] = useState<ScannerPhase>('starting');
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [result, setResult] = useState<ScannedPriceTagResult | null>(null);
  const [packGramsRaw, setPackGramsRaw] = useState('');
  const [cameraRetryKey, setCameraRetryKey] = useState(0);

  const stopStream = useCallback(() => {
    const stream = streamRef.current;
    if (stream) {
      stream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // ignore
        }
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const abortRequest = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRequest();
      stopStream();
    };
  }, [abortRequest, stopStream]);

  // Lock page scroll and handle Escape while open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  // Start / stop device camera
  useEffect(() => {
    let cancelled = false;

    const startCamera = async () => {
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== 'function'
      ) {
        if (!cancelled && mountedRef.current) {
          setErrorMessage(
            'Камера недоступна в этом браузере. Загрузите фото ценника или введите цифры вручную.'
          );
          setPhase('camera_error');
        }
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
          audio: false,
        });

        if (cancelled || !mountedRef.current) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play().catch(() => undefined);
        }
        setPhase('camera');
      } catch (err) {
        if (cancelled || !mountedRef.current) return;
        const name = err instanceof Error ? err.name : '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setErrorMessage(
            'Нет доступа к камере. Разрешите доступ в браузере, загрузите фото ценника или введите цифры вручную.'
          );
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          setErrorMessage(
            'На устройстве не найдена камера. Загрузите фото ценника или введите цифры вручную.'
          );
        } else {
          setErrorMessage(
            'Не удалось включить камеру. Загрузите фото ценника или введите цифры вручную.'
          );
        }
        setPhase('camera_error');
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [cameraRetryKey, stopStream]);

  const sendImageForScan = useCallback(
    async (dataUrl: string) => {
      abortRequest();
      const controller = new AbortController();
      abortRef.current = controller;

      setSnapshotUrl(dataUrl);
      setErrorMessage('');
      setResult(null);
      setPhase('processing');

      let timedOut = false;
      const timeoutTimer = window.setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, CLIENT_TIMEOUT_MS);

      try {
        const res = await fetch('/api/scan-price-tag', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: dataUrl }),
          signal: controller.signal,
        });

        const data = (await res.json().catch(() => null)) as
          | {
              found?: boolean;
              priceRub?: number;
              weightGrams?: number;
              pricePerKgRub?: number;
              productName?: string;
              note?: string;
              error?: string;
            }
          | null;

        if (controller.signal.aborted || !mountedRef.current) return;

        if (!res.ok) {
          setErrorMessage(
            data?.error ||
              'Не удалось распознать ценник. Попробуйте переснять или ввести данные вручную.'
          );
          setPhase('scan_error');
          return;
        }

        if (
          !data?.found ||
          typeof data.priceRub !== 'number' ||
          typeof data.weightGrams !== 'number' ||
          typeof data.pricePerKgRub !== 'number'
        ) {
          setErrorMessage(
            data?.note ||
              'Не получилось чётко считать цену и вес. Снимите ценник ближе при хорошем свете или введите вручную.'
          );
          setPhase('scan_error');
          return;
        }

        setResult({
          priceRub: data.priceRub,
          weightGrams: data.weightGrams,
          pricePerKgRub: data.pricePerKgRub,
          productName: typeof data.productName === 'string' ? data.productName : '',
          note: typeof data.note === 'string' ? data.note : '',
        });
        setPhase('result');
      } catch (err) {
        if (!mountedRef.current) return;
        if (timedOut) {
          setErrorMessage(
            'Сервер отвечает слишком долго. Попробуйте снять ценник ближе или введите цифры вручную.'
          );
          setPhase('scan_error');
          return;
        }
        if (controller.signal.aborted) return;
        const isAbort = err instanceof Error && err.name === 'AbortError';
        if (isAbort) return;
        setErrorMessage(
          'Ошибка связи с сервером. Проверьте интернет и попробуйте ещё раз.'
        );
        setPhase('scan_error');
      } finally {
        window.clearTimeout(timeoutTimer);
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    },
    [abortRequest]
  );

  const handleCapture = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || phase !== 'camera') return;

    const srcWidth = video.videoWidth;
    const srcHeight = video.videoHeight;
    if (!srcWidth || !srcHeight) return;

    const dataUrl = drawToJpegDataUrl(canvas, video, srcWidth, srcHeight);
    if (!dataUrl) {
      setErrorMessage('Не удалось сделать снимок. Попробуйте ещё раз.');
      setPhase('scan_error');
      return;
    }

    stopStream();
    void sendImageForScan(dataUrl);
  }, [phase, sendImageForScan, stopStream]);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;

      if (!file.type.startsWith('image/')) {
        setErrorMessage('Выберите файл изображения (JPEG, PNG или WebP).');
        setPhase('scan_error');
        return;
      }

      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        const dataUrl = canvas
          ? drawToJpegDataUrl(canvas, img, img.naturalWidth, img.naturalHeight)
          : null;
        URL.revokeObjectURL(objectUrl);

        if (!dataUrl) {
          setErrorMessage('Не удалось обработать фото. Попробуйте другой снимок.');
          setPhase('scan_error');
          return;
        }

        stopStream();
        void sendImageForScan(dataUrl);
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        setErrorMessage('Не удалось открыть это изображение. Попробуйте другое фото.');
        setPhase('scan_error');
      };
      img.src = objectUrl;
    },
    [sendImageForScan, stopStream]
  );

  const handleRetake = useCallback(() => {
    abortRequest();
    setSnapshotUrl(null);
    setResult(null);
    setPackGramsRaw('');
    setErrorMessage('');
    setPhase('starting');
    setCameraRetryKey((k) => k + 1);
  }, [abortRequest]);

  const handleApplyAndClose = useCallback(() => {
    if (result) {
      onApplyToCalculator({ ...result, packGramsRaw });
    }
    onClose();
  }, [onApplyToCalculator, onClose, packGramsRaw, result]);

  const handleSwitchToManual = useCallback(() => {
    onClose();
    onOpenManual();
  }, [onClose, onOpenManual]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Сканер ценника"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 bg-[#121210]/95 flex flex-col sm:items-center sm:justify-center sm:p-6"
    >
          {/* Hidden canvas for capturing video frames or resizing uploaded photos */}
          <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileChange}
          />

          <motion.div
            initial={{ y: 18, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 14, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-[520px] bg-[#181816] text-white sm:rounded-[32px] sm:border sm:border-white/10 overflow-hidden flex flex-col shadow-2xl"
          >
            {/* Top bar */}
            <div className="px-5 pt-5 pb-3 flex items-center justify-between gap-3 shrink-0">
              <div>
                <h2 className="font-display text-[20px] font-bold tracking-tight leading-none">
                  Цена за кг по фото
                </h2>
                <p className="text-[13px] text-white/60 mt-1">
                  {phase === 'result'
                    ? 'Готово — вот расчёт за килограмм'
                    : phase === 'processing'
                    ? 'Распознаём цену и вес'
                    : 'Наведите камеру на ценник'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть сканер"
                className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Viewport */}
            <div className="relative flex-1 min-h-[340px] sm:flex-none sm:aspect-[4/5] sm:max-h-[58vh] bg-black overflow-hidden">
              {/* Live camera feed */}
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className={`w-full h-full object-cover transition-opacity duration-200 ${
                  phase === 'camera' || phase === 'starting'
                    ? 'opacity-100'
                    : 'opacity-0 pointer-events-none'
                }`}
              />

              {/* Frozen snapshot while processing / displaying result or scan error */}
              {snapshotUrl &&
                (phase === 'processing' || phase === 'result' || phase === 'scan_error') && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={snapshotUrl}
                    alt="Снимок ценника"
                    className={`absolute inset-0 w-full h-full object-cover ${
                      phase === 'processing'
                        ? 'opacity-45'
                        : phase === 'result'
                        ? 'opacity-25'
                        : 'opacity-30'
                    }`}
                  />
                )}

              {/* Subtle framing guide while camera is live */}
              {phase === 'camera' && (
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-8">
                  <div className="w-full max-w-[320px] aspect-[16/10] rounded-3xl border-2 border-white/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.34)]" />
                  <span className="mt-4 px-3.5 py-1.5 rounded-full bg-black/55 backdrop-blur-sm text-[13px] font-medium text-white/90">
                    Цена и вес должны быть в рамке
                  </span>
                </div>
              )}

              {/* Starting spinner */}
              {phase === 'starting' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#121210]/85">
                  <Loader2 className="w-8 h-8 text-[#FFB07C] animate-spin" />
                  <span className="text-[14px] text-white/80">Включаем камеру...</span>
                </div>
              )}

              {/* Processing overlay */}
              {phase === 'processing' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
                  <div className="w-16 h-16 rounded-full bg-[#C44800]/20 border border-[#FFB07C]/40 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 text-[#FFB07C] animate-spin" />
                  </div>
                  <div className="font-display text-[20px] font-bold">
                    Считаем цену за кг...
                  </div>
                  <p className="text-[14px] text-white/70 max-w-[26ch]">
                    Определяем цену и вес на снимке
                  </p>
                </div>
              )}

              {/* Result overlay */}
              {phase === 'result' &&
                result &&
                (() => {
                  const packGrams = parsePositiveNumber(packGramsRaw);
                  const per100g = Math.round(((result.priceRub / result.weightGrams) * 100) * 100) / 100;
                  const packPrice =
                    packGrams !== null
                      ? Math.round((result.priceRub / result.weightGrams) * packGrams)
                      : null;
                  return (
                    <div className="absolute inset-0 overflow-y-auto flex flex-col items-center justify-center p-4 sm:p-6 text-center">
                      <div className="w-full max-w-[360px] rounded-[28px] bg-[#181816]/94 backdrop-blur-md border border-white/15 p-5 sm:p-7 space-y-3 shadow-2xl">
                        {result.productName && (
                          <div className="text-[14px] font-medium text-white/75 leading-snug">
                            {result.productName}
                          </div>
                        )}
                        <div className="text-[12px] font-semibold text-[#FFB07C]">
                          Цена за 100 г
                        </div>
                        <div className="font-display text-[48px] sm:text-[54px] font-bold leading-none tracking-tight text-white tabular-nums">
                          {formatCompactNumber(per100g)} ₽
                        </div>
                        <div className="text-[14px] text-white/75 tabular-nums">
                          {formatRub(result.pricePerKgRub)} за 1 кг · {formatCompactNumber(result.priceRub)} ₽ за{' '}
                          {formatCompactNumber(result.weightGrams)} г
                        </div>
                        {result.note && (
                          <div className="text-[12px] text-white/50 leading-snug">
                            {result.note}
                          </div>
                        )}

                        <div className="pt-3 mt-1 border-t border-white/12 text-left space-y-2.5">
                          <label
                            htmlFor="scanner-pack-grams"
                            className="block text-[13px] font-semibold text-white/80"
                          >
                            Укажите вес продукта
                          </label>
                          <div className="relative">
                            <input
                              id="scanner-pack-grams"
                              type="text"
                              inputMode="decimal"
                              autoComplete="off"
                              value={packGramsRaw}
                              onChange={(e) => setPackGramsRaw(e.target.value)}
                              onFocus={(e) => e.currentTarget.select()}
                              placeholder="Например, 383"
                              className="w-full min-h-[54px] pl-4 pr-10 rounded-2xl bg-white/10 border border-white/20 font-display text-[26px] font-bold text-white tabular-nums placeholder:text-white/35 placeholder:text-[16px] placeholder:font-medium focus:outline-none focus:bg-white/15 focus:border-[#FFB07C] transition"
                            />
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[16px] font-semibold text-white/60"
                            >
                              г
                            </span>
                          </div>
                          {packPrice !== null && packGrams !== null && (
                            <div className="pt-1 flex items-baseline justify-between gap-3">
                              <span className="text-[13px] text-white/75">
                                Реальный вес ({formatCompactNumber(packGrams)} г)
                              </span>
                              <span className="font-display text-[32px] font-bold text-[#7EE2A0] leading-none tabular-nums">
                                {formatRub(packPrice)}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()}

              {/* Camera error / scan error state */}
              {(phase === 'camera_error' || phase === 'scan_error') && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-full max-w-[340px] rounded-[28px] bg-[#181816]/92 border border-white/15 p-6 space-y-3">
                    <div className="w-12 h-12 mx-auto rounded-2xl bg-white/10 flex items-center justify-center">
                      <Camera className="w-6 h-6 text-[#FFB07C]" />
                    </div>
                    <div className="font-display text-[19px] font-bold leading-snug">
                      {phase === 'camera_error'
                        ? 'Камера не открылась'
                        : 'Не удалось прочитать ценник'}
                    </div>
                    <p className="text-[14px] text-white/75 leading-relaxed">
                      {errorMessage}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom action bar */}
            <div className="px-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] bg-[#181816] border-t border-white/10 shrink-0">
              {(phase === 'camera' || phase === 'starting') && (
                <div className="grid grid-cols-3 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="justify-self-start flex flex-col items-center gap-1 text-white/75 hover:text-white transition cursor-pointer min-w-[64px]"
                  >
                    <span className="w-12 h-12 rounded-2xl bg-white/10 hover:bg-white/15 flex items-center justify-center">
                      <ImagePlus className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-medium">Фото</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCapture}
                    disabled={phase !== 'camera'}
                    aria-label="Сделать снимок ценника"
                    className="justify-self-center w-[74px] h-[74px] rounded-full bg-white p-1.5 shadow-lg transition active:scale-95 disabled:opacity-40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#181816] focus-visible:ring-[#FFB07C]"
                  >
                    <span className="block w-full h-full rounded-full border-[3px] border-[#181816] bg-[#C44800] hover:bg-[#D95400] transition" />
                  </button>

                  <button
                    type="button"
                    onClick={handleSwitchToManual}
                    className="justify-self-end flex flex-col items-center gap-1 text-white/75 hover:text-white transition cursor-pointer min-w-[64px]"
                  >
                    <span className="w-12 h-12 rounded-2xl bg-white/10 hover:bg-white/15 flex items-center justify-center">
                      <SlidersHorizontal className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-medium">Вручную</span>
                  </button>
                </div>
              )}

              {phase === 'processing' && (
                <button
                  type="button"
                  onClick={handleRetake}
                  className="w-full min-h-[52px] rounded-2xl bg-white/10 hover:bg-white/15 text-white font-semibold text-[15px] transition cursor-pointer"
                >
                  Отмена
                </button>
              )}

              {phase === 'result' && (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleRetake}
                    className="min-h-[56px] rounded-2xl bg-white/10 hover:bg-white/15 text-white font-semibold text-[15px] flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Переснять</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleApplyAndClose}
                    className="min-h-[56px] rounded-2xl bg-[#C44800] hover:bg-[#D95400] text-white font-display font-bold text-[16px] flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer"
                  >
                    <Check className="w-5 h-5" strokeWidth={2.5} />
                    <span>Готово</span>
                  </button>
                </div>
              )}

              {(phase === 'camera_error' || phase === 'scan_error') && (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-[52px] rounded-2xl bg-[#C44800] hover:bg-[#D95400] text-white font-semibold text-[15px] flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <ImagePlus className="w-4 h-4" />
                      <span>Загрузить фото</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleRetake}
                      className="min-h-[52px] rounded-2xl bg-white/10 hover:bg-white/15 text-white font-semibold text-[15px] flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>{phase === 'camera_error' ? 'Повторить' : 'Переснять'}</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleSwitchToManual}
                    className="w-full min-h-[44px] rounded-2xl text-white/75 hover:text-white text-[14px] font-medium transition cursor-pointer"
                  >
                    Ввести вес и цену вручную
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
  );
}
