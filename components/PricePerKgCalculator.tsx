'use client';

import { forwardRef, useId, useMemo, useState } from 'react';
import { ArrowRight, Plus, Receipt } from 'lucide-react';
import { formatRub } from '@/lib/baton-data';

interface PricePerKgCalculatorProps {
  pricePer100gRaw: string;
  weightGramsRaw: string;
  baseGramsRaw?: string;
  onPricePer100gChange: (value: string) => void;
  onWeightGramsChange: (value: string) => void;
  onBaseGramsChange?: (value: string) => void;
  onAddToReceipt: (entry: {
    grams: number;
    price: number;
    pricePerKg: number;
    name?: string;
  }) => void;
  scannedProductName?: string;
  receiptNumber: number;
  receiptCount: number;
  receiptTotal?: number;
  onOpenReceipt: () => void;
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
      pricePer100gRaw,
      weightGramsRaw,
      baseGramsRaw,
      onPricePer100gChange,
      onWeightGramsChange,
      onBaseGramsChange,
      onAddToReceipt,
      scannedProductName,
      receiptNumber,
      receiptCount,
      receiptTotal = 0,
      onOpenReceipt,
    },
    priceInputRef
  ) {
    const price100Id = useId();
    const baseGramsId = useId();
    const weightId = useId();
    const [localBaseGramsRaw, setLocalBaseGramsRaw] = useState('100');
    const effectiveBaseGramsRaw = baseGramsRaw ?? localBaseGramsRaw;
    const handleBaseGramsChange = (value: string) => {
      if (onBaseGramsChange) {
        onBaseGramsChange(value);
      } else {
        setLocalBaseGramsRaw(value);
      }
    };

    const baseGrams = useMemo(
      () => parsePositiveNumber(effectiveBaseGramsRaw),
      [effectiveBaseGramsRaw]
    );
    const pricePerBase = useMemo(
      () => parsePositiveNumber(pricePer100gRaw),
      [pricePer100gRaw]
    );
    const weightGrams = useMemo(
      () => parsePositiveNumber(weightGramsRaw),
      [weightGramsRaw]
    );

    const pricePerKg = useMemo(() => {
      if (pricePerBase === null || baseGrams === null) return null;
      return Math.round((pricePerBase / baseGrams) * 1000);
    }, [pricePerBase, baseGrams]);

    const realWeightPrice = useMemo(() => {
      if (pricePerBase === null || baseGrams === null || weightGrams === null) return null;
      return Math.round((pricePerBase / baseGrams) * weightGrams);
    }, [pricePerBase, baseGrams, weightGrams]);

    const canAdd =
      pricePerBase !== null &&
      baseGrams !== null &&
      weightGrams !== null &&
      pricePerKg !== null &&
      realWeightPrice !== null;

    const handleAddClick = () => {
      if (!canAdd || weightGrams === null || realWeightPrice === null || pricePerKg === null) {
        return;
      }
      onAddToReceipt({
        grams: Math.round(weightGrams * 10) / 10,
        price: realWeightPrice,
        pricePerKg,
        name: scannedProductName?.trim() || undefined,
      });
    };

    return (
      <section
        id="price-calculator"
        aria-labelledby="price-calculator-title"
        className="scroll-mt-20 bg-white rounded-[28px] border border-[#E4DFD4] p-5 sm:p-7 space-y-5 shadow-[0_8px_28px_rgba(24,24,22,0.04)]"
      >
        <div className="space-y-3">
          <h2
            id="price-calculator-title"
            className="font-display text-[20px] sm:text-[22px] font-bold tracking-tight text-[#181816]"
          >
            Калькулятор цены
          </h2>
          {receiptCount > 0 && (
            <button
              type="button"
              onClick={onOpenReceipt}
              className="w-full min-h-[54px] px-4 py-2.5 rounded-2xl bg-[#157A3B] hover:bg-[#116430] text-white flex items-center justify-between gap-3 shadow-[0_8px_18px_rgba(21,122,59,0.22)] transition active:scale-[0.98] cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#157A3B]"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <Receipt className="w-4 h-4 text-white" strokeWidth={2.2} />
                </span>
                <span className="flex flex-col min-w-0">
                  <span className="font-display text-[16px] sm:text-[17px] font-bold leading-tight tracking-tight">
                    Ваш чек № {receiptNumber}
                  </span>
                  <span className="text-[12px] text-white/85 font-medium tabular-nums">
                    Позиций: {receiptCount}
                    {receiptTotal > 0 ? ` · ${formatRub(receiptTotal)}` : ''}
                  </span>
                </span>
              </span>
              <span className="inline-flex items-center gap-1 text-[14px] font-bold whitespace-nowrap shrink-0">
                <span>Открыть</span>
                <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.5} />
              </span>
            </button>
          )}
        </div>

        {/* Step 1: Price per 100g — Step 2: Real product weight */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
          <div className="flex flex-col gap-2 min-w-0 h-full">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 font-display text-[17px] sm:text-[16px] font-bold text-[#181816] leading-snug">
              <label htmlFor={price100Id}>Укажите цену за</label>
              <input
                id={baseGramsId}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                aria-label="За сколько грамм указана цена"
                value={effectiveBaseGramsRaw}
                onChange={(e) => handleBaseGramsChange(e.target.value)}
                placeholder="100"
                className="w-[72px] h-[34px] px-1.5 rounded-xl bg-[#F6F4EF] border-2 border-[#D5CFC2] text-center font-display text-[17px] font-bold text-[#C44800] tabular-nums focus:outline-none focus:bg-white focus:border-[#D95400] focus:ring-2 focus:ring-[#D95400]/20 transition"
              />
              <label htmlFor={price100Id}>грамм</label>
            </div>
            <div className="relative mt-auto">
              <input
                ref={priceInputRef}
                id={price100Id}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={pricePer100gRaw}
                onChange={(e) => onPricePer100gChange(e.target.value)}
                onFocus={(e) => e.currentTarget.select()}
                placeholder="145"
                className="w-full h-[76px] sm:h-[78px] pl-4 pr-11 sm:pl-5 sm:pr-12 rounded-2xl bg-[#F6F4EF] border-2 border-[#E4DFD4] font-display text-[36px] sm:text-[38px] font-bold text-[#181816] tabular-nums focus:outline-none focus:bg-white focus:border-[#D95400] focus:ring-2 focus:ring-[#D95400]/20 transition"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-4 sm:right-5 top-1/2 -translate-y-1/2 font-display text-[22px] font-bold text-[#5F5C55]"
              >
                ₽
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 min-w-0 h-full">
            <label
              htmlFor={weightId}
              className="block font-display text-[17px] sm:text-[16px] font-bold text-[#181816] leading-snug"
            >
              Укажите вес продукта
            </label>
            <div className="relative mt-auto">
              <input
                id={weightId}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={weightGramsRaw}
                onChange={(e) => onWeightGramsChange(e.target.value)}
                onFocus={(e) => e.currentTarget.select()}
                placeholder="383"
                className="w-full h-[76px] sm:h-[78px] pl-4 pr-11 sm:pl-5 sm:pr-12 rounded-2xl bg-[#F6F4EF] border-2 border-[#E4DFD4] font-display text-[36px] sm:text-[38px] font-bold text-[#181816] tabular-nums focus:outline-none focus:bg-white focus:border-[#157A3B] focus:ring-2 focus:ring-[#157A3B]/20 transition"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-4 sm:right-5 top-1/2 -translate-y-1/2 font-display text-[22px] font-bold text-[#5F5C55]"
              >
                г
              </span>
            </div>
          </div>
        </div>

        {/* Result at bottom: Real weight price + Add to receipt button to the right */}
        <div className="pt-5 border-t border-[#EFECE5] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col gap-1 min-w-0 flex-1">
            <div className="text-[14px] font-semibold text-[#5F5C55] leading-snug">
              {weightGrams !== null
                ? `Цена за реальный вес (${formatInputEcho(weightGrams)} г)`
                : 'Цена за реальный вес продукта'}
              {scannedProductName ? ` · ${scannedProductName}` : ''}
            </div>
            <output
              htmlFor={`${price100Id} ${weightId}`}
              aria-live="polite"
              className={`font-display text-[44px] sm:text-[48px] font-bold tracking-tight leading-none tabular-nums ${
                realWeightPrice !== null ? 'text-[#C44800]' : 'text-[#B8B2A5]'
              }`}
            >
              {realWeightPrice !== null ? formatRub(realWeightPrice) : '—'}
            </output>
            {pricePerKg !== null ? (
              <p className="text-[15.5px] sm:text-[16.5px] font-bold text-[#181816] tabular-nums min-h-[22px] leading-snug">
                Это{' '}
                <span className="text-[#157A3B] font-extrabold">
                  {formatRub(pricePerKg)}
                </span>{' '}
                за 1{' '}
                <span className="text-[#157A3B] font-extrabold">кг</span>
              </p>
            ) : (
              <p className="text-[13px] text-[#5F5C55] tabular-nums min-h-[22px] leading-snug">
                Введите цену за{' '}
                {baseGrams !== null ? formatInputEcho(baseGrams) : '100'} г и вес продукта
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleAddClick}
            disabled={!canAdd}
            className="w-full sm:w-auto min-h-[56px] px-5 sm:px-6 rounded-2xl bg-[#181816] hover:bg-[#2B2A27] text-white font-display text-[16px] font-bold flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#181816]"
          >
            <Plus className="w-5 h-5 text-[#FFB07C] shrink-0" strokeWidth={2.5} />
            <span>Добавить в чек</span>
          </button>
        </div>
      </section>
    );
  }
);

export default PricePerKgCalculator;
