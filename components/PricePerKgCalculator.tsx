'use client';

import { forwardRef, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Camera, Check, Download, Plus, Receipt, Trash2, X } from 'lucide-react';
import { formatRub } from '@/lib/baton-data';
import { saveReceiptImage, type ReceiptEntry } from '@/lib/receipt-image';

const RECEIPT_STORAGE_KEY = 'baton_calc_receipt_v1';

interface PricePerKgCalculatorProps {
  gramsRaw: string;
  priceRaw: string;
  packGramsRaw: string;
  onGramsChange: (value: string) => void;
  onPriceChange: (value: string) => void;
  onPackGramsChange: (value: string) => void;
  scannedProductName?: string;
  onOpenScanner?: () => void;
}

function parsePositiveNumber(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s+/g, '').replace(',', '.');
  if (!cleaned) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num <= 0) return null;
  return num;
}

function formatInputEcho(val: number): string {
  return Number.isInteger(val)
    ? val.toLocaleString('ru-RU')
    : val.toLocaleString('ru-RU', { maximumFractionDigits: 2 });
}

const PricePerKgCalculator = forwardRef<HTMLInputElement, PricePerKgCalculatorProps>(
  function PricePerKgCalculator(
    {
      gramsRaw,
      priceRaw,
      packGramsRaw,
      onGramsChange,
      onPriceChange,
      onPackGramsChange,
      scannedProductName,
      onOpenScanner,
    },
    priceInputRef
  ) {
    const gramsId = useId();
    const priceId = useId();
    const packGramsId = useId();

    const [receipt, setReceipt] = useState<ReceiptEntry[]>([]);
    const [receiptHydrated, setReceiptHydrated] = useState(false);
    const [justAdded, setJustAdded] = useState(false);
    const [saveHint, setSaveHint] = useState('');
    const [savingReceipt, setSavingReceipt] = useState(false);
    const addedTimerRef = useRef<number | null>(null);
    const hintTimerRef = useRef<number | null>(null);

    useEffect(() => {
      const timer = window.setTimeout(() => {
        try {
          const raw = localStorage.getItem(RECEIPT_STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw) as unknown;
            if (Array.isArray(parsed)) {
              const safeEntries = parsed.filter(
                (item): item is ReceiptEntry =>
                  Boolean(item) &&
                  typeof item === 'object' &&
                  typeof (item as ReceiptEntry).id === 'string' &&
                  typeof (item as ReceiptEntry).grams === 'number' &&
                  Number.isFinite((item as ReceiptEntry).grams) &&
                  (item as ReceiptEntry).grams > 0 &&
                  typeof (item as ReceiptEntry).price === 'number' &&
                  Number.isFinite((item as ReceiptEntry).price) &&
                  (item as ReceiptEntry).price > 0
              );
              setReceipt(safeEntries);
            }
          }
        } catch {
          // ignore storage errors
        } finally {
          setReceiptHydrated(true);
        }
      }, 0);
      return () => window.clearTimeout(timer);
    }, []);

    useEffect(() => {
      if (!receiptHydrated) return;
      try {
        localStorage.setItem(RECEIPT_STORAGE_KEY, JSON.stringify(receipt));
      } catch {
        // ignore storage quota errors
      }
    }, [receipt, receiptHydrated]);

    useEffect(() => {
      return () => {
        if (addedTimerRef.current !== null) window.clearTimeout(addedTimerRef.current);
        if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
      };
    }, []);

    const grams = useMemo(() => parsePositiveNumber(gramsRaw), [gramsRaw]);
    const price = useMemo(() => parsePositiveNumber(priceRaw), [priceRaw]);
    const packGrams = useMemo(() => parsePositiveNumber(packGramsRaw), [packGramsRaw]);

    const pricePerKg = useMemo(() => {
      if (grams === null || price === null) return null;
      return Math.round((price / grams) * 1000);
    }, [grams, price]);

    const packagePrice = useMemo(() => {
      if (grams === null || price === null || packGrams === null) return null;
      return Math.round((price / grams) * packGrams);
    }, [grams, price, packGrams]);

    // If user typed package weight (e.g. 383 g), add that exact weight & price; otherwise add tag weight & price
    const itemToAdd = useMemo(() => {
      if (grams === null || price === null || pricePerKg === null) return null;
      if (packGrams !== null && packagePrice !== null) {
        return {
          grams: Math.round(packGrams * 10) / 10,
          price: packagePrice,
          pricePerKg,
          name: scannedProductName?.trim() || undefined,
        };
      }
      return {
        grams: Math.round(grams * 10) / 10,
        price: Math.round(price),
        pricePerKg,
        name: scannedProductName?.trim() || undefined,
      };
    }, [grams, price, pricePerKg, packGrams, packagePrice, scannedProductName]);

    const receiptTotals = useMemo(() => {
      let totalGrams = 0;
      let totalPrice = 0;
      for (const entry of receipt) {
        totalGrams += entry.grams;
        totalPrice += entry.price;
      }
      return {
        totalGrams: Math.round(totalGrams * 10) / 10,
        totalPrice: Math.round(totalPrice),
      };
    }, [receipt]);

    const handleAddToReceipt = () => {
      if (!itemToAdd) return;
      const entry: ReceiptEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        ...itemToAdd,
      };
      setReceipt((prev) => [...prev, entry]);
      setJustAdded(true);
      if (addedTimerRef.current !== null) window.clearTimeout(addedTimerRef.current);
      addedTimerRef.current = window.setTimeout(() => setJustAdded(false), 1200);
    };

    const handleRemoveEntry = (id: string) => {
      setReceipt((prev) => prev.filter((item) => item.id !== id));
    };

    const handleClearReceipt = () => {
      setReceipt([]);
      setSaveHint('');
    };

    const handleSaveReceipt = async () => {
      if (receipt.length === 0 || savingReceipt) return;
      setSavingReceipt(true);
      setSaveHint('');
      try {
        const outcome = await saveReceiptImage(receipt);
        if (outcome === 'downloaded') {
          setSaveHint('Чек сохранён картинкой — откройте загрузки или галерею.');
        } else if (outcome === 'shared') {
          setSaveHint('Готово! Если нужно, выберите Сохранить изображение.');
        }
      } catch {
        setSaveHint('Не удалось сохранить картинку чека. Попробуйте ещё раз.');
      } finally {
        setSavingReceipt(false);
        if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
        hintTimerRef.current = window.setTimeout(() => setSaveHint(''), 4000);
      }
    };

    return (
      <section
        id="price-calculator"
        aria-labelledby="price-calculator-title"
        className="scroll-mt-20 bg-white rounded-[28px] border border-[#E4DFD4] p-6 sm:p-10 space-y-6 sm:space-y-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2
              id="price-calculator-title"
              className="font-display text-[24px] sm:text-[28px] font-bold tracking-tight text-[#181816] text-balance"
            >
              Калькулятор цены за кг
            </h2>
            <p className="text-[15px] text-[#5F5C55] leading-relaxed">
              Наведите камеру на ценник или укажите вес и цену вручную.
            </p>
          </div>
          {onOpenScanner && (
            <button
              type="button"
              onClick={onOpenScanner}
              className="w-full sm:w-auto min-h-[50px] px-5 rounded-2xl bg-[#181816] hover:bg-[#2B2A27] text-white text-[15px] font-semibold flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#181816]"
            >
              <Camera className="w-4 h-4 text-[#FFB07C] shrink-0" />
              <span>Сканировать ценник</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-center">
          <div className="md:col-span-6 grid grid-cols-2 gap-4 sm:gap-5">
            <div className="space-y-2">
              <label
                htmlFor={gramsId}
                className="block text-[13px] font-semibold text-[#5F5C55]"
              >
                Вес на ценнике, г
              </label>
              <div className="relative">
                <input
                  id={gramsId}
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={gramsRaw}
                  onChange={(e) => onGramsChange(e.target.value)}
                  onFocus={(e) => e.currentTarget.select()}
                  placeholder="100"
                  className="w-full min-h-[68px] pl-4 pr-10 rounded-2xl bg-[#F6F4EF] border border-[#E4DFD4] font-display text-[28px] sm:text-[34px] font-bold text-[#181816] tabular-nums focus:outline-none focus:bg-white focus:border-[#D95400] focus:ring-2 focus:ring-[#D95400]/20 transition"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[17px] font-semibold text-[#5F5C55]"
                >
                  г
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor={priceId}
                className="block text-[13px] font-semibold text-[#5F5C55]"
              >
                Цена, ₽
              </label>
              <div className="relative">
                <input
                  ref={priceInputRef}
                  id={priceId}
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={priceRaw}
                  onChange={(e) => onPriceChange(e.target.value)}
                  onFocus={(e) => e.currentTarget.select()}
                  placeholder="145"
                  className="w-full min-h-[68px] pl-4 pr-10 rounded-2xl bg-[#F6F4EF] border border-[#E4DFD4] font-display text-[28px] sm:text-[34px] font-bold text-[#181816] tabular-nums focus:outline-none focus:bg-white focus:border-[#D95400] focus:ring-2 focus:ring-[#D95400]/20 transition"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[17px] font-semibold text-[#5F5C55]"
                >
                  ₽
                </span>
              </div>
            </div>
          </div>

          {/* Price per 1 kg readout + "Добавить в чек" button to its right */}
          <div className="md:col-span-6 md:border-l md:border-[#EFECE5] md:pl-10 pt-5 md:pt-0 border-t md:border-t-0 border-[#EFECE5] flex flex-wrap sm:flex-nowrap items-center justify-between gap-4">
            <div className="flex flex-col gap-1.5 min-w-0">
              <div className="text-[13px] font-semibold text-[#5F5C55]">
                Цена за 1 кг
                {scannedProductName ? ` · ${scannedProductName}` : ''}
              </div>
              <output
                htmlFor={`${gramsId} ${priceId}`}
                aria-live="polite"
                className={`font-display text-[44px] sm:text-[52px] lg:text-[58px] font-bold tracking-tight leading-none tabular-nums ${
                  pricePerKg !== null ? 'text-[#C44800]' : 'text-[#B8B2A5]'
                }`}
              >
                {pricePerKg !== null ? formatRub(pricePerKg) : '—'}
              </output>
              <p className="text-[14px] text-[#5F5C55] tabular-nums min-h-[20px]">
                {grams !== null && price !== null
                  ? `${formatInputEcho(price)} ₽ за ${formatInputEcho(grams)} г`
                  : 'Введите вес и цену больше нуля'}
              </p>
            </div>

            <div className="flex flex-col items-stretch sm:items-end gap-1.5 shrink-0 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleAddToReceipt}
                disabled={!itemToAdd}
                className={`min-h-[54px] px-5 rounded-2xl font-display text-[15px] font-bold flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#157A3B] ${
                  justAdded
                    ? 'bg-[#157A3B] text-white'
                    : 'bg-[#C44800] hover:bg-[#A63D00] text-white shadow-[0_8px_18px_rgba(196,72,0,0.2)]'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" strokeWidth={2.5} />
                    <span>Добавлено</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 shrink-0" strokeWidth={2.5} />
                    <span>Добавить в чек</span>
                  </>
                )}
              </button>
              {itemToAdd && (
                <span className="text-[12px] text-[#5F5C55] tabular-nums text-center sm:text-right">
                  {formatInputEcho(itemToAdd.grams)} г · {formatRub(itemToAdd.price)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Optional actual package weight calculation */}
        <div className="pt-6 border-t border-[#EFECE5] grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-10 items-center">
          <div className="md:col-span-6 space-y-2">
            <label
              htmlFor={packGramsId}
              className="block text-[13px] font-semibold text-[#5F5C55]"
            >
              Укажите грамм на упаковке
            </label>
            <div className="relative">
              <input
                id={packGramsId}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={packGramsRaw}
                onChange={(e) => onPackGramsChange(e.target.value)}
                onFocus={(e) => e.currentTarget.select()}
                placeholder="Например, 383"
                className="w-full min-h-[60px] pl-4 pr-10 rounded-2xl bg-[#F6F4EF] border border-[#E4DFD4] font-display text-[24px] sm:text-[28px] font-bold text-[#181816] tabular-nums placeholder:text-[#A39D90] placeholder:font-medium placeholder:text-[18px] focus:outline-none focus:bg-white focus:border-[#157A3B] focus:ring-2 focus:ring-[#157A3B]/20 transition"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[17px] font-semibold text-[#5F5C55]"
              >
                г
              </span>
            </div>
          </div>

          <div className="md:col-span-6 md:border-l md:border-[#EFECE5] md:pl-10 flex flex-col gap-1">
            <div className="text-[13px] font-semibold text-[#5F5C55]">
              {packGrams !== null
                ? `Цена за ${formatInputEcho(packGrams)} г на упаковке`
                : 'Цена за вашу упаковку'}
            </div>
            <output
              htmlFor={`${gramsId} ${priceId} ${packGramsId}`}
              aria-live="polite"
              className={`font-display text-[38px] sm:text-[46px] font-bold tracking-tight leading-none tabular-nums ${
                packagePrice !== null ? 'text-[#157A3B]' : 'text-[#B8B2A5]'
              }`}
            >
              {packagePrice !== null ? formatRub(packagePrice) : '—'}
            </output>
            <p className="text-[13px] text-[#5F5C55] min-h-[18px]">
              {packagePrice !== null && packGrams !== null
                ? 'Итоговая стоимость куска или пачки'
                : 'Введите точный вес с упаковки, чтобы узнать цену на кассе'}
            </p>
          </div>
        </div>

        {/* Shopping Receipt */}
        {receipt.length > 0 && (
          <div className="pt-6 border-t border-dashed border-[#D5CFC2]">
            <div className="rounded-[24px] bg-[#FDFCF8] border border-[#E4DFD4] p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Receipt className="w-5 h-5 text-[#C44800] shrink-0" />
                  <h3 className="font-display text-[20px] font-bold text-[#181816] tracking-tight">
                    Чек покупок
                  </h3>
                  <span className="text-[13px] font-medium text-[#5F5C55] tabular-nums">
                    ({receipt.length})
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleClearReceipt}
                  className="text-[13px] font-medium text-[#5F5C55] hover:text-[#B42318] flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Очистить</span>
                </button>
              </div>

              <div className="space-y-0">
                <div className="flex items-center justify-between text-[12px] font-semibold text-[#807C72] pb-2 border-b border-dashed border-[#D5CFC2]">
                  <span>№ · Вес</span>
                  <span>Цена</span>
                </div>

                <ol className="divide-y divide-[#EFECE5]">
                  {receipt.map((entry, idx) => (
                    <li
                      key={entry.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-baseline gap-2.5 min-w-0">
                        <span className="w-6 text-[15px] font-semibold text-[#807C72] tabular-nums shrink-0">
                          {idx + 1}.
                        </span>
                        <div className="min-w-0">
                          <span className="font-display text-[19px] sm:text-[21px] font-bold text-[#181816] tabular-nums">
                            {formatInputEcho(entry.grams)} г
                          </span>
                          {entry.name && (
                            <div className="text-[13px] text-[#5F5C55] truncate">
                              {entry.name}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="font-display text-[19px] sm:text-[21px] font-bold text-[#181816] tabular-nums">
                          {formatRub(entry.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveEntry(entry.id)}
                          aria-label={`Удалить позицию ${idx + 1}`}
                          className="w-8 h-8 rounded-full hover:bg-[#EFECE5] text-[#807C72] hover:text-[#181816] flex items-center justify-center transition cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="pt-4 border-t border-dashed border-[#D5CFC2] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-[13px] text-[#5F5C55] tabular-nums">
                    Позиций: {receipt.length} · {formatInputEcho(receiptTotals.totalGrams)} г
                  </div>
                  <div className="flex items-baseline gap-2.5 mt-0.5">
                    <span className="font-display text-[18px] font-bold text-[#181816]">
                      Итого
                    </span>
                    <span className="font-display text-[32px] sm:text-[36px] font-bold text-[#C44800] leading-none tabular-nums">
                      {formatRub(receiptTotals.totalPrice)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-stretch sm:items-end gap-1.5">
                  <button
                    type="button"
                    onClick={handleSaveReceipt}
                    disabled={savingReceipt}
                    className="min-h-[54px] px-6 rounded-2xl bg-[#181816] hover:bg-[#2B2A27] text-white font-display text-[16px] font-bold flex items-center justify-center gap-2.5 transition active:scale-[0.98] cursor-pointer whitespace-nowrap disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#181816]"
                  >
                    <Download className="w-5 h-5 text-[#FFB07C] shrink-0" />
                    <span>{savingReceipt ? 'Готовим картинку...' : 'Сохранить чек в галерею'}</span>
                  </button>
                  {saveHint && (
                    <span className="text-[12px] text-[#157A3B] text-center sm:text-right">
                      {saveHint}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    );
  }
);

export default PricePerKgCalculator;
