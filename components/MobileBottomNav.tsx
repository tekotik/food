'use client';

import {
  CalendarDays,
  ChefHat,
  PiggyBank,
  ShoppingBasket,
  SlidersHorizontal,
} from 'lucide-react';
import { formatCompactEarnedBadge, type AppView } from '@/lib/baton-data';

interface MobileBottomNavProps {
  view: AppView;
  uncheckedCount: number;
  earnedBalance: number;
  onNavigate: (view: AppView) => void;
}

export default function MobileBottomNav({
  view,
  uncheckedCount,
  earnedBalance,
  onNavigate,
}: MobileBottomNavProps) {
  if (view === 'start' || view === 'setup' || view === 'ready') return null;

  const tabs: { id: AppView; label: string; icon: typeof ShoppingBasket }[] = [
    { id: 'list', label: 'Список', icon: ShoppingBasket },
    { id: 'menu', label: 'Меню', icon: CalendarDays },
    { id: 'now', label: 'Рецепт', icon: ChefHat },
    { id: 'setup', label: 'Настройки', icon: SlidersHorizontal },
    { id: 'earned', label: 'Заработано', icon: PiggyBank },
  ];

  return (
    <nav
      aria-label="Нижняя навигация"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E4DFD4] safe-bottom"
    >
      <div className="grid grid-cols-5 h-[58px] items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = view === tab.id;
          const isEarned = tab.id === 'earned';
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`relative h-full flex flex-col items-center justify-center gap-0.5 transition active:scale-[0.96] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D95400] ${
                isEarned
                  ? active
                    ? 'text-[#115C2C]'
                    : 'text-[#157A3B]'
                  : active
                    ? 'text-[#B64600]'
                    : 'text-[#5F5C55]'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className={`absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] rounded-full ${
                    isEarned ? 'bg-[#157A3B]' : 'bg-[#D95400]'
                  }`}
                />
              )}
              <span className="relative inline-flex items-center justify-center">
                <Icon className="w-[21px] h-[21px]" strokeWidth={active ? 2.4 : 1.9} />
                {tab.id === 'list' && uncheckedCount > 0 && (
                  <span className="sr-only">Осталось купить: {uncheckedCount}</span>
                )}
                {isEarned && earnedBalance > 0 && (
                  <span className="absolute -top-2 -right-5 px-1 py-0.5 rounded-full bg-[#157A3B] text-white text-[9px] font-bold leading-none tabular-nums whitespace-nowrap shadow-sm">
                    {formatCompactEarnedBadge(earnedBalance)}
                  </span>
                )}
              </span>
              <span className="text-[10.5px] font-semibold tracking-tight leading-none mt-0.5 truncate max-w-full px-0.5">
                {tab.label}
                {tab.id === 'list' && uncheckedCount > 0 ? ` (${uncheckedCount})` : ''}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
