'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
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
  X,
} from 'lucide-react';
import StoreBadge from '@/components/StoreBadge';
import MealSwipeStep, { type SwipeHistoryEntry } from '@/components/MealSwipeStep';
import {
  ALLERGY_OPTIONS,
  COOK_SCHEDULE_PRESETS,
  DIET_OPTIONS,
  DISLIKE_OPTIONS,
  EQUIPMENT_OPTIONS,
  PORTION_SIZE_OPTIONS,
  STORE_LIST,
  STORE_MULTIPLIERS,
  VITAMIN_ITEMS,
  WEEK_DAY_META,
  findMatchingCookPreset,
  formatMealSlots,
  formatMealsCount,
  formatMouths,
  formatMouthsBreakdown,
  formatRub,
  getBudgetBounds,
  getBudgetInsight,
  getCookScheduleLabel,
  getEffectiveEatersFactor,
  getDietLabel,
  getItemPriceForStore,
  getMealsMultiplier,
  getVitaminReserve,
  getWeekFreshnessSchedule,
  type DietType,
  type EquipmentId,
  type MealSlot,
  type PeopleOption,
  type PortionSize,
  type RepeatDaysOption,
  type StoreName,
  type WeekDayId,
} from '@/lib/baton-data';
import { generateBudgetPlanAndList } from '@/lib/russian-dishes';

interface SetupWizardViewProps {
  step: 1 | 2 | 3 | 4 | 5;
  maxReachedStep: 1 | 2 | 3 | 4 | 5;
  onStepChange: (step: 1 | 2 | 3 | 4 | 5) => void;
  people: PeopleOption;
  adults: number;
  childrenCount: number;
  portionSize: PortionSize;
  equipment: EquipmentId[];
  mealSlots: MealSlot[];
  cookDays: WeekDayId[];
  repeatDays: RepeatDaysOption;
  lunchbox: boolean;
  lunchboxCount: number;
  store: StoreName;
  budget: number;
  includeVitamins: boolean;
  autoAdjustEconomy: boolean;
  dietType: DietType;
  hasRestrictions: boolean;
  excludedTags: string[];
  customExclusions: string[];
  likedDishIds: string[];
  dislikedDishIds: string[];
  swipeCardIdx: number;
  swipeHistory: SwipeHistoryEntry[];
  swipeCompleted: boolean;
  onSwipeStateChange: (next: {
    cardIdx: number;
    history: SwipeHistoryEntry[];
    showSummary: boolean;
  }) => void;
  onValidationError: (msg: string) => void;
  onAutoAdvanceToast?: (msg: string) => void;
  onAdultsChange: (adults: number) => void;
  onChildrenChange: (childrenCount: number) => void;
  onPortionSizeChange: (size: PortionSize) => void;
  onToggleEquipment: (eq: EquipmentId) => void;
  onToggleMealSlot: (slot: MealSlot) => void;
  onToggleCookDay: (dayId: WeekDayId) => void;
  onRepeatDaysChange: (r: RepeatDaysOption) => void;
  onApplyCookPreset: (cookDays: WeekDayId[], repeatDays: RepeatDaysOption) => void;
  onLunchboxToggle: () => void;
  onLunchboxCountChange: (count: number) => void;
  onStoreChange: (s: StoreName) => void;
  onBudgetChange: (b: number) => void;
  onEnableAutoAdjustImmediately: () => void;
  onVitaminsToggle: () => void;
  onDietTypeChange: (diet: DietType) => void;
  onHasRestrictionsToggle: () => void;
  onToggleExcludedTag: (tagId: string) => void;
  onClearExcludedTags: () => void;
  onAddCustomExclusion: (term: string) => void;
  onRemoveCustomExclusion: (term: string) => void;
  onSwipePrefsChange: (
    likedIds: string[],
    dislikedIds: string[],
    plan: Record<string, Partial<Record<MealSlot, string>>>
  ) => void;
  onOpenCustomBudget: () => void;
  onFinishSetup: (targetView?: 'ready' | 'list' | 'menu' | 'now' | 'earned') => void;
}

const ADULT_OPTIONS = [1, 2, 3, 4, 5, 6];
const CHILD_COUNT_OPTIONS = [1, 2, 3, 4, 5];
const REPEAT_DAY_OPTIONS: { value: RepeatDaysOption; label: string }[] = [
  { value: 1, label: '1 день' },
  { value: 2, label: '2 дня' },
  { value: 3, label: '3 дня' },
];

const MEAL_SLOT_OPTIONS: { value: MealSlot; title: string; subtitle: string }[] = [
  { value: 'breakfast', title: 'Завтрак', subtitle: 'каши, яйца, бутерброды' },
  { value: 'lunch', title: 'Обед', subtitle: 'суп или горячее с гарниром' },
  { value: 'dinner', title: 'Ужин', subtitle: 'сытное домашнее блюдо' },
];

const STEP_META: { id: 1 | 2 | 3 | 4 | 5; short: string; label: string; heading: string }[] = [
  { id: 1, short: '1', label: '1. Люди', heading: 'Люди и магазин' },
  { id: 2, short: '2', label: '2. График', heading: 'График готовки' },
  { id: 3, short: '3', label: '3. Бюджет', heading: 'Бюджет' },
  { id: 4, short: '4', label: '4. Диета', heading: 'Питание и техника' },
  { id: 5, short: '5', label: '5. Блюда', heading: 'Выбор блюд' },
];

export default function SetupWizardView({
  step,
  maxReachedStep,
  onStepChange,
  adults,
  childrenCount,
  portionSize,
  equipment,
  mealSlots,
  cookDays,
  repeatDays,
  lunchbox,
  lunchboxCount,
  store,
  budget,
  includeVitamins,
  autoAdjustEconomy,
  dietType,
  hasRestrictions,
  excludedTags,
  customExclusions,
  likedDishIds,
  dislikedDishIds,
  swipeCardIdx,
  swipeHistory,
  swipeCompleted,
  onSwipeStateChange,
  onValidationError,
  onAutoAdvanceToast,
  onAdultsChange,
  onChildrenChange,
  onPortionSizeChange,
  onToggleEquipment,
  onToggleMealSlot,
  onToggleCookDay,
  onRepeatDaysChange,
  onApplyCookPreset,
  onLunchboxToggle,
  onLunchboxCountChange,
  onStoreChange,
  onBudgetChange,
  onEnableAutoAdjustImmediately,
  onVitaminsToggle,
  onDietTypeChange,
  onHasRestrictionsToggle,
  onToggleExcludedTag,
  onClearExcludedTags,
  onAddCustomExclusion,
  onRemoveCustomExclusion,
  onSwipePrefsChange,
  onOpenCustomBudget,
  onFinishSetup,
}: SetupWizardViewProps) {
  const [customInput, setCustomInput] = useState('');
  const [equipmentTouched, setEquipmentTouched] = useState(false);
  const [equipmentWarning, setEquipmentWarning] = useState<string | null>(null);
  const [mealSlotWarning, setMealSlotWarning] = useState<string | null>(null);
  const autoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mealSlotsCountRef = useRef(mealSlots.length);
  const lastSliderBudgetRef = useRef<number | null>(null);

  useEffect(() => {
    mealSlotsCountRef.current = mealSlots.length;
  }, [mealSlots.length]);

  useEffect(() => {
    lastSliderBudgetRef.current = budget;
  }, [budget]);

  const clearAutoAdvance = useCallback(() => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    clearAutoAdvance();
  }, [step, clearAutoAdvance]);

  useEffect(() => {
    return () => clearAutoAdvance();
  }, [clearAutoAdvance]);

  const goToStep = useCallback(
    (next: 1 | 2 | 3 | 4 | 5) => {
      clearAutoAdvance();
      if (step === 2 && next > 2 && mealSlotsCountRef.current === 0) {
        onValidationError('Оставьте хотя бы один приём пищи в день');
        return;
      }
      onStepChange(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [clearAutoAdvance, onStepChange, onValidationError, step]
  );

  const scheduleAutoAdvance = useCallback(
    (targetStep: 2 | 5, toastMessage?: string) => {
      clearAutoAdvance();
      if (toastMessage && onAutoAdvanceToast) {
        onAutoAdvanceToast(toastMessage);
      }
      autoAdvanceTimerRef.current = setTimeout(() => {
        autoAdvanceTimerRef.current = null;
        onStepChange(targetStep);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 900);
    },
    [clearAutoAdvance, onAutoAdvanceToast, onStepChange]
  );

  const displayMouths = adults + childrenCount * 0.5;
  const effectiveEaters = getEffectiveEatersFactor(adults, childrenCount, portionSize);
  const mouthsLabel = formatMouthsBreakdown(adults, childrenCount);

  const bounds = getBudgetBounds(effectiveEaters);
  const clamped = Math.min(bounds.max, Math.max(bounds.min, budget));
  const pct = ((clamped - bounds.min) / (bounds.max - bounds.min)) * 100;
  const activeMealsCount = Math.max(1, mealSlots.length);

  const planEst = generateBudgetPlanAndList({
    budget,
    people: effectiveEaters,
    store,
    dietType,
    hasRestrictions,
    excludedTags,
    customExclusions,
    equipment,
    includeVitamins,
    mealSlots,
    cookDays,
    repeatDays,
    likedDishIds,
    dislikedDishIds,
    autoAdjustEconomy,
  });

  const vitaminInfo = getVitaminReserve(
    budget,
    effectiveEaters,
    store,
    activeMealsCount,
    lunchbox ? lunchboxCount : 0,
    planEst.coreTotal
  );

  const freshnessSchedule = getWeekFreshnessSchedule(cookDays, repeatDays);
  const activePreset = findMatchingCookPreset(cookDays, repeatDays);
  const hasChildren = childrenCount > 0;

  const isMiniVitaminFallback =
    planEst.affordableVitaminIds.length === 1 &&
    planEst.affordableVitaminIds[0] === 'vit_apple_mini';
  const canOfferVitamins = planEst.affordableVitaminIds.length > 0;
  const miniVitaminDelta = (() => {
    const miniIds = new Set(planEst.affordableVitaminIds);
    const vitPacks = Math.max(1, Math.ceil(effectiveEaters / 2.5));
    return VITAMIN_ITEMS.filter((v) => miniIds.has(v.id)).reduce(
      (sum, v) =>
        sum +
        getItemPriceForStore(
          { ...v, packsCount: v.id === 'vit_apple_mini' ? 1 : vitPacks },
          store,
          effectiveEaters
        ),
      0
    );
  })();
  const displayedVitaminReserve = canOfferVitamins
    ? vitaminInfo.available && !isMiniVitaminFallback
      ? vitaminInfo.amount
      : miniVitaminDelta
    : 0;

  const estTotal = planEst.actualTotal;
  const low = Math.round((estTotal * 0.9) / 10) * 10;
  const high = Math.round((estTotal * 1.1) / 10) * 10;

  const insight = getBudgetInsight(budget, effectiveEaters, store, activeMealsCount, {
    actualMinTotal: planEst.minTotal,
    actualEstTotal: planEst.standardTotal,
    displayMouths,
    hasVitaminsIncluded: includeVitamins && planEst.affordableVitaminIds.length > 0,
    hasOmega3: planEst.hasOmega3,
  });

  const handleSubmitCustomExclusion = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customInput.trim();
    if (cleaned.length < 2) return;
    onAddCustomExclusion(cleaned);
    setCustomInput('');
  };

  const progressWidth = `${step * 20}%`;
  const currentStepMeta = STEP_META[step - 1];
  const cookDaysShortLabel = WEEK_DAY_META.filter((d) => cookDays.includes(d.id))
    .map((d) => d.shortDay)
    .join(', ');
  const equipmentLabels = EQUIPMENT_OPTIONS.filter((e) => equipment.includes(e.id))
    .map((e) => e.label)
    .join(', ');

  return (
    <section
      aria-label="Пошаговый подбор меню"
      className="min-h-[calc(100dvh-56px)] flex flex-col max-w-2xl mx-auto px-4 sm:px-6 pt-2.5 sm:pt-4 pb-28"
    >
      {/* Ultra-compact step & progress micro-bar without invalid ARIA tablist */}
      <div className="mb-2.5 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <div className="text-[11px] font-semibold text-[#5F5C55] tabular-nums truncate">
            {step}/5 · <span className="text-[#181816]">{currentStepMeta.heading}</span>
          </div>

          <nav className="flex items-center gap-1 shrink-0" aria-label="Шаги настройки">
            {STEP_META.map((item) => {
              const active = step === item.id;
              const reachable = item.id <= maxReachedStep;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!reachable}
                  aria-disabled={!reachable}
                  aria-current={active ? 'step' : undefined}
                  onClick={() => reachable && goToStep(item.id)}
                  title={item.heading}
                  className={`h-5 px-1.5 sm:px-2 rounded-md text-[10px] sm:text-[11px] font-semibold tabular-nums transition whitespace-nowrap ${
                    active
                      ? 'bg-[#181816] text-white cursor-default'
                      : reachable
                        ? 'bg-[#EAE5DA] text-[#5F5C55] hover:text-[#181816] cursor-pointer'
                        : 'bg-[#F0ECE3] text-[#ABA496] cursor-not-allowed'
                  }`}
                >
                  <span className="sm:hidden">{item.short}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="w-full h-[2px] rounded-full bg-[#E4DFD4] overflow-hidden">
          <motion.div
            className="h-full bg-[#D95400] rounded-full"
            initial={false}
            animate={{ width: progressWidth }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>

        {/* Prominent choice summary bar across steps 2–5 */}
        {step >= 2 && (
          <div className="pt-1.5 flex items-center justify-between gap-2 rounded-2xl bg-[#EAE5DA]/85 border border-[#DDD6C7] px-3.5 py-2 text-[13px] sm:text-[14px]">
            <div className="min-w-0 font-semibold text-[#181816] truncate tabular-nums">
              {store} · {formatMouths(displayMouths)} · {formatRub(budget)} · готовка {cookDaysShortLabel}
            </div>
            <button
              type="button"
              onClick={() => goToStep(step === 2 ? 1 : step === 3 ? 2 : 1)}
              className="text-[12px] sm:text-[13px] font-bold text-[#B64600] hover:text-[#8A3500] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Изменить
            </button>
          </div>
        )}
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
              className="flex-1 flex flex-col gap-4"
            >
              {/* Compact mouths selector: adults + children (0.5 mouth) + portion size */}
              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h1 className="font-display text-[17px] sm:text-[19px] font-bold tracking-tight text-[#181816] leading-tight">
                    Выберите число людей
                  </h1>
                  <span className="text-[12px] font-semibold text-[#B64600] whitespace-nowrap shrink-0 tabular-nums">
                    {mouthsLabel}
                  </span>
                </div>

                {/* Adults 1..6 */}
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-[#5F5C55]">Взрослые</div>
                  <div className="grid grid-cols-6 gap-1.5">
                    {ADULT_OPTIONS.map((num) => {
                      const active = adults === num;
                      return (
                        <button
                          key={num}
                          type="button"
                          aria-label={`Взрослых: ${num}`}
                          aria-pressed={active}
                          onClick={() => onAdultsChange(num)}
                          className={`h-8 sm:h-9 px-1 rounded-xl border text-[13px] font-bold whitespace-nowrap transition active:scale-[0.97] cursor-pointer ${
                            active
                              ? 'border-[#D95400] bg-[#FFF0E5] text-[#B64600]'
                              : 'border-[#E4DFD4] bg-white text-[#181816] hover:border-[#CFC8B8]'
                          }`}
                        >
                          {num}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Children compact toggle (off by default); expands 1..5 selector when enabled */}
                <div className="space-y-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={hasChildren}
                    onClick={() => onChildrenChange(hasChildren ? 0 : 1)}
                    className={`w-full min-h-[42px] px-3 py-2 rounded-xl border flex items-center justify-between gap-3 text-left transition cursor-pointer ${
                      hasChildren
                        ? 'border-[#D95400] bg-[#FFF7F1]'
                        : 'border-[#E4DFD4] bg-[#F6F4EF] hover:border-[#CFC8B8]'
                    }`}
                  >
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className="text-[12px] font-bold text-[#181816]">Дети</span>
                      <span className="text-[11px] text-[#5F5C55] truncate tabular-nums">
                        {hasChildren
                          ? `учитываем: ${childrenCount} (по 0,5 человека)`
                          : 'нет · выключено'}
                      </span>
                    </div>
                    <span
                      className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                        hasChildren
                          ? 'bg-[#D95400] justify-end'
                          : 'bg-[#C9C3B8] justify-start'
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {hasChildren && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="space-y-1 pt-0.5">
                          <div className="flex items-baseline justify-between text-[11px] font-semibold text-[#5F5C55]">
                            <span>Сколько детей</span>
                            <span>по 0,5 человека на ребёнка</span>
                          </div>
                          <div className="grid grid-cols-5 gap-1.5">
                            {CHILD_COUNT_OPTIONS.map((num) => {
                              const active = childrenCount === num;
                              return (
                                <button
                                  key={num}
                                  type="button"
                                  aria-label={`Детей: ${num}`}
                                  aria-pressed={active}
                                  onClick={() => onChildrenChange(num)}
                                  className={`h-8 sm:h-9 px-1 rounded-xl border text-[13px] font-bold whitespace-nowrap transition active:scale-[0.97] cursor-pointer ${
                                    active
                                      ? 'border-[#D95400] bg-[#FFF0E5] text-[#B64600]'
                                      : 'border-[#E4DFD4] bg-white text-[#181816] hover:border-[#CFC8B8]'
                                  }`}
                                >
                                  {num}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Portion size */}
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-[#5F5C55]">
                    Размер порций
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {PORTION_SIZE_OPTIONS.map((opt) => {
                      const active = portionSize === opt.id;
                      const desc =
                        opt.id === 'small'
                          ? 'лёгкие'
                          : opt.id === 'large'
                            ? 'сытные'
                            : 'стандарт';
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => onPortionSizeChange(opt.id)}
                          className={`min-h-[46px] px-2 py-1.5 rounded-xl border text-[12px] font-semibold leading-tight transition active:scale-[0.97] cursor-pointer flex flex-col items-center justify-center ${
                            active
                              ? 'border-[#D95400] bg-[#FFF0E5] text-[#B64600]'
                              : 'border-[#E4DFD4] bg-white text-[#181816] hover:border-[#CFC8B8]'
                          }`}
                        >
                          <span>{opt.label}</span>
                          <span className="text-[10.5px] font-normal opacity-80">
                            {desc} {opt.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <hr className="border-[#E4DFD4]" />

              {/* Store selection with proper radiogroup semantics */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-[20px] sm:text-[24px] font-bold tracking-tight text-[#181816] leading-tight">
                    Выберите ваш магазин
                  </h2>
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#B64600] whitespace-nowrap shrink-0">
                    <StoreBadge store={store} size="sm" />
                    <span className="hidden sm:inline">{store}</span>
                  </span>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Выбор магазина"
                  className="grid grid-cols-2 sm:grid-cols-3 gap-2"
                >
                  {STORE_LIST.map((st) => {
                    const active = store === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => {
                          onStoreChange(st);
                          scheduleAutoAdvance(2);
                        }}
                        className={`min-h-[54px] px-3 py-2 rounded-2xl border-2 text-[14px] sm:text-[15px] font-semibold text-left flex items-center gap-2 transition active:scale-[0.98] cursor-pointer ${
                          active
                            ? 'border-[#D95400] bg-[#FFF0E5] text-[#B64600] ring-2 ring-[#D95400]/25'
                            : 'border-[#E4DFD4] bg-white text-[#181816] hover:border-[#CFC8B8]'
                        }`}
                      >
                        <span className="shrink-0">
                          <StoreBadge store={st} size="sm" />
                        </span>
                        <span className="min-w-0 flex-1 leading-tight break-words">{st}</span>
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
              {/* Meal slots: Breakfast, Lunch, Dinner */}
              <div
                className={`space-y-3 transition ${
                  mealSlots.length === 0 || Boolean(mealSlotWarning)
                    ? 'rounded-2xl border-2 border-[#B42318] bg-[#FDF0EE]/55 p-3'
                    : ''
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h1 className="font-display text-[22px] sm:text-[25px] font-bold text-[#181816] leading-tight">
                    Сколько раз в день кушаете
                  </h1>
                  <span
                    className={`text-[13px] font-semibold whitespace-nowrap shrink-0 ${
                      mealSlots.length === 0 ? 'text-[#B42318]' : 'text-[#B64600]'
                    }`}
                  >
                    {formatMealsCount(mealSlots.length)}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {MEAL_SLOT_OPTIONS.map((opt) => {
                    const active = mealSlots.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          if (mealSlots.length <= 1 && active) {
                            clearAutoAdvance();
                            setMealSlotWarning('Оставьте хотя бы один приём пищи в день — иначе меню не соберётся.');
                            return;
                          }
                          setMealSlotWarning(null);
                          onToggleMealSlot(opt.value);
                        }}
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

                {(mealSlots.length === 0 || mealSlotWarning) && (
                  <div
                    role="alert"
                    aria-live="assertive"
                    className="rounded-xl bg-[#FDF0EE] border-2 border-[#B42318] px-3.5 py-3 flex items-start gap-2 text-[14px] font-bold text-[#B42318] leading-snug"
                  >
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <span>{mealSlotWarning || 'Оставьте хотя бы один приём пищи в день — иначе меню не соберётся.'}</span>
                  </div>
                )}
              </div>

              {/* Repeats (1/2/3) + Cook days (Mon-Sun) + Quick presets + Freshness preview */}
              <div className="space-y-4">
                {/* Repeat frequency */}
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="text-[15px] font-semibold text-[#181816]">
                      Повторы блюд
                    </div>
                    <div className="text-[12px] text-[#5F5C55]">
                      сколько дней подряд едим одно блюдо
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {REPEAT_DAY_OPTIONS.map((opt) => {
                      const active = repeatDays === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => onRepeatDaysChange(opt.value)}
                          className={`min-h-[44px] px-2 rounded-xl border-2 text-[14px] font-bold whitespace-nowrap transition active:scale-[0.98] cursor-pointer ${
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

                {/* Cooking days & quick presets */}
                <div className="space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="text-[15px] font-semibold text-[#181816]">
                      В какие дни готовите
                    </div>
                    <div className="text-[12px] text-[#5F5C55] tabular-nums">
                      готовим впрок: {cookDays.length} дн.
                    </div>
                  </div>

                  {/* Quick presets */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {COOK_SCHEDULE_PRESETS.map((preset) => {
                      const active = activePreset?.id === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            clearAutoAdvance();
                            if (mealSlots.length === 0) {
                              onValidationError('Оставьте хотя бы один приём пищи в день');
                              return;
                            }
                            onApplyCookPreset(preset.cookDays, preset.repeatDays);
                          }}
                          className={`min-h-[48px] px-2.5 py-2 rounded-xl border text-left transition active:scale-[0.98] cursor-pointer ${
                            active
                              ? 'border-[#D95400] bg-[#FFF0E5]'
                              : 'border-[#E4DFD4] bg-[#FAF8F4] hover:border-[#CFC8B8]'
                          }`}
                        >
                          <div
                            className={`text-[12px] font-bold leading-tight ${
                              active ? 'text-[#B64600]' : 'text-[#181816]'
                            }`}
                          >
                            {preset.title}
                          </div>
                          <div className="text-[11px] text-[#5F5C55] leading-tight mt-0.5">
                            {preset.hint}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[12px] text-[#5F5C55] leading-snug bg-[#FAF8F4] rounded-xl px-3 py-2 border border-[#EAE5DA]">
                    {activePreset?.id === 'daily'
                      ? 'Каждый день свежей: готовите каждый вечер по 1 порции — минимум хранения, но больше времени у плиты.'
                      : activePreset?.id === 'every2'
                        ? 'На 2 дня: готовите 3 раза в неделю — баланс между свежестью и экономией времени.'
                        : activePreset?.id === 'every3'
                          ? 'На 3 дня: готовите 2 раза в неделю — удобно разогревать и брать контейнеры с собой.'
                          : activePreset?.id === 'weekly'
                            ? '1 раз в неделю: готовите всё заранее на 7 дней — минимум готовки в будни.'
                            : `Свой график: готовите ${cookDays.length} дн. в неделю, одно блюдо едите ${repeatDays} дн. подряд.`}
                  </p>

                  {/* Weekday multi-select toggles Mon..Sun */}
                  <div
                    role="group"
                    aria-label="Дни недели для готовки"
                    className="grid grid-cols-7 gap-1 sm:gap-1.5"
                  >
                    {WEEK_DAY_META.map((d) => {
                      const active = cookDays.includes(d.id);
                      return (
                        <button
                          key={d.id}
                          type="button"
                          aria-label={d.day}
                          aria-pressed={active}
                          onClick={() => onToggleCookDay(d.id)}
                          className={`min-h-[44px] px-1 rounded-xl border-2 text-[13px] font-bold whitespace-nowrap transition active:scale-[0.96] cursor-pointer ${
                            active
                              ? 'border-[#D95400] bg-[#D95400] text-white shadow-sm'
                              : 'border-[#E4DFD4] bg-white text-[#181816] hover:border-[#CFC8B8]'
                          }`}
                        >
                          {d.shortDay}
                        </button>
                      );
                    })}
                  </div>

                  {/* Live Freshness Schedule preview */}
                  <div className="rounded-2xl bg-[#F6F4EF] border border-[#E4DFD4] p-2.5 sm:p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[12px]">
                      <span className="font-semibold text-[#181816]">
                        Расписание свежести
                      </span>
                      <span className="text-[#5F5C55] text-[11px] tabular-nums">
                        🔥 готовка · 🌿 свежее · ❄️ замор.
                      </span>
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                      {freshnessSchedule.map((item) => {
                        const isCook = item.status === 'cook';
                        const isFresh = item.status === 'fresh';
                        return (
                          <div
                            key={item.dayId}
                            className={`rounded-xl px-0.5 py-1.5 text-center border flex flex-col items-center justify-center gap-0.5 ${
                              isCook
                                ? 'bg-[#FFF0E5] border-[#F2C3A3] text-[#9A3A00]'
                                : isFresh
                                  ? 'bg-[#E6F5EB] border-[#BCE3C8] text-[#115C2C]'
                                  : 'bg-[#EEF4FB] border-[#C9DDF4] text-[#1D4E89]'
                            }`}
                          >
                            <span className="text-[11px] font-bold tabular-nums leading-none">
                              {item.shortDay}
                            </span>
                            <span aria-hidden="true" className="text-[13px] leading-none my-0.5">
                              {isCook ? '🔥' : isFresh ? '🌿' : '❄️'}
                            </span>
                            <span className="text-[8px] sm:text-[9.5px] font-extrabold tracking-tight leading-none whitespace-nowrap">
                              {isCook ? 'ГОТОВЛЮ' : isFresh ? 'СВЕЖЕЕ' : 'ЗАМОР.'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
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
                        Будут ли ссобойки (контейнеры с собой)
                      </div>
                      <div className="text-[13px] text-[#5F5C55]">
                        {lunchbox
                          ? 'Да, посчитаем контейнеры на работу или учёбу'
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
                        disabled={lunchboxCount <= 1}
                        aria-disabled={lunchboxCount <= 1}
                        onClick={() =>
                          onLunchboxCountChange(Math.max(1, lunchboxCount - 1))
                        }
                        aria-label="Уменьшить количество ссобоек"
                        className="min-w-[46px] min-h-[46px] rounded-xl bg-white border border-[#C6DEC9] hover:border-[#157A3B] flex items-center justify-center text-[#181816] active:scale-[0.96] transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="min-w-[54px] text-center font-display text-[19px] font-bold text-[#115C2C] tabular-nums">
                        {lunchboxCount} шт
                      </span>
                      <button
                        type="button"
                        disabled={lunchboxCount >= 10}
                        aria-disabled={lunchboxCount >= 10}
                        onClick={() =>
                          onLunchboxCountChange(Math.min(10, lunchboxCount + 1))
                        }
                        aria-label="Увеличить количество ссобоек"
                        className="min-w-[46px] min-h-[46px] rounded-xl bg-white border border-[#C6DEC9] hover:border-[#157A3B] flex items-center justify-center text-[#181816] active:scale-[0.96] transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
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
                    <span className="font-display text-[42px] sm:text-[50px] font-bold leading-none tracking-tight text-[#C44800] tabular-nums">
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
                    ≈ {formatRub(insight.perPerson)} на человека · ~{formatRub(insight.perDay)} в день
                  </div>
                  <div
                    className={`mt-2 mx-auto max-w-md rounded-xl px-3 py-1.5 text-[12px] font-medium leading-snug border ${
                      insight.tone === 'red'
                        ? 'bg-[#FDF0EE] border-[#F0BFB8] text-[#8A1C13]'
                        : insight.tone === 'amber'
                          ? 'bg-[#FDF2E0] border-[#F2D194] text-[#7A4300]'
                          : 'bg-[#E6F5EB] border-[#BCE3C8] text-[#115C2C]'
                    }`}
                  >
                    {insight.nutrientsShort}
                  </div>
                </div>

                <div>
                  <input
                    type="range"
                    min={bounds.min}
                    max={bounds.max}
                    step={250}
                    value={clamped}
                    onInput={(e) => {
                      const val = Number((e.target as HTMLInputElement).value);
                      const next = Math.min(bounds.max, Math.max(bounds.min, Math.round(val / 250) * 250));
                      if (lastSliderBudgetRef.current !== next) {
                        lastSliderBudgetRef.current = next;
                        onBudgetChange(next);
                      }
                    }}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      const next = Math.min(bounds.max, Math.max(bounds.min, Math.round(val / 250) * 250));
                      if (lastSliderBudgetRef.current !== next) {
                        lastSliderBudgetRef.current = next;
                        onBudgetChange(next);
                      }
                    }}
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

                {/* 4 budget tier level cards (no ruble preset buttons) */}
                {(() => {
                  const tierMealMult = Math.max(0.58, getMealsMultiplier(activeMealsCount));
                  const storeMult = Math.max(0.88, STORE_MULTIPLIERS[store] || 1);
                  const tierScale = effectiveEaters * tierMealMult * storeMult;
                  const clampTier = (perPerson: number) =>
                    Math.min(
                      bounds.max,
                      Math.max(bounds.min, Math.round((perPerson * tierScale) / 250) * 250)
                    );
                  const activeTierId =
                    insight.tier === 'Премиум'
                      ? 'premium'
                      : insight.tier === 'Фермерский'
                        ? 'farmer'
                        : insight.tier === 'Комфортный' || insight.tier === 'Баланс' || insight.tier === 'Комфортно с запасом'
                          ? 'comfort'
                          : 'modest';
                  const tierCards: {
                    id: 'modest' | 'comfort' | 'farmer' | 'premium';
                    title: string;
                    hint: string;
                    targetBudget: number;
                  }[] = [
                    {
                      id: 'modest',
                      title: 'Скромный',
                      hint: 'крупы, овощи, курица',
                      targetBudget: clampTier(2550),
                    },
                    {
                      id: 'comfort',
                      title: 'Комфортный',
                      hint: 'рыба, сыр, фрукты',
                      targetBudget: clampTier(3750),
                    },
                    {
                      id: 'farmer',
                      title: 'Фермерский',
                      hint: 'птица, яйца С0, сметана',
                      targetBudget: clampTier(5000),
                    },
                    {
                      id: 'premium',
                      title: 'Премиум',
                      hint: 'полная свобода выбора',
                      targetBudget: clampTier(9000),
                    },
                  ];
                  return (
                    <div
                      role="radiogroup"
                      aria-label="Уровень бюджета"
                      className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                    >
                      {tierCards.map((card) => {
                        const active = activeTierId === card.id;
                        return (
                          <button
                            key={card.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => {
                              lastSliderBudgetRef.current = card.targetBudget;
                              onBudgetChange(card.targetBudget);
                            }}
                            className={`min-h-[60px] px-2.5 py-2 rounded-2xl border-2 text-left flex flex-col justify-center gap-0.5 transition active:scale-[0.98] cursor-pointer ${
                              active
                                ? 'border-[#D95400] bg-[#FFF0E5] text-[#B64600]'
                                : 'border-[#E4DFD4] bg-white text-[#181816] hover:border-[#CFC8B8]'
                            }`}
                          >
                            <span className="text-[13.5px] font-bold leading-tight">
                              {card.title}
                            </span>
                            <span
                              className={`text-[11px] leading-tight ${
                                active ? 'text-[#8A3500]' : 'text-[#5F5C55]'
                              }`}
                            >
                              {card.hint}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}

                {/* Live estimate summary with FIX-03.1 explicit warning + quick actions */}
                {(() => {
                  const isOverBudget = budget < low;
                  const isNearBudget = !isOverBudget && high > budget;
                  const suggestedBudget = Math.min(
                    bounds.max,
                    Math.max(bounds.min, Math.ceil(low / 250) * 250)
                  );
                  return (
                    <div
                      className={`rounded-2xl px-4 py-3.5 border space-y-2.5 ${
                        isOverBudget
                          ? 'bg-[#FDF0EE] border-[#F0BFB8]'
                          : isNearBudget
                            ? 'bg-[#FDF2E0] border-[#F2D194]'
                            : 'bg-[#F6F4EF] border-transparent'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div
                            className={`text-[12px] font-medium ${
                              isOverBudget
                                ? 'text-[#8A1C13]'
                                : isNearBudget
                                  ? 'text-[#6B3A00]'
                                  : 'text-[#5F5C55]'
                            }`}
                          >
                            {store} · {getCookScheduleLabel(cookDays, repeatDays)}
                            {includeVitamins && planEst.affordableVitaminIds.length > 0 ? ' · + витамины' : ''}
                            {autoAdjustEconomy ? ' · автоподстройка' : ''}
                          </div>
                          <div
                            className={`font-display text-[22px] font-bold tabular-nums leading-tight mt-0.5 ${
                              isOverBudget ? 'text-[#B42318]' : 'text-[#181816]'
                            }`}
                          >
                            {formatRub(low)} – {formatRub(high)}
                          </div>
                        </div>
                        <div
                          className={`text-right text-[12px] shrink-0 ${
                            isOverBudget
                              ? 'text-[#B42318]'
                              : isNearBudget
                                ? 'text-[#A35700]'
                                : 'text-[#5F5C55]'
                          }`}
                        >
                          <div className="font-semibold">7 дней</div>
                          <div>запас ±10%</div>
                        </div>
                      </div>

                      {isOverBudget && (
                        <div className="pt-2 border-t border-[#F0BFB8]/70 space-y-2">
                          <div className="flex items-start gap-2 text-[12px] font-semibold text-[#B42318] leading-snug">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>
                              Бюджета не хватает на базовый набор (~{formatRub(low)}). Поднимите бюджет или включите автоподстройку.
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => onBudgetChange(suggestedBudget)}
                              className="min-h-[36px] px-3 rounded-xl bg-white border border-[#F0BFB8] hover:border-[#B42318] text-[12px] font-bold text-[#8A1C13] cursor-pointer transition"
                            >
                              Поднять бюджет до {formatRub(suggestedBudget)}
                            </button>
                            {!autoAdjustEconomy && (
                              <button
                                type="button"
                                onClick={onEnableAutoAdjustImmediately}
                                className="min-h-[36px] px-3 rounded-xl bg-[#B42318] hover:bg-[#8A1C13] text-[12px] font-bold text-white cursor-pointer transition"
                              >
                                Автоподстройку — сразу
                              </button>
                            )}
                          </div>
                        </div>
                      )}

                      {isNearBudget && (
                        <div className="flex items-start gap-2 pt-1.5 border-t border-[#F2D194]/70 text-[12px] font-semibold text-[#6B3A00] leading-snug">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>
                            Верхняя граница выше бюджета на ~{formatRub(high - budget)} — в списке поможет автоподстройка.
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Honest verdict with realistic product breakdown */}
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

                  {/* Nutrients coverage block */}
                  <div className="pt-3 border-t border-black/10 space-y-1">
                    <div className="flex items-center gap-1.5 text-[13px] font-bold leading-snug">
                      {insight.nutrientsStatus === 'partial' ? (
                        <AlertCircle className="w-4 h-4 shrink-0 text-[#B42318]" />
                      ) : (
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${
                            insight.nutrientsStatus === 'good'
                              ? 'text-[#A35700]'
                              : 'text-[#157A3B]'
                          }`}
                        />
                      )}
                      <span>{insight.nutrientsTitle}</span>
                    </div>
                    <p className="text-[12.5px] opacity-90 leading-snug">
                      {insight.nutrientsText}
                    </p>
                  </div>
                </div>

                {/* Extra vitamins card (always offered; modest budgets suggest a small fruit pack with slight cost increase) */}
                {canOfferVitamins &&
                  (() => {
                    const vitNamesMap: Record<string, string> = {
                      vit_apple_mini: 'яблоки сезонные (600 г)',
                      vit_fruits: 'фрукты',
                      vit_citrus: 'цитрусы',
                      vit_berries: 'ягоды',
                      vit_nuts: 'орехи',
                      vit_honey: 'мёд',
                    };
                    const vitItems = planEst.affordableVitaminIds
                      .map((id) => vitNamesMap[id])
                      .filter(Boolean);
                    const vitList =
                      vitItems.length > 1
                        ? `${vitItems.slice(0, -1).join(', ')} и ${vitItems[vitItems.length - 1]}`
                        : vitItems[0] || 'фрукты';
                    const headlineParts: string[] = [];
                    if (planEst.affordableVitaminIds.includes('vit_honey')) headlineParts.push('мёд');
                    if (planEst.affordableVitaminIds.includes('vit_nuts')) headlineParts.push('орехи');
                    const titleSuffix =
                      vitaminInfo.hasHoneyAndNuts && headlineParts.length > 0
                        ? `на ${headlineParts.join(', ')} и витамины`
                        : 'на витамины';
                    const isModestOffer = !vitaminInfo.available || isMiniVitaminFallback;
                    const cardTitle = isModestOffer
                      ? includeVitamins
                        ? `Минимум витаминов добавлен (+~${formatRub(miniVitaminDelta)})`
                        : `Добавить минимум витаминов (~+${formatRub(miniVitaminDelta)})`
                      : `Бюджета хватает — остаётся ~${formatRub(displayedVitaminReserve)} ${titleSuffix}`;
                    const cardSub = isModestOffer
                      ? includeVitamins
                        ? `В списке: ${vitList} · цена выросла совсем немного`
                        : `Даже при скромном питании стоит взять хотя бы фрукты: ${vitList}`
                      : includeVitamins
                        ? `Добавили в список: ${vitList}`
                        : `Не забудьте включить: ${vitList}`;
                    return (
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
                              {cardTitle}
                            </div>
                            <div className="text-[13px] text-[#285E3B] leading-snug mt-0.5">
                              {cardSub}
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
                    );
                  })()}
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
              {/* 1. Тип питания */}
              <div className="space-y-3">
                <div>
                  <h1 className="font-display text-[22px] sm:text-[26px] font-bold tracking-tight text-[#181816] leading-tight">
                    1. Тип питания
                  </h1>
                  <p className="text-[14px] sm:text-[15px] text-[#5F5C55] mt-0.5">
                    Подберём подходящие блюда и список продуктов.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {DIET_OPTIONS.map((opt) => {
                    const active = dietType === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          onDietTypeChange(opt.value);
                          const canAutoAdvance =
                            !hasRestrictions &&
                            excludedTags.length === 0 &&
                            customExclusions.length === 0 &&
                            !equipmentTouched;
                          if (canAutoAdvance) {
                            scheduleAutoAdvance(
                              5,
                              `Выбрано: ${opt.title} — открываем подбор блюд`
                            );
                          } else {
                            clearAutoAdvance();
                          }
                        }}
                        aria-pressed={active}
                        className={`relative min-h-[92px] sm:min-h-[100px] p-2.5 sm:p-3 rounded-2xl border-2 text-center flex flex-col items-center justify-center gap-1 transition active:scale-[0.97] cursor-pointer ${
                          active
                            ? 'border-[#D95400] bg-[#FFF0E5] ring-2 ring-[#D95400]/20'
                            : 'border-[#E4DFD4] bg-white hover:border-[#CFC8B8]'
                        }`}
                      >
                        {active && (
                          <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#D95400] text-white flex items-center justify-center">
                            <Check className="w-2.5 h-2.5" strokeWidth={3} />
                          </span>
                        )}
                        <span aria-hidden="true" className="text-[20px] leading-none">
                          {opt.icon}
                        </span>
                        <div
                          className={`text-[14px] font-bold leading-tight ${
                            active ? 'text-[#B64600]' : 'text-[#181816]'
                          }`}
                        >
                          {opt.title}
                        </div>
                        <div className="text-[11px] text-[#5F5C55] leading-tight line-clamp-2">
                          {opt.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>
                {!hasRestrictions &&
                  excludedTags.length === 0 &&
                  customExclusions.length === 0 &&
                  !equipmentTouched && (
                    <p className="text-[12px] text-[#5F5C55] leading-snug">
                      Если аллергий нет, после выбора режима автоматически откроется подбор блюд.
                    </p>
                  )}
              </div>

              <hr className="border-[#E4DFD4]" />

              {/* 2. Аллергии и что убрать */}
              <div className="space-y-4">
                <div>
                  <h2 className="font-display text-[20px] sm:text-[22px] font-bold text-[#181816] leading-tight">
                    2. Аллергии и что убрать
                  </h2>
                  <p className="text-[14px] text-[#5F5C55] mt-0.5">
                    Если включите или добавите исключение — переход дальше по кнопке Далее.
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={hasRestrictions}
                  onClick={() => {
                    clearAutoAdvance();
                    onHasRestrictionsToggle();
                  }}
                  className={`w-full min-h-[68px] px-4 py-3.5 rounded-2xl border-2 flex items-center justify-between gap-3 text-left transition active:scale-[0.99] cursor-pointer ${
                    hasRestrictions
                      ? 'border-[#D95400] bg-[#FFF7F1]'
                      : 'border-[#E4DFD4] bg-[#F6F4EF] hover:border-[#CFC8B8]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[15px] font-bold text-[#181816] leading-snug">
                      Нужно ли исключить продукты или аллергены?
                    </div>
                    <div className="text-[13px] text-[#5F5C55] mt-0.5">
                      {hasRestrictions
                        ? excludedTags.length > 0
                          ? `Отмечено ограничений: ${excludedTags.length}`
                          : 'Выберите продукты ниже — уберём их из меню и списка'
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
                          <p className="text-[13px] text-[#5F5C55]">
                            Отметьте всё, что не должно попасть в меню.
                          </p>
                          {excludedTags.length > 0 && (
                            <button
                              type="button"
                              onClick={onClearExcludedTags}
                              className="text-[13px] font-semibold text-[#B64600] hover:text-[#8A3500] whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              Сбросить ({excludedTags.length})
                            </button>
                          )}
                        </div>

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
                                  onClick={() => {
                                    clearAutoAdvance();
                                    onToggleExcludedTag(item.id);
                                  }}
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
                                  onClick={() => {
                                    clearAutoAdvance();
                                    onToggleExcludedTag(item.id);
                                  }}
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
                                      className="w-4 h-4 text-[#B64600] shrink-0"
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

                {/* Custom product exclusion input */}
                <div className="space-y-2.5 pt-1">
                  <label
                    htmlFor="custom-exclusion-input"
                    className="block text-[14px] font-bold text-[#181816]"
                  >
                    Свой продукт-исключение
                  </label>
                  <form
                    onSubmit={(e) => {
                      clearAutoAdvance();
                      handleSubmitCustomExclusion(e);
                    }}
                    className="flex gap-2"
                  >
                    <input
                      id="custom-exclusion-input"
                      type="text"
                      value={customInput}
                      onChange={(e) => setCustomInput(e.target.value)}
                      placeholder="Например: молоко, свинина, фасоль"
                      className="flex-1 min-h-[48px] px-3.5 rounded-xl border border-[#CFC8B8] bg-white text-[15px] text-[#181816] focus:border-[#D95400] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={customInput.trim().length < 2}
                      aria-disabled={customInput.trim().length < 2}
                      className="min-h-[48px] px-4 rounded-xl bg-[#181816] hover:bg-[#2A2A27] disabled:opacity-40 text-white text-[14px] font-semibold cursor-pointer transition shrink-0"
                    >
                      Добавить
                    </button>
                  </form>
                  {customExclusions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {customExclusions.map((term) => (
                        <span
                          key={term}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#FDF0EE] border border-[#F0BFB8] text-[13px] font-semibold text-[#8A1C13]"
                        >
                          <span>Без: {term}</span>
                          <button
                            type="button"
                            onClick={() => onRemoveCustomExclusion(term)}
                            aria-label={`Удалить исключение ${term}`}
                            className="hover:text-[#181816] cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <hr className="border-[#E4DFD4]" />

              {/* 3. Чем готовите (below allergies per FIX-D / FIX-E) */}
              <div className="space-y-2.5">
                <div>
                  <h2 className="font-display text-[20px] sm:text-[22px] font-bold text-[#181816] leading-tight">
                    3. Чем готовите
                  </h2>
                  <p className="text-[14px] text-[#5F5C55] mt-0.5 leading-snug">
                    По умолчанию — только плита. Включите духовку, мультиварку и другие, которыми реально пользуетесь.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {EQUIPMENT_OPTIONS.map((eq) => {
                    const active = equipment.includes(eq.id);
                    return (
                      <button
                        key={eq.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          clearAutoAdvance();
                          setEquipmentTouched(true);
                          if (active && equipment.length === 1) {
                            setEquipmentWarning('Оставьте хотя бы один способ готовки');
                            return;
                          }
                          setEquipmentWarning(null);
                          onToggleEquipment(eq.id);
                        }}
                        className={`min-h-[46px] px-3.5 rounded-xl border-2 text-[14px] font-semibold inline-flex items-center gap-1.5 transition active:scale-[0.97] cursor-pointer ${
                          active
                            ? 'border-[#D95400] bg-[#FFF0E5] text-[#B64600]'
                            : 'border-[#E4DFD4] bg-white text-[#3F3D38] hover:border-[#CFC8B8]'
                        }`}
                      >
                        {active && <Check className="w-4 h-4 shrink-0" strokeWidth={2.8} />}
                        <span>{eq.label}</span>
                      </button>
                    );
                  })}
                </div>

                {equipmentWarning && (
                  <div
                    role="alert"
                    className="rounded-xl bg-[#FDF0EE] border border-[#F0BFB8] px-3.5 py-2.5 flex items-center gap-2 text-[14px] font-semibold text-[#B42318]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{equipmentWarning}</span>
                  </div>
                )}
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
              className="flex-1 flex flex-col gap-4"
            >
              {/* Review card before finalizing */}
              <div className="rounded-2xl bg-[#FAF8F4] border border-[#E4DFD4] p-3.5 space-y-2">
                <div className="text-[14px] font-bold text-[#181816]">
                  Проверьте выбор
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[13px]">
                  <div className="flex items-center justify-between gap-2 bg-white rounded-xl px-3 py-2 border border-[#EAE5DA]">
                    <span className="truncate text-[#181816]">
                      <strong>{store}</strong> · {formatMouths(displayMouths)}
                    </span>
                    <button
                      type="button"
                      onClick={() => goToStep(1)}
                      className="text-[12px] font-bold text-[#B64600] hover:text-[#8A3500] shrink-0 cursor-pointer"
                    >
                      Изменить
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2 bg-white rounded-xl px-3 py-2 border border-[#EAE5DA]">
                    <span className="truncate text-[#181816]">
                      <strong>{formatMealSlots(mealSlots)}</strong> · {cookDaysShortLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => goToStep(2)}
                      className="text-[12px] font-bold text-[#B64600] hover:text-[#8A3500] shrink-0 cursor-pointer"
                    >
                      Изменить
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2 bg-white rounded-xl px-3 py-2 border border-[#EAE5DA]">
                    <span className="truncate text-[#181816] tabular-nums">
                      Бюджет: <strong>{formatRub(budget)}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => goToStep(3)}
                      className="text-[12px] font-bold text-[#B64600] hover:text-[#8A3500] shrink-0 cursor-pointer"
                    >
                      Изменить
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2 bg-white rounded-xl px-3 py-2 border border-[#EAE5DA]">
                    <span className="truncate text-[#181816]">
                      <strong>{getDietLabel(dietType)}</strong> · {equipmentLabels}
                    </span>
                    <button
                      type="button"
                      onClick={() => goToStep(4)}
                      className="text-[12px] font-bold text-[#B64600] hover:text-[#8A3500] shrink-0 cursor-pointer"
                    >
                      Изменить
                    </button>
                  </div>
                </div>
              </div>

              <MealSwipeStep
                key={`${dietType}:${hasRestrictions}:${excludedTags.join(',')}:${customExclusions.join(',')}:${equipment.join(',')}:${mealSlots.join(',')}`}
                adults={adults}
                childrenCount={childrenCount}
                portionSize={portionSize}
                equipment={equipment}
                store={store}
                budget={budget}
                mealSlots={mealSlots}
                cookDays={cookDays}
                repeatDays={repeatDays}
                includeVitamins={includeVitamins}
                dietType={dietType}
                hasRestrictions={hasRestrictions}
                excludedTags={excludedTags}
                customExclusions={customExclusions}
                likedDishIds={likedDishIds}
                dislikedDishIds={dislikedDishIds}
                cardIdx={swipeCardIdx}
                history={swipeHistory}
                showSummary={swipeCompleted}
                onSwipeStateChange={onSwipeStateChange}
                onSwipePrefsChange={onSwipePrefsChange}
                onOpenMenu={() => onFinishSetup('menu')}
                onOpenList={() => onFinishSetup('ready')}
                onOpenNow={() => onFinishSetup('now')}
                onOpenEarned={() => onFinishSetup('earned')}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Always-visible sticky thumb-zone action bar on ALL viewports (FIX-D / FIX-G) */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-[#F6F4EF]/95 backdrop-blur-md border-t border-[#E4DFD4] px-4 py-3 safe-bottom">
        <div className="max-w-2xl mx-auto flex items-center gap-2.5">
          {step === 1 ? (
            <button
              type="button"
              onClick={() => goToStep(2)}
              className="w-full min-h-[58px] px-6 rounded-2xl bg-[#C44800] hover:bg-[#A63D00] text-white text-[17px] font-bold flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(196,72,0,0.25)] transition active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181816]"
            >
              <span>Далее: график и ссобойки</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          ) : step === 2 ? (
            <>
              <button
                type="button"
                onClick={() => goToStep(1)}
                aria-label="Назад к магазину и числу людей"
                className="min-h-[58px] px-4 rounded-2xl border-2 border-[#E4DFD4] bg-white hover:bg-[#EFECE5] text-[#181816] text-[15px] font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition active:scale-[0.98] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Назад</span>
              </button>
              <button
                type="button"
                disabled={mealSlots.length === 0}
                aria-disabled={mealSlots.length === 0}
                onClick={() => goToStep(3)}
                className={`flex-1 min-h-[58px] px-5 rounded-2xl text-[17px] font-bold flex items-center justify-center gap-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181816] ${
                  mealSlots.length === 0
                    ? 'bg-[#D5CFC2] text-[#5F5C55] cursor-not-allowed shadow-none'
                    : 'bg-[#C44800] hover:bg-[#A63D00] text-white shadow-[0_8px_20px_rgba(196,72,0,0.25)] active:scale-[0.99] cursor-pointer'
                }`}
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
                className="flex-1 min-h-[58px] px-5 rounded-2xl bg-[#C44800] hover:bg-[#A63D00] text-white text-[17px] font-bold flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(196,72,0,0.25)] transition active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181816]"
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
                disabled={equipment.length === 0}
                aria-disabled={equipment.length === 0}
                onClick={() => goToStep(5)}
                className={`flex-1 min-h-[58px] px-5 rounded-2xl text-[17px] font-bold flex items-center justify-center gap-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181816] ${
                  equipment.length === 0
                    ? 'bg-[#D5CFC2] text-[#5F5C55] cursor-not-allowed shadow-none'
                    : 'bg-[#C44800] hover:bg-[#A63D00] text-white shadow-[0_8px_20px_rgba(196,72,0,0.25)] active:scale-[0.99] cursor-pointer'
                }`}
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
                onClick={() => onFinishSetup('ready')}
                className="flex-1 min-h-[58px] px-5 rounded-2xl bg-[#C44800] hover:bg-[#A63D00] text-white text-[17px] font-bold flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(196,72,0,0.25)] transition active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181816]"
              >
                <span>Показать готовый план</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
