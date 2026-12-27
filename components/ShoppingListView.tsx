'use client';

import { useMemo, useState } from 'react';
import {
  CalendarDays,
  Check,
  ChefHat,
  ChevronDown,
  ChevronUp,
  Copy,
  Home,
  MessageSquare,
  PiggyBank,
  Plus,
  Repeat2,
  RotateCcw,
  Share2,
  SlidersHorizontal,
  TrendingUp,
  Undo2,
} from 'lucide-react';
import StoreBadge from '@/components/StoreBadge';
import {
  PANTRY_CATALOG_ITEMS,
  PANTRY_OPTIONS,
  STORE_LIST,
  STORE_NOTES,
  applyEconomySwapsToBudget,
  formatMouthsBreakdown,
  formatPlusRub,
  formatPreferencesSummary,
  formatRub,
  formatScaledItemUnit,
  getActualSwapSavings,
  getCookScheduleLabel,
  getEconomySwapSavings,
  getEffectiveEatersFactor,
  getEligibleEconomyDescriptions,
  getItemPriceForStore,
  resolveEffectiveExclusions,
  type AppView,
  type DietType,
  type PortionSize,
  type RepeatDaysOption,
  type ShoppingItem,
  type StoreName,
  type WeekDayId,
} from '@/lib/baton-data';

interface ShoppingListViewProps {
  store: StoreName;
  budget: number;
  adults: number;
  childrenCount: number;
  portionSize: PortionSize;
  mealsCount: number;
  cookDays: WeekDayId[];
  repeatDays: RepeatDaysOption;
  autoAdjustEconomy: boolean;
  includeVitamins: boolean;
  dietType: DietType;
  hasRestrictions: boolean;
  excludedTags: string[];
  customExclusions: string[];
  hasCompletedSetup: boolean;
  pantryHome: string[];
  items: ShoppingItem[];
  unlockedAll: boolean;
  onStoreChange: (store: StoreName) => void;
  onAutoAdjustToggle: () => void;
  onTogglePantry: (name: string) => void;
  onToggleCheck: (id: string) => void;
  onMarkInHome: (id: string) => void;
  onRestoreItem: (id: string) => void;
  onOpenSwap: (id: string) => void;
  onOpenPriceFeedback: () => void;
  onResetChecks: () => void;
  onCopyList: () => void;
  onShareList: () => void;
  onNavigate: (view: AppView) => void;
}

type ListFilter = 'all' | 'todo' | 'home';

export default function ShoppingListView({
  store,
  budget,
  adults,
  childrenCount,
  portionSize,
  mealsCount,
  cookDays,
  repeatDays,
  autoAdjustEconomy,
  includeVitamins,
  dietType,
  hasRestrictions,
  excludedTags,
  customExclusions,
  hasCompletedSetup,
  pantryHome,
  items,
  unlockedAll,
  onStoreChange,
  onAutoAdjustToggle,
  onTogglePantry,
  onToggleCheck,
  onMarkInHome,
  onRestoreItem,
  onOpenSwap,
  onOpenPriceFeedback,
  onResetChecks,
  onCopyList,
  onShareList,
  onNavigate,
}: ShoppingListViewProps) {
  const [filter, setFilter] = useState<ListFilter>('all');
  const [storeSwitcherOpen, setStoreSwitcherOpen] = useState(false);
  const effectiveEaters = getEffectiveEatersFactor(adults, childrenCount, portionSize);
  const { tagIds } = resolveEffectiveExclusions(
    hasRestrictions ? excludedTags : [],
    customExclusions
  );
  const prefsSummary = formatPreferencesSummary(
    dietType,
    hasRestrictions,
    excludedTags,
    customExclusions
  );

  const activeItems = useMemo(() => items.filter((i) => !i.inHome), [items]);
  const homeItems = useMemo(() => items.filter((i) => i.inHome), [items]);
  const checkedCount = useMemo(
    () => activeItems.filter((i) => i.checked).length,
    [activeItems]
  );
  const progressPct = activeItems.length
    ? Math.round((checkedCount / activeItems.length) * 100)
    : 100;

  const savedByHome = useMemo(
    () =>
      homeItems.reduce(
        (sum, i) => sum + getItemPriceForStore(i, store, effectiveEaters),
        0
      ),
    [effectiveEaters, homeItems, store]
  );
  const basketTotal = useMemo(
    () =>
      activeItems.reduce(
        (sum, i) => sum + getItemPriceForStore(i, store, effectiveEaters),
        0
      ),
    [activeItems, effectiveEaters, store]
  );

  const swapSavings = useMemo(
    () => getActualSwapSavings(items, store, effectiveEaters),
    [effectiveEaters, items, store]
  );
  const eligibleDescs = useMemo(
    () =>
      getEligibleEconomyDescriptions(
        items,
        store,
        effectiveEaters,
        dietType,
        tagIds
      ),
    [dietType, effectiveEaters, items, store, tagIds]
  );
  const budgetDiff = budget - basketTotal;
  const advertisedSavings = useMemo(() => {
    if (autoAdjustEconomy) {
      return swapSavings > 0
        ? swapSavings
        : getEconomySwapSavings(store, items, effectiveEaters, dietType, tagIds);
    }
    if (budgetDiff < 0) {
      const sim = applyEconomySwapsToBudget(
        items,
        budget,
        store,
        effectiveEaters,
        dietType,
        tagIds
      );
      const afterTotal = sim.items
        .filter((i) => !i.inHome)
        .reduce((s, i) => s + getItemPriceForStore(i, store, effectiveEaters), 0);
      return Math.max(0, basketTotal - afterTotal);
    }
    return getEconomySwapSavings(store, items, effectiveEaters, dietType, tagIds);
  }, [
    autoAdjustEconomy,
    basketTotal,
    budget,
    budgetDiff,
    dietType,
    effectiveEaters,
    items,
    store,
    swapSavings,
    tagIds,
  ]);
  const earnedSavings = savedByHome + swapSavings;

  const adjLow = Math.round(basketTotal * 0.9);
  const adjHigh = Math.round(basketTotal * 1.1);
  void mealsCount;
  void includeVitamins;
  void pantryHome;

  const visibleDepartments = useMemo(() => {
    const source = filter === 'todo' ? activeItems.filter((i) => !i.checked) : activeItems;
    const deptNames = Array.from(new Set(source.map((i) => i.dept)));
    return deptNames.map((dept) => ({
      dept,
      rows: source.filter((i) => i.dept === dept),
    }));
  }, [activeItems, filter]);

  const swapTargetsText =
    eligibleDescs.length > 0
      ? eligibleDescs
          .slice(0, 3)
          .map((e) => e.label)
          .join(', ')
      : '';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-24 md:pb-16 space-y-5">
      {/* TOP SUMMARY CARD (always visible immediately without scrolling past items) */}
      <div className="bg-[#181816] text-white rounded-3xl p-5 sm:p-6 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-center">
        <div className="lg:col-span-7">
          <div className="text-[12px] font-medium text-white/70">
            Ориентир корзины (запас ±10%)
          </div>
          <div className="font-display text-[28px] sm:text-[34px] font-bold leading-tight tracking-tight tabular-nums mt-0.5">
            {formatRub(adjLow)} – {formatRub(adjHigh)}
          </div>
          <div className="text-[14px] text-white/80 mt-1 tabular-nums">
            {`Расчёт по списку: ~${formatRub(basketTotal)} · `}
            <span className={budgetDiff >= 0 ? 'text-[#8CE0A7] font-semibold' : 'text-[#FCA5A5] font-semibold'}>
              {budgetDiff >= 0
                ? `в бюджете (${formatRub(budget)})`
                : `выше бюджета (${formatRub(budget)}) на ~${formatRub(-budgetDiff)}`}
            </span>
          </div>
          <div className="text-[12px] text-white/65 mt-1">
            {store} · {STORE_NOTES[store]}
          </div>

          <div className="mt-4 pt-3.5 border-t border-white/15 space-y-2">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-white/85 tabular-nums">
                Куплено {checkedCount} из {activeItems.length}
              </span>
              <span className="text-[#8CE0A7] font-semibold tabular-nums">
                {savedByHome > 0 ? `−${formatRub(savedByHome)} дома` : `~${formatRub(basketTotal)}`}
              </span>
            </div>
            <div className="w-full h-2.5 bg-white/15 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#E86614] rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-[12px] text-white/65 leading-snug pt-0.5">
              Экономия — это разница от стартового списка, когда отмечаете «Есть дома», меняете магазин или берёте замену дешевле.
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 mt-4 lg:mt-0 space-y-3">
          {earnedSavings > 0 && (
            <div className="rounded-2xl bg-[#133D22] border border-[#2C7A47] px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#8CE0A7]">
                  <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {checkedCount === activeItems.length && activeItems.length > 0
                      ? 'Покупка завершена · экономия'
                      : 'Реальная экономия'}
                  </span>
                </div>
                <div className="text-[12px] text-[#C6EAD2] mt-0.5 leading-snug">
                  {savedByHome > 0 && swapSavings > 0
                    ? `Уже дома: ${formatRub(savedByHome)} · замены: ${formatRub(swapSavings)}`
                    : swapSavings > 0
                      ? 'Разница по заменам в корзине'
                      : 'Вычли продукты, которые уже дома'}
                </div>
              </div>
              <div className="font-display text-[26px] font-extrabold leading-none text-[#4ADE80] tabular-nums shrink-0">
                {formatPlusRub(earnedSavings)}
              </div>
            </div>
          )}

          {/* Primary list sharing actions */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onCopyList}
              className="min-h-[48px] px-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white text-[14px] font-semibold flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer"
            >
              <Copy className="w-4 h-4 shrink-0" />
              <span>Скопировать</span>
            </button>
            <button
              type="button"
              onClick={onShareList}
              className="min-h-[48px] px-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white text-[14px] font-semibold flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>Отправить</span>
            </button>
          </div>

          {/* Clear next-step navigation row */}
          <div className="grid grid-cols-3 gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="min-h-[42px] px-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[12px] font-semibold flex items-center justify-center gap-1 transition cursor-pointer"
            >
              <CalendarDays className="w-3.5 h-3.5 shrink-0" />
              <span>Меню</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('now')}
              className="min-h-[42px] px-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[12px] font-semibold flex items-center justify-center gap-1 transition cursor-pointer"
            >
              <ChefHat className="w-3.5 h-3.5 shrink-0" />
              <span>Рецепт</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('earned')}
              className="min-h-[42px] px-2 rounded-xl bg-[#133D22] hover:bg-[#1A512E] border border-[#2C7A47] text-[#8CE0A7] text-[12px] font-semibold flex items-center justify-center gap-1 transition cursor-pointer"
            >
              <PiggyBank className="w-3.5 h-3.5 shrink-0" />
              <span>Копилка</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (sticky on desktop, below checklist on mobile): Store switch & pantry */}
        <aside className="order-2 lg:order-1 lg:col-span-4 lg:sticky lg:top-20 space-y-4">

          {/* Collapsible store quick switcher */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[#E4DFD4] space-y-3">
            <button
              type="button"
              aria-expanded={storeSwitcherOpen}
              onClick={() => setStoreSwitcherOpen((v) => !v)}
              className="w-full min-h-[44px] flex items-center justify-between gap-2 text-left cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <StoreBadge store={store} size="sm" />
                <span className="min-w-0">
                  <span className="block text-[14px] font-bold text-[#181816] truncate">
                    Магазин: {store}
                  </span>
                  <span className="block text-[12px] text-[#5F5C55] truncate">
                    Сравнить цены в другом магазине
                  </span>
                </span>
              </span>
              {storeSwitcherOpen ? (
                <ChevronUp className="w-5 h-5 text-[#5F5C55] shrink-0" />
              ) : (
                <ChevronDown className="w-5 h-5 text-[#5F5C55] shrink-0" />
              )}
            </button>

            {storeSwitcherOpen && (
              <div
                role="radiogroup"
                aria-label="Выбор магазина"
                className="grid grid-cols-2 gap-1.5 pt-2 border-t border-[#EFECE5]"
              >
                {STORE_LIST.map((st) => {
                  const active = st === store;
                  return (
                    <button
                      key={st}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        onStoreChange(st);
                        setStoreSwitcherOpen(false);
                      }}
                      className={`min-h-[44px] px-2.5 py-1.5 rounded-xl text-[13px] font-semibold border flex items-center gap-2 text-left transition cursor-pointer ${
                        active
                          ? 'border-[#D95400] bg-[#FFF0E5] text-[#B64600]'
                          : 'border-[#E4DFD4] bg-[#F6F4EF] text-[#3F3D38] hover:border-[#CFC8B8]'
                      }`}
                    >
                      <StoreBadge store={st} size="sm" />
                      <span className="leading-tight break-words min-w-0">{st}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Base pantry: pick items to ADD to the shopping list */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[#E4DFD4] space-y-3">
            <div>
              <div className="text-[13px] font-semibold text-[#181816]">
                Базовые продукты — что добавить
              </div>
              <div className="text-[12px] text-[#5F5C55] mt-0.5">
                Отметьте, если закончилось — добавим в список покупок
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PANTRY_OPTIONS.map((name) => {
                const tpl = PANTRY_CATALOG_ITEMS[name];
                const added = Boolean(
                  tpl && items.some((i) => i.id === tpl.id && !i.inHome)
                );
                return (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={added}
                    onClick={() => onTogglePantry(name)}
                    className={`min-h-[40px] px-3 rounded-xl text-[13px] font-medium border flex items-center gap-1.5 transition cursor-pointer ${
                      added
                        ? 'border-[#D95400] bg-[#FFF0E5] text-[#B64600] font-semibold'
                        : 'border-[#E4DFD4] bg-white text-[#3F3D38] hover:border-[#CFC8B8]'
                    }`}
                  >
                    {added ? (
                      <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.6} />
                    ) : (
                      <Plus className="w-3.5 h-3.5 shrink-0 text-[#5F5C55]" strokeWidth={2.4} />
                    )}
                    <span>{name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quiet utility links */}
          <div className="flex items-center justify-between gap-2 px-1 text-[13px]">
            <button
              type="button"
              onClick={onOpenPriceFeedback}
              className="min-h-[40px] inline-flex items-center gap-1.5 text-[#5F5C55] hover:text-[#181816] font-medium cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Цены не совпали?</span>
            </button>
            {checkedCount > 0 && (
              <button
                type="button"
                onClick={onResetChecks}
                className="min-h-[40px] inline-flex items-center gap-1.5 text-[#B64600] hover:text-[#8A3500] font-semibold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Снять галочки</span>
              </button>
            )}
          </div>
        </aside>

        {/* RIGHT COLUMN (first on mobile): Department checklists */}
        <section className="order-1 lg:order-2 lg:col-span-8 space-y-4">
          {!hasCompletedSetup && (
            <div className="bg-[#FFF0E5] border border-[#F5CBA7] rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="text-[13px] text-[#5F5C55]">
                <strong className="text-[#181816]">Пример по умолчанию:</strong>{' '}
                {store}, {formatRub(budget)} · {formatMouthsBreakdown(adults, childrenCount)}
              </div>
              <button
                type="button"
                onClick={() => onNavigate('setup')}
                className="min-h-[38px] px-3.5 rounded-xl bg-[#C44800] hover:bg-[#A63D00] text-white text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Изменить параметры
              </button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-[24px] sm:text-[28px] font-bold tracking-tight text-[#181816] leading-tight">
                Список покупок
              </h1>
              <p className="text-[13px] text-[#5F5C55] mt-0.5">
                {formatMouthsBreakdown(adults, childrenCount)} · {getCookScheduleLabel(cookDays, repeatDays)} · по отделам
              </p>
              {prefsSummary && (
                <p className="text-[13px] font-medium text-[#B64600] mt-1">
                  {prefsSummary}{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('setup')}
                    className="underline hover:text-[#8A3500] cursor-pointer"
                  >
                    Изменить
                  </button>
                </p>
              )}
            </div>

            {/* Interactive filter segmented control */}
            <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#EAE5DA] sm:w-auto w-full shrink-0">
              {(
                [
                  { id: 'all', label: `Всего (${activeItems.length + homeItems.length})` },
                  { id: 'todo', label: `Осталось купить (${activeItems.length - checkedCount})` },
                  { id: 'home', label: `Дома (${homeItems.length})` },
                ] as { id: ListFilter; label: string }[]
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(tab.id)}
                    className={`min-h-[40px] px-2.5 rounded-xl text-[12px] sm:text-[13px] font-semibold whitespace-nowrap transition cursor-pointer tabular-nums ${
                      active
                        ? 'bg-white text-[#181816] shadow-sm'
                        : 'text-[#5F5C55] hover:text-[#181816]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional auto-adjust switch — hidden when no actual swaps exist */}
          {(autoAdjustEconomy || (advertisedSavings > 0 && eligibleDescs.length > 0)) && (
            <button
              type="button"
              role="switch"
              aria-checked={autoAdjustEconomy}
              onClick={onAutoAdjustToggle}
              className={`w-full p-3.5 rounded-2xl border-2 text-left flex items-center justify-between gap-3 transition active:scale-[0.99] cursor-pointer ${
                autoAdjustEconomy
                  ? 'border-[#157A3B] bg-[#F2FBF5]'
                  : 'border-[#E4DFD4] bg-white hover:border-[#CFC8B8]'
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <SlidersHorizontal
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    autoAdjustEconomy ? 'text-[#157A3B]' : 'text-[#5F5C55]'
                  }`}
                />
                <div className="min-w-0">
                  <div className="text-[13px] font-bold text-[#181816] flex items-center gap-1.5 flex-wrap">
                    <span>Автоподстройка под бюджет</span>
                    {autoAdjustEconomy ? (
                      <>
                        <span className="text-[#157A3B] font-bold">
                          {advertisedSavings > 0
                            ? `активна (${formatPlusRub(advertisedSavings)})`
                            : 'активна'}
                        </span>
                        {budgetDiff < 0 && (
                          <span className="text-[#B42318] font-bold tabular-nums">
                            · выше бюджета на ~{formatRub(-budgetDiff)}
                          </span>
                        )}
                      </>
                    ) : (
                      advertisedSavings > 0 && (
                        <span className="text-[#157A3B] font-extrabold tabular-nums">
                          {formatPlusRub(advertisedSavings)}
                        </span>
                      )
                    )}
                  </div>
                  <div className="text-[12px] text-[#5F5C55] leading-snug mt-0.5">
                    {autoAdjustEconomy
                      ? swapTargetsText
                        ? `Замены по бюджету: ${swapTargetsText}.`
                        : 'Применены выгодные замены, лишнее можно отметить «Есть дома».'
                      : swapTargetsText
                        ? `Замены: ${swapTargetsText}`
                        : 'Подобрать более выгодные аналоги под бюджет'}
                  </div>
                </div>
              </div>
              <span
                className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                  autoAdjustEconomy ? 'bg-[#157A3B] justify-end' : 'bg-[#C9C3B8] justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
              </span>
            </button>
          )}

          {filter !== 'home' && visibleDepartments.length > 0 && (
            <div className="space-y-4">
              {visibleDepartments.map(({ dept, rows }) => (
                <div
                  key={dept}
                  className="bg-white rounded-3xl p-4 sm:p-5 border border-[#E4DFD4]"
                >
                  <div className="flex items-center justify-between pb-3 mb-1 border-b border-[#EFECE5]">
                    <h2 className="font-display text-[15px] font-bold text-[#181816]">
                      {dept}
                    </h2>
                    <span className="text-[12px] text-[#5F5C55] tabular-nums">
                      {rows.filter((r) => !r.checked).length} осталось
                    </span>
                  </div>

                  <div className="divide-y divide-[#EFECE5]">
                    {rows.map((item) => {
                      const price = getItemPriceForStore(item, store, effectiveEaters);
                      return (
                        <div key={item.id} className="py-3.5 first:pt-2.5 last:pb-1">
                          <div className="flex items-start gap-3">
                            {/* Large thumb-friendly checkbox */}
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={item.checked}
                              aria-label={`Отметить ${item.name}`}
                              onClick={() => onToggleCheck(item.id)}
                              className={`min-w-[44px] min-h-[44px] -ml-1 -mt-1 flex items-center justify-center rounded-2xl shrink-0 cursor-pointer transition active:scale-[0.95]`}
                            >
                              <span
                                className={`w-7 h-7 rounded-xl border-2 flex items-center justify-center transition ${
                                  item.checked
                                    ? 'bg-[#157A3B] border-[#157A3B] text-white'
                                    : 'bg-white border-[#C9C3B8]'
                                }`}
                              >
                                {item.checked && <Check className="w-4 h-4" strokeWidth={2.8} />}
                              </span>
                            </button>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => onToggleCheck(item.id)}
                                  className={`text-left text-[16px] font-semibold leading-snug cursor-pointer ${
                                    item.checked
                                      ? 'line-through text-[#8C877D]'
                                      : 'text-[#181816]'
                                  }`}
                                >
                                  {item.name}
                                </button>
                                <span
                                  className={`text-[15px] font-bold tabular-nums whitespace-nowrap shrink-0 ${
                                    item.checked ? 'text-[#8C877D]' : 'text-[#181816]'
                                  }`}
                                >
                                  ~{formatRub(price)}
                                </span>
                              </div>
                              <div className="text-[13px] text-[#5F5C55] mt-0.5 leading-snug">
                                {formatScaledItemUnit(item.unit, effectiveEaters, item)} · {item.usage}
                              </div>

                              {!item.checked && (
                                <div className="flex flex-wrap gap-2 mt-2.5">
                                  <button
                                    type="button"
                                    onClick={() => onMarkInHome(item.id)}
                                    className="min-h-[40px] px-3 rounded-xl bg-[#F6F4EF] hover:bg-[#EAE5DA] text-[13px] font-medium text-[#3F3D38] inline-flex items-center gap-1.5 transition active:scale-[0.98] cursor-pointer"
                                  >
                                    <Home className="w-3.5 h-3.5" />
                                    <span>Есть дома</span>
                                  </button>
                                  {item.swaps.length > 0 && (
                                    <button
                                      type="button"
                                      onClick={() => onOpenSwap(item.id)}
                                      className="min-h-[40px] px-3 rounded-xl bg-[#FFF0E5] hover:bg-[#FFE3CE] text-[13px] font-semibold text-[#B64600] inline-flex items-center gap-1.5 transition active:scale-[0.98] cursor-pointer"
                                    >
                                      <Repeat2 className="w-3.5 h-3.5" />
                                      <span>Заменить</span>
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {filter === 'todo' && visibleDepartments.length === 0 && (
            <div className="bg-[#E6F5EB] border border-[#BCE3C8] rounded-3xl p-6 text-center space-y-2">
              <div className="font-display text-[20px] font-bold text-[#115C2C]">
                Всё уже в корзине
              </div>
              <p className="text-[14px] text-[#114B26]">
                Осталось оплатить на кассе и выбрать, что приготовить первым.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('now')}
                className="mt-2 min-h-[46px] px-5 rounded-2xl bg-[#157A3B] text-white text-[14px] font-semibold cursor-pointer"
              >
                Перейти к рецепту
              </button>
            </div>
          )}

          {(filter === 'home' || (filter === 'all' && homeItems.length > 0)) && (
            <div className="bg-white/80 rounded-3xl p-4 sm:p-5 border border-dashed border-[#CFC8B8] space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="text-[14px] font-semibold text-[#5F5C55]">
                  Не покупать (уже есть дома)
                </div>
                {savedByHome > 0 && (
                  <span className="text-[13px] font-semibold text-[#157A3B] tabular-nums">
                    экономия ~{formatRub(savedByHome)}
                  </span>
                )}
              </div>

              {homeItems.length === 0 ? (
                <p className="text-[14px] text-[#5F5C55]">
                  Нажмите «Есть дома» у любого продукта, и мы вычтем его из суммы корзины.
                </p>
              ) : (
                <div className="divide-y divide-[#EAE5DA]">
                  {homeItems.map((item) => (
                    <div
                      key={item.id}
                      className="py-2.5 flex items-center justify-between gap-3"
                    >
                      <span className="text-[15px] text-[#5F5C55] line-through min-w-0 truncate">
                        {item.name} ({formatScaledItemUnit(item.unit, effectiveEaters, item)})
                      </span>
                      <button
                        type="button"
                        onClick={() => onRestoreItem(item.id)}
                        className="min-h-[40px] px-3 rounded-xl bg-[#FFF0E5] text-[#B64600] text-[13px] font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                      >
                        <Undo2 className="w-3.5 h-3.5" />
                        <span>Вернуть</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {!unlockedAll && (
            <div className="bg-[#FFF0E5] border border-[#F5CBA7] rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="font-display text-[17px] font-bold text-[#181816]">
                  Открыт бесплатный старт
                </div>
                <div className="text-[14px] text-[#5F5C55] mt-0.5">
                  Сохраните полное меню и список покупок на все 7 дней.
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('pay')}
                className="min-h-[48px] px-5 rounded-2xl bg-[#D95400] hover:bg-[#B64600] text-white text-[15px] font-semibold whitespace-nowrap shrink-0 transition active:scale-[0.98] cursor-pointer"
              >
                Открыть всю неделю
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
