'use client';

import { useEffect, useRef, useState } from 'react';
import { Wheat } from 'lucide-react';
import {
  formatPlusRub,
  formatRub,
  pluralizeRubles,
  type AppView,
} from '@/lib/baton-data';

interface HeaderBarProps {
  view: AppView;
  savingsNow: number;
  isDeposited: boolean;
  earnedBalance: number;
  onNavigate: (view: AppView) => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'setup', label: 'Настройки' },
  { id: 'list', label: 'Список' },
  { id: 'menu', label: 'Меню' },
  { id: 'now', label: 'Рецепт' },
  { id: 'earned', label: 'Заработано' },
];

export default function HeaderBar({
  view,
  savingsNow,
  isDeposited,
  earnedBalance,
  onNavigate,
}: HeaderBarProps) {
  const isStart = view === 'start';
  const isSetup = view === 'setup';
  const showSavingsPill =
    view === 'list' || view === 'menu' || view === 'now' || view === 'earned';

  const prevPillKeyRef = useRef<string | null>(null);
  const [highlighted, setHighlighted] = useState(false);

  const pillKey = `${savingsNow}:${isDeposited ? 1 : 0}`;
  useEffect(() => {
    if (!showSavingsPill) {
      prevPillKeyRef.current = pillKey;
      return;
    }
    if (prevPillKeyRef.current !== null && prevPillKeyRef.current !== pillKey) {
      const timerStart = window.setTimeout(() => setHighlighted(true), 0);
      const timerEnd = window.setTimeout(() => setHighlighted(false), 600);
      prevPillKeyRef.current = pillKey;
      return () => {
        window.clearTimeout(timerStart);
        window.clearTimeout(timerEnd);
      };
    }
    prevPillKeyRef.current = pillKey;
  }, [pillKey, showSavingsPill]);

  const pillLabel =
    savingsNow > 0
      ? `Заработано ${formatPlusRub(savingsNow)}`
      : savingsNow === 0 && earnedBalance > 0
        ? `Заработано ${formatRub(earnedBalance)}`
        : savingsNow === 0
          ? 'Заработано 0 ₽'
          : `−${formatRub(Math.abs(savingsNow))}`;

  const pillAriaLabel =
    savingsNow > 0
      ? `Заработано сейчас: плюс ${Math.round(savingsNow)} ${pluralizeRubles(savingsNow)}. Нажмите, чтобы открыть копилку`
      : savingsNow === 0 && earnedBalance > 0
        ? `Заработано всего: ${Math.round(earnedBalance)} ${pluralizeRubles(earnedBalance)}. Нажмите, чтобы открыть копилку`
        : savingsNow === 0
          ? 'Заработано: 0 рублей. Нажмите, чтобы открыть копилку'
          : `Экономия сейчас: минус ${Math.abs(Math.round(savingsNow))} ${pluralizeRubles(savingsNow)}. Нажмите, чтобы открыть копилку`;

  const pillStyle =
    savingsNow > 0 || (savingsNow === 0 && (isDeposited || earnedBalance > 0))
      ? 'bg-[#E6F5EB] border-[#9ED6B1] text-[#115C2C] hover:bg-[#D8F0DF]'
      : savingsNow < 0
        ? 'bg-[#FFF0E5] border-[#F5CBA7] text-[#B64600] hover:bg-[#FFE3CE]'
        : 'bg-[#EAE5DA] border-[#D5CFC2] text-[#5F5C55] hover:bg-[#E1DBD0]';

  const highlightRing = highlighted
    ? savingsNow < 0
      ? 'ring-2 ring-[#D95400]/45'
      : 'ring-2 ring-[#157A3B]/45'
    : '';

  return (
    <header className="sticky top-0 z-30 h-14 bg-[#F6F4EF]/95 backdrop-blur-md border-b border-[#E4DFD4]">
      <div className="max-w-6xl mx-auto h-full px-2.5 sm:px-6 flex items-center justify-between gap-1.5 sm:gap-6">
        {/* Zone 1: Single-line brand wordmark + earned pill */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('start')}
            className="inline-flex items-center gap-1.5 sm:gap-2 text-[#181816] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95400] rounded-lg"
            aria-label="На главную Батон"
          >
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#181816] text-white flex items-center justify-center shrink-0">
              <Wheat className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={2.2} />
            </span>
            <span className="font-display text-[17px] sm:text-[19px] font-bold tracking-tight leading-none">
              Батон
            </span>
          </button>

          {showSavingsPill && (
            <button
              type="button"
              onClick={() => onNavigate('earned')}
              aria-label={pillAriaLabel}
              className={`min-h-[40px] px-2.5 sm:px-3 rounded-full border text-[11.5px] sm:text-[13px] font-bold tabular-nums whitespace-nowrap shrink-0 inline-flex items-center justify-center transition-colors duration-300 motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95400] ${pillStyle} ${highlightRing}`}
            >
              {pillLabel}
            </button>
          )}
        </div>

        {/* Zone 2: Clean single-line text nav links on desktop */}
        <nav
          aria-label="Основная навигация"
          className="hidden md:flex items-center gap-6 text-[14px] font-medium text-[#5F5C55]"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              view === item.id || (item.id === 'setup' && view === 'start');
            const isEarnedTab = item.id === 'earned';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95400] rounded inline-flex items-center gap-1.5 ${
                  isEarnedTab
                    ? active
                      ? 'text-[#115C2C] font-semibold'
                      : 'text-[#157A3B] hover:text-[#115C2C]'
                    : active
                      ? 'text-[#181816] font-semibold'
                      : 'hover:text-[#181816]'
                }`}
              >
                <span>{item.label}</span>
                {isEarnedTab && earnedBalance > 0 && (
                  <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-full bg-[#E6F5EB] text-[#115C2C] tabular-nums">
                    {formatRub(earnedBalance)}
                  </span>
                )}
                {active && (
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 -bottom-[17px] h-[2px] rounded-full ${
                      isEarnedTab ? 'bg-[#157A3B]' : 'bg-[#D95400]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          {isStart ? (
            <button
              type="button"
              onClick={() => onNavigate('list')}
              className="min-h-[40px] px-3.5 sm:px-4 rounded-xl bg-[#181816] hover:bg-[#2A2A27] text-white text-[13px] font-semibold whitespace-nowrap shrink-0 transition active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95400]"
            >
              Открыть список
            </button>
          ) : isSetup ? (
            <button
              type="button"
              onClick={() => onNavigate('start')}
              className="min-h-[40px] px-3.5 sm:px-4 rounded-xl bg-white hover:bg-[#EFECE5] border border-[#E4DFD4] text-[#181816] text-[13px] font-semibold whitespace-nowrap shrink-0 transition active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95400]"
            >
              На главную
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('setup')}
              className="min-h-[40px] px-3 sm:px-4 rounded-xl bg-white hover:bg-[#EFECE5] border border-[#E4DFD4] text-[#181816] text-[13px] font-semibold whitespace-nowrap shrink-0 transition active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95400]"
            >
              Настройки
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
