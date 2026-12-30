'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import HeaderBar from '@/components/HeaderBar';
import MobileBottomNav from '@/components/MobileBottomNav';
import StartView from '@/components/StartView';
import SetupWizardView from '@/components/SetupWizardView';
import { type SwipeHistoryEntry } from '@/components/MealSwipeStep';
import ShoppingListView from '@/components/ShoppingListView';
import ReadyPlanView from '@/components/ReadyPlanView';
import MenuView from '@/components/MenuView';
import NowRecipeView from '@/components/NowRecipeView';
import EarnedView from '@/components/EarnedView';
import PlansView from '@/components/PlansView';
import {
  BudgetSheet,
  DishSwapSheet,
  PriceFeedbackSheet,
  ProductSwapSheet,
} from '@/components/BottomSheets';
import {
  MEAL_SLOT_LABELS,
  PANTRY_CATALOG_ITEMS,
  PANTRY_OPTIONS,
  PAYWALL_ENABLED,
  STORE_MULTIPLIERS,
  VITAMIN_ITEMS,
  VITAMIN_ITEM_IDS,
  applyEconomyMode,
  applyEconomySwapsToBudget,
  createInitialState,
  filterVitaminItemsByPrefs,
  formatPlusRub,
  formatRub,
  formatScaledItemUnit,
  getActiveBasketTotal,
  getBudgetBounds,
  getCityMedianBasketTotal,
  getCurrentListSavings,
  getDietLabel,
  getEffectiveEatersFactor,
  getItemPriceForStore,
  getOrderedMealSlots,
  normalizeAdults,
  normalizeChildren,
  normalizeCookDays,
  normalizeCustomExclusions,
  normalizeDietType,
  normalizeEarnedHistory,
  normalizeEquipment,
  normalizeExcludedTags,
  normalizeLunchboxCount,
  normalizeMealSlots,
  normalizeMealsPerDay,
  normalizePeopleOption,
  normalizePortionSize,
  normalizeRepeatDays,
  normalizeStoreName,
  resolveEffectiveExclusions,
  restoreStandardItems,
  type AppView,
  type BatonState,
  type DietType,
  type EquipmentId,
  type MealSlot,
  type PlanType,
  type PortionSize,
  type RepeatDaysOption,
  type StoreName,
  type WeekDayId,
} from '@/lib/baton-data';
import {
  WEEK_DAYS,
  buildShoppingListForWeeklyPlan,
  findAnyRussianDish,
  generateBudgetPlanAndList,
  matchesDietAndExclusions,
  selectAffordableVitaminIds,
} from '@/lib/russian-dishes';

const STORAGE_KEY = 'baton_static_v1';

function isPlanCompleteAndValid(state: BatonState): boolean {
  if (state.mealSlots.length === 0) return false;
  const orderedSlots = getOrderedMealSlots(state.mealSlots);
  const { tagIds } = resolveEffectiveExclusions(
    state.hasRestrictions ? state.excludedTags : [],
    state.customExclusions
  );
  const hasAnyRestriction =
    state.hasRestrictions || tagIds.length > 0 || state.customExclusions.length > 0;

  return WEEK_DAYS.every((d) =>
    orderedSlots.every((slot) => {
      const id = state.daySlotDishes[d.id]?.[slot];
      if (!id) return false;
      const dish = findAnyRussianDish(slot, id);
      return dish
        ? matchesDietAndExclusions(
            dish,
            state.dietType,
            hasAnyRestriction,
            tagIds,
            state.customExclusions,
            state.equipment
          )
        : false;
    })
  );
}

/** Keeps basket strictly synced with base pantry toggles: items NOT in pantryHome are added (and kept across regenerations); items IN pantryHome are removed. */
function syncPantryItems(
  items: BatonState['items'],
  pantryHome: string[]
): BatonState['items'] {
  const nonPantry = items.filter((i) => !i.id.startsWith('pantry-'));
  const prevPantryById = new Map(
    items.filter((i) => i.id.startsWith('pantry-')).map((i) => [i.id, i])
  );
  const missingPantry = PANTRY_OPTIONS.filter((name) => !pantryHome.includes(name))
    .map((name) => {
      const tpl = PANTRY_CATALOG_ITEMS[name];
      if (!tpl) return null;
      const existing = prevPantryById.get(tpl.id);
      return existing
        ? { ...existing, inHome: false }
        : {
            ...tpl,
            checked: false,
            inHome: false,
            packsCount: 1,
            swaps: [],
          };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return [...nonPantry, ...missingPantry];
}

function syncPlanAndItemsForPrefs(
  prev: BatonState,
  overrides: Partial<BatonState>,
  options?: { preservePlan?: boolean; resetEarnedBaseline?: boolean }
): BatonState {
  const next: BatonState = { ...prev, ...overrides };
  const displayMouths = next.adults + next.children * 0.5;
  next.people = normalizePeopleOption(
    String(Math.min(6, Math.max(1, Math.round(displayMouths))))
  );
  if (next.mealSlots.length === 0) {
    return next;
  }

  const effectiveEaters = getEffectiveEatersFactor(
    next.adults,
    next.children,
    next.portionSize
  );
  const { tagIds } = resolveEffectiveExclusions(
    next.hasRestrictions ? next.excludedTags : [],
    next.customExclusions
  );
  const hasAnyRestriction =
    next.hasRestrictions || tagIds.length > 0 || next.customExclusions.length > 0;
  const safeLikedIds = next.likedDishIds.filter((id) => {
    const dish =
      findAnyRussianDish('breakfast', id) ||
      findAnyRussianDish('lunch', id) ||
      findAnyRussianDish('dinner', id);
    return dish
      ? matchesDietAndExclusions(
          dish,
          next.dietType,
          hasAnyRestriction,
          tagIds,
          next.customExclusions,
          next.equipment
        )
      : false;
  });

  const canKeepExistingPlan =
    Boolean(options?.preservePlan) && isPlanCompleteAndValid({ ...next, daySlotDishes: prev.daySlotDishes });

  const shouldResetBaseline =
    options?.resetEarnedBaseline ?? !canKeepExistingPlan;

  let nextPlan = prev.daySlotDishes;
  let finalItems: BatonState['items'];

  if (canKeepExistingPlan) {
    const coreRebuilt = buildShoppingListForWeeklyPlan(
      nextPlan,
      next.mealSlots,
      next.dietType,
      hasAnyRestriction,
      tagIds,
      false,
      next.items,
      effectiveEaters,
      next.customExclusions,
      { preserveCustomizations: !shouldResetBaseline }
    );
    let coreItems = coreRebuilt;
    if (next.autoAdjustEconomy) {
      const total = coreRebuilt
        .filter((i) => !i.inHome)
        .reduce((s, i) => s + getItemPriceForStore(i, next.store, effectiveEaters), 0);
      coreItems =
        total > next.budget
          ? applyEconomySwapsToBudget(
              coreRebuilt,
              next.budget,
              next.store,
              effectiveEaters,
              next.dietType,
              tagIds
            ).items
          : applyEconomyMode(coreRebuilt, next.dietType, tagIds);
    }
    const coreTotal = coreItems
      .filter((i) => !i.inHome)
      .reduce((s, i) => s + getItemPriceForStore(i, next.store, effectiveEaters), 0);
    const affordableIds = next.includeVitamins
      ? selectAffordableVitaminIds(
          Math.max(0, next.budget - coreTotal),
          next.store,
          effectiveEaters,
          tagIds,
          next.customExclusions
        )
      : [];
    if (affordableIds.length > 0) {
      const vitRaw = buildShoppingListForWeeklyPlan(
        nextPlan,
        next.mealSlots,
        next.dietType,
        hasAnyRestriction,
        tagIds,
        true,
        next.items,
        effectiveEaters,
        next.customExclusions,
        {
          preserveCustomizations: !shouldResetBaseline,
          allowedVitaminIds: new Set(affordableIds),
        }
      ).filter((i) => VITAMIN_ITEM_IDS.has(i.id));
      finalItems = [...coreItems, ...vitRaw];
    } else {
      finalItems = coreItems;
    }
  } else {
    const generated = generateBudgetPlanAndList({
      budget: next.budget,
      people: effectiveEaters,
      portionSize: next.portionSize,
      equipment: next.equipment,
      store: next.store,
      dietType: next.dietType,
      hasRestrictions: hasAnyRestriction,
      excludedTags: tagIds,
      customExclusions: next.customExclusions,
      includeVitamins: next.includeVitamins,
      mealSlots: next.mealSlots,
      prepDays: next.prepDays,
      cookDays: next.cookDays,
      repeatDays: next.repeatDays,
      likedDishIds: safeLikedIds,
      dislikedDishIds: next.dislikedDishIds,
      prevItems: next.items,
      autoAdjustEconomy: next.autoAdjustEconomy,
    });
    nextPlan = generated.plan;
    finalItems = generated.items;
  }

  // Keep missing base pantry items synced across every regeneration
  const pantrySyncedItems = syncPantryItems(finalItems, next.pantryHome);

  const nextBasketTotal = getActiveBasketTotal(
    pantrySyncedItems,
    next.store,
    effectiveEaters
  );

  return {
    ...next,
    likedDishIds: safeLikedIds,
    daySlotDishes: nextPlan,
    items: pantrySyncedItems,
    earnedBaselineTotal: shouldResetBaseline
      ? nextBasketTotal
      : (next.earnedBaselineTotal ?? nextBasketTotal),
    earnedLastDepositSnapshot: shouldResetBaseline
      ? nextBasketTotal
      : next.earnedLastDepositSnapshot,
    earnedLastActionReason: shouldResetBaseline
      ? null
      : next.earnedLastActionReason,
  };
}

export default function BatonApp() {
  const [state, setState] = useState<BatonState>(() => createInitialState());
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [maxReachedStep, setMaxReachedStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [swipeCardIdx, setSwipeCardIdx] = useState(0);
  const [swipeHistory, setSwipeHistory] = useState<SwipeHistoryEntry[]>([]);
  const [swipeCompleted, setSwipeCompleted] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Modal sheets
  const [swapItemId, setSwapItemId] = useState<string | null>(null);
  const [swapDayId, setSwapDayId] = useState<string | null>(null);
  const [budgetSheetOpen, setBudgetSheetOpen] = useState(false);
  const [priceSheetOpen, setPriceSheetOpen] = useState(false);
  const [copyFallbackText, setCopyFallbackText] = useState<string | null>(null);
  const [showMenuGuide, setShowMenuGuide] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const regenToastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userModifiedKeysRef = useRef<Set<keyof BatonState>>(new Set());

  const persistStateImmediately = useCallback((next: BatonState) => {
    try {
      const { view: _ignore, ...persistable } = next;
      void _ignore;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
    } catch {
      // Ignore quota errors
    }
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const scheduleRegenToast = useCallback(
    (message: string) => {
      if (regenToastTimer.current) clearTimeout(regenToastTimer.current);
      regenToastTimer.current = setTimeout(() => {
        showToast(message);
      }, 450);
    },
    [showToast]
  );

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
            setState((prev) => {
              const touched = userModifiedKeysRef.current;
              const people = touched.has('people')
                ? prev.people
                : parsed.people
                  ? normalizePeopleOption(parsed.people)
                  : prev.people;
              const adults = touched.has('adults')
                ? prev.adults
                : typeof parsed.adults === 'number'
                  ? normalizeAdults(parsed.adults, prev.adults)
                  : normalizeAdults(Number(people), prev.adults);
              const children = touched.has('children')
                ? prev.children
                : normalizeChildren(parsed.children, prev.children);
              const portionSize = touched.has('portionSize')
                ? prev.portionSize
                : normalizePortionSize(parsed.portionSize);
              return {
                ...prev,
                people,
                adults,
                children,
                portionSize,
                equipment: parsed.equipment
                  ? normalizeEquipment(parsed.equipment)
                  : prev.equipment,
                mealsPerDay: parsed.mealsPerDay
                  ? normalizeMealsPerDay(parsed.mealsPerDay)
                  : prev.mealsPerDay,
                mealSlots: parsed.mealSlots
                  ? normalizeMealSlots(parsed.mealSlots)
                  : prev.mealSlots,
                store: parsed.store ? normalizeStoreName(parsed.store) : prev.store,
                budget: touched.has('budget')
                  ? prev.budget
                  : typeof parsed.budget === 'number'
                    ? parsed.budget
                    : prev.budget,
                prepDays: parsed.prepDays || prev.prepDays,
                cookDays: normalizeCookDays(parsed.cookDays, parsed.prepDays),
                repeatDays: normalizeRepeatDays(parsed.repeatDays, parsed.prepDays),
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
                customExclusions: parsed.customExclusions
                  ? normalizeCustomExclusions(parsed.customExclusions)
                  : prev.customExclusions,
                hasCompletedSetup:
                  typeof parsed.hasCompletedSetup === 'boolean'
                    ? parsed.hasCompletedSetup
                    : prev.hasCompletedSetup,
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
                pantryHome: touched.has('pantryHome')
                  ? prev.pantryHome
                  : Array.isArray(parsed.pantryHome)
                    ? parsed.pantryHome
                    : prev.pantryHome,
                cookedIds: Array.isArray(parsed.cookedIds)
                  ? parsed.cookedIds
                  : prev.cookedIds,
                items: touched.has('items')
                  ? prev.items
                  : Array.isArray(parsed.items) && parsed.items.length > 0
                    ? parsed.items
                    : prev.items,
                menuDays:
                  Array.isArray(parsed.menuDays) && parsed.menuDays.length > 0
                    ? parsed.menuDays.map((d) => ({
                        ...d,
                        image:
                          typeof d.image === 'string'
                            ? d.image.replace(/(\/images\/dishes\/[a-zA-Z0-9_-]+)\.webp$/, '$1-v2.jpg')
                            : d.image,
                        locked: PAYWALL_ENABLED ? d.locked : false,
                      }))
                    : prev.menuDays,
                earnedBalance:
                  typeof parsed.earnedBalance === 'number' &&
                  Number.isFinite(parsed.earnedBalance)
                    ? Math.max(0, Math.round(parsed.earnedBalance))
                    : prev.earnedBalance,
                earnedHistory: parsed.earnedHistory
                  ? normalizeEarnedHistory(parsed.earnedHistory)
                  : prev.earnedHistory,
                earnedBaselineTotal:
                  typeof parsed.earnedBaselineTotal === 'number' &&
                  Number.isFinite(parsed.earnedBaselineTotal)
                    ? Math.round(parsed.earnedBaselineTotal)
                    : prev.earnedBaselineTotal,
                earnedLastDepositSnapshot:
                  typeof parsed.earnedLastDepositSnapshot === 'number' &&
                  Number.isFinite(parsed.earnedLastDepositSnapshot)
                    ? Math.round(parsed.earnedLastDepositSnapshot)
                    : null,
                earnedLastActionReason:
                  typeof parsed.earnedLastActionReason === 'string'
                    ? parsed.earnedLastActionReason
                    : prev.earnedLastActionReason,
              };
            });
            if (parsed.hasCompletedSetup) {
              setMaxReachedStep(5);
            }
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

  const pushHistoryEntry = useCallback(
    (view: AppView, step: 1 | 2 | 3 | 4 | 5) => {
      if (typeof window === 'undefined') return;
      const cur = window.history.state as
        | { batonView?: AppView; batonStep?: 1 | 2 | 3 | 4 | 5 }
        | null;
      if (cur?.batonView === view && (view !== 'setup' || cur?.batonStep === step)) {
        return;
      }
      window.history.pushState({ batonView: view, batonStep: step }, '');
    },
    []
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const cur = window.history.state as
      | { batonView?: AppView; batonStep?: 1 | 2 | 3 | 4 | 5 }
      | null;
    if (!cur?.batonView) {
      window.history.replaceState({ batonView: 'start', batonStep: 1 }, '');
    }

    const onPopState = (ev: PopStateEvent) => {
      const hs = ev.state as
        | { batonView?: AppView; batonStep?: 1 | 2 | 3 | 4 | 5 }
        | null;
      if (hs?.batonView) {
        const safeView: AppView =
          !PAYWALL_ENABLED && hs.batonView === 'pay' ? 'menu' : hs.batonView;
        setState((prev) => ({ ...prev, view: safeView }));
        if (hs.batonStep) setWizardStep(hs.batonStep);
      } else {
        setState((prev) => {
          if (
            prev.view === 'list' ||
            prev.view === 'menu' ||
            prev.view === 'now' ||
            prev.view === 'earned'
          ) {
            return { ...prev, view: prev.hasCompletedSetup ? 'ready' : 'setup' };
          }
          if (prev.view === 'ready') {
            return { ...prev, view: 'setup' };
          }
          if (prev.view === 'setup') {
            return { ...prev, view: 'start' };
          }
          return prev;
        });
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
      if (regenToastTimer.current) clearTimeout(regenToastTimer.current);
    };
  }, []);

  const navigate = useCallback(
    (view: AppView) => {
      const target: AppView = !PAYWALL_ENABLED && view === 'pay' ? 'menu' : view;
      pushHistoryEntry(target, wizardStep);
      setState((prev) => {
        if (
          (target === 'menu' ||
            target === 'now' ||
            target === 'list' ||
            target === 'earned') &&
          Object.keys(prev.daySlotDishes).length === 0
        ) {
          return syncPlanAndItemsForPrefs(prev, { view: target });
        }
        if (
          (target === 'menu' ||
            target === 'now' ||
            target === 'list' ||
            target === 'earned') &&
          prev.earnedBaselineTotal === null
        ) {
          const eff = getEffectiveEatersFactor(
            prev.adults,
            prev.children,
            prev.portionSize
          );
          const baseline = getActiveBasketTotal(prev.items, prev.store, eff);
          return {
            ...prev,
            view: target,
            earnedBaselineTotal: baseline,
            earnedLastDepositSnapshot: baseline,
          };
        }
        return { ...prev, view: target };
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushHistoryEntry, wizardStep]
  );

  const handleWizardStepChange = useCallback(
    (nextStep: 1 | 2 | 3 | 4 | 5) => {
      setWizardStep(nextStep);
      setMaxReachedStep((prevMax) => (nextStep > prevMax ? nextStep : prevMax));
      pushHistoryEntry('setup', nextStep);
    },
    [pushHistoryEntry]
  );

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

  const resetSwipeDeckProgress = useCallback(() => {
    setSwipeCardIdx(0);
    setSwipeHistory([]);
    setSwipeCompleted(false);
  }, []);

  const handleSwipeStateChange = useCallback(
    (next: {
      cardIdx: number;
      history: SwipeHistoryEntry[];
      showSummary: boolean;
    }) => {
      setSwipeCardIdx(next.cardIdx);
      setSwipeHistory(next.history);
      setSwipeCompleted(next.showSummary);
    },
    []
  );

  const handleAdultsChange = (adults: number) => {
    const safeAdults = normalizeAdults(adults, state.adults);
    const syncedPeople = normalizePeopleOption(String(safeAdults));
    userModifiedKeysRef.current.add('adults');
    userModifiedKeysRef.current.add('people');
    setState((prev) => {
      if (prev.adults === safeAdults && prev.people === syncedPeople) {
        persistStateImmediately(prev);
        return prev;
      }
      const next = syncPlanAndItemsForPrefs(
        prev,
        { adults: safeAdults, people: syncedPeople },
        { preservePlan: false, resetEarnedBaseline: true }
      );
      persistStateImmediately(next);
      return next;
    });
    scheduleRegenToast('Список пересобран под новое число людей');
  };

  const handleChildrenChange = (children: number) => {
    const safeChildren = normalizeChildren(children, state.children);
    userModifiedKeysRef.current.add('children');
    setState((prev) => {
      if (prev.children === safeChildren) {
        persistStateImmediately(prev);
        return prev;
      }
      const next = syncPlanAndItemsForPrefs(
        prev,
        { children: safeChildren },
        { preservePlan: false, resetEarnedBaseline: true }
      );
      persistStateImmediately(next);
      return next;
    });
    scheduleRegenToast('Список пересобран с учётом детей');
  };

  const handlePortionSizeChange = (portionSize: PortionSize) => {
    userModifiedKeysRef.current.add('portionSize');
    setState((prev) => {
      if (prev.portionSize === portionSize) {
        persistStateImmediately(prev);
        return prev;
      }
      const next = syncPlanAndItemsForPrefs(
        prev,
        { portionSize },
        { preservePlan: false, resetEarnedBaseline: true }
      );
      persistStateImmediately(next);
      return next;
    });
    scheduleRegenToast('Список пересобран под размер порций');
  };

  const handleToggleEquipment = (eq: EquipmentId) => {
    const exists = state.equipment.includes(eq);
    if (exists && state.equipment.length === 1) {
      showToast('Оставьте хотя бы один способ готовки');
      return;
    }
    resetSwipeDeckProgress();
    setState((prev) => {
      const prevExists = prev.equipment.includes(eq);
      if (prevExists && prev.equipment.length === 1) return prev;
      const nextEq = prevExists
        ? prev.equipment.filter((x) => x !== eq)
        : [...prev.equipment, eq];
      return syncPlanAndItemsForPrefs(prev, {
        equipment: nextEq,
        likedDishIds: [],
        dislikedDishIds: [],
      });
    });
  };

  const handleToggleMealSlot = (slot: MealSlot) => {
    const exists = state.mealSlots.includes(slot);
    const predictedNext = exists
      ? state.mealSlots.filter((s) => s !== slot)
      : [...state.mealSlots, slot];

    if (predictedNext.length === 0) {
      showToast('Оставьте хотя бы один приём пищи в день');
      return;
    }

    resetSwipeDeckProgress();
    setState((prev) => {
      const prevExists = prev.mealSlots.includes(slot);
      const nextSlots = prevExists
        ? prev.mealSlots.filter((s) => s !== slot)
        : [...prev.mealSlots, slot];
      if (nextSlots.length === 0) {
        return prev;
      }
      return syncPlanAndItemsForPrefs(prev, {
        mealSlots: nextSlots,
        likedDishIds: [],
        dislikedDishIds: [],
      });
    });
  };

  const handleLunchboxCountChange = (lunchboxCount: number) => {
    setState((prev) => ({
      ...prev,
      lunchboxCount: Math.min(10, Math.max(1, lunchboxCount)),
    }));
  };

  const handleStoreChange = (store: StoreName) => {
    if (state.store === store) return;
    const isComparisonView =
      state.view === 'ready' ||
      state.view === 'list' ||
      state.view === 'menu' ||
      state.view === 'now' ||
      state.view === 'earned';

    let priceDiff = 0;
    let keptBalance = state.earnedBalance;

    if (isComparisonView) {
      const eff = getEffectiveEatersFactor(
        state.adults,
        state.children,
        state.portionSize
      );
      const oldTotal = getActiveBasketTotal(state.items, state.store, eff);
      const newTotal = getActiveBasketTotal(state.items, store, eff);
      priceDiff = newTotal - oldTotal;
    }

    setState((prev) => {
      if (prev.store === store) return prev;
      keptBalance = prev.earnedBalance;
      if (
        prev.view === 'ready' ||
        prev.view === 'list' ||
        prev.view === 'menu' ||
        prev.view === 'now' ||
        prev.view === 'earned'
      ) {
        return {
          ...prev,
          store,
          earnedLastActionReason: `Смена магазина на ${store}`,
        };
      }
      return syncPlanAndItemsForPrefs(
        prev,
        { store },
        { preservePlan: false, resetEarnedBaseline: true }
      );
    });

    if (!isComparisonView) {
      showToast(`Список пересобран под магазин ${store}`);
    } else if (priceDiff > 0) {
      showToast(
        keptBalance > 0
          ? `В сети ${store} список дороже на ${formatRub(priceDiff)}. Отложенные ${formatRub(keptBalance)} не меняются`
          : `В сети ${store} список дороже на ${formatRub(priceDiff)}`
      );
    } else if (priceDiff < 0) {
      showToast(`В сети ${store} список дешевле на ${formatRub(-priceDiff)}`);
    } else {
      showToast(`Цены пересчитаны под ${store}`);
    }
  };

  const handleBudgetChange = (budget: number) => {
    const safeBudget = Math.max(500, Math.round(budget));
    userModifiedKeysRef.current.add('budget');
    userModifiedKeysRef.current.add('items');
    setState((prev) => {
      if (prev.budget === safeBudget) {
        persistStateImmediately(prev);
        return prev;
      }
      const next = syncPlanAndItemsForPrefs(
        prev,
        { budget: safeBudget },
        { preservePlan: false, resetEarnedBaseline: true }
      );
      persistStateImmediately(next);
      return next;
    });
    scheduleRegenToast(`Список пересобран под бюджет ${formatRub(safeBudget)}`);
  };

  const handleEnableAutoAdjustImmediately = () => {
    setState((prev) =>
      syncPlanAndItemsForPrefs(prev, { autoAdjustEconomy: true }, { preservePlan: true })
    );
    showToast('Автоподстройка под бюджет включена');
  };

  const handleToggleCookDay = (dayId: WeekDayId) => {
    if (state.cookDays.includes(dayId) && state.cookDays.length <= 1) {
      showToast('Выберите хотя бы один день готовки');
      return;
    }
    setState((prev) => {
      const exists = prev.cookDays.includes(dayId);
      if (exists && prev.cookDays.length <= 1) return prev;
      const rawNext = exists
        ? prev.cookDays.filter((d) => d !== dayId)
        : [...prev.cookDays, dayId];
      const cookDays = normalizeCookDays(rawNext);
      return syncPlanAndItemsForPrefs(prev, { cookDays });
    });
  };

  const handleRepeatDaysChange = (repeatDays: RepeatDaysOption) => {
    setState((prev) => {
      if (prev.repeatDays === repeatDays) return prev;
      const prepDays = repeatDays === 1 ? '1' : repeatDays === 3 ? '3' : '2';
      return syncPlanAndItemsForPrefs(prev, { repeatDays, prepDays });
    });
  };

  const handleApplyCookPreset = (
    rawCookDays: WeekDayId[],
    repeatDays: RepeatDaysOption
  ) => {
    const cookDays = normalizeCookDays(rawCookDays);
    const prepDays = repeatDays === 1 ? '1' : repeatDays === 3 ? '3' : '2';
    setState((prev) =>
      syncPlanAndItemsForPrefs(prev, { cookDays, repeatDays, prepDays })
    );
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
    let addedCount = 0;
    let turnedOn = false;
    setState((prev) => {
      const next = !prev.includeVitamins;
      turnedOn = next;
      const effectiveEaters = getEffectiveEatersFactor(
        prev.adults,
        prev.children,
        prev.portionSize
      );
      const { tagIds } = resolveEffectiveExclusions(
        prev.hasRestrictions ? prev.excludedTags : [],
        prev.customExclusions
      );
      const baseItems = prev.items.filter((i) => !VITAMIN_ITEM_IDS.has(i.id));
      const coreTotal = baseItems
        .filter((i) => !i.inHome)
        .reduce((s, i) => s + getItemPriceForStore(i, prev.store, effectiveEaters), 0);
      const affordableIds = new Set(
        selectAffordableVitaminIds(
          Math.max(0, prev.budget - coreTotal),
          prev.store,
          effectiveEaters,
          tagIds,
          prev.customExclusions
        )
      );
      const vitPacks = Math.max(1, Math.ceil(effectiveEaters / 2.5));
      const allowedVitamins = filterVitaminItemsByPrefs(VITAMIN_ITEMS, tagIds).filter((v) =>
        affordableIds.has(v.id)
      );
      addedCount = allowedVitamins.length;
      const nextItems = next
        ? [
            ...baseItems,
            ...allowedVitamins.map((v) => ({
              ...v,
              packsCount: v.id === 'vit_apple_mini' ? 1 : vitPacks,
              swaps: v.swaps.map((s) => ({ ...s })),
            })),
          ]
        : baseItems;
      return { ...prev, includeVitamins: next, items: nextItems };
    });
    showToast(
      turnedOn
        ? addedCount > 0
          ? 'Добавили витамины в список с учётом бюджета и ограничений'
          : 'Витамины включены — добавим их, как только позволит бюджет'
        : 'Убрали раздел с витаминами из списка'
    );
  };

  const handleDietTypeChange = (dietType: DietType) => {
    if (state.dietType === dietType) return;
    resetSwipeDeckProgress();
    setState((prev) => {
      if (prev.dietType === dietType) return prev;
      return syncPlanAndItemsForPrefs(prev, {
        dietType,
        likedDishIds: [],
        dislikedDishIds: [],
      });
    });
  };

  const handleHasRestrictionsToggle = () => {
    if (state.excludedTags.length > 0) {
      resetSwipeDeckProgress();
    }
    setState((prev) => {
      const nextHasRestrictions = !prev.hasRestrictions;
      if (prev.excludedTags.length === 0) {
        return { ...prev, hasRestrictions: nextHasRestrictions };
      }
      return syncPlanAndItemsForPrefs(prev, {
        hasRestrictions: nextHasRestrictions,
        likedDishIds: [],
        dislikedDishIds: [],
      });
    });
  };

  const handleToggleExcludedTag = (tagId: string) => {
    resetSwipeDeckProgress();
    setState((prev) => {
      const exists = prev.excludedTags.includes(tagId);
      const excludedTags = exists
        ? prev.excludedTags.filter((id) => id !== tagId)
        : [...prev.excludedTags, tagId];
      return syncPlanAndItemsForPrefs(prev, {
        excludedTags,
        likedDishIds: [],
        dislikedDishIds: [],
      });
    });
  };

  const handleClearExcludedTags = () => {
    if (state.excludedTags.length === 0 && state.customExclusions.length === 0) return;
    resetSwipeDeckProgress();
    setState((prev) =>
      syncPlanAndItemsForPrefs(prev, {
        excludedTags: [],
        customExclusions: [],
        likedDishIds: [],
        dislikedDishIds: [],
      })
    );
  };

  const handleAddCustomExclusion = (term: string) => {
    const clean = term.trim().toLowerCase();
    if (clean.length < 2 || state.customExclusions.includes(clean)) return;
    resetSwipeDeckProgress();
    setState((prev) => {
      if (prev.customExclusions.includes(clean)) return prev;
      return syncPlanAndItemsForPrefs(prev, {
        customExclusions: [...prev.customExclusions, clean],
        likedDishIds: [],
        dislikedDishIds: [],
      });
    });
    showToast(`Исключили из меню и списка: ${clean}`);
  };

  const handleRemoveCustomExclusion = (term: string) => {
    resetSwipeDeckProgress();
    setState((prev) =>
      syncPlanAndItemsForPrefs(prev, {
        customExclusions: prev.customExclusions.filter((x) => x !== term),
        likedDishIds: [],
        dislikedDishIds: [],
      })
    );
  };

  const handleSwipePrefsChange = useCallback(
    (
      likedDishIds: string[],
      dislikedDishIds: string[],
      plan: Record<string, Partial<Record<MealSlot, string>>>
    ) => {
      setState((prev) => {
        const effectiveEaters = getEffectiveEatersFactor(
          prev.adults,
          prev.children,
          prev.portionSize
        );
        const { tagIds } = resolveEffectiveExclusions(
          prev.hasRestrictions ? prev.excludedTags : [],
          prev.customExclusions
        );
        const hasAnyRestriction =
          prev.hasRestrictions ||
          tagIds.length > 0 ||
          prev.customExclusions.length > 0;
        const coreRebuilt = buildShoppingListForWeeklyPlan(
          plan,
          prev.mealSlots,
          prev.dietType,
          hasAnyRestriction,
          tagIds,
          false,
          prev.items,
          effectiveEaters,
          prev.customExclusions
        );
        let coreItems = coreRebuilt;
        if (prev.autoAdjustEconomy) {
          const total = coreRebuilt
            .filter((i) => !i.inHome)
            .reduce((s, i) => s + getItemPriceForStore(i, prev.store, effectiveEaters), 0);
          coreItems =
            total > prev.budget
              ? applyEconomySwapsToBudget(
                  coreRebuilt,
                  prev.budget,
                  prev.store,
                  effectiveEaters,
                  prev.dietType,
                  tagIds
                ).items
              : applyEconomyMode(coreRebuilt, prev.dietType, tagIds);
        }
        const coreTotal = coreItems
          .filter((i) => !i.inHome)
          .reduce((s, i) => s + getItemPriceForStore(i, prev.store, effectiveEaters), 0);
        const affordableIds = prev.includeVitamins
          ? selectAffordableVitaminIds(
              Math.max(0, prev.budget - coreTotal),
              prev.store,
              effectiveEaters,
              tagIds,
              prev.customExclusions
            )
          : [];
        const finalItems =
          affordableIds.length > 0
            ? [
                ...coreItems,
                ...buildShoppingListForWeeklyPlan(
                  plan,
                  prev.mealSlots,
                  prev.dietType,
                  hasAnyRestriction,
                  tagIds,
                  true,
                  prev.items,
                  effectiveEaters,
                  prev.customExclusions,
                  { allowedVitaminIds: new Set(affordableIds) }
                ).filter((i) => VITAMIN_ITEM_IDS.has(i.id)),
              ]
            : coreItems;
        return {
          ...prev,
          likedDishIds,
          dislikedDishIds,
          daySlotDishes: plan,
          items: finalItems,
        };
      });
    },
    []
  );

  const handleFinishSetup = (targetView: 'ready' | 'list' | 'menu' | 'now' | 'earned' = 'ready') => {
    setState((prev) => {
      const safeSlots =
        prev.mealSlots.length > 0 ? prev.mealSlots : (['breakfast', 'lunch', 'dinner'] as MealSlot[]);
      const candidateState = { ...prev, mealSlots: safeSlots };
      const effectiveEaters = getEffectiveEatersFactor(
        prev.adults,
        prev.children,
        prev.portionSize
      );

      if (isPlanCompleteAndValid(candidateState)) {
        const { tagIds } = resolveEffectiveExclusions(
          prev.hasRestrictions ? prev.excludedTags : [],
          prev.customExclusions
        );
        const hasAnyRestriction =
          prev.hasRestrictions || tagIds.length > 0 || prev.customExclusions.length > 0;
        const coreRebuilt = buildShoppingListForWeeklyPlan(
          candidateState.daySlotDishes,
          safeSlots,
          prev.dietType,
          hasAnyRestriction,
          tagIds,
          false,
          [],
          effectiveEaters,
          prev.customExclusions,
          { preserveCustomizations: false }
        );
        let coreItems = coreRebuilt;
        if (prev.autoAdjustEconomy) {
          const total = coreRebuilt
            .filter((i) => !i.inHome)
            .reduce((s, i) => s + getItemPriceForStore(i, prev.store, effectiveEaters), 0);
          coreItems =
            total > prev.budget
              ? applyEconomySwapsToBudget(
                  coreRebuilt,
                  prev.budget,
                  prev.store,
                  effectiveEaters,
                  prev.dietType,
                  tagIds
                ).items
              : applyEconomyMode(coreRebuilt, prev.dietType, tagIds);
        }
        const coreTotal = coreItems
          .filter((i) => !i.inHome)
          .reduce((s, i) => s + getItemPriceForStore(i, prev.store, effectiveEaters), 0);
        const affordableIds = prev.includeVitamins
          ? selectAffordableVitaminIds(
              Math.max(0, prev.budget - coreTotal),
              prev.store,
              effectiveEaters,
              tagIds,
              prev.customExclusions
            )
          : [];
        const syncedItems =
          affordableIds.length > 0
            ? [
                ...coreItems,
                ...buildShoppingListForWeeklyPlan(
                  candidateState.daySlotDishes,
                  safeSlots,
                  prev.dietType,
                  hasAnyRestriction,
                  tagIds,
                  true,
                  [],
                  effectiveEaters,
                  prev.customExclusions,
                  {
                    preserveCustomizations: false,
                    allowedVitaminIds: new Set(affordableIds),
                  }
                ).filter((i) => VITAMIN_ITEM_IDS.has(i.id)),
              ]
            : coreItems;
        const withPantry = syncPantryItems(syncedItems, prev.pantryHome);
        const currentTotal = getActiveBasketTotal(
          withPantry,
          prev.store,
          effectiveEaters
        );
        return {
          ...candidateState,
          items: withPantry,
          hasCompletedSetup: true,
          view: targetView,
          earnedBaselineTotal: currentTotal,
          earnedLastDepositSnapshot: currentTotal,
          earnedLastActionReason: null,
        };
      }

      const result = generateBudgetPlanAndList({
        budget: prev.budget,
        people: effectiveEaters,
        portionSize: prev.portionSize,
        equipment: prev.equipment,
        store: prev.store,
        dietType: prev.dietType,
        hasRestrictions: prev.hasRestrictions,
        excludedTags: prev.excludedTags,
        customExclusions: prev.customExclusions,
        includeVitamins: prev.includeVitamins,
        mealSlots: safeSlots,
        prepDays: prev.prepDays,
        cookDays: prev.cookDays,
        repeatDays: prev.repeatDays,
        likedDishIds: prev.likedDishIds,
        dislikedDishIds: prev.dislikedDishIds,
        prevItems: [],
        autoAdjustEconomy: prev.autoAdjustEconomy,
      });

      const withPantry = syncPantryItems(result.items, prev.pantryHome);
      const startingTotal = getActiveBasketTotal(
        withPantry,
        prev.store,
        effectiveEaters
      );

      return {
        ...candidateState,
        items: withPantry,
        daySlotDishes: result.plan,
        hasCompletedSetup: true,
        view: targetView,
        earnedBaselineTotal: startingTotal,
        earnedLastDepositSnapshot: startingTotal,
        earnedLastActionReason: null,
      };
    });
    pushHistoryEntry(targetView, wizardStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(
      targetView === 'ready'
        ? 'Ваш план и список покупок готовы'
        : targetView === 'menu'
          ? 'Меню на 7 дней собрано — все приёмы пищи заполнены'
          : targetView === 'now'
            ? 'Рецепт на сегодня готов'
            : targetView === 'earned'
              ? 'Открыта копилка экономии'
              : `Список пересобран под бюджет ${formatRub(state.budget)}`
    );
  };

  const handleAutoAdjustToggle = () => {
    setState((prev) => {
      const next = !prev.autoAdjustEconomy;
      const effectiveEaters = getEffectiveEatersFactor(
        prev.adults,
        prev.children,
        prev.portionSize
      );
      const { tagIds } = resolveEffectiveExclusions(
        prev.hasRestrictions ? prev.excludedTags : [],
        prev.customExclusions
      );
      const restored = restoreStandardItems(prev.items);
      const sumBasket = (arr: typeof restored) =>
        arr
          .filter((i) => !i.inHome)
          .reduce((s, i) => s + getItemPriceForStore(i, prev.store, effectiveEaters), 0);

      let nextItems = restored;
      if (next) {
        const beforeTotal = sumBasket(restored);
        nextItems =
          beforeTotal > prev.budget
            ? applyEconomySwapsToBudget(
                restored,
                prev.budget,
                prev.store,
                effectiveEaters,
                prev.dietType,
                tagIds
              ).items
            : applyEconomyMode(restored, prev.dietType, tagIds);
      }

      const prevTotal = sumBasket(prev.items);
      const nextTotal = sumBasket(nextItems);
      const savedOn = Math.max(0, sumBasket(restored) - nextTotal);
      const costUpOff = Math.max(0, nextTotal - prevTotal);
      showToast(
        next
          ? savedOn > 0
            ? `Автоподстройка включена — экономия ${formatPlusRub(savedOn)} по списку`
            : 'Автоподстройка включена'
          : costUpOff > 0
            ? `Автоподстройка выключена: список +${formatRub(costUpOff)}`
            : 'Автоподстройка выключена'
      );
      return {
        ...prev,
        autoAdjustEconomy: next,
        items: nextItems,
        earnedLastActionReason: next ? 'Автоподстройка' : prev.earnedLastActionReason,
      };
    });
  };

  const handleTogglePantry = (name: string) => {
    const template = PANTRY_CATALOG_ITEMS[name];
    if (!template) return;

    const currentlyHome = state.pantryHome.includes(name);

    userModifiedKeysRef.current.add('pantryHome');
    userModifiedKeysRef.current.add('items');
    setState((prev) => {
      const eff = getEffectiveEatersFactor(
        prev.adults,
        prev.children,
        prev.portionSize
      );
      const prevTotal = getActiveBasketTotal(prev.items, prev.store, eff);
      const isHomeNow = prev.pantryHome.includes(name);
      const nextPantryHome = isHomeNow
        ? prev.pantryHome.filter((x) => x !== name)
        : [...prev.pantryHome, name];
      const nextItems = syncPantryItems(prev.items, nextPantryHome);
      const nextTotal = getActiveBasketTotal(nextItems, prev.store, eff);
      const delta = nextTotal - prevTotal;

      const next: BatonState = {
        ...prev,
        pantryHome: nextPantryHome,
        items: nextItems,
        earnedBaselineTotal:
          prev.earnedBaselineTotal !== null
            ? prev.earnedBaselineTotal + delta
            : null,
        earnedLastDepositSnapshot:
          prev.earnedLastDepositSnapshot !== null
            ? prev.earnedLastDepositSnapshot + delta
            : null,
      };
      persistStateImmediately(next);
      return next;
    });

    showToast(
      currentlyHome
        ? `Добавили в корзину: ${name}`
        : `Отмечено Дома: ${name}`
    );
  };

  const handleToggleCheck = (id: string) => {
    userModifiedKeysRef.current.add('items');
    setState((prev) => {
      const next: BatonState = {
        ...prev,
        items: prev.items.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i)),
      };
      persistStateImmediately(next);
      return next;
    });
  };

  const handleMarkInHome = (id: string) => {
    const found = state.items.find((i) => i.id === id);
    userModifiedKeysRef.current.add('items');
    setState((prev) => {
      const next: BatonState = {
        ...prev,
        items: prev.items.map((i) =>
          i.id === id ? { ...i, inHome: true, checked: false } : i
        ),
        earnedLastActionReason: found
          ? `Есть дома: ${found.name}`
          : 'Отметка Есть дома',
      };
      persistStateImmediately(next);
      return next;
    });
    if (found) showToast(`Убрали ${found.name} — сумма пересчитана`);
  };

  const handleRestoreItem = (id: string) => {
    userModifiedKeysRef.current.add('items');
    setState((prev) => {
      const next: BatonState = {
        ...prev,
        items: prev.items.map((i) => (i.id === id ? { ...i, inHome: false } : i)),
      };
      persistStateImmediately(next);
      return next;
    });
    showToast('Позиция возвращена в список');
  };

  const handleCheckAll = () => {
    userModifiedKeysRef.current.add('items');
    setState((prev) => {
      const next: BatonState = {
        ...prev,
        items: prev.items.map((i) => (i.inHome ? i : { ...i, checked: true })),
      };
      persistStateImmediately(next);
      return next;
    });
    showToast('Отметили все товары как купленные');
  };

  const handleResetChecks = () => {
    userModifiedKeysRef.current.add('items');
    setState((prev) => {
      const next: BatonState = {
        ...prev,
        items: prev.items.map((i) => ({ ...i, checked: false })),
      };
      persistStateImmediately(next);
      return next;
    });
    showToast('Все галочки сняты — список готов к новому походу');
  };

  const handleApplyProductSwap = (itemId: string, swapIdx: number) => {
    let nextName = '';
    setState((prev) => {
      const target = prev.items.find((i) => i.id === itemId);
      const chosenSwap = target?.swaps[swapIdx];
      return {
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
            beforeEconomy: undefined,
            swaps: nextSwaps,
          };
        }),
        earnedLastActionReason: chosenSwap
          ? `Замена: ${chosenSwap.name}`
          : 'Замена продукта',
      };
    });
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
    pushHistoryEntry('now', wizardStep);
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
      const effectiveEaters = getEffectiveEatersFactor(
        prev.adults,
        prev.children,
        prev.portionSize
      );
      const { tagIds } = resolveEffectiveExclusions(
        prev.hasRestrictions ? prev.excludedTags : [],
        prev.customExclusions
      );
      const hasAnyRestriction =
        prev.hasRestrictions ||
        tagIds.length > 0 ||
        prev.customExclusions.length > 0;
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
        hasAnyRestriction,
        tagIds,
        prev.includeVitamins,
        prev.items,
        effectiveEaters,
        prev.customExclusions
      );
      let nextItems = rebuilt;
      if (prev.autoAdjustEconomy) {
        const total = rebuilt
          .filter((i) => !i.inHome)
          .reduce((s, i) => s + getItemPriceForStore(i, prev.store, effectiveEaters), 0);
        nextItems =
          total > prev.budget
            ? applyEconomySwapsToBudget(
                rebuilt,
                prev.budget,
                prev.store,
                effectiveEaters,
                prev.dietType,
                tagIds
              ).items
            : applyEconomyMode(rebuilt, prev.dietType, tagIds);
      }
      const mergedItems = syncPantryItems(nextItems, prev.pantryHome);
      return {
        ...prev,
        daySlotDishes: nextPlan,
        items: mergedItems,
        earnedLastActionReason: 'Замена блюда в меню',
      };
    });
    showToast(`Выбрано на ${MEAL_SLOT_LABELS[slot].toLowerCase()} — список обновлён`);
  };

  const handleDepositSavings = () => {
    let depositedAmount = 0;
    setState((prev) => {
      const eff = getEffectiveEatersFactor(
        prev.adults,
        prev.children,
        prev.portionSize
      );
      const currentTotal = getActiveBasketTotal(prev.items, prev.store, eff);
      const amount = getCurrentListSavings(
        currentTotal,
        prev.earnedBaselineTotal,
        prev.earnedLastDepositSnapshot
      );
      if (amount <= 0) return prev;
      depositedAmount = amount;
      const entry = {
        id: `dep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        date: new Date().toISOString(),
        amount,
        reason: prev.earnedLastActionReason || 'Отложено вручную',
      };
      return {
        ...prev,
        earnedBalance: prev.earnedBalance + amount,
        earnedHistory: [entry, ...prev.earnedHistory],
        earnedLastDepositSnapshot: currentTotal,
        earnedLastActionReason: null,
      };
    });
    if (depositedAmount > 0) {
      showToast(`Отложили ${formatPlusRub(depositedAmount)} в копилку`);
    }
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

  const effectiveEaters = getEffectiveEatersFactor(
    state.adults,
    state.children,
    state.portionSize
  );

  const buildShareText = useCallback(() => {
    const lines = state.items
      .filter((i) => !i.inHome)
      .map(
        (i) =>
          `${i.checked ? '☑' : '☐'} ${i.name} — ${formatScaledItemUnit(i.unit, effectiveEaters, i)}`
      );
    return `Список ДжонБатон (${state.store}):\n${lines.join('\n')}`;
  }, [effectiveEaters, state.items, state.store]);

  const handleCopyList = useCallback(async () => {
    const text = buildShareText();
    let copied = false;

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied && typeof document !== 'undefined') {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', 'true');
        ta.style.position = 'fixed';
        ta.style.top = '0';
        ta.style.left = '-9999px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        ta.setSelectionRange(0, text.length);
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }

    if (copied) {
      showToast('Список скопирован — можно отправить в Избранное');
    } else {
      setCopyFallbackText(text);
    }
  }, [buildShareText, showToast]);

  const handleShareList = useCallback(async () => {
    const text = buildShareText();
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `Список ДжонБатон (${state.store})`,
          text,
        });
        return;
      } catch {
        // User cancelled or share failed — fall back quietly to copy
      }
    }
    await handleCopyList();
  }, [buildShareText, state.store, handleCopyList]);

  const bounds = getBudgetBounds(effectiveEaters);
  const currentBasketTotal = useMemo(
    () => getActiveBasketTotal(state.items, state.store, effectiveEaters),
    [effectiveEaters, state.items, state.store]
  );
  const savingsNow = useMemo(
    () =>
      getCurrentListSavings(
        currentBasketTotal,
        state.earnedBaselineTotal,
        state.earnedLastDepositSnapshot
      ),
    [currentBasketTotal, state.earnedBaselineTotal, state.earnedLastDepositSnapshot]
  );
  const isDeposited = state.earnedLastDepositSnapshot !== null;
  const cityMedianDiff = useMemo(
    () =>
      getCityMedianBasketTotal(state.items, effectiveEaters) - currentBasketTotal,
    [currentBasketTotal, effectiveEaters, state.items]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4EF] text-[#181816]">
      <HeaderBar
        view={state.view}
        savingsNow={savingsNow}
        isDeposited={isDeposited}
        earnedBalance={state.earnedBalance}
        onNavigate={navigate}
        onResetSession={() => setResetConfirmOpen(true)}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={state.view}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {state.view === 'start' && (
              <StartView onNavigate={navigate} />
            )}

            {state.view === 'setup' && (
              <SetupWizardView
                step={wizardStep}
                maxReachedStep={maxReachedStep}
                onStepChange={handleWizardStepChange}
                people={state.people}
                adults={state.adults}
                childrenCount={state.children}
                portionSize={state.portionSize}
                equipment={state.equipment}
                mealSlots={state.mealSlots}
                cookDays={state.cookDays}
                repeatDays={state.repeatDays}
                lunchbox={state.lunchbox}
                lunchboxCount={state.lunchboxCount}
                store={state.store}
                budget={state.budget}
                includeVitamins={state.includeVitamins}
                autoAdjustEconomy={state.autoAdjustEconomy}
                dietType={state.dietType}
                hasRestrictions={state.hasRestrictions}
                excludedTags={state.excludedTags}
                customExclusions={state.customExclusions}
                likedDishIds={state.likedDishIds}
                dislikedDishIds={state.dislikedDishIds}
                swipeCardIdx={swipeCardIdx}
                swipeHistory={swipeHistory}
                swipeCompleted={swipeCompleted}
                onSwipeStateChange={handleSwipeStateChange}
                onValidationError={showToast}
                onAutoAdvanceToast={showToast}
                onAdultsChange={handleAdultsChange}
                onChildrenChange={handleChildrenChange}
                onPortionSizeChange={handlePortionSizeChange}
                onToggleEquipment={handleToggleEquipment}
                onToggleMealSlot={handleToggleMealSlot}
                onToggleCookDay={handleToggleCookDay}
                onRepeatDaysChange={handleRepeatDaysChange}
                onApplyCookPreset={handleApplyCookPreset}
                onLunchboxToggle={handleLunchboxToggle}
                onLunchboxCountChange={handleLunchboxCountChange}
                onStoreChange={handleStoreChange}
                onBudgetChange={handleBudgetChange}
                onEnableAutoAdjustImmediately={handleEnableAutoAdjustImmediately}
                onVitaminsToggle={handleVitaminsToggle}
                onDietTypeChange={handleDietTypeChange}
                onHasRestrictionsToggle={handleHasRestrictionsToggle}
                onToggleExcludedTag={handleToggleExcludedTag}
                onClearExcludedTags={handleClearExcludedTags}
                onAddCustomExclusion={handleAddCustomExclusion}
                onRemoveCustomExclusion={handleRemoveCustomExclusion}
                onSwipePrefsChange={handleSwipePrefsChange}
                onOpenCustomBudget={() => setBudgetSheetOpen(true)}
                onFinishSetup={handleFinishSetup}
              />
            )}

            {state.view === 'ready' && (
              <ReadyPlanView
                store={state.store}
                budget={state.budget}
                adults={state.adults}
                childrenCount={state.children}
                portionSize={state.portionSize}
                cookDays={state.cookDays}
                items={state.items}
                savingsNow={savingsNow}
                savingsReason={state.earnedLastActionReason}
                onCopyList={handleCopyList}
                onNavigate={navigate}
              />
            )}

            {state.view === 'list' && (
              <ShoppingListView
                store={state.store}
                budget={state.budget}
                adults={state.adults}
                childrenCount={state.children}
                portionSize={state.portionSize}
                mealsCount={Math.max(1, state.mealSlots.length)}
                cookDays={state.cookDays}
                repeatDays={state.repeatDays}
                autoAdjustEconomy={state.autoAdjustEconomy}
                includeVitamins={state.includeVitamins}
                dietType={state.dietType}
                hasRestrictions={state.hasRestrictions}
                excludedTags={state.excludedTags}
                customExclusions={state.customExclusions}
                hasCompletedSetup={state.hasCompletedSetup}
                pantryHome={state.pantryHome}
                items={state.items}
                unlockedAll={state.unlockedAll}
                savingsNow={savingsNow}
                earnedBalance={state.earnedBalance}
                savingsReason={state.earnedLastActionReason}
                onStoreChange={handleStoreChange}
                onAutoAdjustToggle={handleAutoAdjustToggle}
                onTogglePantry={handleTogglePantry}
                onToggleCheck={handleToggleCheck}
                onMarkInHome={handleMarkInHome}
                onRestoreItem={handleRestoreItem}
                onOpenSwap={(id) => setSwapItemId(id)}
                onOpenPriceFeedback={() => setPriceSheetOpen(true)}
                onCheckAll={handleCheckAll}
                onResetChecks={handleResetChecks}
                onCopyList={handleCopyList}
                onShareList={handleShareList}
                onNavigate={navigate}
                onStartCookingMenu={() => {
                  setShowMenuGuide(true);
                  navigate('menu');
                }}
              />
            )}

            {state.view === 'menu' && (
              <MenuView
                menuDays={state.menuDays}
                activeDayId={state.activeDayId}
                mealSlots={state.mealSlots}
                daySlotDishes={state.daySlotDishes}
                items={state.items}
                cookDays={state.cookDays}
                repeatDays={state.repeatDays}
                lunchbox={state.lunchbox}
                includeVitamins={state.includeVitamins}
                includeSalads={state.includeSalads}
                adults={state.adults}
                childrenCount={state.children}
                portionSize={state.portionSize}
                equipment={state.equipment}
                store={state.store}
                budget={state.budget}
                dietType={state.dietType}
                hasRestrictions={state.hasRestrictions}
                excludedTags={state.excludedTags}
                customExclusions={state.customExclusions}
                likedDishIds={state.likedDishIds}
                dislikedDishIds={state.dislikedDishIds}
                cookedIds={state.cookedIds}
                showGuideBanner={showMenuGuide}
                onDismissGuide={() => setShowMenuGuide(false)}
                onSelectDay={(id) => setState((prev) => ({ ...prev, activeDayId: id }))}
                onSelectSlotDish={handleSelectSlotDish}
                onApplyCookPreset={handleApplyCookPreset}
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
                cookDays={state.cookDays}
                repeatDays={state.repeatDays}
                adults={state.adults}
                childrenCount={state.children}
                portionSize={state.portionSize}
                equipment={state.equipment}
                store={state.store}
                budget={state.budget}
                dietType={state.dietType}
                hasRestrictions={state.hasRestrictions}
                excludedTags={state.excludedTags}
                customExclusions={state.customExclusions}
                likedDishIds={state.likedDishIds}
                dislikedDishIds={state.dislikedDishIds}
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

            {state.view === 'earned' && (
              <EarnedView
                earnedBalance={state.earnedBalance}
                earnedHistory={state.earnedHistory}
                savingsNow={savingsNow}
                isDeposited={isDeposited}
                cityMedianDiff={cityMedianDiff}
                store={state.store}
                onDepositSavings={handleDepositSavings}
                onNavigate={navigate}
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
        earnedBalance={state.earnedBalance}
        onNavigate={navigate}
      />

      {/* Sheets & modals */}
      <ProductSwapSheet
        item={swapItem}
        storeMult={STORE_MULTIPLIERS[state.store] || 1}
        people={effectiveEaters}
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
          showToast(`Заметка для ${state.store} сохранена: ${note}`)
        }
      />

      {/* Fallback copy modal if browser restricts programmatic clipboard */}
      {copyFallbackText !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Скопировать список покупок"
          className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl w-full max-w-md p-5 space-y-3.5 shadow-2xl border border-[#E4DFD4]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-[18px] font-bold text-[#181816]">
                Список для копирования
              </h2>
              <button
                type="button"
                aria-label="Закрыть окно копирования"
                onClick={() => setCopyFallbackText(null)}
                className="w-9 h-9 rounded-xl bg-[#F6F4EF] flex items-center justify-center text-[#5F5C55] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[13px] text-[#5F5C55]">
              Нажмите внутри поля и скопируйте список (Ctrl+C / ⌘C):
            </p>
            <textarea
              readOnly
              value={copyFallbackText}
              onFocus={(e) => e.currentTarget.select()}
              rows={8}
              className="w-full rounded-2xl border border-[#E4DFD4] bg-[#F6F4EF] p-3 text-[13px] text-[#181816] font-mono focus:outline-none focus:ring-2 focus:ring-[#D95400]"
            />
            <button
              type="button"
              onClick={() => setCopyFallbackText(null)}
              className="w-full min-h-[46px] rounded-2xl bg-[#181816] text-white text-[14px] font-semibold cursor-pointer"
            >
              Готово
            </button>
          </div>
        </div>
      )}

      {/* Session reset confirmation modal */}
      {resetConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-session-title"
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl p-5 sm:p-6 w-full max-w-sm space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h2
                  id="reset-session-title"
                  className="font-display text-[19px] font-bold text-[#181816]"
                >
                  Сбросить сессию?
                </h2>
                <p className="text-[14px] text-[#5F5C55] leading-relaxed">
                  Текущее меню, список покупок и отметки очистятся, чтобы вы могли заново собрать новое меню с нуля.
                </p>
              </div>
              <button
                type="button"
                aria-label="Закрыть окно сброса"
                onClick={() => setResetConfirmOpen(false)}
                className="w-9 h-9 rounded-xl bg-[#F6F4EF] flex items-center justify-center text-[#5F5C55] shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="min-h-[48px] px-4 rounded-2xl bg-[#F6F4EF] hover:bg-[#EAE5DA] text-[#181816] text-[14px] font-semibold cursor-pointer transition"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.removeItem(STORAGE_KEY);
                  } catch {
                    // Ignore storage errors
                  }
                  userModifiedKeysRef.current.clear();
                  setShowMenuGuide(false);
                  setSwapItemId(null);
                  setSwapDayId(null);
                  setBudgetSheetOpen(false);
                  setPriceSheetOpen(false);
                  setResetConfirmOpen(false);
                  setSwipeCardIdx(0);
                  setSwipeHistory([]);
                  setSwipeCompleted(false);
                  setWizardStep(1);
                  setMaxReachedStep(1);
                  const fresh = createInitialState();
                  setState({ ...fresh, view: 'setup' });
                  pushHistoryEntry('setup', 1);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  showToast('Сессия сброшена — соберите новое меню');
                }}
                className="min-h-[48px] px-4 rounded-2xl bg-[#C44800] hover:bg-[#A63D00] text-white text-[14px] font-bold cursor-pointer transition active:scale-[0.98]"
              >
                Сбросить
              </button>
            </div>
          </div>
        </div>
      )}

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
            className={`fixed left-1/2 -translate-x-1/2 ${
              state.view === 'list' ? 'bottom-[132px] md:bottom-20' : 'bottom-20 md:bottom-6'
            } z-50 max-w-[calc(100vw-32px)] px-4 py-3 rounded-2xl bg-[#181816] text-white text-[14px] font-medium shadow-xl text-center`}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
