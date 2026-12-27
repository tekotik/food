'use client';

import { Wheat } from 'lucide-react';
import type { AppView } from '@/lib/baton-data';

interface HeaderBarProps {
  view: AppView;
  onNavigate: (view: AppView) => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'setup', label: 'Настройки' },
  { id: 'list', label: 'Список' },
  { id: 'menu', label: 'Меню' },
  { id: 'now', label: 'Рецепт' },
];

export default function HeaderBar({ view, onNavigate }: HeaderBarProps) {
  const isStart = view === 'start';
  const isSetup = view === 'setup';

  return (
    <header className="sticky top-0 z-30 h-14 bg-[#F6F4EF]/95 backdrop-blur-md border-b border-[#E4DFD4]">
      <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('start')}
          className="inline-flex items-center gap-2 text-[#181816] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95400] rounded-lg"
          aria-label="На главную Батон"
        >
          <span className="w-8 h-8 rounded-xl bg-[#181816] text-white flex items-center justify-center shrink-0">
            <Wheat className="w-4 h-4" strokeWidth={2.2} />
          </span>
          <span className="font-display text-[19px] font-bold tracking-tight leading-none">
            Батон
          </span>
        </button>

        {/* Zone 2: Clean single-line text nav links on desktop */}
        <nav
          aria-label="Основная навигация"
          className="hidden md:flex items-center gap-7 text-[14px] font-medium text-[#5F5C55]"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              view === item.id || (item.id === 'setup' && view === 'start');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95400] rounded ${
                  active
                    ? 'text-[#181816] font-semibold'
                    : 'hover:text-[#181816]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[17px] h-[2px] bg-[#D95400] rounded-full"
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
              className="min-h-[40px] px-4 rounded-xl bg-[#181816] hover:bg-[#2A2A27] text-white text-[13px] font-semibold whitespace-nowrap shrink-0 transition active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95400]"
            >
              Открыть список
            </button>
          ) : isSetup ? (
            <button
              type="button"
              onClick={() => onNavigate('start')}
              className="min-h-[40px] px-4 rounded-xl bg-white hover:bg-[#EFECE5] border border-[#E4DFD4] text-[#181816] text-[13px] font-semibold whitespace-nowrap shrink-0 transition active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95400]"
            >
              На главную
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('setup')}
              className="min-h-[40px] px-4 rounded-xl bg-white hover:bg-[#EFECE5] border border-[#E4DFD4] text-[#181816] text-[13px] font-semibold whitespace-nowrap shrink-0 transition active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95400]"
            >
              Настройки
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
