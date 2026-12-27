'use client';

import type { StoreName } from '@/lib/baton-data';

interface StoreBadgeProps {
  store: StoreName;
  size?: 'sm' | 'md';
}

const BADGE_STYLE: Record<
  StoreName,
  { bg: string; text: string; label: string; rounded?: 'full' | 'lg' }
> = {
  'Ашан': {
    bg: 'bg-[#E11D48]',
    text: 'text-white font-black',
    label: 'А',
    rounded: 'lg',
  },
  'Верный': {
    bg: 'bg-[#D91E24]',
    text: 'text-white font-black',
    label: 'В',
    rounded: 'lg',
  },
  'Да!': {
    bg: 'bg-[#F59E0B]',
    text: 'text-[#181816] font-extrabold tracking-tight',
    label: 'Да',
    rounded: 'lg',
  },
  'Дикси': {
    bg: 'bg-[#F36F21]',
    text: 'text-white font-black',
    label: 'Д',
    rounded: 'lg',
  },
  'Доброцен': {
    bg: 'bg-[#E04F16]',
    text: 'text-white font-black',
    label: 'Д',
    rounded: 'lg',
  },
  'Лента': {
    bg: 'bg-[#003C96]',
    text: 'text-[#FFD400] font-black',
    label: 'Л',
    rounded: 'lg',
  },
  'Магнит': {
    bg: 'bg-[#E30613]',
    text: 'text-white font-black',
    label: 'М',
    rounded: 'lg',
  },
  'Маяк': {
    bg: 'bg-[#D62828]',
    text: 'text-white font-black',
    label: 'М',
    rounded: 'full',
  },
  'Метро': {
    bg: 'bg-[#002D72]',
    text: 'text-[#FACC15] font-black',
    label: 'М',
    rounded: 'lg',
  },
  'Монетка': {
    bg: 'bg-[#FACC15] ring-1 ring-inset ring-[#CA8A04]',
    text: 'text-[#181816] font-black',
    label: 'М',
    rounded: 'full',
  },
  'Народный': {
    bg: 'bg-[#1D4ED8]',
    text: 'text-white font-black',
    label: 'Н',
    rounded: 'lg',
  },
  'Низкоцен': {
    bg: 'bg-[#DC2626]',
    text: 'text-[#FDE047] font-black',
    label: 'Н',
    rounded: 'lg',
  },
  'Перекрёсток': {
    bg: 'bg-[#007B3D]',
    text: 'text-white font-black',
    label: 'П',
    rounded: 'lg',
  },
  'Победа': {
    bg: 'bg-[#0E7490]',
    text: 'text-white font-black',
    label: 'П',
    rounded: 'lg',
  },
  'Пятёрочка': {
    bg: 'bg-[#E52329]',
    text: 'text-white font-black',
    label: '5',
    rounded: 'full',
  },
  'Светофор': {
    bg: 'bg-[#1C1C1A]',
    text: 'text-white font-black',
    label: '',
    rounded: 'lg',
  },
  'Семишагофф': {
    bg: 'bg-[#006837]',
    text: 'text-[#FFD200] font-black',
    label: '7',
    rounded: 'lg',
  },
  'Чижик': {
    bg: 'bg-[#FFD400]',
    text: 'text-[#181816] font-black',
    label: 'Ч',
    rounded: 'lg',
  },
};

export default function StoreBadge({ store, size = 'md' }: StoreBadgeProps) {
  const cfg = BADGE_STYLE[store];
  const dim = size === 'sm' ? 'w-5 h-5 text-[10px]' : 'w-6 h-6 text-[11px]';
  const radius = cfg.rounded === 'full' ? 'rounded-full' : 'rounded-md';

  if (store === 'Светофор') {
    const dotSize = size === 'sm' ? 'w-1 h-1' : 'w-[5px] h-[5px]';
    return (
      <span
        aria-hidden="true"
        className={`${dim} ${radius} ${cfg.bg} inline-flex flex-col items-center justify-center gap-[1.5px] shrink-0 shadow-xs`}
      >
        <span className={`${dotSize} rounded-full bg-[#EF4444] block`} />
        <span className={`${dotSize} rounded-full bg-[#FACC15] block`} />
        <span className={`${dotSize} rounded-full bg-[#22C55E] block`} />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${dim} ${radius} ${cfg.bg} ${cfg.text} inline-flex items-center justify-center leading-none shrink-0 shadow-xs select-none`}
    >
      {cfg.label}
    </span>
  );
}
