'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import HeaderBar from '@/components/HeaderBar';
import MobileBottomNav from '@/components/MobileBottomNav';
import StartView from '@/components/StartView';
import SetupWizardView from '@/components/SetupWizardView';
import ShoppingListView from '@/components/ShoppingListView';
import MenuView from '@/components/MenuView';
import NowRecipeView from '@/components/NowRecipeView';
import PlansView from '@/components/PlansView';
import {
  BudgetSheet,
  DishSwapSheet,
  PriceFeedbackSheet,
  ProductSwapSheet,
} from '@/components/BottomSheets';
import {
  MEAL_SLOT_LABELS,
  PAYWALL_ENABLED,
  STORE_MULTIPLIERS,
  VITAMIN_ITEMS,
  VITAMIN_ITEM_IDS,
  applyDietAndRestrictions,
  applyEconomyMode,
  createInitialState,
  filterVitaminItemsByPrefs,
  formatPlusRub,
  getBudgetBounds,
  getDietLabel,
  getEconomySwapSavings,
  getOrderedMealSlots,
  normalizeDietType,
  normalizeExcludedTags,
  normalizeLunchboxCount,
  normalizeMealSlots,
  normalizeMealsPerDay,
  normalizePeopleOption,
  normalizeStoreName,
  restoreStandardItems,
  type AppView,
  type BatonState,
  type DietType,
  type MealSlot,
  type PeopleOption,
  type PlanType,
  type PrepDaysOption,
  type StoreName,
} from '@/lib/baton-data';
import {
  buildAutoWeeklyPlan,
  buildShoppingListForWeeklyPlan,
  getMatchingDishesForSlot,
} from '@/lib/russian-dishes';

const STORAGE_KEY = 'baton_static_v1';

export default function BatonApp() {
  const [state, setState] = useState<BatonState>(() => createInitialState());
  const [hydrated, setHydrated] = useState(false);

  // Modal sheets
  const [swapItemId, setSwapItemId] = useState<string | null>(null);
  const [swapDayId, setSwapDayId] = useState<string | null>(null);
  const [budgetSheetOpen, setBudgetSheetOpen] = useState(false);
  const [priceSheetOpen, setPriceSheetOpen] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  // Load saved state cleanly after hydration
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<BatonState>;
          if (parsed && typeof parsed === 'object') {
            setState((prev) => ({
              ...prev,
              people: parsed.people ? normalizePeopleOption(parsed.people) : prev.people,
              mealsPerDay: parsed.mealsPerDay
                ? normalizeMealsPerDay(parsed.mealsPerDay)
                : prev.mealsPerDay,
              mealSlots: parsed.mealSlots
                ? normalizeMealSlots(parsed.mealSlots)
                : prev.mealSlots,
              store: parsed.store ? normalizeStoreName(parsed.store) : prev.store,
              budget: typeof parsed.budget === 'number' ? parsed.budget : prev.budget,
              prepDays: parsed.prepDays || prev.prepDays,
              lunchbox:
                typeof parsed.lunchbox === 'boolean' ? parsed.lunchbox : prev.lunchbox,
              lunchboxCount: normalizeLunchboxCount(
                parsed.lunchboxCount,
                prev.lunchboxCount
              ),
              includeVitamins:
                typeof parsed.includeVitamins === 'boolean'
                  ? parsed.includeVitamins
                  : prev.includeVitamins,
              autoAdjustEconomy:
                typeof parsed.autoAdjustEconomy === 'boolean'
                  ? parsed.autoAdjustEconomy
                  : prev.autoAdjustEconomy,
              dietType: parsed.dietType
                ? normalizeDietType(parsed.dietType)
                : prev.dietType,
              hasRestrictions:
                typeof parsed.hasRestrictions === 'boolean'
                  ? parsed.hasRestrictions
                  : prev.hasRestrictions,
              excludedTags: parsed.excludedTags
                ? normalizeExcludedTags(parsed.excludedTags)
                : prev.excludedTags,
              selectedPlan: parsed.selectedPlan || prev.selectedPlan,
              unlockedAll: PAYWALL_ENABLED
                ? typeof parsed.unlockedAll === 'boolean'
                  ? parsed.unlockedAll
                  : prev.unlockedAll
                : true,
              activeDayId: parsed.activeDayId || prev.activeDayId,
              activeMealSlot:
                parsed.activeMealSlot === 'breakfast' ||
                parsed.activeMealSlot === 'lunch' ||
                parsed.activeMealSlot === 'dinner'
                  ? parsed.activeMealSlot
                  : prev.activeMealSlot,
              daySlotDishes:
                parsed.daySlotDishes && typeof parsed.daySlotDishes === 'object'
                  ? parsed.daySlotDishes
                  : prev.daySlotDishes,
              likedDishIds: Array.isArray(parsed.likedDishIds)
                ? parsed.likedDishIds.filter((x): x is string => typeof x === 'string')
                : prev.likedDishIds,
              dislikedDishIds: Array.isArray(parsed.dislikedDishIds)
                ? parsed.dislikedDishIds.filter((x): x is string => typeof x === 'string')
                : prev.dislikedDishIds,
              pantryHome: Array.isArray(parsed.pantryHome)
                ? parsed.pantryHome
                : prev.pantryHome,
              cookedIds: Array.isArray(parsed.cookedIds)
                ? parsed.cookedIds
                : prev.cookedIds,
              items:
                Array.isArray(parsed.items) && parsed.items.length > 0
                  ? parsed.items
                  : prev.items,
              menuDays:
                Array.isArray(parsed.menuDays) && parsed.menuDays.length > 0
                  ? parsed.menuDays.map((d) => ({
                      ...d,
                      locked: PAYWALL_ENABLED ? d.locked : false,
                    }))
                  : prev.menuDays,
            }));
          }
        }
      } catch {
        // Ignore storage read issues in private mode
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  // Persist user progress locally for offline store usage
  useEffect(() => {
    if (!hydrated) return;
    try {
      const { view: _ignore, ...persistable } = state;
      void _ignore;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
    } catch {
      // Ignore quota errors
    }
  }, [state, hydrated]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const navigate = useCallback((view: AppView) => {
    const target: AppView = !PAYWALL_ENABLED && view === 'pay' ? 'menu' : view;
    setState((prev) => ({ ...prev, view: target }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const uncheckedCount = useMemo(
    () => state.items.filter((i) => !i.inHome && !i.checked).length,
    [state.items]
  );

  const swapItem = useMemo(
    () => state.items.find((i) => i.id === swapItemId) || null,
    [state.items, swapItemId]
  );

  const swapDay = useMemo(
    () => state.menuDays.find((d) => d.id === swapDayId) || null,
    [state.menuDays, swapDayId]
  );

  const handlePeopleChange = (people: PeopleOption) => {
    setState((prev) => ({ ...prev, people }));
  };

  const handleToggleMealSlot = (slot: MealSlot) => {
    setState((prev) => {
      const exists = prev.mealSlots.includes(slot);
      if (exists && prev.mealSlots.length === 1) {
        showToast('Оставьте хотя бы один приём пищи в день');
        return prev;
      }
      const nextSlots = exists
        ? prev.mealSlots.filter((s) => s !== slot)
        : [...prev.mealSlots, slot];
      return { ...prev, mealSlots: nextSlots };
    });
  };

  const handleLunchboxCountChange = (lunchboxCount: number) => {
    setState((prev) => ({ ...prev, lunchboxCount: Math.min(10, Math.max(1, lunchboxCount)) }));
  };

  const handleStoreChange = (store: StoreName) => {
    setState((prev) => ({ ...prev, store }));
    showToast(`Цены пересчитаны под «${store}»`);
  };

  const handleBudgetChange = (budget: number) => {
    setState((prev) => ({ ...prev, budget }));
  };

  const handlePrepDaysChange = (prepDays: PrepDaysOption) => {
    setState((prev) => ({ ...prev, prepDays }));
  };

  const handleLunchboxToggle = () => {
    setState((prev) => {
      const next = !prev.lunchbox;
      showToast(
        next ? 'Ссобойки включены: остатки ужина на завтра' : 'Режим ссобоек выключен'
      );
      return { ...prev, lunchbox: next };
    });
  };

  const handleVitaminsToggle = () => {
    setState((prev) => {
      const next = !prev.includeVitamins;
      const baseItems = prev.items.filter((i) => !VITAMIN_ITEM_IDS.has(i.id));
      const allowedVitamins = filterVitaminItemsByPrefs(
        VITAMIN_ITEMS,
        prev.hasRestrictions ? prev.excludedTags : []
      );
      const nextItems = next
        ? [
            ...baseItems,
            ...allowedVitamins.map((v) => ({
              ...v,
              swaps: v.swaps.map((s) => ({ ...s })),
            })),
          ]
        : baseItems;
      showToast(
        next
          ? 'Добавили витамины в список с учётом ваших ограничений'
          : 'Убрали раздел с витаминами из списка'
      );
      return { ...prev, includeVitamins: next, items: nextItems };
    });
  };

  const handleDietTypeChange = (dietType: DietType) => {
    setState((prev) => {
      const nextItems = applyDietAndRestrictions(
        prev.items,
        dietType,
        prev.hasRestrictions,
        prev.excludedTags,
        prev.includeVitamins
      );
      return {
        ...prev,
        dietType,
        items: prev.autoAdjustEconomy ? applyEconomyMode(nextItems) : nextItems,
      };
    });
  };

  const handleHasRestrictionsToggle = () => {
    setState((prev) => {
      const hasRestrictions = !prev.hasRestrictions;
      const nextItems = applyDietAndRestrictions(
        prev.items,
        prev.dietType,
        hasRestrictions,
        prev.excludedTags,
        prev.includeVitamins
      );
      return {
        ...prev,
        hasRestrictions,
        items: prev.autoAdjustEconomy ? applyEconomyMode(nextItems) : nextItems,
      };
    });
  };

  const handleToggleExcludedTag = (tagId: string) => {
    setState((prev) => {
      const exists = prev.excludedTags.includes(tagId);
      const excludedTags = exists
        ? prev.excludedTags.filter((id) => id !== tagId)
        : [...prev.excludedTags, tagId];
      const nextItems = applyDietAndRestrictions(
        prev.items,
        prev.dietType,
        prev.hasRestrictions,
        excludedTags,
        prev.includeVitamins
      );
      return {
        ...prev,
        excludedTags,
        items: prev.autoAdjustEconomy ? applyEconomyMode(nextItems) : nextItems,
      };
    });
  };

  const handleClearExcludedTags = () => {
    setState((prev) => {
      const nextItems = applyDietAndRestrictions(
        prev.items,
        prev.dietType,
        prev.hasRestrictions,
        [],
        prev.includeVitamins
      );
      return {
        ...prev,
        excludedTags: [],
        items: prev.autoAdjustEconomy ? applyEconomyMode(nextItems) : nextItems,
      };
    });
  };

  const handleSwipePrefsChange = useCallback(
    (
      likedDishIds: string[],
      dislikedDishIds: string[],
      plan: Record<string, Partial<Record<MealSlot, string>>>
    ) => {
      setState((prev) => {
        const rebuilt = buildShoppingListForWeeklyPlan(
          plan,
          prev.mealSlots,
          prev.dietType,
          prev.hasRestrictions,
          prev.excludedTags,
          prev.includeVitamins,
          prev.items
        );
        return {
          ...prev,
          likedDishIds,
          dislikedDishIds,
          daySlotDishes: plan,
          items: prev.autoAdjustEconomy ? applyEconomyMode(rebuilt) : rebuilt,
        };
      });
    },
    []
  );

  const handleFinishSetup = (targetView: 'list' | 'menu' = 'list') => {
    setState((prev) => {
      const mealCount = Math.max(1, prev.mealSlots.length);
      const pools = {
        breakfast: getMatchingDishesForSlot(
          'breakfast',
          prev.dietType,
          prev.hasRestrictions,
          prev.excludedTags,
          prev.budget,
          prev.people,
          prev.store,
          mealCount
        ),
        lunch: getMatchingDishesForSlot(
          'lunch',
          prev.dietType,
          prev.hasRestrictions,
          prev.excludedTags,
          prev.budget,
          prev.people,
          prev.store,
          mealCount
        ),
        dinner: getMatchingDishesForSlot(
          'dinner',
          prev.dietType,
          prev.hasRestrictions,
          prev.excludedTags,
          prev.budget,
          prev.people,
          prev.store,
          mealCount
        ),
      };

      // Always rebuild using saved swipe likes & dislikes so zero meals are skipped
      // and zero rejected dishes sneak back in
      const nextMap = buildAutoWeeklyPlan(
        prev.mealSlots,
        prev.prepDays,
        new Set(prev.likedDishIds),
        new Set(prev.dislikedDishIds),
        pools
      );

      const rebuilt = buildShoppingListForWeeklyPlan(
        nextMap,
        prev.mealSlots,
        prev.dietType,
        prev.hasRestrictions,
        prev.excludedTags,
        prev.includeVitamins,
        prev.items
      );

      return {
        ...prev,
        items: prev.autoAdjustEconomy ? applyEconomyMode(rebuilt) : rebuilt,
        daySlotDishes: nextMap,
        view: targetView,
      };
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(
      targetView === 'menu'
        ? 'Меню на 7 дней собрано — все приёмы пищи заполнены'
        : 'Список покупок обновлён под выбранные блюда'
    );
  };

  const handleAutoAdjustToggle = () => {
    setState((prev) => {
      const next = !prev.autoAdjustEconomy;
      const restored = restoreStandardItems(prev.items);
      const nextItems = next ? applyEconomyMode(restored) : restored;
      const bonus = getEconomySwapSavings(prev.store, restored);
      showToast(
        next
          ? bonus > 0
            ? `Автоподстройка включена — экономия ${formatPlusRub(bonus)} по списку`
            : 'Автоподстройка включена'
          : prev.dietType === 'omnivore'
            ? 'Вернули стандартный набор продуктов'
            : `Вернули стандартный набор (${getDietLabel(prev.dietType).toLowerCase()})`
      );
      return { ...prev, autoAdjustEconomy: next, items: nextItems };
    });
  };

  const handleTogglePantry = (name: string) => {
    setState((prev) => {
      const exists = prev.pantryHome.includes(name);
      const pantryHome = exists
        ? prev.pantryHome.filter((x) => x !== name)
        : [...prev.pantryHome, name];
      return { ...prev, pantryHome };
    });
    showToast(`Обновили базу дома: ${name}`);
  };

  const handleToggleCheck = (id: string) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i)),
    }));
  };

  const handleMarkInHome = (id: string) => {
    const found = state.items.find((i) => i.id === id);
    setState((prev) => ({
      ...prev,
      items: prev.items.map((i) =>
        i.id === id ? { ...i, inHome: true, checked: false } : i
      ),
    }));
    if (found) showToast(`Убрали «${found.name}» — сумма пересчитана`);
  };

  const handleRestoreItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((i) => (i.id === id ? { ...i, inHome: false } : i)),
    }));
    showToast('Позиция возвращена в список');
  };

  const handleResetChecks = () => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((i) => ({ ...i, checked: false })),
    }));
    showToast('Все галочки сняты — список готов к новому походу');
  };

  const handleApplyProductSwap = (itemId: string, swapIdx: number) => {
    let nextName = '';
    setState((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id !== itemId) return item;
        const chosen = item.swaps[swapIdx];
        if (!chosen) return item;
        nextName = chosen.name;
        const oldOption = { name: item.name, unit: item.unit, price: item.price };
        const nextSwaps = item.swaps.map((s, idx) => (idx === swapIdx ? oldOption : s));
        return {
          ...item,
          name: chosen.name,
          unit: chosen.unit,
          price: chosen.price,
          swaps: nextSwaps,
        };
      }),
    }));
    setSwapItemId(null);
    if (nextName) showToast(`Заменили на: ${nextName}`);
  };

  const handleApplyDishSwap = (swapId: string) => {
    if (!swapDayId) return;
    let nextDish = '';
    setState((prev) => ({
      ...prev,
      menuDays: prev.menuDays.map((day) => {
        if (day.id !== swapDayId) return day;
        const chosen = day.swaps.find((s) => s.id === swapId);
        if (!chosen) return day;
        nextDish = chosen.dish;
        const oldSwap = {
          id: `prev-${Date.now()}`,
          dish: day.dish,
          time: day.time,
          portions: day.portions,
          image: day.image,
          leftover: day.leftover,
          note: day.note,
          ingredients: day.ingredients,
          steps: day.steps,
        };
        return {
          ...day,
          dish: chosen.dish,
          time: chosen.time,
          portions: chosen.portions,
          image: chosen.image,
          leftover: chosen.leftover,
          note: chosen.note,
          ingredients: chosen.ingredients,
          steps: chosen.steps,
          swaps: day.swaps.map((s) => (s.id === swapId ? oldSwap : s)),
        };
      }),
    }));
    setSwapDayId(null);
    if (nextDish) showToast(`Заменили блюдо: ${nextDish}`);
  };

  const handleOpenSlotRecipe = (dayId: string, slot: MealSlot) => {
    setState((prev) => ({
      ...prev,
      activeDayId: dayId,
      activeMealSlot: slot,
      view: 'now',
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSlotDish = (dayId: string, slot: MealSlot, dishId: string) => {
    setState((prev) => {
      const nextPlan = {
        ...prev.daySlotDishes,
        [dayId]: {
          ...(prev.daySlotDishes[dayId] || {}),
          [slot]: dishId,
        },
      };
      const rebuilt = buildShoppingListForWeeklyPlan(
        nextPlan,
        prev.mealSlots,
        prev.dietType,
        prev.hasRestrictions,
        prev.excludedTags,
        prev.includeVitamins,
        prev.items
      );
      return {
        ...prev,
        daySlotDishes: nextPlan,
        items: prev.autoAdjustEconomy ? applyEconomyMode(rebuilt) : rebuilt,
      };
    });
    showToast(`Выбрано на ${MEAL_SLOT_LABELS[slot].toLowerCase()} — список обновлён`);
  };

  const handleMarkCooked = (cookKey: string) => {
    setState((prev) => {
      const exists = prev.cookedIds.includes(cookKey);
      const cookedIds = exists
        ? prev.cookedIds.filter((id) => id !== cookKey)
        : [...prev.cookedIds, cookKey];
      showToast(
        exists ? 'Отметка снята' : 'Отлично! Блюдо отмечено как готовое'
      );
      return { ...prev, cookedIds };
    });
  };

  const handleSelectPlan = (selectedPlan: PlanType) => {
    setState((prev) => ({ ...prev, selectedPlan }));
  };

  const handleUnlockDemo = () => {
    setState((prev) => ({
      ...prev,
      unlockedAll: true,
      menuDays: prev.menuDays.map((d) => ({ ...d, locked: false })),
      view: 'menu',
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Вся неделя открыта в демо-режиме');
  };

  const buildShareText = useCallback(() => {
    const lines = state.items
      .filter((i) => !i.inHome)
      .map((i) => `${i.checked ? '☑' : '☐'} ${i.name} — ${i.unit}`);
    return `Список «Батон» (${state.store}):\n${lines.join('\n')}`;
  }, [state.items, state.store]);

  const handleCopyList = useCallback(async () => {
    const text = buildShareText();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', 'true');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast('Список скопирован — можно отправить в Избранное');
    } catch {
      showToast('Не удалось скопировать список');
    }
  }, [buildShareText, showToast]);

  const handleShareList = useCallback(async () => {
    const text = buildShareText();
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `Список «Батон» (${state.store})`,
          text,
        });
        return;
      } catch {
        // User cancelled or share failed — fall back quietly to copy
      }
    }
    await handleCopyList();
  }, [buildShareText, state.store, handleCopyList]);

  const bounds = getBudgetBounds(state.people);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4EF] text-[#181816]">
      <HeaderBar view={state.view} onNavigate={navigate} />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={state.view}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {state.view === 'start' && (
              <StartView onNavigate={navigate} />
            )}

            {state.view === 'setup' && (
              <SetupWizardView
                people={state.people}
                mealSlots={state.mealSlots}
                prepDays={state.prepDays}
                lunchbox={state.lunchbox}
                lunchboxCount={state.lunchboxCount}
                store={state.store}
                budget={state.budget}
                includeVitamins={state.includeVitamins}
                dietType={state.dietType}
                hasRestrictions={state.hasRestrictions}
                excludedTags={state.excludedTags}
                likedDishIds={state.likedDishIds}
                dislikedDishIds={state.dislikedDishIds}
                onPeopleChange={handlePeopleChange}
                onToggleMealSlot={handleToggleMealSlot}
                onPrepDaysChange={handlePrepDaysChange}
                onLunchboxToggle={handleLunchboxToggle}
                onLunchboxCountChange={handleLunchboxCountChange}
                onStoreChange={handleStoreChange}
                onBudgetChange={handleBudgetChange}
                onVitaminsToggle={handleVitaminsToggle}
                onDietTypeChange={handleDietTypeChange}
                onHasRestrictionsToggle={handleHasRestrictionsToggle}
                onToggleExcludedTag={handleToggleExcludedTag}
                onClearExcludedTags={handleClearExcludedTags}
                onSwipePrefsChange={handleSwipePrefsChange}
                onOpenCustomBudget={() => setBudgetSheetOpen(true)}
                onFinishSetup={handleFinishSetup}
              />
            )}

            {state.view === 'list' && (
              <ShoppingListView
                store={state.store}
                budget={state.budget}
                people={state.people}
                mealsCount={Math.max(1, state.mealSlots.length)}
                prepDays={state.prepDays}
                autoAdjustEconomy={state.autoAdjustEconomy}
                includeVitamins={state.includeVitamins}
                dietType={state.dietType}
                hasRestrictions={state.hasRestrictions}
                excludedTags={state.excludedTags}
                pantryHome={state.pantryHome}
                items={state.items}
                unlockedAll={state.unlockedAll}
                onStoreChange={handleStoreChange}
                onAutoAdjustToggle={handleAutoAdjustToggle}
                onTogglePantry={handleTogglePantry}
                onToggleCheck={handleToggleCheck}
                onMarkInHome={handleMarkInHome}
                onRestoreItem={handleRestoreItem}
                onOpenSwap={(id) => setSwapItemId(id)}
                onOpenPriceFeedback={() => setPriceSheetOpen(true)}
                onResetChecks={handleResetChecks}
                onCopyList={handleCopyList}
                onShareList={handleShareList}
                onNavigate={navigate}
              />
            )}

            {state.view === 'menu' && (
              <MenuView
                menuDays={state.menuDays}
                activeDayId={state.activeDayId}
                mealSlots={state.mealSlots}
                daySlotDishes={state.daySlotDishes}
                items={state.items}
                prepDays={state.prepDays}
                lunchbox={state.lunchbox}
                includeVitamins={state.includeVitamins}
                people={state.people}
                store={state.store}
                budget={state.budget}
                dietType={state.dietType}
                hasRestrictions={state.hasRestrictions}
                excludedTags={state.excludedTags}
                cookedIds={state.cookedIds}
                onSelectDay={(id) => setState((prev) => ({ ...prev, activeDayId: id }))}
                onSelectSlotDish={handleSelectSlotDish}
                onPrepDaysChange={handlePrepDaysChange}
                onLunchboxToggle={handleLunchboxToggle}
                onOpenSlotRecipe={handleOpenSlotRecipe}
              />
            )}

            {state.view === 'now' && (
              <NowRecipeView
                menuDays={state.menuDays}
                activeDayId={state.activeDayId}
                activeMealSlot={
                  getOrderedMealSlots(state.mealSlots).includes(state.activeMealSlot)
                    ? state.activeMealSlot
                    : getOrderedMealSlots(state.mealSlots)[0]
                }
                mealSlots={state.mealSlots}
                daySlotDishes={state.daySlotDishes}
                people={state.people}
                store={state.store}
                budget={state.budget}
                dietType={state.dietType}
                hasRestrictions={state.hasRestrictions}
                excludedTags={state.excludedTags}
                lunchbox={state.lunchbox}
                cookedIds={state.cookedIds}
                items={state.items}
                onSelectDay={(id) => setState((prev) => ({ ...prev, activeDayId: id }))}
                onSelectMealSlot={(slot) =>
                  setState((prev) => ({ ...prev, activeMealSlot: slot }))
                }
                onSelectSlotDish={handleSelectSlotDish}
                onMarkCooked={handleMarkCooked}
              />
            )}

            {PAYWALL_ENABLED && state.view === 'pay' && (
              <PlansView
                selectedPlan={state.selectedPlan}
                unlockedAll={state.unlockedAll}
                onSelectPlan={handleSelectPlan}
                onUnlockDemo={handleUnlockDemo}
                onNavigate={navigate}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <MobileBottomNav
        view={state.view}
        uncheckedCount={uncheckedCount}
        onNavigate={navigate}
      />

      {/* Sheets & modals */}
      <ProductSwapSheet
        item={swapItem}
        storeMult={STORE_MULTIPLIERS[state.store] || 1}
        onClose={() => setSwapItemId(null)}
        onApply={handleApplyProductSwap}
      />

      <DishSwapSheet
        open={Boolean(swapDay)}
        dayTitle={swapDay?.day || ''}
        currentDish={swapDay?.dish || ''}
        swaps={swapDay?.swaps || []}
        onClose={() => setSwapDayId(null)}
        onApply={handleApplyDishSwap}
      />

      <BudgetSheet
        open={budgetSheetOpen}
        value={state.budget}
        min={bounds.min}
        onClose={() => setBudgetSheetOpen(false)}
        onSave={handleBudgetChange}
      />

      <PriceFeedbackSheet
        open={priceSheetOpen}
        store={state.store}
        onClose={() => setPriceSheetOpen(false)}
        onSubmit={(note) =>
          showToast(`Заметка для «${state.store}» сохранена: ${note}`)
        }
      />

      {/* Non-blocking toast feedback positioned clear of thumb nav */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18 }}
            role="status"
            aria-live="polite"
            className="fixed left-1/2 -translate-x-1/2 bottom-20 md:bottom-6 z-50 max-w-[calc(100vw-32px)] px-4 py-3 rounded-2xl bg-[#181816] text-white text-[14px] font-medium shadow-xl text-center"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
