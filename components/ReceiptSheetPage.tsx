'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronUp,
  ImageDown,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import { formatRub } from '@/lib/baton-data';
import { saveReceiptImage, type ReceiptEntry } from '@/lib/receipt-image';

interface ReceiptSheetPageProps {
  open: boolean;
  receiptNumber: number;
  entries: ReceiptEntry[];
  onClose: () => void;
  onAddEntry: (entry: Omit<ReceiptEntry, 'id'>) => void;
  onRemoveEntry: (id: string) => void;
  onStartNewReceipt: () => void;
}

function parsePositiveNumber(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s+/g, '').replace(',', '.');
  if (!cleaned) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num <= 0) return null;
  return num;
}

function formatNum(val: number): string {
  return Number.isInteger(val)
    ? val.toLocaleString('ru-RU')
    : val.toLocaleString('ru-RU', { maximumFractionDigits: 2 });
}

export default function ReceiptSheetPage({
  open,
  receiptNumber,
  entries,
  onClose,
  onAddEntry,
  onRemoveEntry,
  onStartNewReceipt,
}: ReceiptSheetPageProps) {
  return (
    <AnimatePresence>
      {open && (
        <ReceiptSheetContent
          receiptNumber={receiptNumber}
          entries={entries}
          onClose={onClose}
          onAddEntry={onAddEntry}
          onRemoveEntry={onRemoveEntry}
          onStartNewReceipt={onStartNewReceipt}
        />
      )}
    </AnimatePresence>
  );
}

function ReceiptSheetContent({
  receiptNumber,
  entries,
  onClose,
  onAddEntry,
  onRemoveEntry,
  onStartNewReceipt,
}: Omit<ReceiptSheetPageProps, 'open'>) {
  const [calcOpen, setCalcOpen] = useState(false);
  const [price100Raw, setPrice100Raw] = useState('');
  const [weightRaw, setWeightRaw] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveHint, setSaveHint] = useState('');
  const [justAdded, setJustAdded] = useState(false);

  const priceInputRef = useRef<HTMLInputElement | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const addedTimerRef = useRef<number | null>(null);

  const price100Id = useId();
  const weightId = useId();

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
      if (addedTimerRef.current !== null) window.clearTimeout(addedTimerRef.current);
    };
  }, [onClose]);

  const price100 = useMemo(() => parsePositiveNumber(price100Raw), [price100Raw]);
  const weight = useMemo(() => parsePositiveNumber(weightRaw), [weightRaw]);
  const realPrice = useMemo(() => {
    if (price100 === null || weight === null) return null;
    return Math.round((price100 / 100) * weight);
  }, [price100, weight]);

  const totals = useMemo(() => {
    let totalGrams = 0;
    let totalPrice = 0;
    for (const item of entries) {
      totalGrams += item.grams;
      totalPrice += item.price;
    }
    return {
      totalGrams: Math.round(totalGrams * 10) / 10,
      totalPrice: Math.round(totalPrice),
    };
  }, [entries]);

  const handleToggleCalc = () => {
    setCalcOpen((prev) => {
      const next = !prev;
      if (next) {
        window.setTimeout(() => {
          priceInputRef.current?.focus();
        }, 120);
      }
      return next;
    });
  };

  const handleAddInlineItem = () => {
    if (price100 === null || weight === null || realPrice === null) return;
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    onAddEntry({
      grams: Math.round(weight * 10) / 10,
      price: realPrice,
      pricePerKg: Math.round(price100 * 10),
    });
    setPrice100Raw('');
    setWeightRaw('');
    setCalcOpen(false);
    setJustAdded(true);
    if (addedTimerRef.current !== null) window.clearTimeout(addedTimerRef.current);
    addedTimerRef.current = window.setTimeout(() => setJustAdded(false), 1800);
  };

  const handleSave = async () => {
    if (entries.length === 0 || saving) return;
    setSaving(true);
    setSaveHint('');
    try {
      const outcome = await saveReceiptImage(entries, receiptNumber);
      if (outcome === 'downloaded') {
        setSaveHint('Чек сохранён картинкой — откройте загрузки или фотогалерею.');
      } else if (outcome === 'shared') {
        setSaveHint('Готово! Выберите Сохранить изображение, чтобы добавить в фотогалерею.');
      }
    } catch {
      setSaveHint('Не удалось сохранить чек. Попробуйте ещё раз.');
    } finally {
      setSaving(false);
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = window.setTimeout(() => setSaveHint(''), 4500);
    }
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-sheet-title"
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', damping: 32, stiffness: 320 }}
      className="fixed inset-0 z-50 bg-[#F6F4EF] flex flex-col"
    >
      {/* Top header */}
      <header className="px-4 sm:px-6 pt-[max(1rem,env(safe-area-inset-top))] pb-3 bg-[#F6F4EF] border-b border-[#E4DFD4] shrink-0">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
          <div>
            <h2
              id="receipt-sheet-title"
              className="font-display text-[24px] sm:text-[28px] font-bold tracking-tight text-[#181816] leading-tight"
            >
              Чек № {receiptNumber}
            </h2>
            <p className="text-[13px] text-[#5F5C55] tabular-nums">
              {entries.length > 0
                ? `Позиций: ${entries.length} · ${formatNum(totals.totalGrams)} г`
                : 'Пока пусто — добавьте первый продукт'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleCalc}
              aria-label={calcOpen ? 'Свернуть калькулятор' : 'Добавить товар с калькулятором'}
              aria-expanded={calcOpen}
              className={`min-h-[46px] px-3.5 rounded-2xl flex items-center justify-center gap-1.5 font-semibold text-[14px] transition active:scale-95 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181816] ${
                calcOpen
                  ? 'bg-[#EFECE5] hover:bg-[#E4DFD4] text-[#181816]'
                  : 'bg-[#C44800] hover:bg-[#A63D00] text-white shadow-[0_6px_16px_rgba(196,72,0,0.22)]'
              }`}
            >
              {calcOpen ? (
                <>
                  <ChevronUp className="w-4 h-4 shrink-0" strokeWidth={2.5} />
                  <span>Свернуть</span>
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5 shrink-0" strokeWidth={2.5} />
                  <span className="hidden sm:inline">Добавить</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть чек"
              className="w-12 h-12 rounded-2xl bg-white hover:bg-[#EFECE5] border border-[#E4DFD4] text-[#181816] flex items-center justify-center transition active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181816]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Scrollable receipt body */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 sm:py-7">
        <div className="max-w-2xl mx-auto space-y-5">
          {/* Expandable inline calculator triggered by + button */}
          <AnimatePresence initial={false}>
            {calcOpen && (
              <motion.section
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="rounded-[28px] bg-white border border-[#E4DFD4] p-5 sm:p-6 space-y-4">
                  <div className="font-display text-[18px] font-bold text-[#181816]">
                    Добавить товар в чек
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor={price100Id}
                        className="block text-[14px] font-semibold text-[#3F3D38]"
                      >
                        Цена за 100 г
                      </label>
                      <div className="relative">
                        <input
                          ref={priceInputRef}
                          id={price100Id}
                          type="text"
                          inputMode="decimal"
                          autoComplete="off"
                          value={price100Raw}
                          onChange={(e) => setPrice100Raw(e.target.value)}
                          placeholder="145"
                          className="w-full min-h-[64px] pl-4 pr-11 rounded-2xl bg-[#F6F4EF] border border-[#E4DFD4] font-display text-[28px] font-bold text-[#181816] tabular-nums focus:outline-none focus:bg-white focus:border-[#D95400] focus:ring-2 focus:ring-[#D95400]/20 transition"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[18px] font-semibold text-[#5F5C55]"
                        >
                          ₽
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor={weightId}
                        className="block text-[14px] font-semibold text-[#3F3D38]"
                      >
                        Реальный вес продукта
                      </label>
                      <div className="relative">
                        <input
                          id={weightId}
                          type="text"
                          inputMode="decimal"
                          autoComplete="off"
                          value={weightRaw}
                          onChange={(e) => setWeightRaw(e.target.value)}
                          placeholder="383"
                          className="w-full min-h-[64px] pl-4 pr-11 rounded-2xl bg-[#F6F4EF] border border-[#E4DFD4] font-display text-[28px] font-bold text-[#181816] tabular-nums focus:outline-none focus:bg-white focus:border-[#157A3B] focus:ring-2 focus:ring-[#157A3B]/20 transition"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[18px] font-semibold text-[#5F5C55]"
                        >
                          г
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#EFECE5] flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="text-[13px] font-semibold text-[#5F5C55]">
                        Цена за реальный вес
                      </div>
                      <div
                        className={`font-display text-[36px] sm:text-[42px] font-bold leading-none tabular-nums mt-1 ${
                          realPrice !== null ? 'text-[#C44800]' : 'text-[#B8B2A5]'
                        }`}
                      >
                        {realPrice !== null ? formatRub(realPrice) : '—'}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddInlineItem}
                      disabled={realPrice === null}
                      className="min-h-[54px] px-6 rounded-2xl bg-[#C44800] hover:bg-[#A63D00] text-white font-display text-[16px] font-bold flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Plus className="w-5 h-5" strokeWidth={2.5} />
                      <span>Добавить в чек</span>
                    </button>
                  </div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {justAdded && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="rounded-2xl bg-[#E6F5EB] border border-[#BFE4CB] px-4 py-2.5 flex items-center gap-2 text-[14px] font-semibold text-[#114B26]"
              >
                <Check className="w-4 h-4 text-[#157A3B] shrink-0" strokeWidth={2.6} />
                <span>Товар добавлен в чек</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Paper receipt card */}
          <div className="rounded-[28px] bg-[#FDFCF8] border border-[#E4DFD4] p-5 sm:p-8 shadow-sm space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="text-[12px] font-semibold text-[#807C72]">
                № · ВЕС
              </div>
              <div className="text-[12px] font-semibold text-[#807C72]">
                ЦЕНА
              </div>
            </div>

            {entries.length === 0 ? (
              <div className="py-10 text-center space-y-3 border-y border-dashed border-[#D5CFC2]">
                <p className="text-[16px] text-[#5F5C55]">
                  В чеке пока нет товаров
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCalcOpen(true);
                    window.setTimeout(() => priceInputRef.current?.focus(), 120);
                  }}
                  className="inline-flex items-center gap-2 min-h-[48px] px-5 rounded-2xl bg-[#181816] hover:bg-[#2B2A27] text-white font-semibold text-[15px] transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Посчитать и добавить</span>
                </button>
              </div>
            ) : (
              <ol className="divide-y divide-[#EFECE5] border-y border-dashed border-[#D5CFC2]">
                {entries.map((entry, idx) => (
                  <li
                    key={entry.id}
                    className="py-4 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span className="w-7 text-[17px] font-semibold text-[#807C72] tabular-nums shrink-0">
                        {idx + 1}.
                      </span>
                      <div className="min-w-0">
                        <span className="font-display text-[22px] sm:text-[24px] font-bold text-[#181816] tabular-nums">
                          {formatNum(entry.grams)} г
                        </span>
                        {entry.name && (
                          <div className="text-[13px] text-[#5F5C55] truncate">
                            {entry.name}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="font-display text-[22px] sm:text-[24px] font-bold text-[#181816] tabular-nums">
                        {formatRub(entry.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveEntry(entry.id)}
                        aria-label={`Удалить позицию ${idx + 1}`}
                        className="w-9 h-9 rounded-full hover:bg-[#EFECE5] text-[#807C72] hover:text-[#181816] flex items-center justify-center transition cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ol>
            )}

            {/* Total */}
            <div className="flex items-end justify-between gap-4 pt-1">
              <div className="space-y-0.5">
                <div className="text-[13px] text-[#5F5C55] tabular-nums">
                  Общий вес: {formatNum(totals.totalGrams)} г
                </div>
                <div className="font-display text-[20px] font-bold text-[#181816]">
                  Итого
                </div>
              </div>
              <div className="font-display text-[38px] sm:text-[46px] font-bold text-[#C44800] leading-none tabular-nums">
                {formatRub(totals.totalPrice)}
              </div>
            </div>

            {!calcOpen && entries.length > 0 && (
              <button
                type="button"
                onClick={handleToggleCalc}
                className="w-full min-h-[52px] rounded-2xl bg-[#F6F4EF] hover:bg-[#EFECE5] border border-[#E4DFD4] text-[#181816] font-display text-[16px] font-semibold flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer"
              >
                <Plus className="w-5 h-5 text-[#C44800]" strokeWidth={2.5} />
                <span>Добавить ещё товар</span>
              </button>
            )}
          </div>

          {entries.length > 0 && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => {
                  setSaveHint('');
                  onStartNewReceipt();
                }}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl text-[14px] font-medium text-[#5F5C55] hover:text-[#181816] transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Начать новый чек (№ {receiptNumber + 1})</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom fixed save bar */}
      <footer className="px-4 sm:px-6 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] bg-white border-t border-[#E4DFD4] shrink-0">
        <div className="max-w-2xl mx-auto space-y-2">
          <button
            type="button"
            onClick={handleSave}
            disabled={entries.length === 0 || saving}
            className="w-full min-h-[60px] px-6 rounded-2xl bg-[#181816] hover:bg-[#2B2A27] text-white font-display text-[17px] sm:text-[18px] font-bold flex items-center justify-center gap-2.5 transition active:scale-[0.98] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#181816]"
          >
            <ImageDown className="w-5 h-5 text-[#FFB07C] shrink-0" />
            <span>
              {saving ? 'Готовим картинку...' : 'Сохранить чек в фотогалерее'}
            </span>
          </button>
          {saveHint && (
            <p className="text-[13px] text-[#157A3B] text-center font-medium">
              {saveHint}
            </p>
          )}
        </div>
      </footer>
    </motion.div>
  );
}
