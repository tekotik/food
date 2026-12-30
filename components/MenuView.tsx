'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  Apple,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  ShoppingBasket,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react';
import {
  COOK_SCHEDULE_PRESETS,
  MEAL_SLOT_LABELS,
  findMatchingCookPreset,
  formatDishPortions,
  formatMouths,
  formatMouthsBreakdown,
  formatPreferencesSummary,
  formatRub,
  getCookScheduleLabel,
  getDishBasketMatch,
  getEffectiveEatersFactor,
  getEffectiveMenuDays,
  getItemPriceForStore,
  getOrderedMealSlots,
  type DietType,
  type EquipmentId,
  type FreshnessStatus,
  type MealSlot,
  type MenuDay,
  type PortionSize,
  type RepeatDaysOption,
  type ShoppingItem,
  type StoreName,
  type WeekDayId,
} from '@/lib/baton-data';
import {
  estimatePlanNutrition,
  getOrderedSlotAlternatives,
  getSafeSlotRecipeOption,
} from '@/lib/russian-dishes';

const FRESHNESS_BADGE_MAP: Record<
  FreshnessStatus,
  { icon: string; short: string; badge: string; toneClass: string }
> = {
  cook: {
    icon: '🔥',
    short: 'Готовлю',
    badge: '🔥 ГОТОВЛЮ',
    toneClass: 'text-[#B64600] bg-[#FFF0E5]',
  },
  fresh: {
    icon: '🌿',
    short: 'Свежее',
    badge: '🌿 СВЕЖЕЕ',
    toneClass: 'text-[#115C2C] bg-[#E6F5EB]',
  },
  frozen: {
    icon: '❄️',
    short: 'Замор.',
    badge: '❄️ ЗАМОР.',
    toneClass: 'text-[#1D4ED8] bg-[#EFF6FF]',
  },
};

interface MenuViewProps {
  menuDays: MenuDay[];
  activeDayId: string;
  mealSlots: MealSlot[];
  daySlotDishes: Record<string, Partial<Record<MealSlot, string>>>;
  items: ShoppingItem[];
  cookDays: WeekDayId[];
  repeatDays: RepeatDaysOption;
  lunchbox: boolean;
  includeVitamins: boolean;
  includeSalads?: boolean;
  adults: number;
  childrenCount: number;
  portionSize: PortionSize;
  equipment: EquipmentId[];
  store: StoreName;
  budget: number;
  dietType: DietType;
  hasRestrictions: boolean;
  excludedTags: string[];
  customExclusions: string[];
  likedDishIds?: string[];
  dislikedDishIds?: string[];
  cookedIds: string[];
  showGuideBanner?: boolean;
  onDismissGuide?: () => void;
  onSelectDay: (dayId: string) => void;
  onSelectSlotDish: (dayId: string, slot: MealSlot, dishId: string) => void;
  onApplyCookPreset: (cookDays: WeekDayId[], repeatDays: RepeatDaysOption) => void;
  onLunchboxToggle: () => void;
  onOpenSlotRecipe: (dayId: string, slot: MealSlot) => void;
}

export default function MenuView({
  menuDays,
  activeDayId,
  mealSlots,
  daySlotDishes,
  items,
  cookDays,
  repeatDays,
  lunchbox,
  includeVitamins,
  includeSalads = false,
  adults,
  childrenCount,
  portionSize,
  equipment,
  store,
  budget,
  dietType,
  hasRestrictions,
  excludedTags,
  customExclusions,
  likedDishIds = [],
  dislikedDishIds = [],
  cookedIds,
  showGuideBanner = false,
  onDismissGuide,
  onSelectDay,
  onSelectSlotDish,
  onApplyCookPreset,
  onLunchboxToggle,
  onOpenSlotRecipe,
}: MenuViewProps) {
  const effectiveDays = getEffectiveMenuDays(menuDays, cookDays, repeatDays);
  const matchingPreset = findMatchingCookPreset(cookDays, repeatDays);
  const orderedSlots = getOrderedMealSlots(mealSlots);
  const displayMouths = adults + childrenCount * 0.5;
  const effectiveEaters = getEffectiveEatersFactor(adults, childrenCount, portionSize);
  const dailyCostPerPerson = useMemo(() => {
    const active = items.filter((i) => !i.inHome);
    const remaining = active.filter((i) => !i.checked);
    const pool = remaining.length > 0 ? remaining : active;
    const total = pool.reduce(
      (sum, i) => sum + getItemPriceForStore(i, store, effectiveEaters),
      0
    );
    return Math.round(total / Math.max(0.5, displayMouths * 7));
  }, [displayMouths, effectiveEaters, items, store]);
  const prefsSummary = formatPreferencesSummary(
    dietType,
    hasRestrictions,
    excludedTags,
    customExclusions
  );
  const safePlan = useMemo(() => {
    const res: Record<string, Partial<Record<MealSlot, string>>> = {};
    for (const d of effectiveDays) {
      res[d.id] = {};
      const dMap = daySlotDishes[d.id] || {};
      for (const slot of orderedSlots) {
        const safe = getSafeSlotRecipeOption(
          slot,
          dMap[slot],
          d.id,
          dietType,
          hasRestrictions,
          excludedTags,
          budget,
          effectiveEaters,
          store,
          orderedSlots.length,
          customExclusions,
          equipment
        );
        res[d.id][slot] = safe.id;
      }
    }
    return res;
  }, [
    budget,
    customExclusions,
    daySlotDishes,
    dietType,
    effectiveDays,
    effectiveEaters,
    equipment,
    excludedTags,
    hasRestrictions,
    orderedSlots,
    store,
  ]);

  const nutrition = estimatePlanNutrition(
    safePlan,
    mealSlots,
    displayMouths,
    includeVitamins,
    hasRestrictions,
    excludedTags,
    dietType,
    portionSize
  );
  const activeDay =
    effectiveDays.find((d) => d.id === activeDayId) || effectiveDays[0];
  const activeFreshness =
    FRESHNESS_BADGE_MAP[activeDay.freshnessStatus || 'cook'];

  // Expand the first selected slot (Breakfast by default when all 3 are selected)
  const [expandedSlot, setExpandedSlot] = useState<MealSlot | null>(
    orderedSlots[0] || 'breakfast'
  );

  const toggleSlot = (slot: MealSlot) => {
    setExpandedSlot((prev) => (prev === slot ? null : slot));
  };

  const dayMap = daySlotDishes[activeDay.id] || {};

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-24 md:pb-16 space-y-5">
      {/* Top toolbar */}
      <div className="bg-white rounded-3xl p-4 sm:p-6 border border-[#E4DFD4] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[24px] sm:text-[28px] font-bold tracking-tight text-[#181816] leading-tight">
            Меню на неделю
          </h1>
          <p className="text-[14px] text-[#5F5C55] mt-0.5">
            {formatMouthsBreakdown(adults, childrenCount)} ·{' '}
            {getCookScheduleLabel(cookDays, repeatDays)} ·{' '}
            {orderedSlots.map((s) => MEAL_SLOT_LABELS[s].toLowerCase()).join(', ')}
            {prefsSummary ? ` · ${prefsSummary}` : ''}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          {/* Prep cadence preset control — 4 quick modes */}
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-1 p-1 rounded-2xl bg-[#EAE5DA]">
            {COOK_SCHEDULE_PRESETS.map((preset) => {
              const active = matchingPreset?.id === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onApplyCookPreset(preset.cookDays, preset.repeatDays)}
                  className={`min-h-[42px] px-3 sm:px-3.5 rounded-xl text-[12.5px] sm:text-[13px] font-semibold whitespace-nowrap shrink-0 transition cursor-pointer ${
                    active
                      ? 'bg-white text-[#181816] shadow-sm'
                      : 'text-[#5F5C55] hover:text-[#181816]'
                  }`}
                >
                  {preset.shortTitle}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-pressed={lunchbox}
            onClick={onLunchboxToggle}
            className={`min-h-[46px] px-4 rounded-2xl border-2 text-[14px] font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition active:scale-[0.98] cursor-pointer ${
              lunchbox
                ? 'border-[#157A3B] bg-[#E6F5EB] text-[#115C2C]'
                : 'border-[#E4DFD4] bg-white text-[#5F5C55] hover:text-[#181816]'
            }`}
          >
            <Briefcase className="w-4 h-4 shrink-0" />
            <span>Ссобойки</span>
          </button>
        </div>
      </div>

      {/* Friendly guide card shown after user finishes shopping and taps Приступить */}
      <AnimatePresence initial={false}>
        {showGuideBanner && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="bg-[#E6F5EB] border-2 border-[#157A3B]/30 rounded-3xl p-4 sm:p-5 flex items-start justify-between gap-3"
          >
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-[#157A3B] text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="space-y-1 min-w-0">
                <h2 className="font-display text-[17px] sm:text-[19px] font-bold text-[#115C2C] leading-snug">
                  Мы собрали вам меню на неделю
                </h2>
                <p className="text-[13.5px] sm:text-[14px] text-[#184F2D] leading-relaxed">
                  Возвращайтесь к нам каждый день и смотрите, что приготовить сегодня. Выберите нужный день ниже, раскройте приём пищи и жмите зелёную кнопку Открыть рецепт прямо под фото блюда.
                </p>
                {onDismissGuide && (
                  <button
                    type="button"
                    onClick={onDismissGuide}
                    className="mt-2 min-h-[38px] px-4 rounded-xl bg-[#157A3B] hover:bg-[#115C2C] text-white text-[13px] font-bold inline-flex items-center justify-center transition active:scale-[0.98] cursor-pointer"
                  >
                    Понятно
                  </button>
                )}
              </div>
            </div>
            {onDismissGuide && (
              <button
                type="button"
                aria-label="Скрыть подсказку"
                onClick={onDismissGuide}
                className="w-8 h-8 rounded-full text-[#115C2C] hover:bg-[#157A3B]/10 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Week overview moved to top (replaces nutrition bar) */}
      <section className="space-y-3">
        <h3 className="font-display text-[17px] font-bold text-[#181816] px-1">
          Вся неделя
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {effectiveDays.map((d) => {
            const active = d.id === activeDay.id;
            const dMap = daySlotDishes[d.id] || {};
            const dayBadge = FRESHNESS_BADGE_MAP[d.freshnessStatus || 'cook'];
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  onSelectDay(d.id);
                  setExpandedSlot(orderedSlots[0] || 'breakfast');
                }}
                className={`p-4 rounded-2xl border-2 text-left space-y-2 transition cursor-pointer ${
                  active
                    ? 'bg-[#FFF7F1] border-[#D95400]'
                    : 'bg-white border-[#E4DFD4] hover:border-[#CFC8B8]'
                }`}
              >
                <div className="text-[13px] font-bold text-[#181816] flex items-center justify-between gap-2">
                  <span>{d.day}</span>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-lg whitespace-nowrap ${dayBadge.toneClass}`}
                  >
                    {dayBadge.badge}
                  </span>
                </div>
                {d.isBatchRepeat && d.reheatLabel && (
                  <div className="text-[11px] font-medium text-[#5F5C55]">
                    {d.reheatLabel}
                  </div>
                )}
                <div className="space-y-1">
                  {orderedSlots.map((slot) => {
                    const rec = getSafeSlotRecipeOption(
                      slot,
                      dMap[slot],
                      d.id,
                      dietType,
                      hasRestrictions,
                      excludedTags,
                      budget,
                      effectiveEaters,
                      store,
                      orderedSlots.length,
                      customExclusions,
                      equipment
                    );
                    return (
                      <div
                        key={slot}
                        className="text-[12px] leading-snug flex items-baseline gap-1.5 min-w-0"
                      >
                        <span className="font-semibold text-[#B64600] shrink-0">
                          {MEAL_SLOT_LABELS[slot]}:
                        </span>
                        <span className="text-[#5F5C55] truncate">{rec.dish}</span>
                      </div>
                    );
                  })}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Horizontal day switcher with freshness icons */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {effectiveDays.map((d) => {
          const active = d.id === activeDay.id;
          const badge = FRESHNESS_BADGE_MAP[d.freshnessStatus || 'cook'];
          return (
            <button
              key={d.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectDay(d.id)}
              className={`min-h-[46px] px-3.5 rounded-2xl text-[14px] font-semibold whitespace-nowrap shrink-0 border-2 inline-flex items-center gap-1.5 transition cursor-pointer ${
                active
                  ? 'bg-[#181816] border-[#181816] text-white'
                  : 'bg-white border-[#E4DFD4] text-[#5F5C55] hover:text-[#181816]'
              }`}
            >
              <span aria-hidden="true">{badge.icon}</span>
              <span>
                {d.shortDay} · {d.day}
              </span>
            </button>
          );
        })}
      </div>

      {/* Sequential expandable meal-slot accordions: Завтрак -> Обед -> Ужин */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h2 className="font-display text-[20px] sm:text-[22px] font-bold text-[#181816]">
            {activeDay.day}
          </h2>
          <span
            className={`text-[12px] font-bold px-2.5 py-1 rounded-xl inline-flex items-center gap-1.5 ${activeFreshness.toneClass}`}
          >
            <span>{activeFreshness.badge}</span>
            {activeDay.isBatchRepeat && activeDay.reheatLabel && (
              <span className="font-semibold">· {activeDay.reheatLabel}</span>
            )}
          </span>
        </div>

        {orderedSlots.map((slot, slotIdx) => {
          const chosen = getSafeSlotRecipeOption(
            slot,
            dayMap[slot],
            activeDay.id,
            dietType,
            hasRestrictions,
            excludedTags,
            budget,
            effectiveEaters,
            store,
            orderedSlots.length,
            customExclusions,
            equipment
          );
          const donorDish =
            activeDay.isBatchRepeat && activeDay.donorDayId
              ? getSafeSlotRecipeOption(
                  slot,
                  daySlotDishes[activeDay.donorDayId]?.[slot],
                  activeDay.donorDayId,
                  dietType,
                  hasRestrictions,
                  excludedTags,
                  budget,
                  effectiveEaters,
                  store,
                  orderedSlots.length,
                  customExclusions,
                  equipment
                )
              : null;
          const options = getOrderedSlotAlternatives(
            slot,
            chosen.id,
            dietType,
            hasRestrictions,
            excludedTags,
            budget,
            effectiveEaters,
            store,
            orderedSlots.length,
            customExclusions,
            equipment,
            likedDishIds,
            dislikedDishIds,
            9,
            { includeSalads: slot === 'lunch' || slot === 'dinner' || includeSalads }
          );
          const isOpen = expandedSlot === slot;
          const cookKey = `${activeDay.id}:${slot}`;
          const isCooked = cookedIds.includes(cookKey);
          const chosenMatch = getDishBasketMatch(chosen, items);
          const chosenBatchYield = chosen.batchFriendly
            ? formatDishPortions(chosen.portions, displayMouths)
            : null;

          return (
            <div
              key={slot}
              className={`bg-white rounded-3xl border-2 overflow-hidden transition ${
                isOpen ? 'border-[#D95400]' : 'border-[#E4DFD4]'
              }`}
            >
              {/* Accordion header — tap to expand/collapse */}
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleSlot(slot)}
                className="w-full min-h-[76px] p-4 sm:p-5 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[#FAF8F4] transition"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden bg-[#EAE5DA] shrink-0">
                    <Image
                      src={chosen.image}
                      alt={chosen.dish}
                      fill
                      sizes="64px"
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[13px] font-bold text-[#B64600] flex-wrap">
                      <span>
                        {slotIdx + 1}. {MEAL_SLOT_LABELS[slot]}
                      </span>
                      {chosen.category === 'salad' && (
                        <span className="inline-flex text-[11px] font-bold text-[#157A3B] bg-[#E6F5EB] px-2 py-0.5 rounded-md">
                          Салат
                        </span>
                      )}
                      <span className="text-[#5F5C55] font-medium inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5" />
                        {activeDay.isBatchRepeat
                          ? `разогрев 5 мин · на ${formatMouths(displayMouths)}`
                          : `${chosen.time} · на ${formatMouths(displayMouths)}`}
                        {!activeDay.isBatchRepeat && chosenBatchYield
                          ? ` (впрок: ${chosenBatchYield})`
                          : ''}
                      </span>
                      {isCooked && (
                        <span className="text-[#157A3B] inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Готово
                        </span>
                      )}
                    </div>
                    <div className="font-display text-[17px] sm:text-[18px] font-bold text-[#181816] leading-snug truncate mt-0.5">
                      {chosen.dish}
                    </div>
                    <div className="text-[12px] text-[#5F5C55] mt-0.5 flex flex-wrap items-center gap-x-2">
                      {activeDay.isBatchRepeat && activeDay.reheatLabel && (
                        <span
                          className={`font-semibold ${
                            activeDay.freshnessStatus === 'frozen'
                              ? 'text-[#1D4ED8]'
                              : 'text-[#157A3B]'
                          }`}
                        >
                          {activeFreshness.icon} {activeDay.reheatLabel}
                          {donorDish && donorDish.id !== chosen.id
                            ? ` (${donorDish.dish})`
                            : ''}
                        </span>
                      )}
                      <span>
                        {chosenMatch.bought > 0
                          ? `Куплено/дома: ${chosenMatch.bought} из ${chosenMatch.total}`
                          : `Из вашей корзины: ${chosenMatch.ready} из ${chosenMatch.total}`}
                      </span>
                    </div>
                  </div>
                </div>

                <ChevronDown
                  className={`w-5 h-5 text-[#5F5C55] shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-[#D95400]' : ''
                  }`}
                />
              </button>

              {/* Expanded body: choose dish from bought products + open recipe */}
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-[#EFECE5] space-y-4">
                      {activeDay.isBatchRepeat && activeDay.reheatLabel && (
                        <div
                          className={`rounded-2xl px-3.5 py-2.5 text-[13px] font-medium flex items-center justify-between gap-2 ${activeFreshness.toneClass}`}
                        >
                          <span>
                            {activeFreshness.icon} {activeDay.reheatLabel}
                            {donorDish ? ` — заготовка: ${donorDish.dish}` : ''}
                          </span>
                          <span className="text-[11px] font-bold uppercase tracking-wide shrink-0">
                            {activeFreshness.short}
                          </span>
                        </div>
                      )}

                      <div className="text-[13px] font-semibold text-[#5F5C55] inline-flex items-center gap-1.5">
                        <ShoppingBasket className="w-4 h-4 text-[#157A3B]" />
                        <span>
                          {activeDay.isBatchRepeat
                            ? `Или замените блюдо на ${MEAL_SLOT_LABELS[slot].toLowerCase()} из купленного`
                            : `Выберите, что приготовить на ${MEAL_SLOT_LABELS[slot].toLowerCase()} из купленного`}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {options.map((opt) => {
                          const selected = opt.id === chosen.id;
                          const match = getDishBasketMatch(opt, items);
                          return (
                            <div
                              key={opt.id}
                              onClick={() =>
                                onSelectSlotDish(activeDay.id, slot, opt.id)
                              }
                              className={`p-3 rounded-2xl border-2 text-left flex flex-col gap-2.5 transition cursor-pointer ${
                                selected
                                  ? 'border-[#D95400] bg-[#FFF7F1]'
                                  : 'border-[#E4DFD4] bg-white hover:border-[#CFC8B8]'
                              }`}
                            >
                              <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#EAE5DA]">
                                <Image
                                  src={opt.image}
                                  alt={opt.dish}
                                  fill
                                  loading="lazy"
                                  sizes="(max-width: 768px) 100vw, 33vw"
                                  referrerPolicy="no-referrer"
                                  className="object-cover"
                                />
                                {selected && (
                                  <span className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#D95400] text-white flex items-center justify-center shadow">
                                    <Check className="w-4 h-4" strokeWidth={2.8} />
                                  </span>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (!selected) {
                                    onSelectSlotDish(activeDay.id, slot, opt.id);
                                  }
                                  onOpenSlotRecipe(activeDay.id, slot);
                                }}
                                className="w-full min-h-[44px] px-3 rounded-xl bg-[#157A3B] hover:bg-[#115C2C] text-white text-[14px] font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap transition active:scale-[0.98] cursor-pointer"
                              >
                                <Utensils className="w-4 h-4 shrink-0" />
                                <span>Открыть рецепт</span>
                              </button>
                              <div className="space-y-1 flex-1">
                                <div className="text-[14px] font-bold text-[#181816] leading-snug flex items-center gap-1.5 flex-wrap">
                                  <span>{opt.dish}</span>
                                  {opt.category === 'salad' && (
                                    <span className="inline-flex text-[10.5px] font-bold text-[#157A3B] bg-[#E6F5EB] px-1.5 py-0.5 rounded-md">
                                      Салат
                                    </span>
                                  )}
                                </div>
                                <div className="text-[12px] text-[#5F5C55] leading-snug">
                                  {opt.time} · на {formatMouths(displayMouths)}
                                </div>
                                <div
                                  className={`text-[12px] font-semibold pt-0.5 ${
                                    match.bought === match.total && match.total > 0
                                      ? 'text-[#157A3B]'
                                      : 'text-[#5F5C55]'
                                  }`}
                                >
                                  {match.bought > 0
                                    ? `Куплено/дома: ${match.bought} из ${match.total}`
                                    : `Есть в списке: ${match.ready} из ${match.total}`}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {lunchbox && chosen.leftover && (
                        <p className="text-[13px] font-medium text-[#157A3B] flex items-start gap-1.5 pt-1">
                          <Briefcase className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>{chosen.leftover}</span>
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Portions, protein/carbs norm & vitamins bar moved to very bottom */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[#E4DFD4] grid grid-cols-1 md:grid-cols-12 gap-4 items-start mt-2">
        <div className="md:col-span-6 space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[13px] font-bold text-[#181816] tabular-nums">
              ≈{formatRub(dailyCostPerPerson)} / день на 1 человека
            </span>
            <span className="text-[12px] font-medium text-[#5F5C55] tabular-nums">
              {orderedSlots.length * 7} из {orderedSlots.length * 7} приёмов · {nutrition.totalWeeklyPortions} порц. на {formatMouths(displayMouths)}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <div className="flex items-baseline justify-between text-[12px] tabular-nums">
                <span className="font-semibold text-[#181816]">Белки</span>
                <span className="font-bold text-[#B64600]">
                  ~{nutrition.avgProteinG} г ({nutrition.proteinPct}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#EFECE5] overflow-hidden">
                <div
                  className="h-full bg-[#D95400] rounded-full"
                  style={{ width: `${nutrition.proteinPct}%` }}
                />
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-baseline justify-between text-[12px] tabular-nums">
                <span className="font-semibold text-[#181816]">Углеводы</span>
                <span className="font-bold text-[#157A3B]">
                  ~{nutrition.avgCarbsG} г ({nutrition.carbsPct}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#EFECE5] overflow-hidden">
                <div
                  className="h-full bg-[#157A3B] rounded-full"
                  style={{ width: `${nutrition.carbsPct}%` }}
                />
              </div>
            </div>
          </div>
          {nutrition.proteinBoostHint && (
            <p className="text-[12px] text-[#9A4D00] bg-[#FFF8EB] border border-[#F5D69B] rounded-xl px-3 py-2 leading-snug">
              {nutrition.proteinBoostHint}
            </p>
          )}
        </div>

        <div className="md:col-span-6 md:border-l md:border-[#EFECE5] md:pl-4 space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#115C2C]">
            <Apple className="w-3.5 h-3.5 text-[#157A3B] shrink-0" />
            <span>
              {nutrition.extraVitaminsIncluded
                ? 'Витамины рациона на неделю'
                : 'Базовые витамины из овощей и круп'}
            </span>
          </div>
          <p className="text-[12px] text-[#5F5C55] leading-snug">
            {nutrition.vitamins.map((v) => v.vitamin).join(', ')}
            {nutrition.extraVitaminsIncluded
              ? ' — фрукты, ягоды, овощи и орехи (с учётом ограничений).'
              : ' — добавьте фрукты и орехи на шаге Бюджет для полного запаса.'}
          </p>
        </div>
      </div>
    </div>
  );
}
