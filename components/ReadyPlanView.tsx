'use client';

import { useMemo } from 'react';
import { CalendarDays, Check, Copy, ShoppingBasket, TrendingUp } from 'lucide-react';
import StoreBadge from '@/components/StoreBadge';
import {
  STORE_NOTES,
  WEEK_DAY_META,
  formatPlusRub,
  formatRub,
  getEffectiveEatersFactor,
  getItemPriceForStore,
  type AppView,
  type PortionSize,
  type ShoppingItem,
  type StoreName,
  type WeekDayId,
} from '@/lib/baton-data';

interface ReadyPlanViewProps {
  store: StoreName;
  budget: number;
  adults: number;
  childrenCount: number;
  portionSize: PortionSize;
  cookDays: WeekDayId[];
  items: ShoppingItem[];
  savingsNow: number;
  savingsReason: string | null;
  budgetTierLabel?: string;
  onCopyList: () => void;
  onNavigate: (view: AppView) => void;
}

export default function ReadyPlanView({
  store,
  budget,
  adults,
  childrenCount,
  portionSize,
  cookDays,
  items,
  savingsNow,
  savingsReason,
  budgetTierLabel,
  onCopyList,
  onNavigate,
}: ReadyPlanViewProps) {
  const effectiveEaters = getEffectiveEatersFactor(adults, childrenCount, portionSize);

  const activeItems = useMemo(() => items.filter((i) => !i.inHome), [items]);
  const basketTotal = useMemo(
    () =>
      activeItems.reduce(
        (sum, i) => sum + getItemPriceForStore(i, store, effectiveEaters),
        0
      ),
    [activeItems, effectiveEaters, store]
  );

  const budgetDiff = budget - basketTotal;
  const peopleCountLabel = useMemo(() => {
    const raw = adults + childrenCount * 0.5;
    const rounded = Math.round(raw * 10) / 10;
    return `${rounded.toString().replace('.', ',')} чел`;
  }, [adults, childrenCount]);

  const cookDaysLabel = useMemo(() => {
    const map = new Map(WEEK_DAY_META.map((d) => [d.id, d.shortDay]));
    const ordered = WEEK_DAY_META.filter((d) => cookDays.includes(d.id)).map((d) => d.shortDay);
    return ordered.length > 0 ? ordered.join(', ') : map.get('wed') || 'Ср';
  }, [cookDays]);

  return (
    <div className="max-w-lg mx-auto px-4 pt-3 sm:pt-8 pb-6 sm:pb-12">
      <section className="bg-white rounded-3xl p-4 sm:p-6 border border-[#E4DFD4] shadow-sm space-y-3.5 sm:space-y-4">
        {/* Heading */}
        <div className="flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <h1 className="font-display text-[24px] sm:text-[28px] font-bold tracking-tight text-[#181816] leading-tight">
              Ваш план готов
            </h1>
          </div>
          <span
            aria-hidden="true"
            className="w-10 h-10 rounded-2xl bg-[#E6F5EB] text-[#157A3B] flex items-center justify-center shrink-0"
          >
            <Check className="w-5 h-5" strokeWidth={2.8} />
          </span>
        </div>

        {/* Hero price & budget verdict */}
        <div className="rounded-2xl bg-[#181816] text-white px-4 py-3.5 space-y-1">
          <div className="flex items-center justify-between gap-2 text-[12px] font-medium text-white/75">
            <span>К покупке сейчас</span>
            {budgetTierLabel && (
              <span className="text-[#FFD4B3] font-semibold">
                Уровень: {budgetTierLabel}
              </span>
            )}
          </div>
          <div className="font-display text-[30px] sm:text-[36px] font-extrabold leading-none tracking-tight tabular-nums">
            ~{formatRub(basketTotal)}
          </div>
          <div
            className={`text-[14px] font-semibold tabular-nums pt-0.5 ${
              budgetDiff >= 0 ? 'text-[#8CE0A7]' : 'text-[#FCA5A5]'
            }`}
          >
            {budgetDiff >= 0
              ? `в бюджете (${formatRub(budget)})`
              : `выше бюджета на ${formatRub(-budgetDiff)}`}
          </div>
        </div>

        {/* Store & plan compact summary */}
        <div className="rounded-2xl bg-[#F6F4EF] px-3.5 py-2.5 space-y-1.5 text-[13px] text-[#2F2E2A]">
          <div className="flex items-center gap-2 min-w-0">
            <StoreBadge store={store} size="sm" />
            <span className="leading-snug min-w-0">
              {budgetTierLabel ? (
                <>
                  <strong className="text-[#181816]">{budgetTierLabel}</strong> ·{' '}
                </>
              ) : null}
              <strong className="text-[#181816]">{store}</strong> · {STORE_NOTES[store]}
            </span>
          </div>
          <div className="text-[#3F3D38] tabular-nums leading-snug">
            {activeItems.length} позиций · {peopleCountLabel} · готовка {cookDaysLabel} · на 7 дней
          </div>
          {savingsNow > 0 && (
            <div className="pt-1 border-t border-[#E4DFD4] flex items-center gap-1.5 text-[#115C2C] font-semibold tabular-nums">
              <TrendingUp className="w-4 h-4 shrink-0 text-[#157A3B]" />
              <span className="leading-snug">
                Экономия {formatPlusRub(savingsNow)}
                {savingsReason ? ` — ${savingsReason}` : ''}
              </span>
            </div>
          )}
        </div>

        {/* 3 full-width ≥56px primary action buttons */}
        <div className="flex flex-col gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => onNavigate('list')}
            className="w-full min-h-[56px] px-5 rounded-2xl bg-[#C44800] hover:bg-[#A63D00] text-white text-[16px] font-bold flex items-center justify-center gap-2 shadow-[0_6px_16px_rgba(196,72,0,0.22)] transition active:scale-[0.99] cursor-pointer"
          >
            <ShoppingBasket className="w-5 h-5 shrink-0" />
            <span>Список покупок</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="w-full min-h-[56px] px-5 rounded-2xl bg-[#181816] hover:bg-[#2A2A27] text-white text-[16px] font-bold flex items-center justify-center gap-2 transition active:scale-[0.99] cursor-pointer"
          >
            <CalendarDays className="w-5 h-5 shrink-0" />
            <span>Меню на 7 дней</span>
          </button>

          <button
            type="button"
            onClick={onCopyList}
            className="w-full min-h-[56px] px-5 rounded-2xl border-2 border-[#E4DFD4] bg-white hover:bg-[#F6F4EF] text-[#181816] text-[16px] font-semibold flex items-center justify-center gap-2 transition active:scale-[0.99] cursor-pointer"
          >
            <Copy className="w-5 h-5 shrink-0" />
            <span>Скопировать</span>
          </button>
        </div>
      </section>
    </div>
  );
}
