'use client';

import { ArrowLeft, Check, ShieldCheck } from 'lucide-react';
import { type AppView, type PlanType } from '@/lib/baton-data';

interface PlansViewProps {
  selectedPlan: PlanType;
  unlockedAll: boolean;
  onSelectPlan: (plan: PlanType) => void;
  onUnlockDemo: () => void;
  onNavigate: (view: AppView) => void;
}

const INCLUDED = [
  'Полное меню на 7 дней с фото и пошаговыми рецептами',
  'Умный список покупок по отделам выбранного магазина',
  'Замены блюд и продуктов без переплаты',
  'Режим готовки впрок на 2–3 дня и контейнеры с собой',
  'Сохранение на телефоне — открывается даже без сети',
];

export default function PlansView({
  selectedPlan,
  unlockedAll,
  onSelectPlan,
  onUnlockDemo,
  onNavigate,
}: PlansViewProps) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-24 md:pb-16 space-y-5">
      <button
        type="button"
        onClick={() => onNavigate('list')}
        className="min-h-[44px] inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#5F5C55] hover:text-[#181816] transition cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Назад к списку</span>
      </button>

      <div className="bg-white rounded-3xl p-5 sm:p-8 border border-[#E4DFD4] space-y-6">
        <div className="space-y-2">
          <h1 className="font-display text-[26px] sm:text-[32px] font-bold tracking-tight text-[#181816] leading-tight">
            {unlockedAll
              ? 'Полный план на неделю открыт'
              : 'Сохранить план на всю неделю'}
          </h1>
          <p className="text-[15px] sm:text-[16px] text-[#5F5C55] leading-relaxed">
            Обычно тариф окупается за первый же поход в магазин — вы просто не кладёте в
            корзину лишние продукты.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onSelectPlan('once')}
            className={`min-h-[124px] p-5 rounded-2xl border-2 text-left flex flex-col justify-between transition active:scale-[0.99] cursor-pointer ${
              selectedPlan === 'once'
                ? 'border-[#D95400] bg-[#FFF0E5]'
                : 'border-[#E4DFD4] bg-white hover:border-[#CFC8B8]'
            }`}
          >
            <div>
              <div className="text-[16px] font-bold text-[#181816]">
                Разовый план на неделю
              </div>
              <div className="text-[13px] text-[#5F5C55] mt-1">
                Без автопродлений и подписок
              </div>
            </div>
            <div className="pt-4 flex items-baseline justify-between gap-2">
              <span className="font-display text-[26px] font-bold text-[#181816] tabular-nums">
                149 ₽
              </span>
              <span className="text-[13px] text-[#5F5C55]">один раз</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectPlan('sub')}
            className={`min-h-[124px] p-5 rounded-2xl border-2 text-left flex flex-col justify-between transition active:scale-[0.99] cursor-pointer ${
              selectedPlan === 'sub'
                ? 'border-[#D95400] bg-[#FFF0E5]'
                : 'border-[#E4DFD4] bg-white hover:border-[#CFC8B8]'
            }`}
          >
            <div>
              <div className="text-[12px] font-semibold text-[#B64600] mb-1">
                Выгоднее в 2 раза
              </div>
              <div className="text-[16px] font-bold text-[#181816]">
                Подписка на месяц
              </div>
              <div className="text-[13px] text-[#5F5C55] mt-1">
                4 новые недели и сезонные подборки
              </div>
            </div>
            <div className="pt-4 flex items-baseline justify-between gap-2">
              <span className="font-display text-[26px] font-bold text-[#181816] tabular-nums">
                299 ₽
              </span>
              <span className="text-[13px] font-semibold text-[#B64600] tabular-nums">
                ~75 ₽ / неделя
              </span>
            </div>
          </button>
        </div>

        <div className="pt-2 border-t border-[#EFECE5] space-y-2.5">
          <div className="text-[14px] font-semibold text-[#181816]">
            Что входит в оба варианта
          </div>
          <ul className="space-y-2">
            {INCLUDED.map((line) => (
              <li
                key={line}
                className="flex items-start gap-2.5 text-[14px] sm:text-[15px] text-[#3F3D38]"
              >
                <Check className="w-4 h-4 text-[#157A3B] shrink-0 mt-1" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>

        {unlockedAll ? (
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="w-full min-h-[54px] px-6 rounded-2xl bg-[#157A3B] hover:bg-[#116430] text-white text-[16px] font-semibold transition active:scale-[0.99] cursor-pointer"
          >
            Перейти к полному меню
          </button>
        ) : (
          <div className="space-y-3">
            <button
              type="button"
              onClick={onUnlockDemo}
              className="w-full min-h-[54px] px-6 rounded-2xl bg-[#D95400] hover:bg-[#B64600] text-white text-[16px] font-semibold shadow-[0_8px_20px_rgba(217,84,0,0.22)] transition active:scale-[0.99] cursor-pointer"
            >
              {selectedPlan === 'sub'
                ? 'Открыть всю неделю · 299 ₽ / мес'
                : 'Открыть всю неделю · 149 ₽'}
            </button>
            <p className="text-[13px] text-[#5F5C55] flex items-center justify-center gap-1.5 text-center">
              <ShieldCheck className="w-4 h-4 shrink-0 text-[#157A3B]" />
              <span>Демо-страница: оплата не списывается, открываем все 7 дней сразу</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
