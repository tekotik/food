'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import {
  AnimatePresence,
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
  formatMealsCount,
  formatMouths,
  formatRub,
  getOrderedMealSlots,
  getPeopleCount,
  type DietType,
  type MealSlot,
  type PeopleOption,
  type PrepDaysOption,
  type StoreName,
} from '@/lib/baton-data';
import {
  WEEK_DAYS,
  buildAutoWeeklyPlan,
  buildPreferenceSwipeDeck,
  estimateDishCost,
  estimatePlanNutrition,
  findAnyRussianDish,
  getMatchingDishesForSlot,
  summarizeWeeklyPlan,
  type RussianSwipeDish,
} from '@/lib/russian-dishes';

interface MealSwipeStepProps {
  people: PeopleOption;
  store: StoreName;
  budget: number;
  mealSlots: MealSlot[];
  prepDays: PrepDaysOption;
  includeVitamins: boolean;
  dietType: DietType;
  hasRestrictions: boolean;
  excludedTags: string[];
  likedDishIds: string[];
  dislikedDishIds: string[];
  onSwipePrefsChange: (
    likedIds: string[],
    dislikedIds: string[],
    plan: Record<string, Partial<Record<MealSlot, string>>>
  ) => void;
  onOpenMenu: () => void;
  onOpenList: () => void;
}

interface HistoryEntry {
  cardIdx: number;
  dishId: string;
  action: 'like' | 'skip';
}

function SwipeCard({
  dish,
  cost,
  peopleCount,
  batchDays,
  onDecision,
  isTop,
}: {
  dish: RussianSwipeDish;
  cost: number;
  peopleCount: number;
  batchDays: number;
  onDecision: (dir: 'like' | 'skip') => void;
  isTop: boolean;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], [-14, 0, 14]);
  const likeOpacity = useTransform(x, [25, 110], [0, 1]);
  const skipOpacity = useTransform(x, [-110, -25], [1, 0]);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x > 95 || info.velocity.x > 480) {
      onDecision('like');
    } else if (info.offset.x < -95 || info.velocity.x < -480) {
      onDecision('skip');
    }
  };

  const portionsLabel =
    batchDays > 1 && dish.batchFriendly
      ? `${peopleCount * batchDays} порц. впрок`
      : `${peopleCount} порц.`;

  return (
    <motion.div
      style={{ x: isTop ? x : 0, rotate: isTop ? rotate : 0 }}
      drag={isTop ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.8}
      onDragEnd={isTop ? handleDragEnd : undefined}
      initial={isTop ? { scale: 0.96, opacity: 0, y: 14 } : { scale: 0.94, opacity: 0.7 }}
      animate={isTop ? { scale: 1, opacity: 1, y: 0 } : { scale: 0.95, opacity: 0.65, y: 10 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.18 } }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className={`absolute inset-0 rounded-3xl overflow-hidden bg-white border-2 border-[#E4DFD4] shadow-[0_12px_32px_rgba(24,24,22,0.10)] flex flex-col select-none ${
        isTop ? 'z-20 cursor-grab active:cursor-grabbing touch-pan-y' : 'z-10 pointer-events-none'
      }`}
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
        {isTop && (
          <>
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
          </>
        )}

        {/* Top context bar: meal slot category (no days!) + estimated cost */}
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
            <Clock className="w-3.5 h-3.5 text-[#D95400]" />
            {dish.time}
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Users className="w-3.5 h-3.5 text-[#157A3B]" />
            {portionsLabel} ({formatMouths(peopleCount)})
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export default function MealSwipeStep({
  people,
  store,
  budget,
  mealSlots,
  prepDays,
  includeVitamins,
  dietType,
  hasRestrictions,
  excludedTags,
  likedDishIds,
  dislikedDishIds,
  onSwipePrefsChange,
  onOpenMenu,
  onOpenList,
}: MealSwipeStepProps) {
  const peopleCount = getPeopleCount(people);
  const batchDays = prepDays === '3' ? 3 : prepDays === '2' ? 2 : 1;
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
        people,
        store,
        count
      ),
      lunch: getMatchingDishesForSlot(
        'lunch',
        dietType,
        hasRestrictions,
        excludedTags,
        budget,
        people,
        store,
        count
      ),
      dinner: getMatchingDishesForSlot(
        'dinner',
        dietType,
        hasRestrictions,
        excludedTags,
        budget,
        people,
        store,
        count
      ),
    };
  }, [budget, dietType, excludedTags, hasRestrictions, mealSlots.length, people, store]);

  const deck = useMemo(
    () => buildPreferenceSwipeDeck(mealSlots, poolsBySlot, 12),
    [mealSlots, poolsBySlot]
  );

  const [cardIdx, setCardIdx] = useState(0);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showSummary, setShowSummary] = useState(false);

  const isComplete = showSummary || cardIdx >= deck.length;
  const activeDish = !isComplete ? deck[cardIdx] : null;
  const nextDish = !isComplete && cardIdx + 1 < deck.length ? deck[cardIdx + 1] : null;

  const commitPrefs = (nextLiked: string[], nextDisliked: string[]) => {
    const plan = buildAutoWeeklyPlan(
      mealSlots,
      prepDays,
      new Set(nextLiked),
      new Set(nextDisliked),
      poolsBySlot
    );
    onSwipePrefsChange(nextLiked, nextDisliked, plan);
    return plan;
  };

  const handleDecision = (dir: 'like' | 'skip') => {
    if (!activeDish) return;

    const nextLiked =
      dir === 'like'
        ? Array.from(new Set([...likedDishIds, activeDish.id]))
        : likedDishIds.filter((id) => id !== activeDish.id);
    const nextDisliked =
      dir === 'skip'
        ? Array.from(new Set([...dislikedDishIds, activeDish.id]))
        : dislikedDishIds.filter((id) => id !== activeDish.id);

    setHistory((prev) => [...prev, { cardIdx, dishId: activeDish.id, action: dir }]);
    commitPrefs(nextLiked, nextDisliked);

    const nextIdx = cardIdx + 1;
    setCardIdx(nextIdx);
    if (nextIdx >= deck.length) {
      setShowSummary(true);
    }
  };

  const handleUndo = () => {
    const last = history[history.length - 1];
    if (!last) return;
    setHistory((prev) => prev.slice(0, -1));
    setCardIdx(last.cardIdx);
    setShowSummary(false);
    const nextLiked = likedDishIds.filter((id) => id !== last.dishId);
    const nextDisliked = dislikedDishIds.filter((id) => id !== last.dishId);
    commitPrefs(nextLiked, nextDisliked);
  };

  const handleFinishEarly = () => {
    commitPrefs(likedDishIds, dislikedDishIds);
    setShowSummary(true);
  };

  const handleRestart = () => {
    setCardIdx(0);
    setHistory([]);
    setShowSummary(false);
    commitPrefs([], []);
  };

  const activePlan = useMemo(
    () =>
      buildAutoWeeklyPlan(
        mealSlots,
        prepDays,
        new Set(likedDishIds),
        new Set(dislikedDishIds),
        poolsBySlot
      ),
    [dislikedDishIds, likedDishIds, mealSlots, poolsBySlot, prepDays]
  );

  const summary = useMemo(
    () =>
      summarizeWeeklyPlan(
        activePlan,
        mealSlots,
        people,
        new Set(dislikedDishIds),
        poolsBySlot
      ),
    [activePlan, dislikedDishIds, mealSlots, people, poolsBySlot]
  );

  const nutrition = useMemo(
    () =>
      estimatePlanNutrition(
        activePlan,
        mealSlots,
        people,
        includeVitamins,
        hasRestrictions,
        excludedTags,
        dietType
      ),
    [activePlan, dietType, excludedTags, hasRestrictions, includeVitamins, mealSlots, people]
  );

  if (isComplete) {
    return (
      <div className="flex-1 flex flex-col gap-4">
        {/* Ready banner with explicit meal count check (e.g. 21 из 21) */}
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
              · всего {summary.totalServings} порц. на {formatMouths(peopleCount)}
            </div>
          </div>
        </div>

        {/* Explicit audit of replaced dishes */}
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

        {/* Compact 7-day proof schedule */}
        <div className="rounded-2xl border border-[#E4DFD4] bg-white p-3.5 space-y-2">
          <div className="text-[13px] font-bold text-[#181816]">
            Полная неделя ({summary.filledMealsPerPerson} приёмов на 1 человека)
          </div>
          <div className="divide-y divide-[#EFECE5] max-h-[210px] overflow-y-auto pr-1">
            {WEEK_DAYS.map((d) => (
              <div key={d.id} className="py-2 first:pt-0.5 last:pb-0.5 space-y-0.5">
                <div className="text-[12px] font-bold text-[#D95400]">{d.day}</div>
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
              Примерно в день на 1 человека
            </div>
            <div className="text-[12px] text-[#5F5C55] mt-0.5">
              Чтобы примерно закрывать дневную норму белка и углеводов
            </div>
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2 text-[13px]">
                <span className="font-semibold text-[#181816]">Белки</span>
                <span className="font-bold text-[#D95400] tabular-nums">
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
              Чтобы усилить витамины, добавьте фрукты, ягоды и орехи на шаге «Бюджет».
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <button
            type="button"
            onClick={onOpenList}
            className="flex-1 min-h-[50px] px-4 rounded-2xl bg-[#D95400] hover:bg-[#B64600] text-white text-[15px] font-bold cursor-pointer transition active:scale-[0.98]"
          >
            Список в магазин
          </button>
          <button
            type="button"
            onClick={onOpenMenu}
            className="flex-1 min-h-[50px] px-4 rounded-2xl border-2 border-[#E4DFD4] hover:border-[#D95400] bg-white text-[#181816] text-[15px] font-semibold cursor-pointer transition active:scale-[0.98]"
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
          <span className="text-[13px] font-bold text-[#D95400] whitespace-nowrap shrink-0 tabular-nums">
            {cardIdx + 1} / {deck.length}
          </span>
        </div>
        <p className="text-[13px] text-[#5F5C55] leading-snug">
          Вправо — нравится (включим в рацион). Влево — убрать (заменим другим, без пропусков). Порции считаем на {formatMouths(peopleCount)}.
        </p>
      </div>

      {/* Interactive card progress line */}
      <div className="flex items-center justify-between gap-3 text-[12px] font-semibold">
        <div className="flex-1 h-1.5 rounded-full bg-[#EAE5DA] overflow-hidden">
          <div
            className="h-full bg-[#D95400] rounded-full transition-all duration-200"
            style={{ width: `${Math.round(((cardIdx + 1) / deck.length) * 100)}%` }}
          />
        </div>
        <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
          <span className="text-[#157A3B]">♥ {likedDishIds.length}</span>
          <span className="text-[#B42318]">✕ {dislikedDishIds.length}</span>
        </div>
      </div>

      {/* Interactive card deck */}
      <div className="relative w-full h-[365px] sm:h-[390px] mx-auto">
        {nextDish && (
          <SwipeCard
            key={`bg-${nextDish.id}`}
            dish={nextDish}
            cost={estimateDishCost(nextDish, people, store)}
            peopleCount={peopleCount}
            batchDays={batchDays}
            onDecision={handleDecision}
            isTop={false}
          />
        )}

        <AnimatePresence mode="popLayout">
          {activeDish && (
            <SwipeCard
              key={`top-${activeDish.id}-${cardIdx}`}
              dish={activeDish}
              cost={estimateDishCost(activeDish, people, store)}
              peopleCount={peopleCount}
              batchDays={batchDays}
              onDecision={handleDecision}
              isTop
            />
          )}
        </AnimatePresence>
      </div>

      {/* Big thumb-friendly swipe controls */}
      <div className="flex items-center justify-center gap-3 pt-1">
        <button
          type="button"
          onClick={() => handleDecision('skip')}
          aria-label="Убрать это блюдо"
          className="flex-1 max-w-[148px] min-h-[54px] px-4 rounded-2xl border-2 border-[#F0BFB8] bg-[#FDF0EE] hover:bg-[#FCE3DF] text-[#B42318] text-[15px] font-bold inline-flex items-center justify-center gap-2 transition active:scale-[0.96] cursor-pointer"
        >
          <X className="w-5 h-5" strokeWidth={2.8} />
          <span>Убрать</span>
        </button>

        <button
          type="button"
          onClick={handleUndo}
          disabled={history.length === 0}
          aria-label="Вернуть прошлую карточку"
          className="min-w-[52px] min-h-[54px] rounded-2xl border-2 border-[#E4DFD4] bg-white hover:bg-[#F6F4EF] text-[#5F5C55] disabled:opacity-35 inline-flex items-center justify-center transition active:scale-[0.96] cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => handleDecision('like')}
          aria-label="Нравится это блюдо"
          className="flex-1 max-w-[148px] min-h-[54px] px-4 rounded-2xl border-2 border-[#157A3B] bg-[#157A3B] hover:bg-[#116430] text-white text-[15px] font-bold inline-flex items-center justify-center gap-2 shadow-[0_6px_16px_rgba(21,122,59,0.22)] transition active:scale-[0.96] cursor-pointer"
        >
          <Heart className="w-5 h-5" strokeWidth={2.4} />
          <span>Нравится</span>
        </button>
      </div>

      {/* Quick finish anytime */}
      <button
        type="button"
        onClick={handleFinishEarly}
        className="text-[13px] font-semibold text-[#5F5C55] hover:text-[#D95400] inline-flex items-center justify-center gap-1.5 pt-0.5 cursor-pointer"
      >
        <Sparkles className="w-3.5 h-3.5" />
        <span>Собрать рацион прямо сейчас</span>
      </button>
    </div>
  );
}
