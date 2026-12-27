'use client';

import { useEffect, useMemo, useRef } from 'react';
import Image from 'next/image';
import {
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from 'motion/react';
import {
  Apple,
  Check,
  Clock,
  Heart,
  RotateCcw,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  MEAL_SLOT_LABELS,
  formatMouths,
  formatMouthsBreakdown,
  formatRub,
  getEffectiveEatersFactor,
  getOrderedMealSlots,
  type DietType,
  type EquipmentId,
  type MealSlot,
  type PortionSize,
  type RepeatDaysOption,
  type StoreName,
  type WeekDayId,
} from '@/lib/baton-data';
import {
  WEEK_DAYS,
  buildAutoWeeklyPlan,
  buildPreferenceSwipeDeck,
  estimateDishCost,
  estimatePlanNutrition,
  findAnyRussianDish,
  generateBudgetPlanAndList,
  getMatchingDishesForSlot,
  getSafeDishesForSlot,
  summarizeWeeklyPlan,
  type RussianSwipeDish,
} from '@/lib/russian-dishes';

interface MealSwipeStepProps {
  adults: number;
  childrenCount: number;
  portionSize: PortionSize;
  equipment: EquipmentId[];
  store: StoreName;
  budget: number;
  mealSlots: MealSlot[];
  cookDays: WeekDayId[];
  repeatDays: RepeatDaysOption;
  includeVitamins: boolean;
  includeSalads?: boolean;
  dietType: DietType;
  hasRestrictions: boolean;
  excludedTags: string[];
  customExclusions: string[];
  likedDishIds: string[];
  dislikedDishIds: string[];
  cardIdx: number;
  history: SwipeHistoryEntry[];
  showSummary: boolean;
  onSwipeStateChange: (next: {
    cardIdx: number;
    history: SwipeHistoryEntry[];
    showSummary: boolean;
  }) => void;
  onSwipePrefsChange: (
    likedIds: string[],
    dislikedIds: string[],
    plan: Record<string, Partial<Record<MealSlot, string>>>
  ) => void;
  onOpenMenu: () => void;
  onOpenList: () => void;
  onOpenNow?: () => void;
  onOpenEarned?: () => void;
}

export interface SwipeHistoryEntry {
  cardIdx: number;
  dishId: string;
}

function SwipeCard({
  dish,
  cost,
  mouthsLabel,
  displayMouths,
  batchDays,
  onRate,
}: {
  dish: RussianSwipeDish;
  cost: number;
  mouthsLabel: string;
  displayMouths: number;
  batchDays: number;
  onRate: (dir: 'like' | 'skip') => void;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], [-14, 0, 14]);
  const likeOpacity = useTransform(x, [25, 110], [0, 1]);
  const skipOpacity = useTransform(x, [-110, -25], [1, 0]);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x > 95 || info.velocity.x > 480) {
      onRate('like');
    } else if (info.offset.x < -95 || info.velocity.x < -480) {
      onRate('skip');
    }
  };

  const batchTotal = Math.round(displayMouths * batchDays * 10) / 10;
  const fmtNum = (n: number) => n.toString().replace('.', ',');
  const plural = (n: number) => {
    if (n % 1 !== 0) return 'порции';
    const m10 = n % 10;
    const m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return 'порция';
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'порции';
    return 'порций';
  };
  const portionsLabel =
    batchDays > 1 && dish.batchFriendly
      ? `${fmtNum(batchTotal)} ${plural(batchTotal)} впрок`
      : `${fmtNum(displayMouths)} ${plural(displayMouths)}`;

  return (
    <motion.div
      data-current-dish-id={dish.id}
      style={{ x, rotate }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.8}
      onDragEnd={handleDragEnd}
      initial={{ scale: 0.98, opacity: 0.92, y: 6 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
      data-card="dish"
      data-dish-id={dish.id}
      role="article"
      aria-label={`Блюдо: ${dish.dish}`}
      className="card-dish absolute inset-0 rounded-3xl overflow-hidden bg-white border-2 border-[#E4DFD4] shadow-[0_12px_32px_rgba(24,24,22,0.10)] flex flex-col select-none z-20 cursor-grab active:cursor-grabbing touch-pan-y"
    >
      {/* Photo area */}
      <div className="relative flex-1 min-h-[210px] bg-[#EAE5DA] overflow-hidden">
        <Image
          src={dish.image}
          alt={dish.dish}
          fill
          sizes="(max-width: 640px) 92vw, 480px"
          referrerPolicy="no-referrer"
          draggable={false}
          className="object-cover pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent"
        />

        {/* Swipe stamps */}
        <motion.div
          style={{ opacity: likeOpacity }}
          className="absolute top-4 left-4 px-3.5 py-1.5 rounded-xl border-2 border-[#4ADE80] bg-[#133D22]/90 text-[#8CE0A7] font-display text-[17px] font-extrabold tracking-wide uppercase -rotate-6"
        >
          Нравится
        </motion.div>
        <motion.div
          style={{ opacity: skipOpacity }}
          className="absolute top-4 right-4 px-3.5 py-1.5 rounded-xl border-2 border-[#FCA5A5] bg-[#6E1B12]/90 text-[#FECACA] font-display text-[17px] font-extrabold tracking-wide uppercase rotate-6"
        >
          Убрать
        </motion.div>

        {/* Top context bar */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 pointer-events-none">
          <span className="px-3 py-1 rounded-xl bg-white/95 text-[#181816] text-[12px] font-bold shadow-sm">
            {MEAL_SLOT_LABELS[dish.slot]}
          </span>
          <span className="px-2.5 py-1 rounded-xl bg-[#181816]/80 text-white text-[12px] font-semibold backdrop-blur-sm tabular-nums">
            ≈ {formatRub(cost)}
          </span>
        </div>

        {/* Bottom dish title + macros hint */}
        <div className="absolute bottom-3.5 left-4 right-4 text-white">
          <div className="text-[12px] font-semibold text-white/90 tabular-nums">
            {dish.categoryLabel} · ~{dish.proteinG} г белка · ~{dish.carbsG} г угл.
          </div>
          <h2 className="font-display text-[21px] sm:text-[23px] font-bold leading-tight mt-0.5 drop-shadow">
            {dish.dish}
          </h2>
        </div>
      </div>

      {/* Concise details strip */}
      <div className="p-4 bg-white space-y-2">
        <p className="text-[13px] text-[#5F5C55] leading-snug line-clamp-2">
          {dish.note}
        </p>
        <div className="flex items-center justify-between gap-2 text-[12px] font-semibold text-[#3F3D38] pt-0.5">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Clock className="w-3.5 h-3.5 text-[#B64600]" />
            {dish.time}
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Users className="w-3.5 h-3.5 text-[#157A3B]" />
            {portionsLabel} ({mouthsLabel})
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export default function MealSwipeStep({
  adults,
  childrenCount,
  portionSize,
  equipment,
  store,
  budget,
  mealSlots,
  cookDays,
  repeatDays,
  includeVitamins,
  includeSalads = false,
  dietType,
  hasRestrictions,
  excludedTags,
  customExclusions,
  likedDishIds,
  dislikedDishIds,
  cardIdx,
  history,
  showSummary,
  onSwipeStateChange,
  onSwipePrefsChange,
  onOpenMenu,
  onOpenList,
  onOpenNow,
  onOpenEarned,
}: MealSwipeStepProps) {
  const displayMouths = adults + childrenCount * 0.5;
  const effectiveEaters = getEffectiveEatersFactor(adults, childrenCount, portionSize);
  const mouthsLabel = formatMouthsBreakdown(adults, childrenCount);
  const batchDays = repeatDays;
  const orderedSlots = useMemo(() => getOrderedMealSlots(mealSlots), [mealSlots]);

  const poolsBySlot = useMemo<Record<MealSlot, RussianSwipeDish[]>>(() => {
    const count = Math.max(1, mealSlots.length);
    return {
      breakfast: getMatchingDishesForSlot(
        'breakfast',
        dietType,
        hasRestrictions,
        excludedTags,
        budget,
        effectiveEaters,
        store,
        count,
        customExclusions,
        equipment,
        undefined,
        { includeSalads }
      ),
      lunch: getMatchingDishesForSlot(
        'lunch',
        dietType,
        hasRestrictions,
        excludedTags,
        budget,
        effectiveEaters,
        store,
        count,
        customExclusions,
        equipment,
        undefined,
        { includeSalads }
      ),
      dinner: getMatchingDishesForSlot(
        'dinner',
        dietType,
        hasRestrictions,
        excludedTags,
        budget,
        effectiveEaters,
        store,
        count,
        customExclusions,
        equipment,
        undefined,
        { includeSalads }
      ),
    };
  }, [
    budget,
    customExclusions,
    dietType,
    effectiveEaters,
    equipment,
    excludedTags,
    hasRestrictions,
    includeSalads,
    mealSlots.length,
    store,
  ]);

  const deckPoolsBySlot = useMemo<Record<MealSlot, RussianSwipeDish[]>>(() => {
    return {
      breakfast: getSafeDishesForSlot(
        'breakfast',
        dietType,
        hasRestrictions,
        excludedTags,
        customExclusions,
        equipment
      ),
      lunch: getSafeDishesForSlot(
        'lunch',
        dietType,
        hasRestrictions,
        excludedTags,
        customExclusions,
        equipment
      ),
      dinner: getSafeDishesForSlot(
        'dinner',
        dietType,
        hasRestrictions,
        excludedTags,
        customExclusions,
        equipment
      ),
    };
  }, [customExclusions, dietType, equipment, excludedTags, hasRestrictions]);

  const deck = useMemo(
    () => buildPreferenceSwipeDeck(mealSlots, deckPoolsBySlot, 12),
    [deckPoolsBySlot, mealSlots]
  );

  // Synchronous guard preventing double-decision or off-by-one recording during fast taps/drags
  const lastRatedRef = useRef<{ idx: number; dishId: string } | null>(null);

  const safeCardIdx = deck.length > 0 ? Math.min(cardIdx, deck.length) : 0;
  const isComplete = showSummary || safeCardIdx >= deck.length;
  const currentDish = !isComplete ? deck[safeCardIdx] ?? null : null;
  const hasNextDish = !isComplete && safeCardIdx + 1 < deck.length;

  useEffect(() => {
    lastRatedRef.current = null;
  }, [safeCardIdx, showSummary]);

  const commitPrefs = (nextLiked: string[], nextDisliked: string[]) => {
    const plan = buildAutoWeeklyPlan(
      mealSlots,
      cookDays,
      new Set(nextLiked),
      new Set(nextDisliked),
      poolsBySlot,
      {
        budget,
        people: effectiveEaters,
        store,
        dietType,
        hasRestrictions,
        excludedTags,
        customExclusions,
        equipment,
        includeVitamins,
        includeSalads,
      },
      repeatDays
    );
    onSwipePrefsChange(nextLiked, nextDisliked, plan);
    return plan;
  };

  /** Single unified rating entrypoint bound strictly to `deck[safeCardIdx]` */
  const rate = (dishId: string, dir: 'like' | 'skip') => {
    const targetDish = deck[safeCardIdx];
    if (!targetDish || targetDish.id !== dishId) return;
    if (
      lastRatedRef.current?.idx === safeCardIdx &&
      lastRatedRef.current?.dishId === targetDish.id
    ) {
      return;
    }
    lastRatedRef.current = { idx: safeCardIdx, dishId: targetDish.id };

    const nextLiked =
      dir === 'like'
        ? Array.from(new Set([...likedDishIds, targetDish.id]))
        : likedDishIds.filter((id) => id !== targetDish.id);
    const nextDisliked =
      dir === 'skip'
        ? Array.from(new Set([...dislikedDishIds, targetDish.id]))
        : dislikedDishIds.filter((id) => id !== targetDish.id);

    const nextHistory = [...history, { cardIdx: safeCardIdx, dishId: targetDish.id }];
    commitPrefs(nextLiked, nextDisliked);

    const nextIdx = safeCardIdx + 1;
    onSwipeStateChange({
      cardIdx: nextIdx,
      history: nextHistory,
      showSummary: nextIdx >= deck.length,
    });
  };

  const handleUndo = () => {
    const last = history[history.length - 1];
    if (!last) return;
    lastRatedRef.current = null;
    const nextHistory = history.slice(0, -1);
    const nextLiked = likedDishIds.filter((id) => id !== last.dishId);
    const nextDisliked = dislikedDishIds.filter((id) => id !== last.dishId);
    commitPrefs(nextLiked, nextDisliked);
    onSwipeStateChange({
      cardIdx: last.cardIdx,
      history: nextHistory,
      showSummary: false,
    });
  };

  const handleFinishEarly = () => {
    commitPrefs(likedDishIds, dislikedDishIds);
    onSwipeStateChange({
      cardIdx: safeCardIdx,
      history,
      showSummary: true,
    });
  };

  const handleRestart = () => {
    lastRatedRef.current = null;
    commitPrefs([], []);
    onSwipeStateChange({
      cardIdx: 0,
      history: [],
      showSummary: false,
    });
  };

  const activePlan = useMemo(
    () =>
      buildAutoWeeklyPlan(
        mealSlots,
        cookDays,
        new Set(likedDishIds),
        new Set(dislikedDishIds),
        poolsBySlot,
        {
          budget,
          people: effectiveEaters,
          store,
          dietType,
          hasRestrictions,
          excludedTags,
          customExclusions,
          equipment,
          includeVitamins,
          includeSalads,
        },
        repeatDays
      ),
    [
      budget,
      cookDays,
      customExclusions,
      dietType,
      dislikedDishIds,
      effectiveEaters,
      equipment,
      excludedTags,
      hasRestrictions,
      includeSalads,
      includeVitamins,
      likedDishIds,
      mealSlots,
      poolsBySlot,
      repeatDays,
      store,
    ]
  );

  const summary = useMemo(
    () =>
      summarizeWeeklyPlan(
        activePlan,
        mealSlots,
        displayMouths,
        new Set(dislikedDishIds),
        poolsBySlot
      ),
    [activePlan, dislikedDishIds, displayMouths, mealSlots, poolsBySlot]
  );

  const nutrition = useMemo(
    () =>
      estimatePlanNutrition(
        activePlan,
        mealSlots,
        displayMouths,
        includeVitamins,
        hasRestrictions,
        excludedTags,
        dietType,
        portionSize
      ),
    [
      activePlan,
      dietType,
      displayMouths,
      excludedTags,
      hasRestrictions,
      includeVitamins,
      mealSlots,
      portionSize,
    ]
  );

  if (isComplete) {
    const basketEst = (() => {
      const generated = generateBudgetPlanAndList({
        budget,
        people: effectiveEaters,
        portionSize,
        equipment,
        store,
        dietType,
        hasRestrictions,
        excludedTags,
        customExclusions,
        includeVitamins,
        includeSalads,
        mealSlots,
        cookDays,
        repeatDays,
        likedDishIds,
        dislikedDishIds,
      });
      return generated.actualTotal;
    })();
    const lowEst = Math.round((basketEst * 0.9) / 10) * 10;
    const highEst = Math.round((basketEst * 1.1) / 10) * 10;
    const budgetDiffEst = budget - basketEst;

    return (
      <div className="flex-1 flex flex-col gap-4">
        {/* Prominent top price summary & clear next-step actions */}
        <div className="rounded-3xl bg-[#181816] text-white p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[12px] font-medium text-white/70">
                Ориентир корзины ({store} · запас ±10%)
              </div>
              <div className="font-display text-[30px] sm:text-[34px] font-bold leading-tight tracking-tight tabular-nums mt-0.5">
                {formatRub(lowEst)} – {formatRub(highEst)}
              </div>
              <div className="text-[14px] text-white/80 mt-1 tabular-nums">
                Расчёт: ~{formatRub(basketEst)} ·{' '}
                <span
                  className={
                    budgetDiffEst >= 0
                      ? 'text-[#8CE0A7] font-semibold'
                      : 'text-[#FCA5A5] font-semibold'
                  }
                >
                  {budgetDiffEst >= 0
                    ? `в бюджете (${formatRub(budget)})`
                    : `выше бюджета на ~${formatRub(-budgetDiffEst)}`}
                </span>
              </div>
            </div>
            <span className="w-10 h-10 rounded-xl bg-[#157A3B] text-white flex items-center justify-center shrink-0">
              <Check className="w-5 h-5" strokeWidth={2.8} />
            </span>
          </div>

          <div className="pt-3 border-t border-white/15 space-y-2">
            <div className="text-[13px] font-semibold text-white/80">
              Куда перейти дальше:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onOpenList}
                className="min-h-[54px] px-4 rounded-2xl bg-[#D95400] hover:bg-[#B64600] text-white text-[15px] font-bold cursor-pointer transition active:scale-[0.98]"
              >
                1. Список в магазин
              </button>
              <button
                type="button"
                onClick={onOpenMenu}
                className="min-h-[54px] px-4 rounded-2xl bg-white/15 hover:bg-white/25 text-white text-[15px] font-semibold cursor-pointer transition active:scale-[0.98]"
              >
                2. Меню на 7 дней
              </button>
              {onOpenNow && (
                <button
                  type="button"
                  onClick={onOpenNow}
                  className="min-h-[48px] px-4 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-[14px] font-semibold cursor-pointer transition active:scale-[0.98]"
                >
                  3. Рецепт на сегодня
                </button>
              )}
              {onOpenEarned && (
                <button
                  type="button"
                  onClick={onOpenEarned}
                  className="min-h-[48px] px-4 rounded-2xl bg-[#133D22] hover:bg-[#194F2D] border border-[#2C7A47] text-[#8CE0A7] text-[14px] font-semibold cursor-pointer transition active:scale-[0.98]"
                >
                  4. Копилка экономии
                </button>
              )}
            </div>
            <p className="text-[12px] text-white/65 leading-snug pt-0.5">
              Экономия считается от стартового списка: когда отмечаете Есть дома или выбираете замену дешевле.
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-[#E6F5EB] border border-[#BCE3C8] p-4 flex items-start gap-3">
          <span className="w-9 h-9 rounded-xl bg-[#157A3B] text-white flex items-center justify-center shrink-0">
            <Check className="w-5 h-5" strokeWidth={2.8} />
          </span>
          <div className="min-w-0">
            <div className="font-display text-[19px] font-bold text-[#115C2C] leading-tight tabular-nums">
              Собрано {summary.filledMealsPerPerson} из {summary.totalMealsPerPerson} приёмов пищи
            </div>
            <div className="text-[13px] text-[#285E3B] mt-0.5 leading-snug tabular-nums">
              {orderedSlots
                .map((s) => `${MEAL_SLOT_LABELS[s]}: ${summary.bySlotCount[s]}`)
                .join(' · ')}{' '}
              · всего {summary.totalServings} порц. на {formatMouths(displayMouths)}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#F6F4EF] px-4 py-3 text-[13px] text-[#3F3D38] space-y-2">
          <div className="leading-snug">
            <span className="font-semibold text-[#157A3B]">
              Любимых: {likedDishIds.length}
            </span>
            {dislikedDishIds.length > 0 ? (
              <>
                {' · '}
                <span className="font-semibold text-[#B42318]">
                  Убрано: {dislikedDishIds.length}
                </span>
                {' — все заменены без пропусков приёмов пищи:'}
              </>
            ) : (
              ' — все приёмы пищи на неделю заполнены.'
            )}
          </div>

          {summary.replacements.length > 0 && (
            <ul className="space-y-1 pt-1 border-t border-[#E4DFD4]">
              {summary.replacements.slice(0, 6).map((r, idx) => (
                <li key={`${r.slot}-${idx}`} className="text-[12px] leading-snug">
                  <span className="font-semibold text-[#5F5C55]">
                    {MEAL_SLOT_LABELS[r.slot]}:
                  </span>{' '}
                  <span className="line-through text-[#8C877D]">{r.removedDish}</span>
                  {' → '}
                  <span className="font-semibold text-[#157A3B]">{r.replacedWith}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-[#E4DFD4] bg-white p-3.5 space-y-2">
          <div className="text-[13px] font-bold text-[#181816]">
            Полная неделя ({summary.filledMealsPerPerson} приёмов на 1 человека)
          </div>
          <div className="divide-y divide-[#EFECE5] max-h-[210px] overflow-y-auto pr-1">
            {WEEK_DAYS.map((d) => (
              <div key={d.id} className="py-2 first:pt-0.5 last:pb-0.5 space-y-0.5">
                <div className="text-[12px] font-bold text-[#B64600]">{d.day}</div>
                {orderedSlots.map((slot) => {
                  const dish = findAnyRussianDish(slot, activePlan[d.id]?.[slot]);
                  return (
                    <div key={slot} className="text-[12px] leading-snug flex gap-1.5 min-w-0">
                      <span className="font-medium text-[#5F5C55] shrink-0">
                        {MEAL_SLOT_LABELS[slot]}:
                      </span>
                      <span className="text-[#181816] truncate">
                        {dish?.dish || '—'}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Daily Protein & Carbs norm coverage */}
        <div className="rounded-2xl border border-[#E4DFD4] bg-white p-4 space-y-3.5">
          <div>
            <div className="text-[15px] font-bold text-[#181816]">
              Примерно в день на 1 взрослого человека
            </div>
            <div className="text-[12px] text-[#5F5C55] mt-0.5">
              Чтобы примерно закрывать дневную норму белка и углеводов
            </div>
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2 text-[13px]">
                <span className="font-semibold text-[#181816]">Белки</span>
                <span className="font-bold text-[#B64600] tabular-nums">
                  ~{nutrition.avgProteinG} г из ~{nutrition.proteinNormG} г ({nutrition.proteinPct}%)
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#EFECE5] overflow-hidden">
                <div
                  className="h-full bg-[#D95400] rounded-full transition-all duration-300"
                  style={{ width: `${nutrition.proteinPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2 text-[13px]">
                <span className="font-semibold text-[#181816]">Углеводы</span>
                <span className="font-bold text-[#157A3B] tabular-nums">
                  ~{nutrition.avgCarbsG} г из ~{nutrition.carbsNormG} г ({nutrition.carbsPct}%)
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#EFECE5] overflow-hidden">
                <div
                  className="h-full bg-[#157A3B] rounded-full transition-all duration-300"
                  style={{ width: `${nutrition.carbsPct}%` }}
                />
              </div>
            </div>
          </div>

          {nutrition.proteinBoostHint && (
            <div className="rounded-xl bg-[#FDF2E0] border border-[#F2D194] px-3 py-2 text-[12px] font-semibold text-[#6B3A00] leading-snug">
              {nutrition.proteinBoostHint}
            </div>
          )}
        </div>

        {/* Vitamins covered by weekly plan */}
        <div
          className={`rounded-2xl border p-4 space-y-2.5 ${
            nutrition.extraVitaminsIncluded
              ? 'bg-[#F5FBF6] border-[#BCE3C8]'
              : 'bg-[#F6F4EF] border-[#E4DFD4]'
          }`}
        >
          <div className="flex items-center gap-2">
            <Apple
              className={`w-4 h-4 shrink-0 ${
                nutrition.extraVitaminsIncluded ? 'text-[#157A3B]' : 'text-[#5F5C55]'
              }`}
            />
            <div
              className={`text-[14px] font-bold ${
                nutrition.extraVitaminsIncluded ? 'text-[#115C2C]' : 'text-[#181816]'
              }`}
            >
              {nutrition.extraVitaminsIncluded
                ? 'Какие витамины закрывает этот рацион на неделю'
                : 'Базовые витамины из овощей и круп'}
            </div>
          </div>

          <ul className="space-y-1.5">
            {nutrition.vitamins.map((v) => (
              <li key={v.vitamin} className="text-[13px] leading-snug flex items-start gap-2">
                <Check
                  className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                    nutrition.extraVitaminsIncluded ? 'text-[#157A3B]' : 'text-[#5F5C55]'
                  }`}
                  strokeWidth={2.8}
                />
                <span>
                  <strong className="text-[#181816]">{v.vitamin}</strong>{' '}
                  <span className="text-[#5F5C55]">— {v.source}</span>
                </span>
              </li>
            ))}
          </ul>

          {!nutrition.extraVitaminsIncluded && (
            <p className="text-[12px] text-[#5F5C55] pt-0.5">
              Чтобы усилить витамины, добавьте фрукты, ягоды и орехи на шаге Бюджет.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2.5 pt-1">
          <button
            type="button"
            onClick={onOpenList}
            className="w-full min-h-[58px] px-5 rounded-2xl bg-[#C44800] hover:bg-[#A63D00] text-white text-[17px] font-bold cursor-pointer transition active:scale-[0.98] shadow-[0_8px_20px_rgba(196,72,0,0.22)]"
          >
            Список покупок
          </button>
          <button
            type="button"
            onClick={onOpenMenu}
            className="w-full min-h-[56px] px-5 rounded-2xl border-2 border-[#E4DFD4] hover:border-[#D95400] bg-white text-[#181816] text-[16px] font-semibold cursor-pointer transition active:scale-[0.98]"
          >
            Меню на 7 дней
          </button>
        </div>

        <button
          type="button"
          onClick={handleRestart}
          className="text-[13px] font-semibold text-[#5F5C55] hover:text-[#181816] inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Пройти карточки заново</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col gap-4">
      <div className="space-y-1">
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="font-display text-[22px] sm:text-[25px] font-bold tracking-tight text-[#181816] leading-tight">
            Что любите есть?
          </h1>
          <span className="text-[13px] font-bold text-[#B64600] whitespace-nowrap shrink-0 tabular-nums">
            {safeCardIdx + 1} / {deck.length}
          </span>
        </div>
        <p className="text-[13px] text-[#5F5C55] leading-snug">
          Вправо — нравится (включим в рацион). Влево — убрать (заменим другим, без пропусков). Порции считаем на {mouthsLabel}.
        </p>
      </div>

      {/* Interactive card progress line */}
      <div className="flex items-center justify-between gap-3 text-[12px] font-semibold">
        <div className="flex-1 h-1.5 rounded-full bg-[#EAE5DA] overflow-hidden">
          <div
            className="h-full bg-[#D95400] rounded-full transition-all duration-200"
            style={{ width: `${Math.round(((safeCardIdx + 1) / deck.length) * 100)}%` }}
          />
        </div>
        <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
          <span className="text-[#157A3B]">♥ {likedDishIds.length}</span>
          <span className="text-[#B42318]">✕ {dislikedDishIds.length}</span>
        </div>
      </div>

      {/* Interactive card deck */}
      <div className="relative w-full max-w-[460px] h-[410px] sm:h-[435px] mx-auto">
        {hasNextDish && (
          <div
            aria-hidden="true"
            className="absolute inset-x-3 -bottom-2 top-3 rounded-3xl bg-[#FAF8F4] border-2 border-[#E4DFD4] shadow-[0_6px_18px_rgba(24,24,22,0.06)] z-10 pointer-events-none"
          />
        )}

        {currentDish && (
          <SwipeCard
            key={currentDish.id}
            dish={currentDish}
            cost={estimateDishCost(currentDish, effectiveEaters, store)}
            mouthsLabel={mouthsLabel}
            displayMouths={displayMouths}
            batchDays={batchDays}
            onRate={(dir) => rate(currentDish.id, dir)}
          />
        )}
      </div>

      {/* Big full-width senior-friendly swipe controls strictly bound to currentDish */}
      <div className="flex items-center gap-2.5 pt-1">
        <button
          type="button"
          disabled={!currentDish}
          aria-disabled={!currentDish}
          onClick={() => currentDish && rate(currentDish.id, 'skip')}
          aria-label={currentDish ? `Убрать: ${currentDish.dish}` : 'Убрать это блюдо'}
          className="flex-1 min-h-[56px] px-4 rounded-2xl border-2 border-[#F0BFB8] bg-[#FDF0EE] hover:bg-[#FCE3DF] text-[#B42318] text-[16px] font-bold inline-flex items-center justify-center gap-2 transition active:scale-[0.96] cursor-pointer"
        >
          <X className="w-5 h-5 shrink-0" strokeWidth={2.8} />
          <span>Убрать</span>
        </button>

        <button
          type="button"
          onClick={handleUndo}
          disabled={history.length === 0}
          aria-disabled={history.length === 0}
          aria-label="Вернуть прошлую карточку"
          className="min-w-[54px] min-h-[56px] rounded-2xl border-2 border-[#E4DFD4] bg-white hover:bg-[#F6F4EF] text-[#5F5C55] disabled:opacity-35 inline-flex items-center justify-center transition active:scale-[0.96] cursor-pointer shrink-0"
        >
          <RotateCcw className="w-5 h-5" />
        </button>

        <button
          type="button"
          disabled={!currentDish}
          aria-disabled={!currentDish}
          onClick={() => currentDish && rate(currentDish.id, 'like')}
          aria-label={currentDish ? `Нравится: ${currentDish.dish}` : 'Нравится это блюдо'}
          className="flex-1 min-h-[56px] px-4 rounded-2xl border-2 border-[#157A3B] bg-[#157A3B] hover:bg-[#116430] text-white text-[16px] font-bold inline-flex items-center justify-center gap-2 shadow-[0_6px_16px_rgba(21,122,59,0.22)] transition active:scale-[0.96] cursor-pointer"
        >
          <Heart className="w-5 h-5 shrink-0" strokeWidth={2.4} />
          <span>Нравится</span>
        </button>
      </div>

      <button
        type="button"
        onClick={handleFinishEarly}
        className="text-[13px] font-semibold text-[#5F5C55] hover:text-[#B64600] inline-flex items-center justify-center gap-1.5 pt-0.5 cursor-pointer"
      >
        <Sparkles className="w-3.5 h-3.5" />
        <span>Собрать рацион прямо сейчас</span>
      </button>
    </div>
  );
}
