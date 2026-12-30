'use client';

import { useMemo, useState } from 'react';
import {
  CalendarDays,
  Check,
  CheckCircle2,
  ChefHat,
  ChevronDown,
  ChevronUp,
  Copy,
  Home,
  MessageSquare,
  PiggyBank,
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
  formatMouthsBreakdown,
  formatPlusRub,
  formatPreferencesSummary,
  formatRub,
  formatScaledItemUnit,
  getCookScheduleLabel,
  getEffectiveEatersFactor,
  getItemPriceForStore,
  getStorePctShort,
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
  savingsNow: number;
  earnedBalance: number;
  savingsReason: string | null;
  onStoreChange: (store: StoreName) => void;
  onAutoAdjustToggle: () => void;
  onTogglePantry: (name: string) => void;
  onToggleCheck: (id: string) => void;
  onMarkInHome: (id: string) => void;
  onRestoreItem: (id: string) => void;
  onOpenSwap: (id: string) => void;
  onOpenPriceFeedback: () => void;
  onCheckAll: () => void;
  onResetChecks: () => void;
  onCopyList: () => void;
  onShareList: () => void;
  onNavigate: (view: AppView) => void;
  onStartCookingMenu?: () => void;
}

type ListFilter = 'all' | 'todo' | 'checked' | 'home';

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
  savingsNow,
  earnedBalance,
  savingsReason,
  onStoreChange,
  onAutoAdjustToggle,
  onTogglePantry,
  onToggleCheck,
  onMarkInHome,
  onRestoreItem,
  onOpenSwap,
  onOpenPriceFeedback,
  onCheckAll,
  onResetChecks,
  onCopyList,
  onShareList,
  onNavigate,
  onStartCookingMenu,
}: ShoppingListViewProps) {
  const [filter, setFilter] = useState<ListFilter>('all');
  const [storeSwitcherOpen, setStoreSwitcherOpen] = useState(false);
  const [candidateStore, setCandidateStore] = useState<StoreName | null>(null);
  const [pantryOpen, setPantryOpen] = useState(false);

  const effectiveEaters = getEffectiveEatersFactor(adults, childrenCount, portionSize);
  const prefsSummary = formatPreferencesSummary(
    dietType,
    hasRestrictions,
    excludedTags,
    customExclusions
  );

  const activeItems = useMemo(() => items.filter((i) => !i.inHome), [items]);
  const homeItems = useMemo(() => items.filter((i) => i.inHome), [items]);
  const uncheckedItems = useMemo(
    () => activeItems.filter((i) => !i.checked),
    [activeItems]
  );
  const checkedCount = activeItems.length - uncheckedItems.length;
  const remainingCount = uncheckedItems.length;

  const basketTotal = useMemo(
    () =>
      activeItems.reduce(
        (sum, i) => sum + getItemPriceForStore(i, store, effectiveEaters),
        0
      ),
    [activeItems, effectiveEaters, store]
  );
  const remainingTotal = useMemo(
    () =>
      uncheckedItems.reduce(
        (sum, i) => sum + getItemPriceForStore(i, store, effectiveEaters),
        0
      ),
    [effectiveEaters, store, uncheckedItems]
  );

  const savedByHome = useMemo(
    () =>
      homeItems.reduce(
        (sum, i) => sum + getItemPriceForStore(i, store, effectiveEaters),
        0
      ),
    [effectiveEaters, homeItems, store]
  );

  // Preview total for candidate store (exact same coefficient table)
  const candidateBasketTotal = useMemo(() => {
    if (!candidateStore) return null;
    return activeItems.reduce(
      (sum, i) => sum + getItemPriceForStore(i, candidateStore, effectiveEaters),
      0
    );
  }, [activeItems, candidateStore, effectiveEaters]);

  // Honest auto-adjust: ONLY inspect actual swaps currently applied in items
  const appliedSwaps = useMemo(() => {
    const swaps: { label: string; diff: number }[] = [];
    for (const item of items) {
      if (!item.beforeEconomy || item.inHome) continue;
      const beforeItem: ShoppingItem = {
        ...item,
        name: item.beforeEconomy.name,
        unit: item.beforeEconomy.unit,
        price: item.beforeEconomy.price,
        beforeEconomy: undefined,
      };
      const beforePrice = getItemPriceForStore(beforeItem, store, effectiveEaters);
      const afterPrice = getItemPriceForStore(item, store, effectiveEaters);
      const diff = beforePrice - afterPrice;
      if (diff > 0) {
        swaps.push({
          label: `${item.beforeEconomy.name} → ${item.name}`,
          diff,
        });
      }
    }
    return swaps;
  }, [effectiveEaters, items, store]);

  const appliedSwapSavings = useMemo(
    () => appliedSwaps.reduce((s, x) => s + x.diff, 0),
    [appliedSwaps]
  );

  const missingPantryNames = useMemo(
    () => PANTRY_OPTIONS.filter((name) => !pantryHome.includes(name)),
    [pantryHome]
  );

  const budgetDiff = budget - basketTotal;
  const adjLow = Math.round(basketTotal * 0.9);
  const adjHigh = Math.round(basketTotal * 1.1);
  void mealsCount;
  void includeVitamins;

  const visibleDepartments = useMemo(() => {
    const source =
      filter === 'todo'
        ? uncheckedItems
        : filter === 'checked'
          ? activeItems.filter((i) => i.checked)
          : activeItems;
    const deptNames = Array.from(new Set(source.map((i) => i.dept)));
    return deptNames.map((dept) => ({
      dept,
      rows: source.filter((i) => i.dept === dept),
    }));
  }, [activeItems, filter, uncheckedItems]);

  const hasAnySwappableItem = useMemo(
    () => activeItems.some((i) => i.swaps.length > 0),
    [activeItems]
  );

  const handleConfirmCandidateStore = () => {
    if (candidateStore && candidateStore !== store) {
      onStoreChange(candidateStore);
    }
    setCandidateStore(null);
    setStoreSwitcherOpen(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-44 md:pb-28 space-y-4">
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

      {/* Rich black top summary & real savings card (immediately visible on open) */}
      <section
        aria-label="Сводка корзины и реальная экономия"
        className="bg-[#181816] text-white rounded-3xl p-5 sm:p-6 shadow-[0_10px_28px_rgba(24,24,22,0.16)] grid grid-cols-1 md:grid-cols-12 gap-5 items-center"
      >
        <div className="md:col-span-7 space-y-3 min-w-0">
          <div className="space-y-1">
            <div className="text-[12.5px] font-semibold text-white/70">
              Ориентир корзины (запас ±10%)
            </div>
            <div className="font-display text-[28px] sm:text-[34px] font-extrabold tracking-tight leading-none tabular-nums">
              {formatRub(adjLow)} – {formatRub(adjHigh)}
            </div>
            <div className="text-[14px] font-semibold tabular-nums pt-1">
              Расчёт по списку: ~{formatRub(basketTotal)} ·{' '}
              <span className={budgetDiff >= 0 ? 'text-[#8CE0A7]' : 'text-[#FCA5A5]'}>
                {budgetDiff >= 0
                  ? `в бюджете (${formatRub(budget)})`
                  : `выше бюджета на ${formatRub(-budgetDiff)}`}
              </span>
            </div>
            <div className="text-[12.5px] text-white/75 leading-snug">
              {store} · {STORE_NOTES[store]}
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-white/10">
            <div className="flex items-baseline justify-between gap-3 tabular-nums">
              <span className="text-[14px] font-semibold text-white/90">
                Куплено {checkedCount} из {activeItems.length}
              </span>
              <span className="text-[18px] sm:text-[20px] font-extrabold text-white leading-none">
                ~{formatRub(remainingTotal)}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#D95400] rounded-full transition-all duration-300"
                style={{
                  width: `${
                    activeItems.length > 0
                      ? Math.round((checkedCount / activeItems.length) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          <div
            className={`rounded-2xl px-4 py-3 border space-y-1 ${
              savingsNow > 0
                ? 'bg-[#113D23] border-[#248A4D]/70'
                : savingsNow < 0
                  ? 'bg-[#3D1B18] border-[#B42318]/60'
                  : 'bg-white/[0.06] border-white/15'
            }`}
          >
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-white/85">
                <TrendingUp
                  className={`w-4 h-4 shrink-0 ${
                    savingsNow > 0
                      ? 'text-[#7CEB9F]'
                      : savingsNow < 0
                        ? 'text-[#FCA5A5]'
                        : 'text-white/70'
                  }`}
                />
                <span>
                  {savingsNow < 0 ? 'Изменение от старта' : 'Сэкономлено сейчас (реально)'}
                </span>
              </span>
              <span
                className={`font-display text-[22px] sm:text-[24px] font-extrabold leading-none tracking-tight tabular-nums ${
                  savingsNow > 0
                    ? 'text-[#7CEB9F]'
                    : savingsNow < 0
                      ? 'text-[#FCA5A5]'
                      : 'text-white'
                }`}
              >
                {savingsNow > 0
                  ? `+~${formatRub(savingsNow)}`
                  : savingsNow < 0
                    ? `+${formatRub(-savingsNow)} к старту`
                    : '0 ₽'}
              </span>
            </div>

            {earnedBalance > 0 && (
              <div className="text-[12px] font-semibold text-[#8CE0A7] tabular-nums">
                В копилке всего: ~{formatRub(earnedBalance)}
              </div>
            )}

            <p className="text-[12px] text-white/75 leading-snug">
              {savingsNow > 0
                ? [
                    savedByHome > 0 ? `Есть дома: −${formatRub(savedByHome)}` : null,
                    appliedSwapSavings > 0
                      ? `Автозамены: −${formatRub(appliedSwapSavings)}`
                      : null,
                    savingsReason &&
                    !savingsReason.startsWith('Есть дома') &&
                    savingsReason !== 'Автоподстройка'
                      ? savingsReason
                      : null,
                  ]
                    .filter(Boolean)
                    .join(' · ') || 'Реальная разница от стартового списка'
                : savingsNow < 0 && savedByHome > 0
                  ? `Убрано Есть дома: −${formatRub(savedByHome)}, но выбран более дорогой магазин (${store}).`
                  : 'Экономия — это разница от стартового списка, когда отмечаете Есть дома, меняете магазин или берёте замену дешевле.'}
            </p>
          </div>
        </div>

        <div className="md:col-span-5 space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onCopyList}
              className="min-h-[48px] px-3 rounded-xl bg-white/12 hover:bg-white/20 text-white text-[13.5px] font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer"
            >
              <Copy className="w-4 h-4 shrink-0" />
              <span>Скопировать</span>
            </button>
            <button
              type="button"
              onClick={onShareList}
              className="min-h-[48px] px-3 rounded-xl bg-white/12 hover:bg-white/20 text-white text-[13.5px] font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>Отправить</span>
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="min-h-[46px] px-2.5 rounded-xl bg-white/12 hover:bg-white/20 text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer"
            >
              <CalendarDays className="w-4 h-4 shrink-0" />
              <span>Меню</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('now')}
              className="min-h-[46px] px-2.5 rounded-xl bg-white/12 hover:bg-white/20 text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer"
            >
              <ChefHat className="w-4 h-4 shrink-0" />
              <span>Рецепт</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('earned')}
              className="min-h-[46px] px-2.5 rounded-xl bg-[#113D23] hover:bg-[#164E2D] border border-[#248A4D] text-[#7CEB9F] text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer"
            >
              <PiggyBank className="w-4 h-4 shrink-0" />
              <span>Копилка</span>
            </button>
          </div>
        </div>
      </section>

      {/* Heading + ONE prominent main total line directly underneath */}
      <header className="space-y-1.5">
        <div className="flex items-start justify-between gap-3">
          <h1 className="font-display text-[26px] sm:text-[30px] font-bold tracking-tight text-[#181816] leading-tight">
            Список покупок
          </h1>
          <button
            type="button"
            onClick={onShareList}
            className="min-h-[40px] px-3 rounded-xl border border-[#E4DFD4] bg-white hover:bg-[#EFECE5] text-[#181816] text-[13px] font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Share2 className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Отправить</span>
          </button>
        </div>

        <p className="text-[16px] sm:text-[18px] font-bold text-[#181816] leading-snug tabular-nums">
          К покупке сейчас: ~{formatRub(basketTotal)} · осталось купить {remainingCount} из{' '}
          {activeItems.length} ·{' '}
          <span className={budgetDiff >= 0 ? 'text-[#157A3B]' : 'text-[#B42318]'}>
            {budgetDiff >= 0
              ? `в бюджете (${formatRub(budget)})`
              : `выше бюджета на ${formatRub(-budgetDiff)}`}
          </span>
        </p>

        <p className="text-[12px] text-[#5F5C55] leading-snug tabular-nums">
          Ориентир с запасом ±10%: {formatRub(adjLow)} – {formatRub(adjHigh)} ·{' '}
          {formatMouthsBreakdown(adults, childrenCount)} · {getCookScheduleLabel(cookDays, repeatDays)}
        </p>

        {prefsSummary && (
          <p className="text-[13px] font-medium text-[#B64600]">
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
      </header>

      {/* Top compact controls (never pushed below all items on mobile) */}
      <div className="space-y-2.5">
        {/* Collapsed Store Switcher with confirmation preview */}
        <div className="bg-white rounded-2xl border border-[#E4DFD4] overflow-hidden">
          <button
            type="button"
            aria-expanded={storeSwitcherOpen}
            onClick={() => {
              setStoreSwitcherOpen((v) => !v);
              setCandidateStore(null);
            }}
            className="w-full min-h-[48px] px-4 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-[#FAF8F4] transition"
          >
            <span className="inline-flex items-center gap-2 min-w-0">
              <StoreBadge store={store} size="sm" />
              <span className="text-[14px] font-semibold text-[#181816] leading-tight break-words min-w-0">
                Магазин: {store} · {getStorePctShort(store)} ·{' '}
                <span className="text-[#B64600] font-bold">Сменить</span>
              </span>
            </span>
            {storeSwitcherOpen ? (
              <ChevronUp className="w-5 h-5 text-[#5F5C55] shrink-0" />
            ) : (
              <ChevronDown className="w-5 h-5 text-[#5F5C55] shrink-0" />
            )}
          </button>

          {storeSwitcherOpen && (
            <div className="p-3.5 pt-2 border-t border-[#EFECE5] space-y-3">
              <div
                role="radiogroup"
                aria-label="Выбор магазина"
                className="grid grid-cols-2 sm:grid-cols-3 gap-1.5"
              >
                {STORE_LIST.map((st) => {
                  const selected = (candidateStore ?? store) === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setCandidateStore(st === store ? null : st)}
                      className={`min-h-[46px] px-2.5 py-2 rounded-xl text-[13px] font-semibold border flex items-center gap-2 text-left transition cursor-pointer ${
                        selected
                          ? 'border-[#D95400] bg-[#FFF0E5] text-[#B64600]'
                          : 'border-[#E4DFD4] bg-[#F6F4EF] text-[#181816] hover:border-[#CFC8B8]'
                      }`}
                    >
                      <StoreBadge store={st} size="sm" />
                      <span className="leading-tight break-words min-w-0">{st}</span>
                    </button>
                  );
                })}
              </div>

              {/* Candidate confirmation preview */}
              {candidateStore && candidateStore !== store && candidateBasketTotal !== null && (
                <div className="rounded-2xl bg-[#FAF8F4] border border-[#E4DFD4] p-3.5 space-y-2.5">
                  <div className="text-[14px] font-semibold text-[#181816] tabular-nums">
                    {(() => {
                      const diff = candidateBasketTotal - basketTotal;
                      const diffText =
                        diff > 0
                          ? `+${formatRub(diff)} дороже`
                          : diff < 0
                            ? `−${formatRub(-diff)} дешевле`
                            : 'та же цена';
                      return `В сети ${candidateStore} список ~${formatRub(candidateBasketTotal)} (${diffText})`;
                    })()}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleConfirmCandidateStore}
                      className="min-h-[46px] px-4 rounded-xl bg-[#C44800] hover:bg-[#A63D00] text-white text-[14px] font-bold cursor-pointer transition active:scale-[0.98]"
                    >
                      Пересчитать в {candidateStore}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCandidateStore(null);
                        setStoreSwitcherOpen(false);
                      }}
                      className="min-h-[46px] px-4 rounded-xl border border-[#CFC8B8] bg-white hover:bg-[#EFECE5] text-[#181816] text-[14px] font-semibold cursor-pointer transition"
                    >
                      Остаться в {store}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Collapsed 1-line Base Pantry block (all 6 default to Дома ✓) */}
        <div className="bg-white rounded-2xl border border-[#E4DFD4] overflow-hidden">
          <button
            type="button"
            aria-expanded={pantryOpen}
            onClick={() => setPantryOpen((v) => !v)}
            className="w-full min-h-[46px] px-4 py-2 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-[#FAF8F4] transition"
          >
            <span className="text-[14px] font-semibold text-[#181816] leading-tight">
              {missingPantryNames.length === 0 ? (
                <span className="text-[#115C2C]">Базовые: дома всё ✓</span>
              ) : (
                <span>
                  Базовые: в корзине {missingPantryNames.length} ({missingPantryNames.join(', ')})
                </span>
              )}
            </span>
            {pantryOpen ? (
              <ChevronUp className="w-5 h-5 text-[#5F5C55] shrink-0" />
            ) : (
              <ChevronDown className="w-5 h-5 text-[#5F5C55] shrink-0" />
            )}
          </button>

          {pantryOpen && (
            <div className="px-4 pb-4 pt-2 border-t border-[#EFECE5] space-y-3">
              <div>
                <div className="text-[14px] font-bold text-[#181816]">
                  Базовые продукты
                </div>
                <div className="text-[12px] text-[#5F5C55] mt-0.5">
                  Обычно это уже есть дома. Отметьте те, которых нет — добавим в корзину
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PANTRY_OPTIONS.map((name) => {
                  const isHome = pantryHome.includes(name);
                  const tpl = PANTRY_CATALOG_ITEMS[name];
                  const itemPrice = tpl
                    ? getItemPriceForStore(
                        { ...tpl, checked: false, inHome: false, packsCount: 1 },
                        store,
                        1
                      )
                    : null;
                  return (
                    <button
                      key={name}
                      type="button"
                      aria-pressed={!isHome}
                      onClick={() => onTogglePantry(name)}
                      className={`min-h-[46px] px-3.5 py-2 rounded-xl border-2 flex items-center justify-between gap-2 text-left transition cursor-pointer ${
                        isHome
                          ? 'border-[#BCE3C8] bg-[#F2FBF5] text-[#115C2C]'
                          : 'border-[#D95400] bg-[#FFF0E5] text-[#9A3A00]'
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block text-[14px] font-semibold text-[#181816] leading-tight">
                          {name}
                        </span>
                        {!isHome && itemPrice !== null && (
                          <span className="block text-[11.5px] text-[#9A3A00] tabular-nums">
                            в корзине · ~{formatRub(itemPrice)}
                          </span>
                        )}
                      </span>
                      <span
                        className={`text-[12.5px] font-bold px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0 ${
                          isHome
                            ? 'bg-white text-[#157A3B] border border-[#BCE3C8]'
                            : 'bg-[#D95400] text-white'
                        }`}
                      >
                        {isHome ? 'Дома ✓' : 'Нет дома'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Filter tabs — transparent counts so Осталось + Взято + Дома = Всего */}
        <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#EAE5DA] w-full">
          {(
            [
              { id: 'all', label: `Всего (${activeItems.length + homeItems.length})` },
              { id: 'todo', label: `Осталось (${remainingCount})` },
              { id: 'checked', label: `Взято (${checkedCount})` },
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
                className={`min-h-[42px] px-1 sm:px-2 rounded-xl text-[11px] sm:text-[13px] font-semibold whitespace-nowrap transition cursor-pointer tabular-nums ${
                  active
                    ? 'bg-white text-[#B64600] border border-[#E6D6C3] shadow-sm font-bold'
                    : 'text-[#5F5C55] hover:text-[#181816]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Active tab context + 1-tap quick actions (always reachable at top) */}
        <div className="bg-white rounded-2xl border border-[#E4DFD4] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="text-[12.5px] sm:text-[13px] font-semibold text-[#3F3D38] tabular-nums">
            {filter === 'all' &&
              `Весь список: осталось ${remainingCount} · взято ${checkedCount}${
                homeItems.length > 0 ? ` · дома ${homeItems.length}` : ''
              }`}
            {filter === 'todo' &&
              (remainingCount > 0
                ? `Осталось купить: ${remainingCount} шт · ~${formatRub(remainingTotal)}`
                : 'Осталось купить: 0 — всё уже отмечено')}
            {filter === 'checked' && `Отмечено галочкой: ${checkedCount} шт`}
            {filter === 'home' && `Уже есть дома: ${homeItems.length} шт`}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {remainingCount > 0 && (
              <button
                type="button"
                onClick={onCheckAll}
                className="min-h-[36px] px-3 rounded-xl bg-[#157A3B] hover:bg-[#115C2C] text-white text-[12.5px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition active:scale-[0.97] cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
                <span>Всё куплено</span>
              </button>
            )}
            {checkedCount > 0 && (
              <button
                type="button"
                onClick={onResetChecks}
                className="min-h-[36px] px-3 rounded-xl bg-[#FFF0E5] hover:bg-[#FFE3CE] border border-[#F2C9A8] text-[#B64600] text-[12.5px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition active:scale-[0.97] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Снять галочки</span>
              </button>
            )}
          </div>
        </div>

        {/* Honest auto-adjust toggle — NEVER shows fake +N ₽ or unapplied swaps when OFF */}
        {(autoAdjustEconomy || hasAnySwappableItem) && (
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
                <div className="text-[13.5px] font-bold text-[#181816] flex items-center gap-1.5 flex-wrap">
                  <span>Автоподстройка под бюджет</span>
                  {autoAdjustEconomy && appliedSwapSavings > 0 && (
                    <span className="text-[#157A3B] font-extrabold tabular-nums">
                      {formatPlusRub(appliedSwapSavings)}
                    </span>
                  )}
                </div>
                <div className="text-[12px] text-[#5F5C55] leading-snug mt-0.5">
                  {autoAdjustEconomy
                    ? appliedSwaps.length > 0
                      ? `Замены в корзине: ${appliedSwaps.map((s) => s.label).join(', ')}`
                      : 'Включена: подходящих более дешёвых замен в текущем списке нет.'
                    : 'Заменить дорогие позиции на выгодные аналоги'}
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
      </div>

      {/* Department checklists */}
      <section className="space-y-4">
        {filter === 'all' && remainingCount === 0 && activeItems.length > 0 && (
          <div className="bg-[#E6F5EB] border-2 border-[#157A3B]/30 rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-[14.5px] font-bold text-[#115C2C]">
              <CheckCircle2 className="w-5 h-5 text-[#157A3B] shrink-0" />
              <span>Всё куплено — можно начинать готовить по меню</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() =>
                  onStartCookingMenu ? onStartCookingMenu() : onNavigate('menu')
                }
                className="min-h-[42px] px-5 rounded-xl bg-[#157A3B] hover:bg-[#115C2C] text-white text-[14px] font-bold cursor-pointer inline-flex items-center gap-1.5 shadow-sm transition active:scale-[0.98]"
              >
                <ChefHat className="w-4 h-4 shrink-0" />
                <span>Приступить</span>
              </button>
              <button
                type="button"
                onClick={onResetChecks}
                className="min-h-[42px] px-3.5 rounded-xl bg-white border border-[#BCE3C8] text-[#115C2C] text-[13px] font-semibold cursor-pointer"
              >
                Снять галочки
              </button>
            </div>
          </div>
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
                      <div
                        key={item.id}
                        className={`py-3.5 first:pt-2.5 last:pb-1 transition-colors ${
                          item.checked ? 'bg-[#F2FBF5]/85 rounded-2xl px-2.5 -mx-2.5' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={item.checked}
                            aria-label={`Отметить ${item.name}`}
                            onClick={() => onToggleCheck(item.id)}
                            className="min-w-[44px] min-h-[44px] -ml-1 -mt-1 flex items-center justify-center rounded-2xl shrink-0 cursor-pointer transition active:scale-[0.95]"
                          >
                            <span
                              className={`w-7 h-7 rounded-xl border-2 flex items-center justify-center transition shadow-xs ${
                                item.checked
                                  ? 'bg-[#157A3B] border-[#157A3B] text-white'
                                  : 'bg-white border-[#7A756B]'
                              }`}
                            >
                              {item.checked && <Check className="w-4 h-4" strokeWidth={3} />}
                            </span>
                          </button>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => onToggleCheck(item.id)}
                                className={`text-left text-[16px] font-semibold leading-snug cursor-pointer ${
                                  item.checked
                                    ? 'line-through text-[#6A756C]'
                                    : 'text-[#181816]'
                                }`}
                              >
                                {item.name}
                              </button>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {item.checked && (
                                  <span className="text-[11px] font-bold text-[#157A3B] uppercase tracking-tight">
                                    Куплено
                                  </span>
                                )}
                                <span
                                  className={`text-[15px] font-bold tabular-nums whitespace-nowrap ${
                                    item.checked ? 'text-[#6A756C]' : 'text-[#181816]'
                                  }`}
                                >
                                  ~{formatRub(price)}
                                </span>
                              </div>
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

        {filter === 'checked' && visibleDepartments.length === 0 && (
          <div className="bg-white/80 rounded-3xl p-5 border border-dashed border-[#CFC8B8] text-center space-y-1.5">
            <div className="text-[15px] font-semibold text-[#181816]">
              Пока ничего не отмечено галочкой
            </div>
            <p className="text-[13.5px] text-[#5F5C55]">
              Нажимайте на кружок слева у продукта в магазине — он перейдёт сюда. А если продукт уже на кухне, жмите Есть дома.
            </p>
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
                  вычтено ~{formatRub(savedByHome)}
                </span>
              )}
            </div>

            {homeItems.length === 0 ? (
              <p className="text-[14px] text-[#5F5C55]">
                Нажмите Есть дома у любого продукта, и мы вычтем его из суммы корзины.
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

        {/* Quiet utility links (no duplicate totals!) */}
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

      {/* Black sticky bottom summary bar on ALL widths (sits cleanly above MobileBottomNav on mobile) */}
      <div className="fixed left-0 right-0 bottom-[calc(69px+env(safe-area-inset-bottom,0px))] md:bottom-0 z-40 bg-[#181816] text-white border-t border-white/15 shadow-[0_-6px_24px_rgba(24,24,22,0.22)] px-3.5 sm:px-4 py-2.5 md:pb-[max(10px,env(safe-area-inset-bottom))]">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
          <div className="min-w-0 leading-tight tabular-nums">
            <div className="text-[13px] sm:text-[15px] font-bold truncate">
              {remainingCount > 0
                ? `Осталось: ${remainingCount} шт · ~${formatRub(remainingTotal)}`
                : `Всё куплено · ~${formatRub(basketTotal)}`}
            </div>
            {savingsNow > 0 && (
              <div className="text-[11.5px] sm:text-[12.5px] font-bold text-[#7CEB9F] truncate">
                Сэкономлено сейчас: +~{formatRub(savingsNow)}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {remainingCount > 0 ? (
              <button
                type="button"
                onClick={onCheckAll}
                className="min-h-[40px] px-2.5 sm:px-3.5 rounded-xl bg-[#157A3B] hover:bg-[#115C2C] text-white text-[12.5px] sm:text-[14px] font-bold inline-flex items-center gap-1 whitespace-nowrap transition active:scale-[0.97] cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.8} />
                <span>Всё куплено</span>
              </button>
            ) : (
              activeItems.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onStartCookingMenu ? onStartCookingMenu() : onNavigate('menu')
                  }
                  className="min-h-[40px] px-3.5 sm:px-4 rounded-xl bg-[#157A3B] hover:bg-[#115C2C] text-white text-[13px] sm:text-[14px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition active:scale-[0.97] cursor-pointer"
                >
                  <ChefHat className="w-4 h-4 shrink-0" />
                  <span>Приступить</span>
                </button>
              )
            )}
            <button
              type="button"
              onClick={onCopyList}
              className="min-h-[40px] px-3 sm:px-4 rounded-xl bg-[#D95400] hover:bg-[#B64600] text-white text-[12.5px] sm:text-[14px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition active:scale-[0.97] cursor-pointer"
            >
              <Copy className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Скопировать</span>
              <span className="sm:hidden">Копия</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
