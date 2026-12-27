'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  ShoppingBasket,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  MEAL_SLOT_LABELS,
  formatMouths,
  formatPlusRub,
  getActualSwapSavings,
  getDishBasketMatch,
  getItemPriceForStore,
  getOrderedMealSlots,
  getPeopleCount,
  scaleAmountHint,
  type DietType,
  type MealSlot,
  type MenuDay,
  type PeopleOption,
  type ShoppingItem,
  type StoreName,
} from '@/lib/baton-data';
import {
  getAnySlotRecipeOption,
  getMatchingDishesForSlot,
} from '@/lib/russian-dishes';

interface NowRecipeViewProps {
  menuDays: MenuDay[];
  activeDayId: string;
  activeMealSlot: MealSlot;
  mealSlots: MealSlot[];
  daySlotDishes: Record<string, Partial<Record<MealSlot, string>>>;
  people: PeopleOption;
  store: StoreName;
  budget: number;
  dietType: DietType;
  hasRestrictions: boolean;
  excludedTags: string[];
  lunchbox: boolean;
  cookedIds: string[];
  items: ShoppingItem[];
  onSelectDay: (id: string) => void;
  onSelectMealSlot: (slot: MealSlot) => void;
  onSelectSlotDish: (dayId: string, slot: MealSlot, dishId: string) => void;
  onMarkCooked: (key: string) => void;
}

export default function NowRecipeView({
  menuDays,
  activeDayId,
  activeMealSlot,
  mealSlots,
  daySlotDishes,
  people,
  store,
  budget,
  dietType,
  hasRestrictions,
  excludedTags,
  lunchbox,
  cookedIds,
  items,
  onSelectDay,
  onSelectMealSlot,
  onSelectSlotDish,
  onMarkCooked,
}: NowRecipeViewProps) {
  const orderedSlots = getOrderedMealSlots(mealSlots);
  const currentSlot = orderedSlots.includes(activeMealSlot)
    ? activeMealSlot
    : orderedSlots[0];
  const currentDay =
    menuDays.find((d) => d.id === activeDayId) || menuDays[0];

  const dayMap = daySlotDishes[currentDay.id] || {};
  const currentDish = getAnySlotRecipeOption(
    currentSlot,
    dayMap[currentSlot],
    currentDay.id
  );
  const slotOptions = getMatchingDishesForSlot(
    currentSlot,
    dietType,
    hasRestrictions,
    excludedTags,
    budget,
    people,
    store,
    orderedSlots.length
  ).slice(0, 6);

  const dishKey = `${currentDay.id}:${currentSlot}:${currentDish.id}`;
  const cookKey = `${currentDay.id}:${currentSlot}`;
  const [doneStepsByKey, setDoneStepsByKey] = useState<Record<string, number[]>>({});
  const [doneIngsByKey, setDoneIngsByKey] = useState<Record<string, number[]>>({});

  const doneSteps = doneStepsByKey[dishKey] || [];
  const doneIngs = doneIngsByKey[dishKey] || [];

  const toggleStep = (idx: number) => {
    setDoneStepsByKey((prev) => {
      const list = prev[dishKey] || [];
      return {
        ...prev,
        [dishKey]: list.includes(idx) ? list.filter((i) => i !== idx) : [...list, idx],
      };
    });
  };

  const toggleIng = (idx: number) => {
    setDoneIngsByKey((prev) => {
      const list = prev[dishKey] || [];
      return {
        ...prev,
        [dishKey]: list.includes(idx) ? list.filter((i) => i !== idx) : [...list, idx],
      };
    });
  };

  const savedByHome = items
    .filter((i) => i.inHome)
    .reduce((sum, i) => sum + getItemPriceForStore(i, store), 0);
  const checkedItemsCount = items.filter((i) => !i.inHome && i.checked).length;
  const swapSavings = getActualSwapSavings(items, store);
  const hasRealProgress =
    checkedItemsCount > 0 || savedByHome > 0 || cookedIds.length > 0;
  const totalSavings = savedByHome + swapSavings;
  const isCooked = cookedIds.includes(cookKey);
  const peopleLabel = getPeopleCount(people);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-24 md:pb-16 space-y-4">
      {/* Day switcher */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {menuDays.map((d) => {
          const active = d.id === currentDay.id;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => onSelectDay(d.id)}
              className={`min-h-[44px] px-4 rounded-2xl text-[14px] font-semibold whitespace-nowrap shrink-0 border transition cursor-pointer ${
                active
                  ? 'bg-[#181816] border-[#181816] text-white'
                  : 'bg-white border-[#E4DFD4] text-[#5F5C55] hover:text-[#181816]'
              }`}
            >
              {d.shortDay} · {d.day}
            </button>
          );
        })}
      </div>

      {/* Sequential meal slot selector: Завтрак -> Обед -> Ужин */}
      <div
        className={`grid gap-1.5 p-1.5 rounded-2xl bg-[#EAE5DA] ${
          orderedSlots.length === 1
            ? 'grid-cols-1'
            : orderedSlots.length === 2
              ? 'grid-cols-2'
              : 'grid-cols-3'
        }`}
      >
        {orderedSlots.map((slot, idx) => {
          const active = slot === currentSlot;
          return (
            <button
              key={slot}
              type="button"
              onClick={() => onSelectMealSlot(slot)}
              className={`min-h-[46px] px-3 rounded-xl text-[14px] sm:text-[15px] font-bold whitespace-nowrap transition cursor-pointer ${
                active
                  ? 'bg-white text-[#D95400] shadow-sm'
                  : 'text-[#5F5C55] hover:text-[#181816]'
              }`}
            >
              {idx + 1}. {MEAL_SLOT_LABELS[slot]}
            </button>
          );
        })}
      </div>

      {/* Main split recipe workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Photo + Ingredients */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden bg-[#EAE5DA]">
            <Image
              src={currentDish.image}
              alt={currentDish.dish}
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              referrerPolicy="no-referrer"
              className="object-cover"
            />
          </div>

          <div className="bg-white rounded-3xl p-5 border border-[#E4DFD4] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-[17px] font-bold text-[#181816]">
                Что понадобится
              </h2>
              <span className="text-[12px] text-[#5F5C55] tabular-nums">
                на {formatMouths(peopleLabel)}
              </span>
            </div>

            <div className="divide-y divide-[#EFECE5]">
              {currentDish.ingredients.map((ig, idx) => {
                const checked = doneIngs.includes(idx);
                return (
                  <button
                    key={`${ig.name}-${idx}`}
                    type="button"
                    onClick={() => toggleIng(idx)}
                    className="w-full min-h-[46px] py-2.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition ${
                          checked
                            ? 'bg-[#157A3B] border-[#157A3B] text-white'
                            : 'border-[#C9C3B8] bg-white'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                      </span>
                      <span
                        className={`text-[15px] ${
                          checked ? 'line-through text-[#8C877D]' : 'text-[#181816]'
                        }`}
                      >
                        {ig.name}
                      </span>
                    </span>
                    <span className="text-[14px] font-semibold text-[#5F5C55] tabular-nums whitespace-nowrap shrink-0">
                      {scaleAmountHint(ig.amountBase, people)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Title + quick slot options + interactive steps + savings card */}
        <div className="lg:col-span-7 space-y-4">
          <article className="bg-white rounded-3xl p-5 sm:p-7 border border-[#E4DFD4] space-y-5">
            <div className="space-y-2">
              <div className="text-[13px] font-bold text-[#D95400]">
                {currentDay.day} · {MEAL_SLOT_LABELS[currentSlot]}
              </div>
              <h1 className="font-display text-[26px] sm:text-[32px] font-bold leading-[1.15] tracking-tight text-[#181816] text-balance">
                {currentDish.dish}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-[#5F5C55] pt-0.5">
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Clock className="w-4 h-4 text-[#8C877D]" />
                  {currentDish.time}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#8C877D]" />
                  {currentDish.portions}
                </span>
                {lunchbox && currentDish.leftover && (
                  <span className="inline-flex items-center gap-1.5 text-[#157A3B] font-medium">
                    <Briefcase className="w-4 h-4" />
                    {currentDish.leftover}
                  </span>
                )}
              </div>
              {currentDish.note && (
                <p className="text-[14px] text-[#5F5C55] pt-1 leading-relaxed">
                  {currentDish.note}
                </p>
              )}
            </div>

            {/* Inline dish picker for this slot from what you bought */}
            <div className="space-y-2 pt-1 border-t border-[#EFECE5]">
              <div className="text-[13px] font-semibold text-[#5F5C55] inline-flex items-center gap-1.5 pt-2">
                <ShoppingBasket className="w-4 h-4 text-[#157A3B]" />
                <span>Другой вариант на {MEAL_SLOT_LABELS[currentSlot].toLowerCase()}:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {slotOptions.map((opt) => {
                  const active = opt.id === currentDish.id;
                  const match = getDishBasketMatch(opt, items);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onSelectSlotDish(currentDay.id, currentSlot, opt.id)
                      }
                      className={`min-h-[42px] px-3 py-1.5 rounded-xl border text-[13px] font-semibold text-left transition cursor-pointer ${
                        active
                          ? 'border-[#D95400] bg-[#FFF0E5] text-[#B64600]'
                          : 'border-[#E4DFD4] bg-[#F6F4EF] text-[#3F3D38] hover:border-[#CFC8B8]'
                      }`}
                    >
                      <span>{opt.dish.split(' ').slice(0, 3).join(' ')}</span>
                      <span className="ml-1.5 text-[11px] opacity-75 tabular-nums">
                        {match.bought > 0 ? `${match.bought}/${match.total}` : opt.time}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="text-[14px] font-semibold text-[#181816]">
                Шаги приготовления — нажимайте, чтобы отмечать
              </div>
              {currentDish.steps.map((step, idx) => {
                const done = doneSteps.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleStep(idx)}
                    className={`w-full p-4 rounded-2xl border text-left flex items-start gap-3.5 transition active:scale-[0.99] cursor-pointer ${
                      done
                        ? 'bg-[#E6F5EB] border-[#BCE3C8]'
                        : 'bg-[#F6F4EF] border-transparent hover:border-[#E4DFD4]'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-full text-[13px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums transition ${
                        done ? 'bg-[#157A3B] text-white' : 'bg-[#181816] text-white'
                      }`}
                    >
                      {done ? <Check className="w-4 h-4" strokeWidth={2.8} /> : idx + 1}
                    </span>
                    <span
                      className={`text-[15px] sm:text-[16px] leading-[1.5] ${
                        done ? 'text-[#115C2C] line-through' : 'text-[#181816]'
                      }`}
                    >
                      {step}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onMarkCooked(cookKey)}
                className={`min-h-[52px] px-4 rounded-2xl text-[15px] font-semibold inline-flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer ${
                  isCooked
                    ? 'bg-[#E6F5EB] text-[#115C2C] border-2 border-[#157A3B]'
                    : 'bg-[#157A3B] hover:bg-[#116430] text-white'
                }`}
              >
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{isCooked ? 'Отмечено готовым' : 'Приготовил(а)'}</span>
              </button>

              {orderedSlots.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx =
                      (orderedSlots.indexOf(currentSlot) + 1) % orderedSlots.length;
                    onSelectMealSlot(orderedSlots[nextIdx]);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="min-h-[52px] px-4 rounded-2xl border border-[#E4DFD4] hover:border-[#D95400] bg-white text-[#181816] text-[15px] font-semibold inline-flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer"
                >
                  <span>
                    Дальше:{' '}
                    {
                      MEAL_SLOT_LABELS[
                        orderedSlots[
                          (orderedSlots.indexOf(currentSlot) + 1) % orderedSlots.length
                        ]
                      ]
                    }
                  </span>
                </button>
              )}
            </div>
          </article>

          {/* Show savings summary only when real verifiable savings > 0 */}
          {hasRealProgress && totalSavings > 0 && (
            <div className="bg-[#E6F5EB] rounded-3xl p-5 border border-[#9ED6B1] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wide text-[#115C2C]">
                  <TrendingUp className="w-4 h-4 text-[#157A3B] shrink-0" />
                  <span>Реальная экономия по корзине</span>
                </div>
                <div className="font-display text-[32px] font-extrabold text-[#157A3B] leading-tight tabular-nums mt-0.5">
                  {formatPlusRub(totalSavings)}
                </div>
                <div className="text-[13px] text-[#285E3B] mt-0.5">
                  {savedByHome > 0 && swapSavings > 0
                    ? `уже дома: ${savedByHome} ₽ и замены в корзине: ${swapSavings} ₽`
                    : swapSavings > 0
                      ? 'разница на выгодных заменах в корзине'
                      : 'за счёт продуктов, которые уже есть дома'}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
