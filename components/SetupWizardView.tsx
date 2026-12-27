'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Apple,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  Minus,
  Pencil,
  Plus,
  Users,
} from 'lucide-react';
import StoreBadge from '@/components/StoreBadge';
import MealSwipeStep from '@/components/MealSwipeStep';
import {
  ALLERGY_OPTIONS,
  DIET_OPTIONS,
  DISLIKE_OPTIONS,
  STORE_LIST,
  STORE_MULTIPLIERS,
  VITAMIN_ITEMS,
  formatLunchboxes,
  formatMealSlots,
  formatMealsCount,
  formatMouths,
  formatRub,
  getBudgetBounds,
  getBudgetInsight,
  getPeopleCount,
  getPrepLabel,
  getVitaminReserve,
  type DietType,
  type MealSlot,
  type PeopleOption,
  type PrepDaysOption,
  type StoreName,
} from '@/lib/baton-data';

interface SetupWizardViewProps {
  people: PeopleOption;
  mealSlots: MealSlot[];
  prepDays: PrepDaysOption;
  lunchbox: boolean;
  lunchboxCount: number;
  store: StoreName;
  budget: number;
  includeVitamins: boolean;
  dietType: DietType;
  hasRestrictions: boolean;
  excludedTags: string[];
  likedDishIds: string[];
  dislikedDishIds: string[];
  onPeopleChange: (p: PeopleOption) => void;
  onToggleMealSlot: (slot: MealSlot) => void;
  onPrepDaysChange: (d: PrepDaysOption) => void;
  onLunchboxToggle: () => void;
  onLunchboxCountChange: (count: number) => void;
  onStoreChange: (s: StoreName) => void;
  onBudgetChange: (b: number) => void;
  onVitaminsToggle: () => void;
  onDietTypeChange: (diet: DietType) => void;
  onHasRestrictionsToggle: () => void;
  onToggleExcludedTag: (tagId: string) => void;
  onClearExcludedTags: () => void;
  onSwipePrefsChange: (
    likedIds: string[],
    dislikedIds: string[],
    plan: Record<string, Partial<Record<MealSlot, string>>>
  ) => void;
  onOpenCustomBudget: () => void;
  onFinishSetup: (targetView?: 'list' | 'menu') => void;
}

const BUDGET_PRESETS_BY_PEOPLE: Record<PeopleOption, number[]> = {
  '1': [1500, 2500, 4500],
  '2': [3000, 5500, 8500],
  '3': [4500, 7500, 11000],
  '4': [6000, 9500, 14000],
  '5': [7500, 11500, 16500],
};

const MOUTH_OPTIONS: { value: PeopleOption; label: string }[] = [
  { value: '1', label: '1 рот' },
  { value: '2', label: '2 рта' },
  { value: '3', label: '3 рта' },
  { value: '4', label: '4 рта' },
  { value: '5', label: '5 ртов' },
];

const MEAL_SLOT_OPTIONS: { value: MealSlot; title: string; subtitle: string }[] = [
  { value: 'breakfast', title: 'Завтрак', subtitle: 'каши, яйца, бутерброды' },
  { value: 'lunch', title: 'Обед', subtitle: 'суп или горячее с гарниром' },
  { value: 'dinner', title: 'Ужин', subtitle: 'сытное домашнее блюдо' },
];

const PREP_SCHEDULE_OPTIONS: { value: PrepDaysOption; title: string; hint: string }[] = [
  { value: '1', title: 'На день', hint: 'свежее' },
  { value: '2', title: 'На 2 дня', hint: 'впрок' },
  { value: '3', title: 'На 3 дня', hint: 'экономно' },
];

const STEP_META: { id: 1 | 2 | 3 | 4 | 5; short: string; label: string; heading: string }[] = [
  { id: 1, short: '1', label: '1. База', heading: 'Рты и магазин' },
  { id: 2, short: '2', label: '2. График', heading: 'График' },
  { id: 3, short: '3', label: '3. Бюджет', heading: 'Бюджет' },
  { id: 4, short: '4', label: '4. Диета', heading: 'Питание' },
  { id: 5, short: '5', label: '5. Блюда', heading: 'Выбор блюд' },
];

export default function SetupWizardView({
  people,
  mealSlots,
  prepDays,
  lunchbox,
  lunchboxCount,
  store,
  budget,
  includeVitamins,
  dietType,
  hasRestrictions,
  excludedTags,
  likedDishIds,
  dislikedDishIds,
  onPeopleChange,
  onToggleMealSlot,
  onPrepDaysChange,
  onLunchboxToggle,
  onLunchboxCountChange,
  onStoreChange,
  onBudgetChange,
  onVitaminsToggle,
  onDietTypeChange,
  onHasRestrictionsToggle,
  onToggleExcludedTag,
  onClearExcludedTags,
  onSwipePrefsChange,
  onOpenCustomBudget,
  onFinishSetup,
}: SetupWizardViewProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  const goToStep = (next: 1 | 2 | 3 | 4 | 5) => {
    setStep(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const bounds = getBudgetBounds(people);
  const clamped = Math.min(bounds.max, Math.max(bounds.min, budget));
  const pct = ((clamped - bounds.min) / (bounds.max - bounds.min)) * 100;
  const activeMealsCount = Math.max(1, mealSlots.length);
  const insight = getBudgetInsight(budget, people, store, activeMealsCount);
  const vitaminInfo = getVitaminReserve(
    budget,
    people,
    store,
    activeMealsCount,
    lunchbox ? lunchboxCount : 0
  );
  const vitaminsSumBase = VITAMIN_ITEMS.reduce((sum, v) => sum + v.price, 0);
  const storeMult = STORE_MULTIPLIERS[store] || 1;
  const estTotal =
    vitaminInfo.coreCost +
    (includeVitamins && vitaminInfo.available ? Math.round(vitaminsSumBase * storeMult) : 0);
  const low = Math.round((estTotal * 0.9) / 10) * 10;
  const high = Math.round((estTotal * 1.1) / 10) * 10;
  const peopleCount = getPeopleCount(people);
  const presets = BUDGET_PRESETS_BY_PEOPLE[people];

  const handlePeopleClick = (next: PeopleOption) => {
    onPeopleChange(next);
    const nextBounds = getBudgetBounds(next);
    if (budget < nextBounds.min || budget > nextBounds.max) {
      onBudgetChange(BUDGET_PRESETS_BY_PEOPLE[next][1]);
    }
  };

  const progressWidth = `${step * 20}%`;
  const currentStepMeta = STEP_META[step - 1];

  return (
    <section
      aria-label="Пошаговый подбор меню"
      className="min-h-[calc(100dvh-56px)] flex flex-col max-w-2xl mx-auto px-4 sm:px-6 pt-2.5 sm:pt-4 pb-28 sm:pb-12"
    >
      {/* Ultra-compact step & progress micro-bar */}
      <div className="mb-2.5 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <div className="text-[11px] font-semibold text-[#5F5C55] tabular-nums truncate">
            {step}/5 · <span className="text-[#181816]">{currentStepMeta.heading}</span>
          </div>

          <div className="flex items-center gap-1 shrink-0" role="tablist" aria-label="Шаги">
            {STEP_META.map((item) => {
              const active = step === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goToStep(item.id)}
                  title={item.heading}
                  className={`h-5 px-1.5 sm:px-2 rounded-md text-[10px] sm:text-[11px] font-semibold tabular-nums transition cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#181816] text-white'
                      : 'bg-[#EAE5DA] text-[#5F5C55] hover:text-[#181816]'
                  }`}
                >
                  <span className="sm:hidden">{item.short}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="w-full h-[2px] rounded-full bg-[#E4DFD4] overflow-hidden">
          <motion.div
            className="h-full bg-[#D95400] rounded-full"
            initial={false}
            animate={{ width: progressWidth }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </div>

      {/* Main isolated step surface */}
      <div className="flex-1 bg-white rounded-3xl p-4 sm:p-6 border border-[#E4DFD4] shadow-[0_8px_30px_rgba(24,24,22,0.04)] flex flex-col">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="wizard-step-1"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 flex flex-col gap-6"
            >
              {/* Bold mouth selector */}
              <div className="space-y-3.5">
                <div className="flex items-baseline justify-between gap-2">
                  <h1 className="font-display text-[23px] sm:text-[26px] font-bold tracking-tight text-[#181816] leading-tight">
                    Укажите число ртов
                  </h1>
                  <span className="text-[13px] font-semibold text-[#D95400] whitespace-nowrap shrink-0">
                    {formatMouths(peopleCount)}
                  </span>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                  {MOUTH_OPTIONS.map((opt) => {
                    const active = people === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => handlePeopleClick(opt.value)}
                        className={`min-h-[56px] px-2 rounded-2xl border-2 text-[16px] font-bold whitespace-nowrap transition active:scale-[0.98] cursor-pointer ${
                          active
                            ? 'border-[#D95400] bg-[#FFF0E5] text-[#B64600]'
                            : 'border-[#E4DFD4] bg-white text-[#181816] hover:border-[#CFC8B8]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <hr className="border-[#E4DFD4]" />

              {/* Store selection */}
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-[22px] sm:text-[26px] font-bold tracking-tight text-[#181816] leading-tight">
                    Выберите ваш магазин
                  </h2>
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#D95400] whitespace-nowrap shrink-0">
                    <StoreBadge store={store} size="sm" />
                    <span className="hidden sm:inline">{store}</span>
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {STORE_LIST.map((st) => {
                    const active = store === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => onStoreChange(st)}
                        className={`min-h-[48px] pl-2.5 pr-3.5 rounded-2xl border-2 text-[14px] sm:text-[15px] font-semibold whitespace-nowrap inline-flex items-center gap-2 transition active:scale-[0.98] cursor-pointer ${
                          active
                            ? 'border-[#D95400] bg-[#FFF0E5] text-[#B64600]'
                            : 'border-[#E4DFD4] bg-white text-[#181816] hover:border-[#CFC8B8]'
                        }`}
                      >
                        <StoreBadge store={st} />
                        <span>{st}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="wizard-step-2"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 flex flex-col gap-5"
            >
              {/* Compact reminder informer: store & mouths */}
              <div className="rounded-2xl bg-[#F6F4EF] px-4 py-2.5 flex items-center justify-between gap-2 text-[13px]">
                <div className="flex items-center gap-2 min-w-0 text-[#181816] font-medium">
                  <StoreBadge store={store} size="sm" />
                  <span className="truncate">{store}</span>
                  <span aria-hidden="true" className="text-[#B8B2A5]">·</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 font-semibold">
                    <Users className="w-3.5 h-3.5 text-[#D95400]" />
                    {formatMouths(peopleCount)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="text-[12px] font-semibold text-[#D95400] hover:text-[#B64600] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Изменить
                </button>
              </div>

              {/* Meal slots: Breakfast, Lunch, Dinner */}
              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h1 className="font-display text-[22px] sm:text-[25px] font-bold text-[#181816] leading-tight">
                    Сколько раз в день кушаете
                  </h1>
                  <span className="text-[13px] font-semibold text-[#D95400] whitespace-nowrap shrink-0">
                    {formatMealsCount(activeMealsCount)}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {MEAL_SLOT_OPTIONS.map((opt) => {
                    const active = mealSlots.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onToggleMealSlot(opt.value)}
                        aria-pressed={active}
                        className={`min-h-[70px] px-4 py-3 rounded-2xl border-2 text-left flex sm:flex-col items-center sm:items-start justify-between gap-1.5 transition active:scale-[0.98] cursor-pointer ${
                          active
                            ? 'border-[#D95400] bg-[#FFF0E5]'
                            : 'border-[#E4DFD4] bg-white hover:border-[#CFC8B8]'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition ${
                              active
                                ? 'bg-[#D95400] border-[#D95400] text-white'
                                : 'bg-white border-[#C9C3B8]'
                            }`}
                          >
                            {active && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                          </span>
                          <span
                            className={`text-[16px] font-bold ${
                              active ? 'text-[#B64600]' : 'text-[#181816]'
                            }`}
                          >
                            {opt.title}
                          </span>
                        </div>
                        <span className="text-[12px] text-[#5F5C55] leading-snug">
                          {opt.subtitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cooking schedule */}
              <div className="space-y-2.5">
                <div className="text-[15px] font-semibold text-[#181816]">
                  График готовки
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {PREP_SCHEDULE_OPTIONS.map((opt) => {
                    const active = prepDays === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onPrepDaysChange(opt.value)}
                        className={`min-h-[62px] px-2 py-2.5 rounded-2xl border-2 text-center transition active:scale-[0.98] cursor-pointer ${
                          active
                            ? 'border-[#D95400] bg-[#FFF0E5]'
                            : 'border-[#E4DFD4] bg-white hover:border-[#CFC8B8]'
                        }`}
                      >
                        <div
                          className={`text-[14px] sm:text-[15px] font-bold leading-snug ${
                            active ? 'text-[#B64600]' : 'text-[#181816]'
                          }`}
                        >
                          {opt.title}
                        </div>
                        <div className="text-[12px] text-[#5F5C55] mt-0.5">
                          {opt.hint}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Lunchboxes toggle + stepper */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  role="switch"
                  aria-checked={lunchbox}
                  onClick={onLunchboxToggle}
                  className={`w-full min-h-[64px] px-4 py-3 rounded-2xl border-2 flex items-center justify-between gap-3 text-left transition active:scale-[0.99] cursor-pointer ${
                    lunchbox
                      ? 'border-[#157A3B] bg-[#E6F5EB]'
                      : 'border-[#E4DFD4] bg-[#F6F4EF]'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <Briefcase
                      className={`w-5 h-5 shrink-0 mt-0.5 ${
                        lunchbox ? 'text-[#157A3B]' : 'text-[#5F5C55]'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-[15px] font-semibold text-[#181816]">
                        Будут ли ссобойки
                      </div>
                      <div className="text-[13px] text-[#5F5C55]">
                        {lunchbox
                          ? 'Да, посчитаем контейнеры с собой'
                          : 'Нет, кушаем только дома'}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center shrink-0 ${
                      lunchbox ? 'bg-[#157A3B] justify-end' : 'bg-[#C9C3B8] justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
                  </span>
                </button>

                {lunchbox && (
                  <div className="rounded-2xl bg-[#F5FBF6] border border-[#D8E7DC] px-4 py-3.5 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[14px] font-semibold text-[#115C2C]">
                        Сколько штук в день
                      </div>
                      <div className="text-[12px] text-[#285E3B]">
                        На работу, учёбу или в дорогу
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onLunchboxCountChange(Math.max(1, lunchboxCount - 1))
                        }
                        aria-label="Уменьшить количество ссобоек"
                        className="min-w-[46px] min-h-[46px] rounded-xl bg-white border border-[#C6DEC9] hover:border-[#157A3B] flex items-center justify-center text-[#181816] active:scale-[0.96] transition cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="min-w-[54px] text-center font-display text-[19px] font-bold text-[#115C2C] tabular-nums">
                        {lunchboxCount} шт
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onLunchboxCountChange(Math.min(10, lunchboxCount + 1))
                        }
                        aria-label="Увеличить количество ссобоек"
                        className="min-w-[46px] min-h-[46px] rounded-xl bg-white border border-[#C6DEC9] hover:border-[#157A3B] flex items-center justify-center text-[#181816] active:scale-[0.96] transition cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="wizard-step-3"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 flex flex-col gap-5"
            >
              {/* Compact reminder informer */}
              <div className="rounded-2xl bg-[#F6F4EF] px-4 py-2.5 flex items-center justify-between gap-2 text-[13px]">
                <div className="flex items-center gap-1.5 flex-wrap min-w-0 text-[#181816]">
                  <StoreBadge store={store} size="sm" />
                  <span className="font-semibold">{store}</span>
                  <span aria-hidden="true" className="text-[#B8B2A5]">·</span>
                  <span className="font-semibold">{formatMouths(peopleCount)}</span>
                  <span aria-hidden="true" className="text-[#B8B2A5]">·</span>
                  <span className="text-[#5F5C55]">{formatMealSlots(mealSlots)}</span>
                  {lunchbox && (
                    <>
                      <span aria-hidden="true" className="text-[#B8B2A5]">·</span>
                      <span className="text-[#157A3B] font-medium">
                        {formatLunchboxes(lunchboxCount)}
                      </span>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="text-[12px] font-semibold text-[#D95400] hover:text-[#B64600] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Изменить
                </button>
              </div>

              {/* Budget selector */}
              <div className="space-y-4">
                <div className="text-center">
                  <h1 className="font-display text-[23px] sm:text-[26px] font-bold text-[#181816] leading-tight">
                    Бюджет на неделю
                  </h1>
                  <div className="text-[13px] text-[#5F5C55] mt-0.5">
                    Подберём честный сценарий под вашу сумму
                  </div>
                </div>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={onOpenCustomBudget}
                    className="inline-flex items-center justify-center gap-2 min-h-[58px] px-4 rounded-2xl hover:bg-[#FFF0E5]/60 transition active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95400]"
                    aria-label="Ввести свой бюджет вручную"
                  >
                    <span className="font-display text-[42px] sm:text-[50px] font-bold leading-none tracking-tight text-[#D95400] tabular-nums">
                      {formatRub(budget)}
                    </span>
                    <Pencil className="w-5 h-5 text-[#5F5C55]" />
                  </button>
                  <div
                    className={`text-[14px] font-bold mt-1 tabular-nums ${
                      insight.tone === 'red'
                        ? 'text-[#B42318]'
                        : insight.tone === 'amber'
                          ? 'text-[#A35700]'
                          : 'text-[#157A3B]'
                    }`}
                  >
                    {insight.tier}
                  </div>
                  <div className="text-[13px] font-medium text-[#5F5C55] mt-0.5 tabular-nums">
                    ≈ {formatRub(insight.perPerson)} на рот · ~{formatRub(insight.perDay)} в день
                  </div>
                </div>

                <div>
                  <input
                    type="range"
                    min={bounds.min}
                    max={bounds.max}
                    step={250}
                    value={clamped}
                    onChange={(e) => onBudgetChange(Number(e.target.value))}
                    aria-label="Ползунок бюджета на неделю"
                    className="baton-slider"
                    style={{
                      background: `linear-gradient(to right, #D95400 0%, #D95400 ${pct}%, #E4DFD4 ${pct}%, #E4DFD4 100%)`,
                    }}
                  />
                  <div className="flex justify-between text-[12px] font-medium text-[#5F5C55] mt-2 tabular-nums">
                    <span>{formatRub(bounds.min)}</span>
                    <span>{formatRub(bounds.max)}+</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {presets.map((p) => {
                    const active = budget === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => onBudgetChange(p)}
                        className={`min-h-[46px] px-2 rounded-2xl border-2 text-[14px] font-semibold tabular-nums whitespace-nowrap transition active:scale-[0.98] cursor-pointer ${
                          active
                            ? 'border-[#D95400] bg-[#FFF0E5] text-[#B64600]'
                            : 'border-[#E4DFD4] bg-white text-[#181816] hover:border-[#CFC8B8]'
                        }`}
                      >
                        {formatRub(p)}
                      </button>
                    );
                  })}
                </div>

                {/* Honest survival & comfort verdict with realistic product breakdown */}
                <div
                  className={`rounded-2xl p-4 sm:p-5 border space-y-3 ${
                    insight.tone === 'red'
                      ? 'bg-[#FDF0EE] border-[#F0BFB8] text-[#6E1B12]'
                      : insight.tone === 'amber'
                        ? 'bg-[#FDF2E0] border-[#F2D194] text-[#6B3A00]'
                        : 'bg-[#E6F5EB] border-[#BCE3C8] text-[#115C2C]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {insight.tone === 'red' ? (
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#B42318]" />
                    ) : insight.tone === 'amber' ? (
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#A35700]" />
                    ) : (
                      <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#157A3B]" />
                    )}
                    <div className="min-w-0">
                      <div className="text-[15px] font-bold leading-snug">
                        {insight.verdictTitle}
                      </div>
                      <div className="text-[13px] opacity-90 leading-snug mt-1">
                        {insight.verdictDesc}
                      </div>
                    </div>
                  </div>

                  {/* Concrete affordable basket breakdown */}
                  <div className="pt-3 border-t border-black/10 space-y-2.5">
                    <div className="text-[12px] font-bold uppercase tracking-wide opacity-80">
                      {insight.sampleTitle}
                    </div>
                    {insight.sampleBasket.some((r) => r.price.includes('₽')) ? (
                      <ul className="divide-y divide-black/5">
                        {insight.sampleBasket.map((row) => (
                          <li
                            key={row.name}
                            className="py-1.5 first:pt-0 last:pb-0 flex items-baseline justify-between gap-3 text-[13px] leading-snug"
                          >
                            <span className="font-medium min-w-0">{row.name}</span>
                            <span className="text-[13px] font-semibold opacity-90 whitespace-nowrap shrink-0 tabular-nums">
                              {row.price}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {insight.sampleBasket.map((row) => (
                          <li
                            key={row.name}
                            className="rounded-xl bg-white/60 px-3 py-2.5 flex items-start gap-2"
                          >
                            <Check
                              className={`w-4 h-4 shrink-0 mt-0.5 ${
                                insight.tone === 'red'
                                  ? 'text-[#B42318]'
                                  : insight.tone === 'amber'
                                    ? 'text-[#A35700]'
                                    : 'text-[#157A3B]'
                              }`}
                              strokeWidth={2.5}
                            />
                            <div className="min-w-0">
                              <div className="text-[13px] font-semibold leading-snug">
                                {row.name}
                              </div>
                              <div className="text-[12px] opacity-75 leading-snug mt-0.5">
                                {row.price}
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                    {insight.sampleNote && (
                      <p className="text-[12px] opacity-85 leading-snug pt-0.5">
                        {insight.sampleNote}
                      </p>
                    )}
                  </div>
                </div>

                {/* Extra vitamins card — shown ONLY when budget truly leaves room */}
                {vitaminInfo.available && (
                  <button
                    type="button"
                    role="switch"
                    aria-checked={includeVitamins}
                    onClick={onVitaminsToggle}
                    className={`w-full p-4 rounded-2xl border-2 text-left flex items-center justify-between gap-3 transition active:scale-[0.99] cursor-pointer ${
                      includeVitamins
                        ? 'border-[#157A3B] bg-[#E6F5EB]'
                        : 'border-[#D8E7DC] bg-[#F5FBF6] hover:border-[#157A3B]'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <Apple className="w-5 h-5 text-[#157A3B] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <div className="text-[14px] font-semibold text-[#115C2C] leading-snug">
                          Остаётся ~{formatRub(vitaminInfo.amount)} на витамины
                        </div>
                        <div className="text-[13px] text-[#285E3B] leading-snug mt-0.5">
                          {includeVitamins
                            ? 'Добавили в список фрукты, ягоды, орехи и цитрусы'
                            : 'Добавить в список орехи, ягоды, фрукты и лимоны'}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center shrink-0 ${
                        includeVitamins
                          ? 'bg-[#157A3B] justify-end'
                          : 'bg-[#BFD4C5] justify-start'
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
                    </span>
                  </button>
                )}

                {/* Live estimate summary */}
                <div className="rounded-2xl bg-[#F6F4EF] px-4 py-3.5 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[12px] font-medium text-[#5F5C55]">
                      {store} · {getPrepLabel(prepDays)}
                      {includeVitamins && vitaminInfo.available ? ' · + витамины' : ''}
                    </div>
                    <div className="font-display text-[22px] font-bold text-[#181816] tabular-nums leading-tight mt-0.5">
                      {formatRub(low)} – {formatRub(high)}
                    </div>
                  </div>
                  <div className="text-right text-[12px] text-[#5F5C55] shrink-0">
                    <div className="font-semibold text-[#181816]">7 дней</div>
                    <div>запас ±10%</div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
          {step === 4 && (
            <motion.div
              key="wizard-step-4"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 flex flex-col gap-5"
            >
              {/* Compact reminder informer */}
              <div className="rounded-2xl bg-[#F6F4EF] px-4 py-2.5 flex items-center justify-between gap-2 text-[13px]">
                <div className="flex items-center gap-1.5 flex-wrap min-w-0 text-[#181816]">
                  <StoreBadge store={store} size="sm" />
                  <span className="font-semibold">{store}</span>
                  <span aria-hidden="true" className="text-[#B8B2A5]">·</span>
                  <span className="font-semibold">{formatMouths(peopleCount)}</span>
                  <span aria-hidden="true" className="text-[#B8B2A5]">·</span>
                  <span className="text-[#D95400] font-semibold tabular-nums">
                    {formatRub(budget)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className="text-[12px] font-semibold text-[#D95400] hover:text-[#B64600] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Изменить
                </button>
              </div>

              {/* Diet type selection */}
              <div className="space-y-3.5">
                <div>
                  <h1 className="font-display text-[22px] sm:text-[26px] font-bold tracking-tight text-[#181816] leading-tight">
                    Какой у тебя тип питания?
                  </h1>
                  <p className="text-[13px] text-[#5F5C55] mt-1">
                    Это поможет подобрать подходящие блюда.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {DIET_OPTIONS.map((opt) => {
                    const active = dietType === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onDietTypeChange(opt.value)}
                        aria-pressed={active}
                        className={`min-h-[78px] px-4 py-3.5 rounded-2xl border-2 text-left flex items-center gap-3.5 transition active:scale-[0.98] cursor-pointer ${
                          active
                            ? 'border-[#D95400] bg-[#FFF0E5]'
                            : 'border-[#E4DFD4] bg-white hover:border-[#CFC8B8]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`w-11 h-11 rounded-xl flex items-center justify-center text-[22px] shrink-0 ${
                            active ? 'bg-white shadow-sm' : 'bg-[#F6F4EF]'
                          }`}
                        >
                          {opt.icon}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div
                            className={`text-[16px] font-bold leading-snug ${
                              active ? 'text-[#B64600]' : 'text-[#181816]'
                            }`}
                          >
                            {opt.title}
                          </div>
                          <div className="text-[13px] text-[#5F5C55] leading-snug mt-0.5">
                            {opt.subtitle}
                          </div>
                        </div>
                        {active && (
                          <span className="w-6 h-6 rounded-full bg-[#D95400] text-white flex items-center justify-center shrink-0">
                            <Check className="w-3.5 h-3.5" strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <hr className="border-[#E4DFD4]" />

              {/* Allergies & restrictions switch */}
              <div className="space-y-4">
                <button
                  type="button"
                  role="switch"
                  aria-checked={hasRestrictions}
                  onClick={onHasRestrictionsToggle}
                  className={`w-full min-h-[68px] px-4 py-3.5 rounded-2xl border-2 flex items-center justify-between gap-3 text-left transition active:scale-[0.99] cursor-pointer ${
                    hasRestrictions
                      ? 'border-[#D95400] bg-[#FFF7F1]'
                      : 'border-[#E4DFD4] bg-[#F6F4EF] hover:border-[#CFC8B8]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[15px] font-bold text-[#181816] leading-snug">
                      Есть аллергии или что убрать из рациона?
                    </div>
                    <div className="text-[13px] text-[#5F5C55] mt-0.5">
                      {hasRestrictions
                        ? excludedTags.length > 0
                          ? `Отмечено ограничений: ${excludedTags.length}`
                          : 'Выберите продукты ниже — уберём их из списка'
                        : 'Нет ограничений — подходит всё'}
                    </div>
                  </div>
                  <span
                    className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center shrink-0 ${
                      hasRestrictions
                        ? 'bg-[#D95400] justify-end'
                        : 'bg-[#C9C3B8] justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {hasRestrictions && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pt-1 space-y-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h2 className="font-display text-[19px] sm:text-[21px] font-bold text-[#181816] leading-tight">
                              Аллергии и ограничения
                            </h2>
                            <p className="text-[13px] text-[#5F5C55] mt-0.5">
                              Отметь всё, что не должно попасть в меню. Список длинный — листай.
                            </p>
                          </div>
                          {excludedTags.length > 0 && (
                            <button
                              type="button"
                              onClick={onClearExcludedTags}
                              className="text-[12px] font-semibold text-[#D95400] hover:text-[#B64600] whitespace-nowrap shrink-0 mt-1 cursor-pointer"
                            >
                              Сбросить ({excludedTags.length})
                            </button>
                          )}
                        </div>

                        {/* Group: Аллергии */}
                        <div className="space-y-2.5">
                          <div className="text-[13px] font-bold uppercase tracking-wide text-[#8A1C13]">
                            Аллергии
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {ALLERGY_OPTIONS.map((item) => {
                              const active = excludedTags.includes(item.id);
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => onToggleExcludedTag(item.id)}
                                  aria-pressed={active}
                                  className={`min-h-[48px] px-3 py-2 rounded-2xl border-2 text-left flex items-center gap-2 transition active:scale-[0.97] cursor-pointer ${
                                    active
                                      ? 'border-[#B42318] bg-[#FDF0EE] text-[#8A1C13]'
                                      : 'border-[#E4DFD4] bg-white text-[#181816] hover:border-[#CFC8B8]'
                                  }`}
                                >
                                  <span
                                    aria-hidden="true"
                                    className="text-[18px] leading-none shrink-0"
                                  >
                                    {item.icon}
                                  </span>
                                  <span className="text-[14px] font-semibold leading-tight truncate flex-1 min-w-0">
                                    {item.label}
                                  </span>
                                  {active && (
                                    <Check
                                      className="w-4 h-4 text-[#B42318] shrink-0"
                                      strokeWidth={2.8}
                                    />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Group: Не люблю */}
                        <div className="space-y-2.5">
                          <div className="text-[13px] font-bold uppercase tracking-wide text-[#A35700]">
                            Не люблю
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {DISLIKE_OPTIONS.map((item) => {
                              const active = excludedTags.includes(item.id);
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => onToggleExcludedTag(item.id)}
                                  aria-pressed={active}
                                  className={`min-h-[48px] px-3 py-2 rounded-2xl border-2 text-left flex items-center gap-2 transition active:scale-[0.97] cursor-pointer ${
                                    active
                                      ? 'border-[#D95400] bg-[#FFF0E5] text-[#B64600]'
                                      : 'border-[#E4DFD4] bg-white text-[#181816] hover:border-[#CFC8B8]'
                                  }`}
                                >
                                  <span
                                    aria-hidden="true"
                                    className="text-[18px] leading-none shrink-0"
                                  >
                                    {item.icon}
                                  </span>
                                  <span className="text-[14px] font-semibold leading-tight truncate flex-1 min-w-0">
                                    {item.label}
                                  </span>
                                  {active && (
                                    <Check
                                      className="w-4 h-4 text-[#D95400] shrink-0"
                                      strokeWidth={2.8}
                                    />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
          {step === 5 && (
            <motion.div
              key="wizard-step-5"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 flex flex-col"
            >
              <MealSwipeStep
                people={people}
                store={store}
                budget={budget}
                mealSlots={mealSlots}
                prepDays={prepDays}
                includeVitamins={includeVitamins}
                dietType={dietType}
                hasRestrictions={hasRestrictions}
                excludedTags={excludedTags}
                likedDishIds={likedDishIds}
                dislikedDishIds={dislikedDishIds}
                onSwipePrefsChange={onSwipePrefsChange}
                onOpenMenu={() => onFinishSetup('menu')}
                onOpenList={() => onFinishSetup('list')}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* App-like thumb-zone action bar (fixed on mobile, inline on desktop) */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-[#F6F4EF]/95 backdrop-blur-md border-t border-[#E4DFD4] px-4 py-3 safe-bottom sm:static sm:bg-transparent sm:border-0 sm:p-0 sm:mt-5">
        <div className="max-w-2xl mx-auto flex items-center gap-2.5">
          {step === 1 ? (
            <button
              type="button"
              onClick={() => goToStep(2)}
              className="w-full min-h-[58px] px-6 rounded-2xl bg-[#D95400] hover:bg-[#B64600] text-white text-[17px] font-bold flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(217,84,0,0.25)] transition active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181816]"
            >
              <span>Далее: график и ссобойки</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          ) : step === 2 ? (
            <>
              <button
                type="button"
                onClick={() => goToStep(1)}
                aria-label="Назад к магазину и числу ртов"
                className="min-h-[58px] px-4 rounded-2xl border-2 border-[#E4DFD4] bg-white hover:bg-[#EFECE5] text-[#181816] text-[15px] font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition active:scale-[0.98] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Назад</span>
              </button>
              <button
                type="button"
                onClick={() => goToStep(3)}
                className="flex-1 min-h-[58px] px-5 rounded-2xl bg-[#D95400] hover:bg-[#B64600] text-white text-[17px] font-bold flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(217,84,0,0.25)] transition active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181816]"
              >
                <span>Далее: бюджет</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </>
          ) : step === 3 ? (
            <>
              <button
                type="button"
                onClick={() => goToStep(2)}
                aria-label="Назад к графику и ссобойкам"
                className="min-h-[58px] px-4 rounded-2xl border-2 border-[#E4DFD4] bg-white hover:bg-[#EFECE5] text-[#181816] text-[15px] font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition active:scale-[0.98] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Назад</span>
              </button>
              <button
                type="button"
                onClick={() => goToStep(4)}
                className="flex-1 min-h-[58px] px-5 rounded-2xl bg-[#D95400] hover:bg-[#B64600] text-white text-[17px] font-bold flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(217,84,0,0.25)] transition active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181816]"
              >
                <span>Далее: тип питания</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </>
          ) : step === 4 ? (
            <>
              <button
                type="button"
                onClick={() => goToStep(3)}
                aria-label="Назад к бюджету"
                className="min-h-[58px] px-4 rounded-2xl border-2 border-[#E4DFD4] bg-white hover:bg-[#EFECE5] text-[#181816] text-[15px] font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition active:scale-[0.98] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Назад</span>
              </button>
              <button
                type="button"
                onClick={() => goToStep(5)}
                className="flex-1 min-h-[58px] px-5 rounded-2xl bg-[#D95400] hover:bg-[#B64600] text-white text-[17px] font-bold flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(217,84,0,0.25)] transition active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181816]"
              >
                <span>Далее: выбрать блюда</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => goToStep(4)}
                aria-label="Назад к типу питания"
                className="min-h-[58px] px-4 rounded-2xl border-2 border-[#E4DFD4] bg-white hover:bg-[#EFECE5] text-[#181816] text-[15px] font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition active:scale-[0.98] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Назад</span>
              </button>
              <button
                type="button"
                onClick={() => onFinishSetup('list')}
                className="flex-1 min-h-[58px] px-5 rounded-2xl bg-[#D95400] hover:bg-[#B64600] text-white text-[17px] font-bold flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(217,84,0,0.25)] transition active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181816]"
              >
                <span>Список и меню</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
