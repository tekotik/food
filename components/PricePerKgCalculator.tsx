'use client';

import { forwardRef, useId, useMemo } from 'react';
import { Camera } from 'lucide-react';
import { formatRub } from '@/lib/baton-data';

interface PricePerKgCalculatorProps {
  gramsRaw: string;
  priceRaw: string;
  onGramsChange: (value: string) => void;
  onPriceChange: (value: string) => void;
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
      onGramsChange,
      onPriceChange,
      scannedProductName,
      onOpenScanner,
    },
    priceInputRef
  ) {
    const gramsId = useId();
    const priceId = useId();

    const grams = useMemo(() => parsePositiveNumber(gramsRaw), [gramsRaw]);
    const price = useMemo(() => parsePositiveNumber(priceRaw), [priceRaw]);

    const pricePerKg = useMemo(() => {
      if (grams === null || price === null) return null;
      return Math.round((price / grams) * 1000);
    }, [grams, price]);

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
                Вес, г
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

          <div className="md:col-span-6 md:border-l md:border-[#EFECE5] md:pl-10 pt-5 md:pt-0 border-t md:border-t-0 border-[#EFECE5] flex flex-col gap-1.5">
            <div className="text-[13px] font-semibold text-[#5F5C55]">
              Цена за 1 кг
              {scannedProductName ? ` · ${scannedProductName}` : ''}
            </div>
            <output
              htmlFor={`${gramsId} ${priceId}`}
              aria-live="polite"
              className={`font-display text-[48px] sm:text-[58px] lg:text-[64px] font-bold tracking-tight leading-none tabular-nums ${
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
        </div>
      </section>
    );
  }
);

export default PricePerKgCalculator;
