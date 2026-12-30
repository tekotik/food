export const PAYWALL_ENABLED = false;

export type AppView = 'start' | 'setup' | 'ready' | 'list' | 'menu' | 'now' | 'earned' | 'pay';

export type PeopleOption = '1' | '2' | '3' | '4' | '5' | '6';
export type PortionSize = 'small' | 'regular' | 'large';
export type EquipmentId =
  | 'stove'
  | 'oven'
  | 'microwave'
  | 'multicooker'
  | 'airfryer'
  | 'blender'
  | 'steamer'
  | 'grill_pan';
export type MealsPerDay = 2 | 3 | 4 | 5;
export type MealSlot = 'breakfast' | 'lunch' | 'dinner';
export type PrepDaysOption = '1' | '2' | '3';
export type WeekDayId = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export type RepeatDaysOption = 1 | 2 | 3;
export type FreshnessStatus = 'cook' | 'fresh' | 'frozen';
export type DietType = 'omnivore' | 'pescatarian' | 'vegetarian' | 'vegan';
export type BudgetTierId = 'modest' | 'comfort' | 'farmer' | 'premium';
export type StoreName =
  | 'Ашан'
  | 'Верный'
  | 'Да!'
  | 'Дикси'
  | 'Доброцен'
  | 'Лента'
  | 'Магнит'
  | 'Маяк'
  | 'Метро'
  | 'Монетка'
  | 'Народный'
  | 'Низкоцен'
  | 'Перекрёсток'
  | 'Победа'
  | 'Пятёрочка'
  | 'Светофор'
  | 'Семишагофф'
  | 'Чижик';
export type PlanType = 'once' | 'sub';

export interface EarnedHistoryEntry {
  id: string;
  date: string;
  amount: number;
  reason: string;
}

export interface SwapOption {
  name: string;
  unit: string;
  price: number;
  note?: string;
}

export interface ShoppingItem {
  id: string;
  name: string;
  unit: string;
  dept: string;
  price: number;
  usage: string;
  checked: boolean;
  inHome: boolean;
  swaps: SwapOption[];
  /** Standard single retail pack size in grams (or count for piece items) */
  packGrams?: number;
  packCount?: number;
  /** Number of retail packs computed dynamically from recipe demand */
  packsCount?: number;
  /** Exact total weekly grams/pieces calculated from (repeats × eaters) */
  neededGrams?: number;
  neededCount?: number;
  beforeEconomy?: {
    name: string;
    unit: string;
    price: number;
    usage: string;
    packGrams?: number;
    packCount?: number;
  };
}

export interface DishSwapOption {
  id: string;
  dish: string;
  time: string;
  portions: string;
  image: string;
  leftover: string;
  note: string;
  ingredients: { itemId?: string; isPantry?: boolean; name: string; amountBase: string }[];
  steps: string[];
}

export interface MenuDay {
  id: string;
  day: string;
  shortDay: string;
  slot: string;
  dish: string;
  time: string;
  portions: string;
  image: string;
  leftover: string;
  locked: boolean;
  isBatchRepeat?: boolean;
  repeatFrom?: string;
  donorDayId?: WeekDayId;
  freshnessStatus?: FreshnessStatus;
  reheatLabel?: string;
  note: string;
  ingredients: { itemId?: string; isPantry?: boolean; name: string; amountBase: string }[];
  steps: string[];
  swaps: DishSwapOption[];
}

export interface BatonState {
  view: AppView;
  people: PeopleOption;
  adults: number;
  children: number;
  portionSize: PortionSize;
  equipment: EquipmentId[];
  mealsPerDay: MealsPerDay;
  mealSlots: MealSlot[];
  store: StoreName;
  budget: number;
  prepDays: PrepDaysOption;
  cookDays: WeekDayId[];
  repeatDays: RepeatDaysOption;
  lunchbox: boolean;
  lunchboxCount: number;
  includeVitamins: boolean;
  includeSalads: boolean;
  autoAdjustEconomy: boolean;
  dietType: DietType;
  hasRestrictions: boolean;
  excludedTags: string[];
  customExclusions: string[];
  hasCompletedSetup: boolean;
  selectedPlan: PlanType;
  unlockedAll: boolean;
  activeDayId: string;
  activeMealSlot: MealSlot;
  daySlotDishes: Record<string, Partial<Record<MealSlot, string>>>;
  likedDishIds: string[];
  dislikedDishIds: string[];
  pantryHome: string[];
  cookedIds: string[];
  items: ShoppingItem[];
  menuDays: MenuDay[];
  earnedBalance: number;
  earnedHistory: EarnedHistoryEntry[];
  earnedBaselineTotal: number | null;
  earnedLastDepositSnapshot: number | null;
  earnedLastActionReason: string | null;
}

export const STORE_LIST: StoreName[] = [
  'Ашан',
  'Верный',
  'Да!',
  'Дикси',
  'Доброцен',
  'Лента',
  'Магнит',
  'Маяк',
  'Метро',
  'Монетка',
  'Народный',
  'Низкоцен',
  'Перекрёсток',
  'Победа',
  'Пятёрочка',
  'Светофор',
  'Семишагофф',
  'Чижик',
];

// Опорные коэффициенты относительно медианы по СПб (срез Shopoclick ноябрь 2026).
export const STORE_MULTIPLIERS: Record<StoreName, number> = {
  'Ашан': 0.96, // −4% к обычной цене по СПб · самые дешёвые СТМ (1 161 ₽)
  'Верный': 1.04, // +2% к городу (СТМ: 1 225 ₽)
  'Да!': 0.91,
  'Дикси': 1.01, // −1% к городу
  'Доброцен': 0.88,
  'Лента': 1.34, // +31% к городу
  'Магнит': 1.03, // +1% к городу
  'Маяк': 0.87,
  'Метро': 0.98, // −2% к обычной цене по СПб
  'Монетка': 0.96, // −6% к городу
  'Народный': 0.85,
  'Низкоцен': 0.89,
  'Перекрёсток': 1.04, // +2% к городу
  'Победа': 0.87,
  'Пятёрочка': 1.0, // −2% к городу (база расчёта)
  'Светофор': 0.86,
  'Семишагофф': 0.89,
  'Чижик': 0.9,
};

export const CHEAP_STORE_THRESHOLD = 0.91;

export function isCheapStore(store: StoreName): boolean {
  return STORE_MULTIPLIERS[store] <= CHEAP_STORE_THRESHOLD;
}

export interface StorePriceIndexEntry {
  /** Monthly % diff vs city median (SPb, Nov 2026); null if no verified Shopoclick snapshot */
  pctVsMedian: number | null;
  source: string;
  date: string;
}

/** Single-source-of-truth price index for all 18 stores (Shopoclick SPb, Nov 2026) */
export const STORE_PRICE_INDEX: Record<StoreName, StorePriceIndexEntry> = {
  'Ашан': { pctVsMedian: -4, source: 'Shopoclick СПб', date: 'ноябрь 2026' },
  'Верный': { pctVsMedian: 2, source: 'Shopoclick СПб', date: 'ноябрь 2026' },
  'Да!': { pctVsMedian: null, source: 'нет данных', date: 'ноябрь 2026' },
  'Дикси': { pctVsMedian: -1, source: 'Shopoclick СПб', date: 'ноябрь 2026' },
  'Доброцен': { pctVsMedian: null, source: 'нет данных', date: 'ноябрь 2026' },
  'Лента': { pctVsMedian: 31, source: 'Shopoclick СПб', date: 'ноябрь 2026' },
  'Магнит': { pctVsMedian: 1, source: 'Shopoclick СПб', date: 'ноябрь 2026' },
  'Маяк': { pctVsMedian: null, source: 'нет данных', date: 'ноябрь 2026' },
  'Метро': { pctVsMedian: -2, source: 'Shopoclick СПб', date: 'ноябрь 2026' },
  'Монетка': { pctVsMedian: -6, source: 'Shopoclick СПб', date: 'ноябрь 2026' },
  'Народный': { pctVsMedian: null, source: 'нет данных', date: 'ноябрь 2026' },
  'Низкоцен': { pctVsMedian: null, source: 'нет данных', date: 'ноябрь 2026' },
  'Перекрёсток': { pctVsMedian: 2, source: 'Shopoclick СПб', date: 'ноябрь 2026' },
  'Победа': { pctVsMedian: null, source: 'нет данных', date: 'ноябрь 2026' },
  'Пятёрочка': { pctVsMedian: -2, source: 'Shopoclick СПб', date: 'ноябрь 2026' },
  'Светофор': { pctVsMedian: null, source: 'нет данных', date: 'ноябрь 2026' },
  'Семишагофф': { pctVsMedian: null, source: 'нет данных', date: 'ноябрь 2026' },
  'Чижик': { pctVsMedian: null, source: 'нет данных', date: 'ноябрь 2026' },
};

export const LOWEST_PRICE_STORE_PCT = Math.min(
  ...Object.values(STORE_PRICE_INDEX)
    .map((e) => e.pctVsMedian)
    .filter((v): v is number => typeof v === 'number')
);

/** Returns a single badge per store based strictly on verified monthly % vs city median (<= -3%) */
export function getStorePriceBadge(store: StoreName): 'lowest' | 'cheaper' | null {
  const pct = STORE_PRICE_INDEX[store]?.pctVsMedian;
  if (typeof pct !== 'number') return null;
  if (pct === LOWEST_PRICE_STORE_PCT && pct <= -3) return 'lowest';
  if (pct <= -3) return 'cheaper';
  return null;
}

export function getStorePctShort(store: StoreName): string {
  const pct = STORE_PRICE_INDEX[store]?.pctVsMedian;
  if (typeof pct !== 'number') return 'нет данных';
  if (pct > 0) return `+${pct}%`;
  if (pct < 0) return `−${Math.abs(pct)}%`;
  return '0%';
}

// Реальные зафиксированные цены из отчёта Shopoclick СПб (ноябрь 2026) для совпадающих позиций.
// Используются, пока пользователь не заменил позицию на другой товар.
export const SHOPOCLICK_SPB_NOV_2026_ITEM_PRICES: Record<
  string,
  Partial<Record<StoreName, number>>
> = {
  // Яйцо Синявинское С1, 10 шт (раздел 3 отчёта)
  eggs: {
    'Монетка': 105,
    'Магнит': 110,
    'Лента': 119,
    'Пятёрочка': 120,
    'Верный': 122,
    'Перекрёсток': 130,
  },
  // Сметана Простоквашино 15%, 300 г (раздел 3 отчёта)
  sourcream: {
    'Монетка': 100,
    'Перекрёсток': 100,
    'Пятёрочка': 100,
    'Дикси': 100,
    'Верный': 103,
    'Магнит': 119,
    'Лента': 137,
  },
  // Макароны Шебекинские, 450 г (раздел 3 отчёта)
  pasta: {
    'Монетка': 70,
    'Пятёрочка': 70,
    'Верный': 70,
    'Лента': 73,
    'Перекрёсток': 80,
    'Магнит': 80,
    'Дикси': 81,
  },
  // Гречка ядрица Мистраль, 900 г (отчёт Shopoclick СПб: Пятёрочка — 160 ₽).
  // Остальные сети масштабируются от той же брендовой позиции (СТМ вынесен в economy swap).
  buckwheat: {
    'Пятёрочка': 160,
  },
  // Рис Националь, 900 г (отчёт Shopoclick СПб: Пятёрочка — 150 ₽).
  ext_rice: {
    'Пятёрочка': 150,
  },
};

export const STORE_NOTES: Record<StoreName, string> = {
  'Ашан': '−4% к обычной цене по СПб · срез нояб. 2026',
  'Верный': '+2% к обычной цене по СПб · срез нояб. 2026',
  'Да!': 'дискаунтер · ориентир без среза Shopoclick',
  'Дикси': '−1% к обычной цене по СПб · срез нояб. 2026',
  'Доброцен': 'склад-магазин · ориентир без среза Shopoclick',
  'Лента': '+31% к обычной цене по СПб · срез нояб. 2026',
  'Магнит': '+1% к обычной цене по СПб · срез нояб. 2026',
  'Маяк': 'крупный дискаунтер · ориентир без среза Shopoclick',
  'Метро': '−2% к обычной цене по СПб · срез нояб. 2026',
  'Монетка': '−6% к обычной цене по СПб · срез нояб. 2026',
  'Народный': 'ориентир по низким ценам · без среза Shopoclick',
  'Низкоцен': 'жёсткий дискаунтер · ориентир без среза Shopoclick',
  'Перекрёсток': '+2% к обычной цене по СПб · срез нояб. 2026',
  'Победа': 'продсклад · ориентир без среза Shopoclick',
  'Пятёрочка': '−2% к обычной цене по СПб · срез нояб. 2026',
  'Светофор': 'крупные фасовки · ориентир без среза Shopoclick',
  'Семишагофф': 'ультрабюджетный формат · ориентир без среза Shopoclick',
  'Чижик': 'жёсткий дискаунтер · ориентир без среза Shopoclick',
};

export const EQUIPMENT_OPTIONS: { id: EquipmentId; label: string }[] = [
  { id: 'stove', label: 'Плита' },
  { id: 'oven', label: 'Духовка' },
  { id: 'microwave', label: 'Микроволновка' },
  { id: 'multicooker', label: 'Мультиварка' },
  { id: 'airfryer', label: 'Аэрогриль' },
  { id: 'blender', label: 'Блендер' },
  { id: 'steamer', label: 'Пароварка' },
  { id: 'grill_pan', label: 'Сковорода' },
];

export const PORTION_SIZE_OPTIONS: {
  id: PortionSize;
  label: string;
  mult: number;
  hint: string;
}[] = [
  { id: 'small', label: 'Меньше', mult: 0.8, hint: '×0,8' },
  { id: 'regular', label: 'Обычные', mult: 1.0, hint: '×1' },
  { id: 'large', label: 'Больше', mult: 1.25, hint: '×1,25' },
];

export function normalizeEquipment(raw: unknown): EquipmentId[] {
  const valid = new Set<EquipmentId>(EQUIPMENT_OPTIONS.map((o) => o.id));
  if (Array.isArray(raw)) {
    const filtered = raw.filter(
      (id): id is EquipmentId => typeof id === 'string' && valid.has(id as EquipmentId)
    );
    if (filtered.length > 0) return Array.from(new Set(filtered));
  }
  return ['stove'];
}

export function normalizePortionSize(raw: unknown): PortionSize {
  if (raw === 'small' || raw === 'regular' || raw === 'large') return raw;
  return 'regular';
}

export function normalizeAdults(raw: unknown, fallback = 2): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.min(6, Math.max(1, Math.round(raw)));
  }
  return fallback;
}

export function normalizeChildren(raw: unknown, fallback = 0): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.min(6, Math.max(0, Math.round(raw)));
  }
  return fallback;
}

export function normalizeCustomExclusions(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return Array.from(
    new Set(
      raw
        .filter((x): x is string => typeof x === 'string')
        .map((x) => x.trim().toLowerCase())
        .filter((x) => x.length >= 2)
    )
  );
}

export const PANTRY_OPTIONS: string[] = [
  'Соль и перец',
  'Раст. масло',
  'Сахар',
  'Мука',
  'Лавровый лист',
  'Чай',
];

export const PANTRY_CATALOG_ITEMS: Record<string, Omit<ShoppingItem, 'checked' | 'inHome'>> = {
  'Соль и перец': {
    id: 'pantry-salt',
    name: 'Соль и перец',
    unit: '1 уп.',
    dept: 'Крупы и бакалея',
    price: 55,
    usage: 'добавлено вручную из базового',
    packCount: 1,
    swaps: [],
  },
  'Раст. масло': {
    id: 'pantry-oil',
    name: 'Масло подсолнечное',
    unit: '1 л',
    dept: 'Крупы и бакалея',
    price: 158,
    usage: 'добавлено вручную из базового',
    packCount: 1,
    swaps: [],
  },
  'Сахар': {
    id: 'pantry-sugar',
    name: 'Сахар',
    unit: '1 кг',
    dept: 'Крупы и бакалея',
    price: 69,
    usage: 'добавлено вручную из базового',
    packCount: 1,
    swaps: [],
  },
  'Мука': {
    id: 'pantry-flour',
    name: 'Мука пшеничная Предпортовая',
    unit: '2 кг',
    dept: 'Крупы и бакалея',
    price: 147,
    usage: 'добавлено вручную из базового',
    packCount: 1,
    swaps: [],
  },
  'Лавровый лист': {
    id: 'pantry-bayleaf',
    name: 'Лавровый лист',
    unit: '1 уп.',
    dept: 'Крупы и бакалея',
    price: 29,
    usage: 'добавлено вручную из базового',
    packCount: 1,
    swaps: [],
  },
  'Чай': {
    id: 'pantry-tea',
    name: 'Чай чёрный',
    unit: '1 уп.',
    dept: 'Крупы и бакалея',
    price: 99,
    usage: 'добавлено вручную из базового',
    packCount: 1,
    swaps: [],
  },
};

export interface DietOption {
  value: DietType;
  title: string;
  subtitle: string;
  icon: string;
}

export const DIET_OPTIONS: DietOption[] = [
  { value: 'omnivore', title: 'Всеядный', subtitle: 'Ем всё', icon: '🍽' },
  {
    value: 'pescatarian',
    title: 'Пескетарианец',
    subtitle: 'Рыба и морепродукты',
    icon: '🐟',
  },
  {
    value: 'vegetarian',
    title: 'Вегетарианец',
    subtitle: 'Без мяса и рыбы',
    icon: '🥗',
  },
  {
    value: 'vegan',
    title: 'Веган',
    subtitle: 'Только растительное',
    icon: '🌱',
  },
];

export interface ExclusionOption {
  id: string;
  label: string;
  icon: string;
  group: 'allergy' | 'dislike';
}

export const ALLERGY_OPTIONS: ExclusionOption[] = [
  { id: 'nuts', label: 'Орехи', icon: '🌰', group: 'allergy' },
  { id: 'gluten', label: 'Глютен', icon: '🌾', group: 'allergy' },
  { id: 'lactose', label: 'Лактоза', icon: '🥛', group: 'allergy' },
  { id: 'peanuts', label: 'Арахис', icon: '🥜', group: 'allergy' },
  { id: 'seafood', label: 'Морепродукты', icon: '🦐', group: 'allergy' },
  { id: 'eggs', label: 'Яйца', icon: '🥚', group: 'allergy' },
  { id: 'honey', label: 'Мёд', icon: '🍯', group: 'allergy' },
  { id: 'soy', label: 'Соя', icon: '🫘', group: 'allergy' },
  { id: 'fish', label: 'Рыба', icon: '🐟', group: 'allergy' },
  { id: 'citrus', label: 'Цитрусовые', icon: '🍊', group: 'allergy' },
  { id: 'sesame', label: 'Кунжут', icon: '🫓', group: 'allergy' },
];

export const DISLIKE_OPTIONS: ExclusionOption[] = [
  { id: 'mushrooms', label: 'Грибы', icon: '🍄', group: 'dislike' },
  { id: 'onion', label: 'Лук', icon: '🧅', group: 'dislike' },
  { id: 'garlic', label: 'Чеснок', icon: '🧄', group: 'dislike' },
  { id: 'olives', label: 'Оливки', icon: '🫒', group: 'dislike' },
  { id: 'eggplant', label: 'Баклажаны', icon: '🍆', group: 'dislike' },
  { id: 'cilantro', label: 'Кинза', icon: '🌿', group: 'dislike' },
  { id: 'spicy', label: 'Острое', icon: '🌶', group: 'dislike' },
  { id: 'sugar', label: 'Сахар', icon: '🍬', group: 'dislike' },
  { id: 'pork', label: 'Свинина', icon: '🥓', group: 'dislike' },
  { id: 'red_meat', label: 'Красное мясо', icon: '🥩', group: 'dislike' },
  { id: 'caffeine', label: 'Кофеин', icon: '☕', group: 'dislike' },
  { id: 'tofu', label: 'Тофу', icon: '🧊', group: 'dislike' },
];

export const ALL_EXCLUSION_OPTIONS: ExclusionOption[] = [
  ...ALLERGY_OPTIONS,
  ...DISLIKE_OPTIONS,
];

export function normalizeDietType(raw: unknown): DietType {
  if (
    raw === 'omnivore' ||
    raw === 'pescatarian' ||
    raw === 'vegetarian' ||
    raw === 'vegan'
  ) {
    return raw;
  }
  return 'omnivore';
}

export function normalizeExcludedTags(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const validIds = new Set(ALL_EXCLUSION_OPTIONS.map((o) => o.id));
  return Array.from(
    new Set(raw.filter((id): id is string => typeof id === 'string' && validIds.has(id)))
  );
}

export function getDietLabel(diet: DietType): string {
  return DIET_OPTIONS.find((d) => d.value === diet)?.title || 'Всеядный';
}

export function getExclusionLabel(id: string): string {
  return ALL_EXCLUSION_OPTIONS.find((o) => o.id === id)?.label || id;
}

const CUSTOM_EXCLUSION_SYNONYMS: { keywords: string[]; tagId: string }[] = [
  { keywords: ['молоко', 'молоч', 'лактоз', 'сметан', 'творог', 'кефир', 'сыр', 'сливк', 'йогурт', 'масло сливоч'], tagId: 'lactose' },
  { keywords: ['яйц', 'яич'], tagId: 'eggs' },
  { keywords: ['рыб', 'минта', 'путасс', 'лосос', 'треск', 'горбуш', 'сельдь', 'скумбр'], tagId: 'fish' },
  { keywords: ['свин', 'бекон', 'сало', 'ветчин'], tagId: 'pork' },
  { keywords: ['говяд', 'телят', 'красн'], tagId: 'red_meat' },
  { keywords: ['глютен', 'пшениц', 'батон', 'мука', 'хлеб', 'макарон', 'вареник'], tagId: 'gluten' },
  { keywords: ['лук'], tagId: 'onion' },
  { keywords: ['чеснок'], tagId: 'garlic' },
  { keywords: ['орех', 'миндал', 'грецк', 'фундук', 'кешью'], tagId: 'nuts' },
  { keywords: ['арахис'], tagId: 'peanuts' },
  { keywords: ['кунжут', 'тахин', 'хумус'], tagId: 'sesame' },
  { keywords: ['цитрус', 'лимон', 'апельсин', 'мандарин', 'грейпфрут'], tagId: 'citrus' },
  { keywords: ['мед', 'мёд'], tagId: 'honey' },
  { keywords: ['гриб', 'шампиньон'], tagId: 'mushrooms' },
  { keywords: ['соя', 'соев', 'тофу'], tagId: 'soy' },
  { keywords: ['кревет', 'кальмар', 'миди', 'морепрод'], tagId: 'seafood' },
];

export function resolveEffectiveExclusions(
  excludedTags: string[],
  customExclusions: string[] = []
): { tagIds: string[]; freeTerms: string[] } {
  const tagSet = new Set<string>(excludedTags);
  const freeTerms: string[] = [];

  for (const raw of customExclusions) {
    const term = raw.trim().toLowerCase();
    if (term.length < 2) continue;
    freeTerms.push(term);
    for (const entry of CUSTOM_EXCLUSION_SYNONYMS) {
      if (entry.keywords.some((kw) => term.includes(kw) || kw.includes(term))) {
        tagSet.add(entry.tagId);
      }
    }
  }

  return { tagIds: Array.from(tagSet), freeTerms };
}

export function formatPreferencesSummary(
  dietType: DietType,
  hasRestrictions: boolean,
  excludedTags: string[],
  customExclusions: string[] = []
): string | null {
  const parts: string[] = [];
  if (dietType !== 'omnivore') {
    parts.push(getDietLabel(dietType));
  }
  const hasAny =
    (hasRestrictions && excludedTags.length > 0) || customExclusions.length > 0;
  if (hasAny) {
    const tagNames = hasRestrictions ? excludedTags.map(getExclusionLabel) : [];
    const combined = Array.from(new Set([...tagNames, ...customExclusions]));
    const shown = combined.slice(0, 4);
    const tail = combined.length > 4 ? ` +${combined.length - 4}` : '';
    if (shown.length > 0) {
      parts.push(`Без: ${shown.join(', ')}${tail}`);
    }
  }
  return parts.length > 0 ? parts.join(' · ') : null;
}

export function filterVitaminItemsByPrefs(
  vitamins: ShoppingItem[],
  excludedTags: string[]
): ShoppingItem[] {
  const blocked = new Set(excludedTags);
  return vitamins.filter((item) => {
    if (item.id === 'vit_nuts' && (blocked.has('nuts') || blocked.has('peanuts'))) {
      return false;
    }
    if (item.id === 'vit_citrus' && blocked.has('citrus')) {
      return false;
    }
    if (item.id === 'vit_honey' && blocked.has('honey')) {
      return false;
    }
    return true;
  });
}

export function applyDietAndRestrictions(
  currentItems: ShoppingItem[],
  dietType: DietType,
  hasRestrictions: boolean,
  excludedTags: string[],
  includeVitamins: boolean
): ShoppingItem[] {
  const blocked = new Set(hasRestrictions ? excludedTags : []);
  const prevById = new Map(currentItems.map((i) => [i.id, i]));

  const next: ShoppingItem[] = [];

  for (const base of INITIAL_SHOPPING_ITEMS) {
    const prev = prevById.get(base.id);
    const keepChecked = prev?.checked ?? false;
    const keepHome = prev?.inHome ?? false;

    if (base.id === 'mince') {
      if (dietType === 'pescatarian' || dietType === 'vegetarian' || dietType === 'vegan') {
        continue;
      }
      if (blocked.has('pork') || blocked.has('red_meat')) {
        next.push({
          ...base,
          name: 'Фарш из курицы или индейки (без свинины и говядины)',
          price: 319,
          checked: keepChecked,
          inHome: keepHome,
          swaps: base.swaps.map((s) => ({ ...s })),
        });
        continue;
      }
    }

    if (base.id === 'chicken') {
      if (dietType === 'pescatarian' || dietType === 'vegetarian' || dietType === 'vegan') {
        continue;
      }
    }

    if (base.id === 'fish') {
      if (dietType === 'vegetarian' || dietType === 'vegan' || blocked.has('fish')) {
        continue;
      }
    }

    if (base.id === 'eggs') {
      if (dietType === 'vegan' || blocked.has('eggs')) {
        continue;
      }
    }

    if (base.id === 'sourcream') {
      if (dietType === 'vegan' || blocked.has('lactose')) {
        next.push({
          ...base,
          name:
            dietType === 'vegan'
              ? 'Соус растительный или хумус'
              : 'Сметана безлактозная 15%',
          unit: '250 г',
          price: dietType === 'vegan' ? 149 : 139,
          usage: 'в соус и к гарниру без лактозы',
          checked: keepChecked,
          inHome: keepHome,
          swaps: [],
        });
        continue;
      }
    }

    if (base.id === 'pasta' && blocked.has('gluten')) {
      next.push({
        ...base,
        name: 'Макароны без глютена (рисовые или кукурузные)',
        unit: '400 г',
        price: 149,
        checked: keepChecked,
        inHome: keepHome,
        swaps: [],
      });
      continue;
    }

    if (base.id === 'bread' && blocked.has('gluten')) {
      next.push({
        ...base,
        name: 'Хлебцы гречневые или рисовые (без глютена)',
        unit: '2 уп.',
        price: 129,
        checked: keepChecked,
        inHome: keepHome,
        swaps: [],
      });
      continue;
    }

    if (base.id === 'onion_carrot' && blocked.has('onion')) {
      next.push({
        ...base,
        name: 'Морковь свежая (без лука)',
        unit: '800 г',
        price: 54,
        usage: 'в суп, рагу и свежий салат',
        checked: keepChecked,
        inHome: keepHome,
        swaps: [],
      });
      continue;
    }

    next.push({
      ...(prev || base),
      name: prev && prev.name !== base.name ? prev.name : base.name,
      unit: prev ? prev.unit : base.unit,
      price: prev ? prev.price : base.price,
      usage: prev ? prev.usage : base.usage,
      checked: keepChecked,
      inHome: keepHome,
      swaps: (prev?.swaps || base.swaps).map((s) => ({ ...s })),
    });
  }

  // Add plant-based protein for vegetarian / vegan diets
  if (dietType === 'vegetarian' || dietType === 'vegan') {
    const canUseTofu =
      dietType === 'vegan' && !blocked.has('soy') && !blocked.has('tofu');
    const prevLegumes = prevById.get('plant_protein');
    next.unshift({
      id: 'plant_protein',
      name: canUseTofu
        ? 'Тофу классический и красная чечевица'
        : 'Красная чечевица и консервированный нут',
      unit: canUseTofu ? '300 г + 450 г' : '450 г + 400 г',
      dept: 'Крупы и бакалея',
      price: canUseTofu ? 259 : 199,
      usage: 'растительный белок для супа и горячего на неделю',
      checked: prevLegumes?.checked ?? false,
      inHome: prevLegumes?.inHome ?? false,
      swaps: [
        {
          name: 'Фасоль красная и маш',
          unit: '2 уп.',
          price: 189,
          note: 'сытная замена без мяса',
        },
      ],
    });
  }

  if (includeVitamins) {
    const allowedVitamins = filterVitaminItemsByPrefs(
      VITAMIN_ITEMS,
      hasRestrictions ? excludedTags : []
    );
    for (const v of allowedVitamins) {
      const prev = prevById.get(v.id);
      next.push({
        ...(prev || v),
        checked: prev?.checked ?? false,
        inHome: prev?.inHome ?? false,
        swaps: (prev?.swaps || v.swaps).map((s) => ({ ...s })),
      });
    }
  }

  return next;
}

export const INITIAL_SHOPPING_ITEMS: ShoppingItem[] = [
  {
    id: 'mince',
    name: 'Фарш домашний (свинина и говядина)',
    unit: '400 г',
    packGrams: 400,
    dept: 'Мясо и рыба',
    price: 195,
    usage: 'котлеты и макароны по-флотски',
    checked: false,
    inHome: false,
    swaps: [
      {
        name: 'Фарш из куриного бедра',
        unit: '400 г',
        price: 160,
        note: 'нежнее и дешевле',
      },
      {
        name: 'Фарш из индейки',
        unit: '400 г',
        price: 190,
        note: 'постнее, подходит для котлет',
      },
    ],
  },
  {
    id: 'chicken',
    name: 'Филе куриной грудки',
    unit: '500 г',
    packGrams: 500,
    dept: 'Мясо и рыба',
    price: 185,
    usage: 'паста, плов или куриные щи',
    checked: false,
    inHome: false,
    swaps: [
      {
        name: 'Филе куриного бедра без кости',
        unit: '500 г',
        price: 175,
        note: 'сочнее в пасте и супе',
      },
      {
        name: 'Голень куриная',
        unit: '600 г',
        price: 140,
        note: 'наваристый бульон для супа',
      },
    ],
  },
  {
    id: 'fish',
    name: 'Филе минтая замороженное',
    unit: '400 г',
    packGrams: 400,
    dept: 'Мясо и рыба',
    price: 160,
    usage: 'запечённая рыба, уха или сковорода',
    checked: false,
    inHome: false,
    swaps: [
      {
        name: 'Филе хека',
        unit: '400 г',
        price: 170,
        note: 'мягкий вкус, почти без костей',
      },
      {
        name: 'Путассу тушка',
        unit: '500 г',
        price: 115,
        note: 'выгоднее без потери белка',
      },
    ],
  },
  {
    id: 'buckwheat',
    name: 'Гречка ядрица Мистраль',
    unit: '900 г',
    packGrams: 900,
    dept: 'Крупы и бакалея',
    price: 160,
    usage: 'гарнир к котлетам или каша',
    checked: false,
    inHome: false,
    swaps: [
      {
        name: 'Гречка ядрица (СТМ)',
        unit: '800 г',
        price: 46,
        note: 'своя марка, выгоднее в разы',
      },
      {
        name: 'Рис Националь (круглозёрный)',
        unit: '900 г',
        price: 150,
        note: 'хорошо хранится в контейнере',
      },
      {
        name: 'Перловка или ячка',
        unit: '800 г',
        price: 55,
        note: 'сытная бюджетная замена',
      },
    ],
  },
  {
    id: 'pasta',
    name: 'Макароны перья (твёрдые сорта)',
    unit: '450 г',
    packGrams: 450,
    dept: 'Крупы и бакалея',
    price: 70,
    usage: 'быстрая паста на обед и ужин',
    checked: false,
    inHome: false,
    swaps: [
      {
        name: 'Спагетти',
        unit: '450 г',
        price: 65,
        note: 'равноценная замена',
      },
    ],
  },
  {
    id: 'potato',
    name: 'Картофель',
    unit: '1 кг',
    packGrams: 1000,
    dept: 'Овощи и зелень',
    price: 59,
    usage: 'в суп, пюре и к запечённой рыбе',
    checked: false,
    inHome: false,
    swaps: [],
  },
  {
    id: 'onion_carrot',
    name: 'Лук репчатый и морковь',
    unit: '500 г',
    packGrams: 500,
    dept: 'Овощи и зелень',
    price: 37,
    usage: 'в фарш, пасту и зажарку для супа',
    checked: false,
    inHome: false,
    swaps: [],
  },
  {
    id: 'cabbage',
    name: 'Капуста белокочанная',
    unit: '600 г',
    packGrams: 600,
    dept: 'Овощи и зелень',
    price: 31,
    usage: 'основа щей и тушёных овощей',
    checked: false,
    inHome: false,
    swaps: [
      {
        name: 'Пекинская капуста',
        unit: '500 г',
        price: 79,
        note: 'мягче для свежего салата',
      },
    ],
  },
  {
    id: 'cucumber_tomato',
    name: 'Огурцы и помидоры черри',
    unit: '350 г',
    packGrams: 350,
    dept: 'Овощи и зелень',
    price: 119,
    usage: 'свежая нарезка и ссобойки',
    checked: false,
    inHome: false,
    swaps: [
      {
        name: 'Огурцы среднеплодные',
        unit: '400 г',
        price: 75,
        note: 'выгоднее зимой',
      },
    ],
  },
  {
    id: 'dill',
    name: 'Укроп и петрушка',
    unit: '1 пучок',
    packCount: 1,
    dept: 'Овощи и зелень',
    price: 49,
    usage: 'к гарниру, рыбе и супу',
    checked: false,
    inHome: false,
    swaps: [],
  },
  {
    id: 'eggs',
    name: 'Яйца куриные С1',
    unit: '10 шт',
    packCount: 10,
    dept: 'Молочное и яйца',
    price: 120,
    usage: 'в котлеты и быстрые завтраки',
    checked: false,
    inHome: false,
    swaps: [],
  },
  {
    id: 'sourcream',
    name: 'Сметана 15%',
    unit: '300 г',
    packGrams: 300,
    dept: 'Молочное и яйца',
    price: 100,
    usage: 'в соус для пасты и к щам',
    checked: false,
    inHome: false,
    swaps: [
      {
        name: 'Греческий йогурт без сахара',
        unit: '280 г',
        price: 98,
        note: 'легче по калориям',
      },
    ],
  },
  {
    id: 'bread',
    name: 'Батон нарезной или ржаной хлеб',
    unit: '1 шт',
    packCount: 1,
    dept: 'Хлеб',
    price: 54,
    usage: 'к супу и на утренние бутерброды',
    checked: false,
    inHome: false,
    swaps: [],
  },
];

export const INITIAL_MENU_DAYS: MenuDay[] = [
  {
    id: 'mon',
    day: 'Понедельник',
    shortDay: 'Пн',
    slot: 'Ужин',
    dish: 'Котлеты из фарша с гречкой и свежим салатом',
    time: '25 мин',
    portions: '4–6 порций',
    image: '/images/dish-cutlets-buckwheat.jpg',
    leftover: '2 котлеты и гречка — в контейнер на завтра',
    locked: false,
    note: 'Одна сковорода и одна кастрюля. Сразу закладываем порцию на следующий день.',
    ingredients: [
      { name: 'Фарш домашний', amountBase: '400 г' },
      { name: 'Гречка ядрица', amountBase: '200 г' },
      { name: 'Яйцо куриное', amountBase: '1 шт' },
      { name: 'Лук репчатый', amountBase: '1 шт' },
      { name: 'Огурцы и черри', amountBase: '250 г' },
      { name: 'Свежий укроп', amountBase: '2 веточки' },
    ],
    steps: [
      'Промойте гречку, залейте водой 1:2, добавьте щепотку соли и варите под крышкой на тихом огне 15 минут.',
      'Мелко нарежьте лук, соедините с фаршем, яйцом, солью и перцем. Сформируйте 6–8 котлет.',
      'Обжарьте котлеты по 4 минуты с каждой стороны до румяной корочки, затем дотушите 5 минут под крышкой.',
      'Нарежьте огурцы и помидоры, посыпьте гречку укропом. Оставьте часть в контейнере, когда остынет.',
    ],
    swaps: [
      {
        id: 'swap-pasta',
        dish: 'Паста с курицей и сметанным соусом',
        time: '20 мин',
        portions: '4 порции',
        image: '/images/dish-chicken-pasta.jpg',
        leftover: 'Отлично разогревается в контейнере',
        note: 'Ещё быстрее — уложитесь за 20 минут.',
        ingredients: [
          { name: 'Филе куриное', amountBase: '400 г' },
          { name: 'Макароны перья', amountBase: '250 г' },
          { name: 'Лук репчатый', amountBase: '1 шт' },
          { name: 'Сметана 15%', amountBase: '3 ст. л.' },
          { name: 'Петрушка', amountBase: '3 веточки' },
        ],
        steps: [
          'Поставьте воду для макарон и отварите их до готовности на 1 минуту меньше инструкции.',
          'Нарежьте курицу небольшими кусочками, обжарьте с луком 7–8 минут до золотистого цвета.',
          'Добавьте сметану и 3 ложки воды от пасты, перемешайте и прогрейте 2 минуты.',
          'Соедините с макаронами и посыпьте свежей зеленью.',
        ],
      },
      {
        id: 'swap-fish',
        dish: 'Запечённый минтай с картофелем',
        time: '30 мин',
        portions: '4 порции',
        image: '/images/dish-fish-potatoes.jpg',
        leftover: 'Удобно взять с собой в стеклянной ёмкости',
        note: 'Минимум активной готовки: почти всё делает духовка.',
        ingredients: [
          { name: 'Филе минтая', amountBase: '500 г' },
          { name: 'Картофель', amountBase: '600 г' },
          { name: 'Растительное масло', amountBase: '2 ст. л.' },
          { name: 'Зелень', amountBase: 'по вкусу' },
        ],
        steps: [
          'Разогрейте духовку до 190 °C. Картофель нарежьте дольками, сбрызните маслом и посолите.',
          'Запекайте картофель 15 минут, затем рядом выложите филе минтая со специями.',
          'Готовьте ещё 15 минут до мягкости картофеля и румяной корочки на рыбе.',
          'Подайте со свежей зеленью.',
        ],
      },
    ],
  },
  {
    id: 'tue',
    day: 'Вторник',
    shortDay: 'Вт',
    slot: 'Ужин',
    dish: 'Паста с курицей в лёгком сливочном соусе',
    time: '20 мин',
    portions: '4 порции',
    image: '/images/dish-chicken-pasta.jpg',
    leftover: 'На обед: вчерашние котлеты или часть пасты',
    locked: false,
    note: 'Быстрое блюдо без сложных соусов — всё на сметане и обычной воде от пасты.',
    ingredients: [
      { name: 'Филе куриной грудки', amountBase: '450 г' },
      { name: 'Макароны перья', amountBase: '300 г' },
      { name: 'Лук репчатый', amountBase: '1 шт' },
      { name: 'Сметана 15%', amountBase: '120 г' },
      { name: 'Петрушка', amountBase: 'по вкусу' },
    ],
    steps: [
      'Отварите перья в подсоленной воде. Перед сливом оставьте полкружки воды от варки.',
      'Курицу нарежьте кубиками, обжарьте на среднем огне 6–7 минут до лёгкой корочки.',
      'Добавьте полукольца лука, готовьте ещё 4 минуты до мягкости.',
      'Убавьте огонь, введите сметану и воду от пасты, прогрейте 2 минуты и перемешайте с макаронами.',
    ],
    swaps: [
      {
        id: 'swap-soup',
        dish: 'Домашние куриные щи с капустой',
        time: '35 мин',
        portions: '6 порций',
        image: '/images/dish-soup-cabbage.jpg',
        leftover: 'Хватит на 2–3 обеда без дополнительной готовки',
        note: 'Сытный суп сразу на несколько дней.',
        ingredients: [
          { name: 'Филе куриное', amountBase: '400 г' },
          { name: 'Капуста белокочанная', amountBase: '400 г' },
          { name: 'Картофель', amountBase: '4 шт' },
          { name: 'Морковь и лук', amountBase: '2 шт' },
          { name: 'Укроп', amountBase: '1/2 пучка' },
        ],
        steps: [
          'Залейте курицу 2 литрами холодной воды, доведите до кипения и снимите пену. Варите 15 минут.',
          'Добавьте нарезанный кубиками картофель и тонко нашинкованную капусту.',
          'Отдельно слегка обжарьте лук и морковь, отправьте в кастрюлю за 10 минут до конца.',
          'Посолите, добавьте лавровый лист и укроп. Дайте настояться 10 минут.',
        ],
      },
    ],
  },
  {
    id: 'wed',
    day: 'Среда',
    shortDay: 'Ср',
    slot: 'Обед и ужин',
    dish: 'Домашние куриные щи с ржаным хлебом',
    time: '35 мин',
    portions: '6 порций',
    image: '/images/dish-soup-cabbage.jpg',
    leftover: 'На завтра: вкуснее, когда настоится',
    locked: true,
    note: 'Открывается в полном плане на 7 дней.',
    ingredients: [
      { name: 'Филе куриное', amountBase: '400 г' },
      { name: 'Капуста белокочанная', amountBase: '450 г' },
      { name: 'Картофель', amountBase: '4 шт' },
      { name: 'Морковь и лук', amountBase: '1 шт + 1 шт' },
      { name: 'Ржаной хлеб', amountBase: '4 ломтика' },
    ],
    steps: [
      'Сварите лёгкий куриный бульон за 15 минут.',
      'Закладка картофеля и капусты, ещё 12 минут на тихом огне.',
      'Добавьте пассерованные морковь и лук, специи и зелень.',
      'Подавайте со сметаной и ломтем ржаного хлеба.',
    ],
    swaps: [],
  },
  {
    id: 'thu',
    day: 'Четверг',
    shortDay: 'Чт',
    slot: 'Ужин',
    dish: 'Запечённый минтай с картофелем и зеленью',
    time: '30 мин',
    portions: '4 порции',
    image: '/images/dish-fish-potatoes.jpg',
    leftover: 'Половину — в контейнер с собой',
    locked: true,
    note: 'Один противень — минимум мытья посуды.',
    ingredients: [
      { name: 'Филе минтая', amountBase: '600 г' },
      { name: 'Картофель', amountBase: '700 г' },
      { name: 'Растительное масло', amountBase: '2 ст. л.' },
      { name: 'Укроп и петрушка', amountBase: 'по вкусу' },
    ],
    steps: [
      'Нарежьте картофель, смешайте с маслом и солью, поставьте в духовку на 15 минут.',
      'Добавьте филе минтая, сбрызните маслом и специями.',
      'Запекайте ещё 15 минут до готовности.',
    ],
    swaps: [],
  },
  {
    id: 'fri',
    day: 'Пятница',
    shortDay: 'Пт',
    slot: 'Ужин',
    dish: 'Котлеты с рисом и свежими огурцами',
    time: '25 мин',
    portions: '4 порции',
    image: '/images/dishes/ru-dn-chicken-cutlets-v2.jpg',
    leftover: 'Удобный перекус в дорогу на выходные',
    locked: true,
    note: 'Используем оставшийся фарш, чтобы ничего не пропало к выходным.',
    ingredients: [
      { name: 'Фарш домашний', amountBase: '400 г' },
      { name: 'Гречка или рис', amountBase: '200 г' },
      { name: 'Огурцы и помидоры', amountBase: '300 г' },
    ],
    steps: [
      'Сформируйте вторую партию котлет из оставшегося фарша.',
      'Отварите гарнир, обжарьте котлеты и нарежьте свежий салат.',
      'Разложите по тарелкам или соберите контейнеры.',
    ],
    swaps: [],
  },
  {
    id: 'sat',
    day: 'Суббота',
    shortDay: 'Сб',
    slot: 'Обед',
    dish: 'Лёгкий суп из остатков овощей и курицы',
    time: '30 мин',
    portions: '4 порции',
    image: '/images/dishes/ru-ln-lean-shchi-v2.jpg',
    leftover: 'Освобождаем холодильник без потерь',
    locked: true,
    note: 'Спокойный субботний обед из продуктов, которые уже куплены.',
    ingredients: [
      { name: 'Куриное филе', amountBase: '250 г' },
      { name: 'Картофель и морковь', amountBase: '300 г' },
      { name: 'Капуста', amountBase: '250 г' },
    ],
    steps: [
      'Отварите курицу с овощами до мягкости.',
      'Подайте горячим со сметаной и зеленью.',
    ],
    swaps: [],
  },
  {
    id: 'sun',
    day: 'Воскресенье',
    shortDay: 'Вс',
    slot: 'Ужин',
    dish: 'Сытная паста с зеленью и жареным луком',
    time: '20 мин',
    portions: '4 порции',
    image: '/images/dishes/ru-dn-pasta-onion-v2.jpg',
    leftover: 'Закрываем неделю без новых трат',
    locked: true,
    note: 'Идеальный финал недели: траты — 0 ₽, всё уже дома.',
    ingredients: [
      { name: 'Макароны', amountBase: '200 г' },
      { name: 'Лук репчатый', amountBase: '1 шт' },
      { name: 'Сметана', amountBase: '2 ст. л.' },
    ],
    steps: [
      'Отварите оставшиеся макароны.',
      'Обжарьте лук до золотистости, смешайте со сметаной и зеленью.',
      'Соедините с пастой и подавайте к столу.',
    ],
    swaps: [],
  },
];

export const FAQ_ITEMS = [
  {
    q: 'А если в моём магазине другие цены?',
    a: 'Мы показываем вилку с запасом ±10% и обновляем ориентиры по популярным сетям. Если какой-то продукт на полке оказался дороже — нажмите Заменить, и список сразу предложит аналог без роста чека.',
  },
  {
    q: 'Нужно ли скачивать приложение из магазина?',
    a: 'Нет. ДжонБатон открывается прямо в браузере телефона и сохраняет список локально — удобно открывать даже в магазине со слабой связью.',
  },
  {
    q: 'Зачем повторять блюда на 2–3 дня?',
    a: 'Чтобы не стоять у плиты каждый вечер и не выбрасывать половину пачки фарша или кочана капусты. Режим всегда можно переключить на Каждый день свежее.',
  },
  {
    q: 'Нужно ли за что-то платить или регистрироваться?',
    a: 'Нет. Сейчас весь план на неделю, меню, список покупок и рецепты открыты полностью бесплатно и без регистрации.',
  },
];

export function formatRub(num: number): string {
  return `${Math.round(num)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0')} ₽`;
}

export function formatPlusRub(num: number): string {
  const rounded = Math.max(0, Math.round(num));
  return `+${rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0')} ₽`;
}

export const ECONOMY_SWAPS: Record<
  string,
  {
    name: string;
    unit: string;
    price: number;
    usage: string;
    shortLabel: string;
    packGrams?: number;
    packCount?: number;
  }
> = {
  mince: {
    name: 'Куриная печень и сердечки (субпродукты)',
    unit: '450 г',
    packGrams: 450,
    price: 105,
    usage: 'сытное тушение с гречкой и луком',
    shortLabel: 'фарш → субпродукты',
  },
  chicken: {
    name: 'Окорочка и голень куриная',
    unit: '600 г',
    packGrams: 600,
    price: 115,
    usage: 'наваристый суп и горячее',
    shortLabel: 'грудка → голень/окорочка',
  },
  fish: {
    name: 'Филе куриного бедра (вместо рыбы)',
    unit: '400 г',
    packGrams: 400,
    price: 109,
    usage: 'сытный ужин с картошкой без переплаты',
    shortLabel: 'рыба → куриное бедро',
  },
  ext_drumsticks: {
    name: 'Куриные крылья или суповой набор',
    unit: '600 г',
    packGrams: 600,
    price: 85,
    usage: 'наваристый бульон и запекание с картошкой',
    shortLabel: 'голень → крылья',
  },
  ext_tvorog: {
    name: 'Творог 5% эконом (СТМ)',
    unit: '350 г',
    packGrams: 350,
    price: 75,
    usage: 'на домашние сырники',
    shortLabel: 'творог → СТМ-творог',
  },
  ext_hummus: {
    name: 'Паштет из фасоли или гороха',
    unit: '200 г',
    packGrams: 200,
    price: 69,
    usage: 'на утренние хлебцы',
    shortLabel: 'хумус → бобовый паштет',
  },
  cucumber_tomato: {
    name: 'Сезонные овощи: морковь, свёкла и капуста',
    unit: '750 г',
    packGrams: 750,
    price: 47,
    usage: 'хрустящие салаты и витамины на всю неделю',
    shortLabel: 'черри/огурцы → сезонные овощи',
  },
  sourcream: {
    name: 'Кефир 2,5% или сметана 15% (СТМ)',
    unit: '300 г',
    packGrams: 300,
    price: 74,
    usage: 'в соус и к щам',
    shortLabel: 'сметана → СТМ/кефир',
  },
  buckwheat: {
    name: 'Гречка ядрица (СТМ)',
    unit: '800 г',
    packGrams: 800,
    price: 46,
    usage: 'сытный гарнир и каша по цене своей марки',
    shortLabel: 'Мистраль → СТМ гречка',
  },
  ext_rice: {
    name: 'Рис круглозёрный (СТМ)',
    unit: '800 г',
    packGrams: 800,
    price: 89,
    usage: 'на кашу, плов и гарнир',
    shortLabel: 'Националь → СТМ рис',
  },
  vit_nuts: {
    name: 'Арахис жареный или семечки',
    unit: '200 г',
    packGrams: 200,
    price: 99,
    usage: 'по горсти в день на перекус',
    shortLabel: 'орехи → арахис/семечки',
  },
};

export function getEffectiveEatersFactor(
  adults: number,
  children: number,
  portionSize: PortionSize = 'regular'
): number {
  const base = Math.max(0.5, adults + children * 0.5);
  const mult = portionSize === 'small' ? 0.8 : portionSize === 'large' ? 1.25 : 1.0;
  return Math.round(base * mult * 100) / 100;
}

export function getBasketPeopleMultiplier(people: PeopleOption | number): number {
  const count = typeof people === 'number' ? people : getPeopleCount(people);
  if (count <= 0.85) return 0.55;
  if (count <= 1.25) return 0.65;
  if (count <= 2.1) return 1.0;
  return Math.max(0.55, Math.round((count / 2) * 100) / 100);
}

export function formatPackUnitDisplay(item: ShoppingItem): string {
  const packs = Math.max(1, item.packsCount || 1);
  if (item.packGrams && item.packGrams > 0) {
    const totalG = item.packGrams * packs;
    const totalStr =
      totalG >= 1000
        ? `${(Math.round((totalG / 1000) * 10) / 10).toString().replace('.', ',')} кг`
        : `${totalG} г`;
    const basePackDisplay = packs > 1 ? `${totalStr} (${packs} уп.)` : totalStr;
    if (
      typeof item.neededGrams === 'number' &&
      item.neededGrams > 0 &&
      Math.abs(item.neededGrams - totalG) >= 40
    ) {
      const needStr =
        item.neededGrams >= 1000
          ? `${(Math.round((item.neededGrams / 1000) * 10) / 10).toString().replace('.', ',')} кг`
          : `${Math.round(item.neededGrams)} г`;
      return `${basePackDisplay} · по рецептам ~${needStr}`;
    }
    return basePackDisplay;
  }
  if (item.packCount && item.packCount > 0) {
    const totalCnt = item.packCount * packs;
    const needSuffix =
      typeof item.neededCount === 'number' &&
      item.neededCount > 0 &&
      item.neededCount < totalCnt
        ? ` · по рецептам ${Math.round(item.neededCount)} шт`
        : '';
    if (item.unit.includes('пуч')) {
      const lbl =
        totalCnt === 1 ? 'пучок' : totalCnt >= 2 && totalCnt <= 4 ? 'пучка' : 'пучков';
      return `${totalCnt} ${lbl}${needSuffix}`;
    }
    if (item.unit.includes('банк')) {
      const lbl =
        totalCnt === 1 ? 'банка' : totalCnt >= 2 && totalCnt <= 4 ? 'банки' : 'банок';
      return `${totalCnt} ${lbl}`;
    }
    if (item.unit.includes('уп')) {
      return `${totalCnt} уп.`;
    }
    const baseCountDisplay =
      packs > 1 && item.packCount > 1
        ? `${totalCnt} шт (${packs} уп.)`
        : `${totalCnt} шт`;
    return `${baseCountDisplay}${needSuffix}`;
  }
  return item.unit;
}

export function formatScaledItemUnit(
  unit: string,
  people: PeopleOption | number,
  item?: ShoppingItem
): string {
  if (item && typeof item.packsCount === 'number' && (item.packGrams || item.packCount)) {
    return formatPackUnitDisplay(item);
  }
  const count = typeof people === 'number' ? people : getPeopleCount(people);
  if (Math.abs(count - 2) < 0.05) return unit;
  const mult = getBasketPeopleMultiplier(count);

  return unit.replace(
    /(\d+(?:[.,]\d+)?)\s*(кг|г|шт|пучок|пучка|пучков|банка|банки|банок|уп\.?)/gi,
    (_full, rawNum: string, rawUnit: string) => {
      const val = parseFloat(rawNum.replace(',', '.'));
      if (Number.isNaN(val)) return `${rawNum} ${rawUnit}`;
      const lower = rawUnit.toLowerCase();

      if (lower === 'шт') {
        const scaled = Math.max(1, Math.round(val * mult));
        return `${scaled} шт`;
      }
      if (lower.startsWith('пуч')) {
        const scaled = Math.max(1, Math.round(val * mult));
        const lbl =
          scaled === 1 ? 'пучок' : scaled >= 2 && scaled <= 4 ? 'пучка' : 'пучков';
        return `${scaled} ${lbl}`;
      }
      if (lower.startsWith('банк')) {
        const scaled = Math.max(1, Math.round(val * mult));
        const lbl =
          scaled === 1 ? 'банка' : scaled >= 2 && scaled <= 4 ? 'банки' : 'банок';
        return `${scaled} ${lbl}`;
      }
      if (lower.startsWith('уп')) {
        const scaled = Math.max(1, Math.round(val * mult));
        return `${scaled} уп.`;
      }
      if (lower === 'кг') {
        const scaled = Math.max(0.5, Math.round(val * mult * 2) / 2);
        return `${scaled.toString().replace('.', ',')} кг`;
      }
      const grams = Math.max(100, Math.round((val * mult) / 50) * 50);
      if (grams >= 1000) {
        const kg = Math.round((grams / 1000) * 10) / 10;
        return `${kg.toString().replace('.', ',')} кг`;
      }
      return `${grams} г`;
    }
  );
}

export function getEffectiveEconomySwap(
  item: ShoppingItem,
  dietType: DietType = 'omnivore',
  blockedTags: Set<string> = new Set()
): {
  name: string;
  unit: string;
  price: number;
  usage: string;
  shortLabel: string;
  packGrams?: number;
  packCount?: number;
} | null {
  if (item.id === 'fish' && dietType === 'pescatarian') {
    return {
      name: 'Путассу или минтай тушка (вместо филе)',
      unit: '450 г',
      packGrams: 450,
      price: 99,
      usage: 'бюджетная рыба для ухи и запекания',
      shortLabel: 'филе рыбы → тушка',
    };
  }
  if (
    item.id === 'sourcream' &&
    (item.name.includes('безлактоз') || item.name.includes('растительн'))
  ) {
    return null;
  }
  if (item.id === 'vit_nuts' && (blockedTags.has('nuts') || blockedTags.has('peanuts'))) {
    return null;
  }
  if (item.id === 'cucumber_tomato' && blockedTags.has('onion')) {
    return {
      name: 'Морковь, свёкла и капуста (без лука)',
      unit: '750 г',
      packGrams: 750,
      price: 49,
      usage: 'свежие салаты и овощи',
      shortLabel: 'черри/огурцы → корнеплоды',
    };
  }
  return ECONOMY_SWAPS[item.id] || null;
}

export function getEconomySwapSavings(
  store: StoreName,
  items?: ShoppingItem[],
  people: PeopleOption | number = 2,
  dietType: DietType = 'omnivore',
  excludedTags: string[] = []
): number {
  const blocked = new Set(excludedTags);
  const source = items ? items.filter((i) => !i.inHome) : INITIAL_SHOPPING_ITEMS;
  return source.reduce((sum, item) => {
    const swap = getEffectiveEconomySwap(item, dietType, blocked);
    if (!swap) return sum;
    if (item.beforeEconomy) {
      const priorPrice = getItemPriceForStore(
        { ...item, ...item.beforeEconomy },
        store,
        people
      );
      const currPrice = getItemPriceForStore(item, store, people);
      return sum + Math.max(0, priorPrice - currPrice);
    }
    const oldPrice = getItemPriceForStore(item, store, people);
    const newPrice = getItemPriceForStore(
      {
        ...item,
        name: swap.name,
        unit: swap.unit,
        price: swap.price,
        usage: swap.usage,
        packGrams: swap.packGrams ?? item.packGrams,
        packCount: swap.packCount ?? item.packCount,
      },
      store,
      people
    );
    return sum + Math.max(0, oldPrice - newPrice);
  }, 0);
}

export function getEligibleEconomyDescriptions(
  items: ShoppingItem[],
  store: StoreName,
  people: PeopleOption | number,
  dietType: DietType = 'omnivore',
  excludedTags: string[] = []
): { id: string; label: string; savings: number }[] {
  const blocked = new Set(excludedTags);
  const result: { id: string; label: string; savings: number }[] = [];
  for (const item of items) {
    if (item.inHome) continue;
    const swap = getEffectiveEconomySwap(item, dietType, blocked);
    if (!swap) continue;
    const oldPrice = item.beforeEconomy
      ? getItemPriceForStore({ ...item, ...item.beforeEconomy }, store, people)
      : getItemPriceForStore(item, store, people);
    const newPrice = item.beforeEconomy
      ? getItemPriceForStore(item, store, people)
      : getItemPriceForStore(
          {
            ...item,
            name: swap.name,
            unit: swap.unit,
            price: swap.price,
            usage: swap.usage,
            packGrams: swap.packGrams ?? item.packGrams,
            packCount: swap.packCount ?? item.packCount,
          },
          store,
          people
        );
    const diff = oldPrice - newPrice;
    if (diff > 0) {
      result.push({ id: item.id, label: swap.shortLabel, savings: diff });
    }
  }
  return result.sort((a, b) => b.savings - a.savings);
}

export function applyEconomyMode(
  items: ShoppingItem[],
  dietType: DietType = 'omnivore',
  excludedTags: string[] = []
): ShoppingItem[] {
  const blocked = new Set(excludedTags);
  return items.map((item) => {
    const swap = getEffectiveEconomySwap(item, dietType, blocked);
    if (!swap) return item;
    if (item.name === swap.name || item.price <= swap.price) return item;
    return {
      ...item,
      beforeEconomy: item.beforeEconomy || {
        name: item.name,
        unit: item.unit,
        price: item.price,
        usage: item.usage,
        packGrams: item.packGrams,
        packCount: item.packCount,
      },
      name: swap.name,
      unit: swap.unit,
      price: swap.price,
      usage: swap.usage,
      packGrams: swap.packGrams ?? item.packGrams,
      packCount: swap.packCount ?? item.packCount,
    };
  });
}

/**
 * Applies economy swaps strictly in descending order of ruble savings
 * until the total basket drops to or below targetBudget (or swaps run out).
 */
export function applyEconomySwapsToBudget(
  items: ShoppingItem[],
  targetBudget: number,
  store: StoreName,
  people: PeopleOption | number,
  dietType: DietType = 'omnivore',
  excludedTags: string[] = []
): { items: ShoppingItem[]; appliedCount: number } {
  const blocked = new Set(excludedTags);
  let working = items.map((i) => ({ ...i }));
  const calcTotal = (arr: ShoppingItem[]) =>
    arr
      .filter((i) => !i.inHome)
      .reduce((sum, i) => sum + getItemPriceForStore(i, store, people), 0);

  if (calcTotal(working) <= targetBudget) {
    return { items: working, appliedCount: 0 };
  }

  const candidates = working
    .map((item, idx) => {
      if (item.inHome) return null;
      const swap = getEffectiveEconomySwap(item, dietType, blocked);
      if (!swap || item.name === swap.name || item.price <= swap.price) return null;
      const before = getItemPriceForStore(item, store, people);
      const after = getItemPriceForStore(
        {
          ...item,
          name: swap.name,
          unit: swap.unit,
          price: swap.price,
          usage: swap.usage,
          packGrams: swap.packGrams ?? item.packGrams,
          packCount: swap.packCount ?? item.packCount,
        },
        store,
        people
      );
      const savings = before - after;
      return savings > 0 ? { idx, swap, savings } : null;
    })
    .filter(
      (c): c is { idx: number; swap: NonNullable<ReturnType<typeof getEffectiveEconomySwap>>; savings: number } =>
        Boolean(c)
    )
    .sort((a, b) => b.savings - a.savings);

  let appliedCount = 0;
  for (const cand of candidates) {
    if (calcTotal(working) <= targetBudget) break;
    const orig = working[cand.idx];
    working = working.map((it, idx) =>
      idx === cand.idx
        ? {
            ...orig,
            beforeEconomy: orig.beforeEconomy || {
              name: orig.name,
              unit: orig.unit,
              price: orig.price,
              usage: orig.usage,
              packGrams: orig.packGrams,
              packCount: orig.packCount,
            },
            name: cand.swap.name,
            unit: cand.swap.unit,
            price: cand.swap.price,
            usage: cand.swap.usage,
            packGrams: cand.swap.packGrams ?? orig.packGrams,
            packCount: cand.swap.packCount ?? orig.packCount,
          }
        : it
    );
    appliedCount += 1;
  }

  return { items: working, appliedCount };
}

export function restoreStandardItems(items: ShoppingItem[]): ShoppingItem[] {
  const baseById = new Map(INITIAL_SHOPPING_ITEMS.map((i) => [i.id, i]));
  return items.map((item) => {
    if (item.beforeEconomy) {
      const prev = item.beforeEconomy;
      return {
        ...item,
        name: prev.name,
        unit: prev.unit,
        price: prev.price,
        usage: prev.usage,
        packGrams: prev.packGrams ?? item.packGrams,
        packCount: prev.packCount ?? item.packCount,
        beforeEconomy: undefined,
      };
    }
    const swap = ECONOMY_SWAPS[item.id];
    const base = baseById.get(item.id);
    if (swap && base && item.name === swap.name) {
      return {
        ...item,
        name: base.name,
        unit: base.unit,
        price: base.price,
        usage: base.usage,
        packGrams: base.packGrams,
        packCount: base.packCount,
        beforeEconomy: undefined,
      };
    }
    return item;
  });
}

export function getItemPriceForStore(
  item: ShoppingItem,
  store: StoreName,
  people: PeopleOption | number = 2
): number {
  const defaultItem = INITIAL_SHOPPING_ITEMS.find((i) => i.id === item.id);
  const isOriginalSku = defaultItem && defaultItem.name === item.name;
  let singlePackPrice: number;
  if (isOriginalSku) {
    const exact = SHOPOCLICK_SPB_NOV_2026_ITEM_PRICES[item.id]?.[store];
    if (typeof exact === 'number') {
      singlePackPrice = exact;
    } else {
      singlePackPrice = item.price * (STORE_MULTIPLIERS[store] || 1);
    }
  } else {
    singlePackPrice = item.price * (STORE_MULTIPLIERS[store] || 1);
  }
  if (typeof item.packsCount === 'number' && item.packsCount >= 1) {
    return Math.max(15, Math.round(singlePackPrice * item.packsCount));
  }
  const peopleMult = getBasketPeopleMultiplier(people);
  return Math.max(15, Math.round(singlePackPrice * peopleMult));
}

export function getActualSwapSavings(
  items: ShoppingItem[],
  store: StoreName,
  people: PeopleOption | number = 2
): number {
  const baseById = new Map(INITIAL_SHOPPING_ITEMS.map((i) => [i.id, i]));
  return items.reduce((sum, item) => {
    if (item.inHome) return sum;
    if (item.beforeEconomy) {
      const priorPrice = getItemPriceForStore(
        { ...item, ...item.beforeEconomy },
        store,
        people
      );
      const currPrice = getItemPriceForStore(item, store, people);
      const diff = priorPrice - currPrice;
      return diff > 0 ? sum + diff : sum;
    }
    const base = baseById.get(item.id);
    if (!base) return sum;
    const basePrice = getItemPriceForStore({ ...base, packsCount: item.packsCount }, store, people);
    const currentPrice = getItemPriceForStore(item, store, people);
    const diff = basePrice - currentPrice;
    return diff > 0 ? sum + diff : sum;
  }, 0);
}

export const VITAMIN_ITEMS: ShoppingItem[] = [
  {
    id: 'vit_fruits',
    name: 'Сезонные фрукты (яблоки и бананы)',
    unit: '1,2 кг',
    packGrams: 1200,
    dept: 'Витамины: фрукты, ягоды, орехи',
    price: 189,
    usage: 'перекус с собой и детям',
    checked: false,
    inHome: false,
    swaps: [
      {
        name: 'Груши и апельсины',
        unit: '1 кг',
        price: 209,
        note: 'много витамина C',
      },
    ],
  },
  {
    id: 'vit_berries',
    name: 'Ягоды замороженные (смородина или вишня)',
    unit: '400 г',
    packGrams: 400,
    dept: 'Витамины: фрукты, ягоды, орехи',
    price: 169,
    usage: 'в утреннюю кашу, творог или чай',
    checked: false,
    inHome: false,
    swaps: [
      {
        name: 'Облепиха замороженная',
        unit: '300 г',
        price: 159,
        note: 'для витаминного чая',
      },
    ],
  },
  {
    id: 'vit_nuts',
    name: 'Орехи (грецкий или миндаль)',
    unit: '150 г',
    packGrams: 150,
    dept: 'Витамины: фрукты, ягоды, орехи',
    price: 179,
    usage: 'по горсти в день на перекус',
    checked: false,
    inHome: false,
    swaps: [
      {
        name: 'Арахис жареный несолёный',
        unit: '200 г',
        price: 119,
        note: 'выгоднее по цене',
      },
    ],
  },
  {
    id: 'vit_citrus',
    name: 'Лимоны и мандарины',
    unit: '600 г',
    packGrams: 600,
    dept: 'Витамины: фрукты, ягоды, орехи',
    price: 149,
    usage: 'к рыбе, в воду и чай',
    checked: false,
    inHome: false,
    swaps: [],
  },
  {
    id: 'vit_honey',
    name: 'Мёд натуральный',
    unit: '250 г',
    packGrams: 250,
    dept: 'Витамины: фрукты, ягоды, орехи',
    price: 219,
    usage: 'в утреннюю кашу, творог или чай',
    checked: false,
    inHome: false,
    swaps: [],
  },
  {
    id: 'vit_apple_mini',
    name: 'Яблоки сезонные (мини-запас)',
    unit: '600 г',
    packGrams: 600,
    dept: 'Витамины: фрукты, ягоды, орехи',
    price: 79,
    usage: 'хотя бы по яблоку в день для витаминов',
    checked: false,
    inHome: false,
    swaps: [
      {
        name: 'Бананы',
        unit: '600 г',
        price: 89,
        note: 'калий и быстрая энергия',
      },
    ],
  },
];

export const VITAMIN_ITEM_IDS = new Set(VITAMIN_ITEMS.map((v) => v.id));

export function normalizePeopleOption(raw: unknown): PeopleOption {
  if (
    raw === '1' ||
    raw === '2' ||
    raw === '3' ||
    raw === '4' ||
    raw === '5' ||
    raw === '6'
  ) {
    return raw;
  }
  if (raw === '4+') return '4';
  return '2';
}

export function getPeopleCount(people: PeopleOption | number): number {
  if (typeof people === 'number' && Number.isFinite(people)) {
    return Math.max(0.5, people);
  }
  return Number(people) || 2;
}

export function formatMouths(count: number): string {
  const rounded = Math.round(count * 10) / 10;
  if (rounded % 1 !== 0) {
    return `${rounded.toString().replace('.', ',')} человека`;
  }
  const n = Math.round(rounded);
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} человека`;
  return `${n} человек`;
}

export function formatPeopleGenitive(count: number): string {
  const rounded = Math.round(count * 10) / 10;
  if (rounded % 1 !== 0) {
    return `${rounded.toString().replace('.', ',')} человека`;
  }
  const n = Math.round(rounded);
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} человека`;
  return `${n} человек`;
}

export function formatMouthsBreakdown(adults: number, children: number): string {
  const total = adults + children * 0.5;
  if (children <= 0) return formatMouths(adults);
  return `${formatMouths(total)} (${adults} взр. + ${children} реб.)`;
}

export function getBudgetBounds(people: PeopleOption | number): { min: number; max: number } {
  const count = getPeopleCount(people);
  if (count <= 1.25) return { min: 1000, max: 12000 };
  if (count <= 2.25) return { min: 1000, max: 18000 };
  if (count <= 3.25) return { min: 1000, max: 22000 };
  if (count <= 4.25) return { min: 1000, max: 26000 };
  if (count <= 5.25) return { min: 1000, max: 32000 };
  return { min: 1000, max: 40000 };
}

export function getBudgetRange(budget: number): { low: number; high: number } {
  const low = Math.round((budget * 0.92) / 50) * 50;
  const high = Math.round((budget * 1.06) / 50) * 50;
  return { low, high };
}

export function normalizeMealsPerDay(raw: unknown): MealsPerDay {
  if (raw === 2 || raw === 3 || raw === 4 || raw === 5) return raw;
  return 3;
}

export function normalizeMealSlots(raw: unknown): MealSlot[] {
  if (Array.isArray(raw)) {
    const valid = raw.filter(
      (x): x is MealSlot => x === 'breakfast' || x === 'lunch' || x === 'dinner'
    );
    if (valid.length > 0) return Array.from(new Set(valid));
  }
  return ['breakfast', 'lunch', 'dinner'];
}

export function normalizeLunchboxCount(raw: unknown, fallback = 2): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.min(10, Math.max(1, Math.round(raw)));
  }
  return fallback;
}

export function formatLunchboxes(count: number): string {
  if (count === 1) return '1 ссобойка';
  if (count >= 2 && count <= 4) return `${count} ссобойки`;
  return `${count} ссобоек`;
}

export function formatMealSlots(slots: MealSlot[]): string {
  const ordered: MealSlot[] = ['breakfast', 'lunch', 'dinner'];
  const labels: Record<MealSlot, string> = {
    breakfast: 'Завтрак',
    lunch: 'Обед',
    dinner: 'Ужин',
  };
  return ordered
    .filter((s) => slots.includes(s))
    .map((s) => labels[s])
    .join(', ');
}

export function getMealsMultiplier(mealsPerDay: number): number {
  if (mealsPerDay <= 1) return 0.48;
  if (mealsPerDay === 2) return 0.78;
  if (mealsPerDay === 4) return 1.15;
  if (mealsPerDay === 5) return 1.3;
  return 1.0;
}

export function formatMealsCount(count: number): string {
  if (count === 1) return '1 приём в день';
  if (count >= 2 && count <= 4) return `${count} приёма в день`;
  return `${count} приёмов в день`;
}

export function getVitaminReserve(
  budget: number,
  people: PeopleOption | number,
  store: StoreName,
  mealsPerDay: number = 3,
  lunchboxCount: number = 0,
  actualCoreCost?: number
): { available: boolean; hasHoneyAndNuts: boolean; amount: number; coreCost: number } {
  const count = getPeopleCount(people);
  const mult = STORE_MULTIPLIERS[store] || 1;
  const mealMult = getMealsMultiplier(mealsPerDay);
  const lunchboxExtra = Math.max(0, lunchboxCount) * 180 * mult;
  const estimatedCore = Math.round((count * 1650 * mult * mealMult + lunchboxExtra) / 50) * 50;
  const coreCost =
    typeof actualCoreCost === 'number' && Number.isFinite(actualCoreCost)
      ? Math.round(actualCoreCost)
      : estimatedCore;
  const rawLeft = Math.max(0, Math.floor((budget - coreCost) / 10) * 10);
  const perMouth = budget / count;
  const minBasicVitaminsCost = Math.round(145 * mult);
  const minHoneyNutsPackCost = Math.round(680 * mult);
  const available =
    typeof actualCoreCost === 'number'
      ? budget >= coreCost && rawLeft >= minBasicVitaminsCost
      : perMouth >= 1800 * mealMult && rawLeft >= 450;
  const hasHoneyAndNuts = available && rawLeft >= minHoneyNutsPackCost;
  return {
    available,
    hasHoneyAndNuts,
    amount: available ? rawLeft : 0,
    coreCost,
  };
}

export interface BudgetSampleItem {
  name: string;
  price: string;
}

export interface BudgetInsight {
  perPerson: number;
  perDay: number;
  tone: 'red' | 'amber' | 'green';
  tier: string;
  desc: string;
  verdictTitle: string;
  verdictDesc: string;
  sampleTitle: string;
  sampleBasket: BudgetSampleItem[];
  sampleNote?: string;
  nutrientsStatus: 'partial' | 'good' | 'full';
  nutrientsShort: string;
  nutrientsTitle: string;
  nutrientsText: string;
}

export function getBudgetInsight(
  budget: number,
  people: PeopleOption | number,
  store: StoreName,
  mealsPerDay: number = 3,
  options?: {
    actualMinTotal?: number;
    actualEstTotal?: number;
    displayMouths?: number;
    hasVitaminsIncluded?: boolean;
    hasOmega3?: boolean;
  }
): BudgetInsight {
  const count = getPeopleCount(people);
  const displayCount = Math.max(0.5, options?.displayMouths ?? count);
  const mealMult = getMealsMultiplier(mealsPerDay);
  const mult = STORE_MULTIPLIERS[store] || 1;
  // Headline per-person / per-day matches real people count (not shrunk by 0.8 portion factor)
  const displayPerPerson = budget / displayCount;
  const perPerson = Math.round(displayPerPerson / 50) * 50;
  const perDay = Math.max(10, Math.round(displayPerPerson / 7));

  // Tier classification scales with real effective eaters, meals/day, and store multiplier
  const costPerPerson = budget / count;
  const tierMealMult = Math.max(0.58, mealMult);
  const scale = tierMealMult * Math.max(0.88, mult);
  const survivalMax = 1050 * scale;
  const hungryMax = 1600 * scale;
  const veryEconomMax = 2150 * scale;
  const modestMax = 2850 * scale;
  const comfortMax = 4000 * scale;
  const farmerMax = 6500 * scale;

  const isOneMouth = Math.abs(displayCount - 1) < 0.05;
  const portionsFactor = count * mealMult;
  const actualMinTotal = options?.actualMinTotal;
  const actualEstTotal = options?.actualEstTotal;

  const round5 = (n: number) => Math.max(25, Math.round(n / 5) * 5);

  const exactPasta = SHOPOCLICK_SPB_NOV_2026_ITEM_PRICES.pasta?.[store];
  const exactEggs = SHOPOCLICK_SPB_NOV_2026_ITEM_PRICES.eggs?.[store];

  const unitBreadMin = 130 * mult;
  // Tight survival minimum uses СТМ buckwheat (~57 ₽/кг * 0.8 кг ≈ 46 ₽) + oats (~52 ₽)
  const unitGrainsMin = 46 * mult + 52 * mult;
  const unitPastaMin =
    typeof exactPasta === 'number' ? exactPasta * 2 * 0.72 : 100 * mult;
  const unitVegMin = 185 * mult;
  const unitCabbageMin = 85 * mult;
  const unitEggsC2Min =
    typeof exactEggs === 'number' ? exactEggs * 0.85 : 105 * mult;
  const unitEggsC1 =
    typeof exactEggs === 'number' ? exactEggs : 120 * mult;
  const unitPoultryMin = 195 * mult;

  const fmtKg = (baseKg: number) => {
    const val = Math.round(baseKg * portionsFactor * 2) / 2;
    return `${Math.max(0.5, val).toString().replace('.', ',')} кг`;
  };
  const fmtPacks = (basePacks: number) => {
    const val = Math.max(1, Math.round(basePacks * portionsFactor));
    if (val === 1) return '1 пачка';
    if (val >= 2 && val <= 4) return `${val} пачки`;
    return `${val} пачек`;
  };
  const fmtEggs = () => `${Math.max(5, Math.round((10 * portionsFactor) / 5) * 5)} шт`;
  const fmtBreadLoaves = (baseMin: number, baseMax: number) => {
    const lo = Math.max(1, Math.round(baseMin * portionsFactor));
    const hi = Math.max(lo, Math.round(baseMax * portionsFactor));
    return lo === hi ? `${lo} шт` : `${lo}–${hi} шт`;
  };

  if (costPerPerson < survivalMax) {
    const rows = [
      {
        name: `Батон и ржаной хлеб (${fmtBreadLoaves(2, 3)})`,
        numPrice: round5(unitBreadMin * portionsFactor),
      },
      {
        name: `Геркулес и гречка (${fmtPacks(2)})`,
        numPrice: round5(unitGrainsMin * portionsFactor),
      },
      {
        name: `Макароны недорогие (${fmtPacks(2)})`,
        numPrice: round5(unitPastaMin * portionsFactor),
      },
      {
        name: `Картофель, лук, морковь (${fmtKg(3)})`,
        numPrice: round5(unitVegMin * portionsFactor),
      },
      {
        name: `Капуста белокочанная (${fmtKg(1.5)})`,
        numPrice: round5(unitCabbageMin * portionsFactor),
      },
      {
        name: `Яйца С2 (${fmtEggs()})`,
        numPrice: round5(unitEggsC2Min * portionsFactor),
      },
      {
        name: 'Куриные спинки / крылья / печень',
        numPrice: round5(unitPoultryMin * portionsFactor),
      },
    ];
    const exactMinSum = rows.reduce((sum, r) => sum + r.numPrice, 0);
    const minReference = actualMinTotal ? Math.max(exactMinSum, actualMinTotal) : exactMinSum;

    return {
      perPerson,
      perDay,
      tone: 'red',
      tier: 'Скудно (критично)',
      desc: `По ~${formatRub(perDay)} в день на человека — без домашних запасов прожить тяжело.`,
      verdictTitle:
        budget < minReference
          ? `В сети ${store} не хватает до минимума (~${formatRub(minReference)})`
          : 'Скудно — почти только батон и крупа',
      verdictDesc: `На ${formatRub(budget)} для ${formatPeopleGenitive(displayCount)} в сети ${store} готовое меню выходит около ${formatRub(minReference)}. Проверьте, что уже есть дома (крупы, масло, соль), или смените сеть на дискаунтер.`,
      sampleTitle: `Примерный базовый минимум на ~${formatRub(exactMinSum)} (${formatMouths(displayCount)}, неделя):`,
      sampleBasket: rows.map((r) => ({ name: r.name, price: `~${formatRub(r.numPrice)}` })),
      sampleNote:
        actualMinTotal && actualMinTotal > exactMinSum
          ? `Итого базовых круп ~${formatRub(exactMinSum)}, а полная корзина рецептов в сети ${store} с учётом фасовок — минимум ~${formatRub(actualMinTotal)}.`
          : `Итого ~${formatRub(exactMinSum)}: каши, суп на картошке и капусте, макароны, хлеб и немного белка. Без сыра, фруктов и сладостей.`,
      nutrientsStatus: 'partial',
      nutrientsShort:
        'Нутриенты: не хватает даже на все базовые и витамины, но выжить можно (крупы, картофель, капуста)',
      nutrientsTitle: 'Нутриенты: не все (упор на выживание)',
      nutrientsText:
        'На таком минимуме не хватит на омега-3, фрукты и орехи. Чтобы добирать важное дёшево: капуста и морковь (витамины C и K), гречка и горох (железо и группа B), яйца (белок).',
    };
  }

  if (costPerPerson < hungryMax) {
    const rows = [
      {
        name: `Батон и хлеб (${fmtBreadLoaves(2, 2)})`,
        numPrice: round5(105 * mult * portionsFactor),
      },
      {
        name: `Гречка и овсянка (${fmtPacks(2)})`,
        numPrice: round5(unitGrainsMin * portionsFactor),
      },
      {
        name: `Макароны (${fmtPacks(2)})`,
        numPrice: round5(unitPastaMin * portionsFactor),
      },
      {
        name: `Картофель, лук, морковь (${fmtKg(2.5)})`,
        numPrice: round5(165 * mult * portionsFactor),
      },
      {
        name: `Капуста белокочанная (${fmtKg(1.2)})`,
        numPrice: round5(75 * mult * portionsFactor),
      },
      {
        name: `Яйца С1 (${fmtEggs()})`,
        numPrice: round5(unitEggsC1 * portionsFactor),
      },
      {
        name: `Куриная голень или печень (${fmtKg(0.8)})`,
        numPrice: round5(215 * mult * portionsFactor),
      },
      {
        name: 'Запас на чай, соль, яблоки',
        numPrice: round5(55 * mult * portionsFactor),
      },
    ];
    const exactHungrySum = rows.reduce((sum, r) => sum + r.numPrice, 0);
    const minNeeded = actualMinTotal ?? exactHungrySum;
    const canActuallyFit = budget >= minNeeded;

    return {
      perPerson,
      perDay,
      tone: 'red',
      tier: 'Скудно',
      desc: `По ~${formatRub(perDay)} в день на человека — бюджет вплотную к минимуму.`,
      verdictTitle: canActuallyFit
        ? 'Скудно — жёсткий минимум'
        : `В сети ${store} на ${formatRub(budget)} не уложиться (нужно от ${formatRub(minNeeded)})`,
      verdictDesc: canActuallyFit
        ? isOneMouth
          ? `На 1 человека за ${formatRub(budget)} неделю прожить реально, если выбрать самые дешёвые блюда в сети ${store} (крупы, щи, голень) и готовить дома.`
          : `На ${formatPeopleGenitive(displayCount)} выйдет строго базовый набор: сытно за счёт круп и картофеля, почти без разнообразия.`
        : `Реальная корзина рецептов на ${formatPeopleGenitive(displayCount)} в сети ${store} стоит ${formatRub(actualEstTotal ?? minNeeded)} (даже с автоподстройкой минимум ~${formatRub(minNeeded)}). Поднимите бюджет или отметьте продукты из дома.`,
      sampleTitle: `Ориентир эконом-набора (~${formatRub(exactHungrySum)} в сети ${store}):`,
      sampleBasket: rows.map((r) => ({ name: r.name, price: `~${formatRub(r.numPrice)}` })),
      sampleNote:
        actualMinTotal && actualMinTotal > exactHungrySum
          ? `С учётом фасовок на меню в сети ${store} минимум выходит ~${formatRub(actualMinTotal)}.`
          : `Итого ~${formatRub(exactHungrySum)}: овсянка утром, щи в обед, гречка или макароны с курицей/печенью вечером.`,
      nutrientsStatus: 'partial',
      nutrientsShort: canActuallyFit
        ? 'Нутриенты: хватит на базовые белки и крупы; витаминов наберем примерно на 2–3 дня'
        : 'Нутриенты: не хватает на базовую корзину — выжить можно только с домашними запасами круп и овощей',
      nutrientsTitle: 'Нутриенты: базовые закрываем, омега-3 и фрукты — позже',
      nutrientsText:
        'Стараемся закрыть главное даже на минимуме: белок и B12 (яйца, голень, печень), железо и магний (гречка, овсянка), витамины C и K (капуста, морковь, яблоки). Омега-3, ягоды и орехи на этот бюджет не поместятся.',
    };
  }

  // Honest reality-check against actual store basket before promising fit
  if (typeof actualMinTotal === 'number' && budget < actualMinTotal) {
    return {
      perPerson,
      perDay,
      tone: 'amber',
      tier: 'Не хватает до корзины',
      desc: `По ~${formatRub(perDay)} в день на человека — для сети ${store} и ${formatPeopleGenitive(displayCount)} этого маловато.`,
      verdictTitle: `В сети ${store} корзина сейчас минимум ~${formatRub(actualMinTotal)}`,
      verdictDesc: `По вашим параметрам базовый набор в сети ${store} выходит около ${formatRub(actualEstTotal ?? actualMinTotal)}, а после автоподстройки — ${formatRub(actualMinTotal)}. Поднимите бюджет или отметьте, что есть дома.`,
      sampleTitle: 'Как можно уложиться в сумму:',
      sampleBasket: [
        { name: 'Включить автоподстройку меню и корзины', price: 'бесплатно' },
        { name: 'Отметить крупы и овощи в списке Есть дома', price: 'минус лишнее' },
        { name: 'Выбрать дискаунтер (Ашан, Чижик, Монетка)', price: 'до −15%' },
      ],
      nutrientsStatus: 'partial',
      nutrientsShort:
        'Нутриенты: не хватает до полной корзины — оставьте яйца, гречку и капусту, чтобы продержаться',
      nutrientsTitle: 'Нутриенты: не всё помещается в эту сумму',
      nutrientsText:
        'Чтобы не терять белок, железо и витамин C, оставьте в основе яйца, гречку, капусту и морковь. Как только появится запас бюджета, добавим рыбу, фрукты, мёд и орехи.',
    };
  }

  if (costPerPerson < veryEconomMax) {
    const overStandard = typeof actualEstTotal === 'number' && budget < actualEstTotal;
    return {
      perPerson,
      perDay,
      tone: 'amber',
      tier: 'Очень экономно',
      desc: `По ~${formatRub(perDay)} в день на человека — крупы, сезонные овощи, курица и яйца.`,
      verdictTitle: overStandard
        ? `Впритык в сети ${store} — поможет автоподстройка`
        : 'Очень экономно — голодными не останетесь',
      verdictDesc: overStandard
        ? `Обычный набор в сети ${store} выходит около ${formatRub(actualEstTotal!)}, но с автоподстройкой и готовкой впрок бюджет ${formatRub(budget)} справится.`
        : `В сети ${store} хватит на простую домашнюю еду на всю неделю, если готовить впрок на 2–3 дня и обходиться без сыра, колбас и сладостей.`,
      sampleTitle: 'Что можно позволить себе:',
      sampleBasket: [
        { name: 'Крупы: гречка, рис, овсянка, макароны', price: 'основа' },
        { name: 'Сезонные овощи: картофель, капуста, морковь, лук', price: 'на салаты и суп' },
        { name: 'Курица (голень, бедро), субпродукты и яйца', price: 'белок на каждый день' },
        { name: 'Хлеб, батон, сметана и чай', price: 'к завтраку и обеду' },
      ],
      sampleNote: 'Фрукты, сыр, красная рыба и сладости пока не поместятся — упор на сытность.',
      nutrientsStatus: 'good',
      nutrientsShort: options?.hasVitaminsIncluded
        ? 'Нутриенты: базовые закроем на всю неделю, плюс добавим витаминов примерно на 3–4 дня'
        : 'Нутриенты: базовые есть на неделю, но фруктов и витаминов наберем примерно на 3–4 дня',
      nutrientsTitle: 'Нутриенты: почти все базовые (дёшево)',
      nutrientsText:
        'Мы подбираем так, чтобы даже недорого закрывать важное: белок и B12 (яйца, голень, печень), железо и магний (гречка, овсянка, фасоль/горох), витамины C и K (капуста, морковь, зелень).',
    };
  }

  if (costPerPerson < modestMax) {
    return {
      perPerson,
      perDay,
      tone: 'green',
      tier: 'Скромно, но сытно',
      desc: `По ~${formatRub(perDay)} в день на человека — мясо или курица, рыба, свежие овощи и яйца.`,
      verdictTitle: 'Хороший рабочий бюджет',
      verdictDesc:
        'Хватит на сытные домашние завтраки, обеды с собой и ужины без жёсткой экономии.',
      sampleTitle: 'Что можно позволить себе:',
      sampleBasket: [
        { name: 'Фарш, куриное филе и белая рыба (минтай)', price: 'чередуем всю неделю' },
        { name: 'Крупы, макароны и картофель', price: 'сытные гарниры' },
        { name: 'Огурцы, помидоры, капуста и зелень', price: 'свежие салаты' },
        { name: 'Яйца, сметана, хлеб и базовые фрукты', price: 'завтраки и перекусы' },
      ],
      nutrientsStatus: 'good',
      nutrientsShort: options?.hasVitaminsIncluded
        ? 'Нутриенты: все базовые закрыты на всю неделю + добавили фрукты и цитрусы'
        : 'Нутриенты: базовые белки, железо и витамин C закроем на всю неделю (пока без орехов и лосося)',
      nutrientsTitle: 'Нутриенты: все основные закрыты',
      nutrientsText:
        'Есть качественный белок (курица, минтай, яйца), клетчатка, железо, группа B и витамины C/K из овощей и зелени.',
    };
  }

  if (costPerPerson < comfortMax) {
    return {
      perPerson,
      perDay,
      tone: 'green',
      tier: 'Комфортный',
      desc: `По ~${formatRub(perDay)} в день на человека — разнообразное мясо, молочное, сыр, фрукты и сезонные овощи.`,
      verdictTitle: 'Комфортный бюджет',
      verdictDesc:
        'Можно спокойно питаться без чувства экономии, брать молочное, сезонные овощи и собирать контейнеры с собой.',
      sampleTitle: 'Что можно позволить себе:',
      sampleBasket: [
        { name: 'Курица, индейка, фарш и белая рыба', price: 'свободный выбор' },
        { name: 'Сезонные овощи, зелень и свежие огурцы', price: 'каждый день' },
        { name: 'Молочное, яйца С1, сыр и творог', price: 'разнообразные утра' },
        { name: 'Сезонные фрукты и перекусы', price: 'витамины на неделю' },
      ],
      nutrientsStatus: 'full',
      nutrientsShort:
        'Нутриенты: хватает на все необходимые нутриенты за неделю — белок, овощи, молочное и фрукты',
      nutrientsTitle: 'Нутриенты: все базовые нутриенты в норме',
      nutrientsText:
        'Полноценный белок, кальций, железо, клетчатка, витамины C, K, группы B и полезные жиры.',
    };
  }

  if (costPerPerson < farmerMax) {
    return {
      perPerson,
      perDay,
      tone: 'green',
      tier: 'Фермерский',
      desc: `По ~${formatRub(perDay)} в день на человека — отборная птица, яйца С0, свежая сметана и творог, сезонные овощи с рынка и тёплый салат.`,
      verdictTitle: 'Уровень Фермерский — свежие локальные продукты',
      verdictDesc:
        'Бюджет позволяет выбирать охлаждённую птицу и индейку, крупные яйца С0, свежую сметану и творог, ароматную зелень и тёплые салаты без переплаты за экзотику.',
      sampleTitle: 'Что можно позволить себе:',
      sampleBasket: [
        { name: 'Охлаждённая фермерская птица, индейка и печень', price: 'отборный белок' },
        { name: 'Яйца С0, свежая сметана и рассыпчатый творог', price: 'натуральная молочка' },
        { name: 'Сезонные рыночные овощи, томаты и зелень', price: 'к каждому обеду' },
        { name: 'Тёплые салаты с печенью и домашние соусы', price: 'сытно и с пользой' },
      ],
      nutrientsStatus: 'full',
      nutrientsShort:
        'Нутриенты: 100% нормы за неделю — отборная птица, яйца С0, свежий творог и сезонные овощи',
      nutrientsTitle: 'Нутриенты: полный баланс из свежих продуктов',
      nutrientsText:
        'Высокий белок, железо и B12 (птица, печень, яйца С0), кальций (свежий творог и сметана), клетчатка и витамины C/K (сезонные овощи и зелень).',
    };
  }

  return {
    perPerson,
    perDay,
    tone: 'green',
    tier: 'Премиум',
    desc: `По ~${formatRub(perDay)} в день на человека — свобода выбора, красная рыба, тунец, ягоды, цитрусы, мёд и орехи круглый год.`,
    verdictTitle: 'Уровень Премиум — полная свобода',
    verdictDesc:
      'Бюджет позволяет брать лосось и форель с омега-3, тунца и брынзу для салатов, свежие ягоды, цитрусы, натуральный мёд и отборные орехи.',
    sampleTitle: 'Что можно позволить себе:',
    sampleBasket: [
      { name: 'Красная рыба (лосось/форель) и тунец', price: 'омега-3 и белок' },
      { name: 'Фермерское мясо, птица, брынза и сыры', price: 'без ограничений' },
      { name: 'Свежие салаты со шпинатом, брынзой и зеленью', price: 'к каждому приёму' },
      { name: 'Ягоды, цитрусы, отборные орехи и мёд', price: 'полный запас витаминов' },
    ],
    nutrientsStatus: 'full',
    nutrientsShort: options?.hasOmega3
      ? 'Нутриенты: полный максимум — красная рыба (омега-3), ягоды, орехи и мёд на все 7 дней'
      : 'Нутриенты: полный максимум витаминов, белка, полезных жиров и антиоксидантов на все 7 дней',
    nutrientsTitle: 'Нутриенты: полный максимум без ограничений',
    nutrientsText:
      'Идеальное покрытие по белку, омега-3, витаминам D/C/E/K, группы B, магнию, калию, железу и антиоксидантам.',
  };
}

export function getBudgetTierFromInsight(tierTitle: string): { id: BudgetTierId; label: string } {
  if (tierTitle === 'Премиум') return { id: 'premium', label: 'Премиум' };
  if (tierTitle === 'Фермерский') return { id: 'farmer', label: 'Фермерский' };
  if (tierTitle === 'Комфортный' || tierTitle === 'Баланс' || tierTitle === 'Комфортно с запасом') {
    return { id: 'comfort', label: 'Комфортный' };
  }
  return { id: 'modest', label: 'Скромный' };
}

export interface BudgetScenario {
  tier: 'tight' | 'balanced' | 'comfort';
  adjustTitle: string;
  adjustDesc: string;
  excludedTitle: string;
  excludedDesc: string;
  excludedItems: string[];
  economyBonus: number;
  baseSavings: number;
  totalSavings: number;
}

export function getBudgetScenario(
  budget: number,
  people: PeopleOption | number,
  store: StoreName,
  mealsPerDay: number = 3,
  prepDays: PrepDaysOption = '2',
  autoAdjustEconomy: boolean = false,
  includeVitamins: boolean = false,
  pantrySavings: number = 0,
  items?: ShoppingItem[],
  dietType: DietType = 'omnivore',
  excludedTags: string[] = []
): BudgetScenario {
  const count = getPeopleCount(people);
  const mealMult = getMealsMultiplier(mealsPerDay);
  const perPerson = Math.round(budget / count / 50) * 50;
  const tightThreshold = 1600 * mealMult;
  const comfortThreshold = 3200 * mealMult;
  void prepDays;

  const economyBonus = getEconomySwapSavings(store, items, people, dietType, excludedTags);
  const eligible = items
    ? getEligibleEconomyDescriptions(items, store, people, dietType, excludedTags)
    : [];
  const swapHint =
    eligible.length > 0
      ? eligible
          .slice(0, 3)
          .map((e) => e.label)
          .join(', ')
      : '';

  const baseSavings = Math.max(0, Math.round(pantrySavings));
  const totalSavings = baseSavings + (autoAdjustEconomy ? economyBonus : 0);

  if (perPerson < tightThreshold) {
    return {
      tier: 'tight',
      adjustTitle: 'Автоподстройка под ваш бюджет',
      adjustDesc: swapHint
        ? `Чтобы вписаться ближе к ${formatRub(budget)}, доступные замены: ${swapHint}.`
        : `Меню и корзина уже собраны на самых бюджетных позициях под ${formatRub(budget)}.`,
      excludedTitle: 'Честно — что не вписали',
      excludedDesc:
        'В эту сумму мы не вписали фрукты, сладости и сыр, чтобы вы точно не остались голодными и прожили неделю без долгов.',
      excludedItems: ['Фрукты и ягоды', 'Сладости к чаю', 'Сыр и деликатесы'],
      economyBonus,
      baseSavings,
      totalSavings,
    };
  }

  if (perPerson < comfortThreshold) {
    return {
      tier: 'balanced',
      adjustTitle: 'Автоподстройка корзины',
      adjustDesc:
        economyBonus > 0 && swapHint
          ? `Если хотите отложить сверху ${formatPlusRub(economyBonus)}, сработают замены: ${swapHint}.`
          : `Корзина под ${formatRub(budget)} уже без лишних переплат — доступные замены уже применены.`,
      excludedTitle: 'Честно — что не вписали',
      excludedDesc: includeVitamins
        ? 'Сладости, колбасы и дорогую кулинарию не включаем — зато фрукты, орехи и ягоды уже в списке.'
        : 'Чтобы уложиться без лишних трат, не вписали сладости, сыр и готовую кулинарию — базовое и сытное на месте.',
      excludedItems: includeVitamins
        ? ['Сладости', 'Готовая кулинария', 'Деликатесные сыры']
        : ['Сладости к чаю', 'Сыр на каждый день', 'Лишние снеки'],
      economyBonus,
      baseSavings,
      totalSavings,
    };
  }

  return {
    tier: 'comfort',
    adjustTitle: 'Эконом-режим по желанию',
    adjustDesc:
      economyBonus > 0 && swapHint
        ? `За ${formatRub(budget)} запас есть. А чтобы отложить сверху ${formatPlusRub(economyBonus)}, применим: ${swapHint}.`
        : `За ${formatRub(budget)} запас комфортный, а в списке уже выбраны оптимальные по цене позиции.`,
    excludedTitle: 'Честно — без лишнего шума',
    excludedDesc:
      'Даже с хорошим запасом мы не забиваем корзину снеками, сладкой газировкой и полуфабрикатами — только еда, которая реально уйдёт за неделю.',
    excludedItems: ['Снеки и газировка', 'Полуфабрикаты', 'Спонтанные покупки'],
    economyBonus,
    baseSavings,
    totalSavings,
  };
}

export interface WeekDayMeta {
  id: WeekDayId;
  day: string;
  shortDay: string;
  fromGenitive: string;
}

export const WEEK_DAY_META: WeekDayMeta[] = [
  { id: 'mon', day: 'Понедельник', shortDay: 'Пн', fromGenitive: 'понедельника' },
  { id: 'tue', day: 'Вторник', shortDay: 'Вт', fromGenitive: 'вторника' },
  { id: 'wed', day: 'Среда', shortDay: 'Ср', fromGenitive: 'среды' },
  { id: 'thu', day: 'Четверг', shortDay: 'Чт', fromGenitive: 'четверга' },
  { id: 'fri', day: 'Пятница', shortDay: 'Пт', fromGenitive: 'пятницы' },
  { id: 'sat', day: 'Суббота', shortDay: 'Сб', fromGenitive: 'субботы' },
  { id: 'sun', day: 'Воскресенье', shortDay: 'Вс', fromGenitive: 'воскресенья' },
];

export const DEFAULT_COOK_DAYS: WeekDayId[] = ['wed', 'sat'];
export const DEFAULT_REPEAT_DAYS: RepeatDaysOption = 2;

export interface CookSchedulePreset {
  id: 'daily' | 'every2' | 'every3' | 'weekly';
  title: string;
  shortTitle: string;
  hint: string;
  cookDays: WeekDayId[];
  repeatDays: RepeatDaysOption;
}

export const COOK_SCHEDULE_PRESETS: CookSchedulePreset[] = [
  {
    id: 'daily',
    title: 'Каждый день свежей',
    shortTitle: 'Каждый день',
    hint: 'все 7 дней',
    cookDays: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
    repeatDays: 1,
  },
  {
    id: 'every2',
    title: 'На 2 дня',
    shortTitle: 'На 2 дня',
    hint: 'Пн · Чт · Сб',
    cookDays: ['mon', 'thu', 'sat'],
    repeatDays: 2,
  },
  {
    id: 'every3',
    title: 'На 3 дня',
    shortTitle: 'На 3 дня',
    hint: 'Пн · Чт',
    cookDays: ['mon', 'thu'],
    repeatDays: 3,
  },
  {
    id: 'weekly',
    title: '1 раз в неделю',
    shortTitle: '1 раз',
    hint: 'Вс впрок',
    cookDays: ['sun'],
    repeatDays: 3,
  },
];

const WEEK_DAY_ORDER_SET = new Set<WeekDayId>(WEEK_DAY_META.map((d) => d.id));

export function normalizeCookDays(
  raw: unknown,
  legacyPrepDays?: PrepDaysOption
): WeekDayId[] {
  if (Array.isArray(raw)) {
    const picked = new Set(
      raw.filter((x): x is WeekDayId => typeof x === 'string' && WEEK_DAY_ORDER_SET.has(x as WeekDayId))
    );
    const ordered = WEEK_DAY_META.map((d) => d.id).filter((id) => picked.has(id));
    if (ordered.length > 0) return ordered;
  }
  if (legacyPrepDays === '1') {
    return ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  }
  if (legacyPrepDays === '3') {
    return ['mon', 'thu'];
  }
  return [...DEFAULT_COOK_DAYS];
}

export function normalizeRepeatDays(
  raw: unknown,
  legacyPrepDays?: PrepDaysOption
): RepeatDaysOption {
  if (raw === 1 || raw === 2 || raw === 3) return raw;
  if (legacyPrepDays === '1') return 1;
  if (legacyPrepDays === '3') return 3;
  return DEFAULT_REPEAT_DAYS;
}

export function findMatchingCookPreset(
  cookDays: WeekDayId[],
  repeatDays: RepeatDaysOption
): CookSchedulePreset | null {
  const norm = normalizeCookDays(cookDays);
  return (
    COOK_SCHEDULE_PRESETS.find(
      (p) =>
        p.repeatDays === repeatDays &&
        p.cookDays.length === norm.length &&
        p.cookDays.every((d, i) => d === norm[i])
    ) || null
  );
}

export function getCookScheduleLabel(
  cookDays: WeekDayId[],
  repeatDays: RepeatDaysOption
): string {
  const preset = findMatchingCookPreset(cookDays, repeatDays);
  if (preset) {
    if (preset.id === 'daily') return 'каждый день свежей';
    if (preset.id === 'weekly') return '1 раз в неделю (Вс)';
    return `${preset.title.toLowerCase()} (${preset.hint})`;
  }
  const norm = normalizeCookDays(cookDays);
  const daysShort = norm
    .map((id) => WEEK_DAY_META.find((m) => m.id === id)?.shortDay || id)
    .join(', ');
  const repLabel =
    repeatDays === 1 ? 'без повторов' : `повторы по ${repeatDays} дн.`;
  return `готовка: ${daysShort} · ${repLabel}`;
}

export function formatReheatFromLabel(donorDayId: WeekDayId): string {
  const meta = WEEK_DAY_META.find((d) => d.id === donorDayId);
  return meta ? `Разогреть из ${meta.fromGenitive}` : 'Разогреть из заготовки';
}

export interface DayFreshnessInfo {
  dayId: WeekDayId;
  dayName: string;
  shortDay: string;
  status: FreshnessStatus;
  donorDayId: WeekDayId;
  donorDayName: string;
  donorShortDay: string;
  daysSinceCook: number;
  reheatLabel: string;
}

export function getWeekFreshnessSchedule(
  cookDays: WeekDayId[],
  repeatDays: RepeatDaysOption = DEFAULT_REPEAT_DAYS
): DayFreshnessInfo[] {
  void repeatDays;
  const normalized = normalizeCookDays(cookDays);
  const cookSet = new Set<WeekDayId>(normalized);

  return WEEK_DAY_META.map((meta, idx) => {
    let donorIdx = idx;
    let daysSinceCook = 0;
    for (let step = 0; step < 7; step += 1) {
      const checkIdx = (idx - step + 7) % 7;
      if (cookSet.has(WEEK_DAY_META[checkIdx].id)) {
        donorIdx = checkIdx;
        daysSinceCook = step;
        break;
      }
    }
    const donor = WEEK_DAY_META[donorIdx];
    const status: FreshnessStatus =
      daysSinceCook === 0 ? 'cook' : daysSinceCook <= 2 ? 'fresh' : 'frozen';

    return {
      dayId: meta.id,
      dayName: meta.day,
      shortDay: meta.shortDay,
      status,
      donorDayId: donor.id,
      donorDayName: donor.day,
      donorShortDay: donor.shortDay,
      daysSinceCook,
      reheatLabel: formatReheatFromLabel(donor.id),
    };
  });
}

export function getPrepLabel(prep: PrepDaysOption): string {
  if (prep === '1') return 'каждый день свежее';
  if (prep === '3') return 'впрок на 3 дня';
  return 'впрок на 2 дня';
}

export function scaleAmountHint(base: string, people: PeopleOption | number): string {
  const count = getPeopleCount(people);
  if (Math.abs(count - 2) < 0.05) return base;
  const mult = count / 2;
  const match = base.match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/);
  if (!match) return base;
  const raw = parseFloat(match[1].replace(',', '.'));
  const unit = match[2];
  if (Number.isNaN(raw)) return base;
  if (
    unit.startsWith('шт') ||
    unit.startsWith('веточ') ||
    unit.startsWith('ломтик')
  ) {
    const val = Math.max(1, Math.round(raw * mult));
    return `${val} ${unit}`;
  }
  if (unit.startsWith('ч. л') || unit.startsWith('ст. л')) {
    const val = Math.max(0.5, Math.round(raw * mult * 2) / 2);
    return `${val.toString().replace('.', ',')} ${unit}`;
  }
  const scaled =
    raw < 10
      ? Math.max(0.5, Math.round(raw * mult * 2) / 2)
      : Math.max(10, Math.round((raw * mult) / 10) * 10);
  return `${scaled.toString().replace('.', ',')} ${unit}`;
}

function pluralizePortions(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'порция';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'порции';
  return 'порций';
}

export function formatDishPortions(
  basePortions: string,
  people: PeopleOption | number
): string {
  const count = getPeopleCount(people);
  if (Math.abs(count - 2) < 0.05) return basePortions;
  const ratio = count / 2;

  const rangeMatch = basePortions.match(/(\d+)\s*[–-]\s*(\d+)/);
  if (rangeMatch) {
    const lo = Math.max(1, Math.round(Number(rangeMatch[1]) * ratio));
    const hi = Math.max(lo, Math.round(Number(rangeMatch[2]) * ratio));
    if (lo === hi) return `${lo} ${pluralizePortions(lo)}`;
    return `${lo}–${hi} ${pluralizePortions(hi)}`;
  }

  const singleMatch = basePortions.match(/(\d+)/);
  if (singleMatch) {
    const val = Math.max(1, Math.round(Number(singleMatch[1]) * ratio));
    return `${val} ${pluralizePortions(val)}`;
  }
  return basePortions;
}

export function getEffectiveMenuDays(
  days: MenuDay[],
  cookDays: WeekDayId[] = DEFAULT_COOK_DAYS,
  repeatDays: RepeatDaysOption = DEFAULT_REPEAT_DAYS
): MenuDay[] {
  const schedule = getWeekFreshnessSchedule(cookDays, repeatDays);
  const byId = new Map(schedule.map((info) => [info.dayId, info]));

  return days.map((d) => {
    const info = byId.get(d.id as WeekDayId);
    if (!info || info.status === 'cook') {
      return {
        ...d,
        freshnessStatus: 'cook',
        isBatchRepeat: false,
        repeatFrom: undefined,
        donorDayId: (info?.donorDayId || d.id) as WeekDayId,
        reheatLabel: undefined,
      };
    }
    return {
      ...d,
      freshnessStatus: info.status,
      isBatchRepeat: true,
      repeatFrom: info.donorDayName,
      donorDayId: info.donorDayId,
      reheatLabel: info.reheatLabel,
    };
  });
}

export function normalizeStoreName(raw: unknown): StoreName {
  if (typeof raw === 'string' && STORE_LIST.includes(raw as StoreName)) {
    return raw as StoreName;
  }
  return 'Пятёрочка';
}

export const MEAL_SLOT_ORDER: MealSlot[] = ['breakfast', 'lunch', 'dinner'];

export const MEAL_SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: 'Завтрак',
  lunch: 'Обед',
  dinner: 'Ужин',
};

export interface SlotRecipeOption {
  id: string;
  slot: MealSlot;
  dish: string;
  time: string;
  portions: string;
  image: string;
  note: string;
  leftover?: string;
  requiredItemIds: string[];
  ingredients: { itemId?: string; isPantry?: boolean; name: string; amountBase: string }[];
  steps: string[];
}

export const SLOT_RECIPE_OPTIONS: Record<MealSlot, SlotRecipeOption[]> = {
  breakfast: [
    {
      id: 'bf-eggs-toast',
      slot: 'breakfast',
      dish: 'Яичница-болтунья с батоном и свежим укропом',
      time: '10 мин',
      portions: '2 порции',
      image: '/images/dishes/ru-bf-eggs-toast-v2.jpg',
      note: 'Быстрый тёплый завтрак из базовых продуктов — сытно до самого обеда.',
      requiredItemIds: ['eggs', 'bread', 'dill'],
      ingredients: [
        { name: 'Яйца куриные С1', amountBase: '4 шт' },
        { name: 'Батон нарезной', amountBase: '4 ломтика' },
        { name: 'Сметана 15%', amountBase: '1 ст. л.' },
        { name: 'Укроп свежий', amountBase: '2 веточки' },
      ],
      steps: [
        'Подсушите ломтики батона на сухой сковороде по 1 минуте с каждой стороны.',
        'Взбейте яйца вилкой со сметаной и щепоткой соли.',
        'Вылейте на слегка смазанную сковороду на слабом огне и плавно помешивайте 3 минуты до мягкой текстуры.',
        'Выложите на тёплый хлеб и посыпьте рубленым укропом.',
      ],
    },
    {
      id: 'bf-buckwheat-sourcream',
      slot: 'breakfast',
      dish: 'Тёплая гречневая каша со сметаной и яйцом',
      time: '15 мин',
      portions: '2 порции',
      image: '/images/dishes/ru-bf-buckwheat-egg-v2.jpg',
      note: 'Отличный вариант, если с вечера осталась готовая гречка.',
      requiredItemIds: ['buckwheat', 'eggs', 'sourcream'],
      ingredients: [
        { name: 'Гречка ядрица', amountBase: '120 г' },
        { name: 'Яйца куриные С1', amountBase: '2 шт' },
        { name: 'Сметана 15%', amountBase: '2 ст. л.' },
        { name: 'Укроп свежий', amountBase: '2 веточки' },
      ],
      steps: [
        'Отварите гречку в воде 1:2 на тихом огне 15 минут (или разогрейте вчерашнюю).',
        'Параллельно сварите яйца всмятку или вкрутую за 7–9 минут.',
        'Положите в тарелку тёплую гречку, ложку сметаны, половинку яйца и немного зелени.',
      ],
    },
    {
      id: 'bf-fresh-toasts',
      slot: 'breakfast',
      dish: 'Сытные тосты с яйцом и свежими овощами',
      time: '10 мин',
      portions: '2 порции',
      image: '/images/dishes/ru-bf-veggie-toasts-v2.jpg',
      note: 'Удобно съесть дома или завернуть в дорогу.',
      requiredItemIds: ['bread', 'eggs', 'cucumber_tomato'],
      ingredients: [
        { name: 'Батон или ржаной хлеб', amountBase: '4 ломтика' },
        { name: 'Яйца куриные С1', amountBase: '3 шт' },
        { name: 'Огурцы и черри', amountBase: '150 г' },
        { name: 'Зелень', amountBase: '2 веточки' },
      ],
      steps: [
        'Поджарьте хлеб на сковороде до лёгкого хруста.',
        'Приготовьте глазунью или отварите яйца вкрутую и нарежьте кружочками.',
        'Выложите сверху свежие огурцы, томаты и зелень, слегка посолите.',
      ],
    },
  ],
  lunch: [
    {
      id: 'ln-chicken-soup',
      slot: 'lunch',
      dish: 'Домашние куриные щи с капустой и хлебом',
      time: '35 мин',
      portions: '4–6 порций',
      image: '/images/dish-soup-cabbage.jpg',
      note: 'Сразу на 2–3 обеда — на следующий день становится ещё вкуснее.',
      leftover: 'Удобно налить в термос или взять с собой',
      requiredItemIds: ['chicken', 'cabbage', 'potato', 'onion_carrot', 'bread'],
      ingredients: [
        { name: 'Филе куриной грудки', amountBase: '350 г' },
        { name: 'Капуста белокочанная', amountBase: '400 г' },
        { name: 'Картофель', amountBase: '4 шт' },
        { name: 'Лук и морковь', amountBase: '1 шт + 1 шт' },
        { name: 'Ржаной хлеб', amountBase: '4 ломтика' },
      ],
      steps: [
        'Залейте курицу 2 литрами холодной воды, доведите до кипения, снимите пену и варите 15 минут.',
        'Добавьте кубики картофеля и тонко нашинкованную капусту.',
        'Обжарьте лук с морковью до мягкости и отправьте в кастрюлю за 10 минут до готовности.',
        'Посолите, добавьте зелень и подавайте со сметаной и ломтем хлеба.',
      ],
    },
    {
      id: 'ln-chicken-pasta',
      slot: 'lunch',
      dish: 'Паста с курицей в лёгком сметанном соусе',
      time: '20 мин',
      portions: '4 порции',
      image: '/images/dish-chicken-pasta.jpg',
      note: 'Быстрый горячий обед без сложных соусов — хорошо разогревается.',
      leftover: 'Отлично держит форму в контейнере',
      requiredItemIds: ['chicken', 'pasta', 'onion_carrot', 'sourcream'],
      ingredients: [
        { name: 'Филе куриной грудки', amountBase: '400 г' },
        { name: 'Макароны перья', amountBase: '280 г' },
        { name: 'Лук репчатый', amountBase: '1 шт' },
        { name: 'Сметана 15%', amountBase: '3 ст. л.' },
        { name: 'Зелень', amountBase: '2 веточки' },
      ],
      steps: [
        'Отварите перья в подсоленной воде. Перед сливом сохраните полкружки воды от варки.',
        'Нарежьте курицу кусочками и обжарьте с луком 7–8 минут до золотистой корочки.',
        'Добавьте сметану и 3 ложки воды от пасты, прогрейте 2 минуты и соедините с макаронами.',
      ],
    },
    {
      id: 'ln-chicken-potato',
      slot: 'lunch',
      dish: 'Запечённый картофель с курицей и салатом',
      time: '30 мин',
      portions: '4 порции',
      image: '/images/dishes/ru-ln-potato-chicken-tray-v2.jpg',
      note: 'Минимум активной готовки: один противень в духовке.',
      leftover: 'Половину удобно убрать в контейнер на завтра',
      requiredItemIds: ['chicken', 'potato', 'cucumber_tomato', 'dill'],
      ingredients: [
        { name: 'Филе куриное', amountBase: '450 г' },
        { name: 'Картофель', amountBase: '600 г' },
        { name: 'Огурцы и черри', amountBase: '250 г' },
        { name: 'Укроп', amountBase: '2 веточки' },
      ],
      steps: [
        'Нарежьте картофель дольками, сбрызните маслом, посолите и поставьте в духовку (190 °C) на 15 минут.',
        'Выложите рядом кусочки курицы со специями и запекайте ещё 15 минут.',
        'Нарежьте свежие овощи и посыпьте картофель укропом.',
      ],
    },
  ],
  dinner: [
    {
      id: 'dn-cutlets-buckwheat',
      slot: 'dinner',
      dish: 'Котлеты с гречкой и свежим салатом',
      time: '25 мин',
      portions: '4–6 порций',
      image: '/images/dish-cutlets-buckwheat.jpg',
      note: 'Классический сытный ужин — сразу закладываем порцию на следующий день.',
      leftover: '2 котлеты и гречка — в контейнер на завтра',
      requiredItemIds: ['mince', 'buckwheat', 'eggs', 'onion_carrot', 'cucumber_tomato'],
      ingredients: [
        { name: 'Фарш домашний', amountBase: '400 г' },
        { name: 'Гречка ядрица', amountBase: '200 г' },
        { name: 'Яйцо куриное', amountBase: '1 шт' },
        { name: 'Лук репчатый', amountBase: '1 шт' },
        { name: 'Огурцы и черри', amountBase: '250 г' },
      ],
      steps: [
        'Промойте гречку, залейте водой 1:2, посолите и варите под крышкой 15 минут.',
        'Смешайте фарш с мелко нарезанным луком, яйцом и солью. Сформируйте 6–8 котлет.',
        'Обжарьте по 4 минуты с каждой стороны, затем дотушите 5 минут под крышкой.',
        'Подайте со свежим салатом и зеленью.',
      ],
    },
    {
      id: 'dn-fish-potato',
      slot: 'dinner',
      dish: 'Запечённый минтай с картофелем и зеленью',
      time: '30 мин',
      portions: '4 порции',
      image: '/images/dish-fish-potatoes.jpg',
      note: 'Лёгкий ужин на одном противне — минимум посуды вечером.',
      leftover: 'Хорошо переносится в контейнере',
      requiredItemIds: ['fish', 'potato', 'dill'],
      ingredients: [
        { name: 'Филе минтая', amountBase: '500 г' },
        { name: 'Картофель', amountBase: '650 г' },
        { name: 'Растительное масло', amountBase: '2 ст. л.' },
        { name: 'Укроп и петрушка', amountBase: '2 веточки' },
      ],
      steps: [
        'Нарежьте картофель дольками, смешайте с маслом и солью, запекайте 15 минут при 190 °C.',
        'Выложите филе минтая рядом, приправьте и готовьте ещё 15 минут.',
        'Перед подачей посыпьте свежим укропом.',
      ],
    },
    {
      id: 'dn-pasta-onion',
      slot: 'dinner',
      dish: 'Сытная паста с жареным луком и сметаной',
      time: '20 мин',
      portions: '4 порции',
      image: '/images/dishes/ru-dn-pasta-onion-v2.jpg',
      note: 'Максимально бюджетный ужин из того, что всегда под рукой.',
      requiredItemIds: ['pasta', 'onion_carrot', 'sourcream', 'dill'],
      ingredients: [
        { name: 'Макароны перья', amountBase: '250 г' },
        { name: 'Лук репчатый', amountBase: '1 шт' },
        { name: 'Сметана 15%', amountBase: '3 ст. л.' },
        { name: 'Свежая зелень', amountBase: '2 веточки' },
      ],
      steps: [
        'Отварите макароны в подсоленной воде до готовности.',
        'Обжарьте нарезанный лук до мягкой золотистости, вмешайте сметану и ложку воды от пасты.',
        'Соедините с макаронами и добавьте рубленую зелень.',
      ],
    },
  ],
};

export function getOrderedMealSlots(slots: MealSlot[]): MealSlot[] {
  const ordered = MEAL_SLOT_ORDER.filter((s) => slots.includes(s));
  return ordered.length > 0 ? ordered : ['breakfast', 'lunch', 'dinner'];
}

export function getDefaultSlotDishId(dayId: string, slot: MealSlot): string {
  const options = SLOT_RECIPE_OPTIONS[slot];
  const dayIdx = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(dayId);
  const safeIdx = dayIdx >= 0 ? dayIdx : 0;
  return options[safeIdx % options.length].id;
}

export function getSlotRecipeOption(
  slot: MealSlot,
  dishId: string | undefined,
  dayId: string
): SlotRecipeOption {
  const options = SLOT_RECIPE_OPTIONS[slot];
  const chosenId = dishId || getDefaultSlotDishId(dayId, slot);
  return options.find((o) => o.id === chosenId) || options[0];
}

export function getDishBasketMatch(
  dish: SlotRecipeOption,
  items: ShoppingItem[]
): { ready: number; total: number; bought: number } {
  const total = dish.requiredItemIds.length;
  let ready = 0;
  let bought = 0;
  for (const id of dish.requiredItemIds) {
    const found = items.find((i) => i.id === id);
    if (!found) continue;
    if (found.inHome || found.checked) {
      ready += 1;
      bought += 1;
    } else {
      ready += 1;
    }
  }
  return { ready, total, bought };
}

export function createInitialState(): BatonState {
  return {
    view: 'start',
    people: '2',
    adults: 2,
    children: 0,
    portionSize: 'regular',
    equipment: ['stove'],
    mealsPerDay: 3,
    mealSlots: ['breakfast', 'lunch', 'dinner'],
    store: 'Пятёрочка',
    budget: 5000,
    prepDays: '2',
    cookDays: [...DEFAULT_COOK_DAYS],
    repeatDays: DEFAULT_REPEAT_DAYS,
    lunchbox: true,
    lunchboxCount: 2,
    includeVitamins: false,
    includeSalads: false,
    autoAdjustEconomy: false,
    dietType: 'omnivore',
    hasRestrictions: false,
    excludedTags: [],
    customExclusions: [],
    hasCompletedSetup: false,
    selectedPlan: 'sub',
    unlockedAll: !PAYWALL_ENABLED,
    activeDayId: 'mon',
    activeMealSlot: 'breakfast',
    daySlotDishes: {},
    likedDishIds: [],
    dislikedDishIds: [],
    pantryHome: [...PANTRY_OPTIONS],
    cookedIds: [],
    items: INITIAL_SHOPPING_ITEMS.map((i) => ({
      ...i,
      packsCount: 1,
      swaps: i.swaps.map((s) => ({ ...s })),
    })),
    menuDays: INITIAL_MENU_DAYS.map((d) => ({
      ...d,
      locked: PAYWALL_ENABLED ? d.locked : false,
      ingredients: d.ingredients.map((ig) => ({ ...ig })),
      steps: [...d.steps],
      swaps: d.swaps.map((sw) => ({ ...sw })),
    })),
    earnedBalance: 0,
    earnedHistory: [],
    earnedBaselineTotal: null,
    earnedLastDepositSnapshot: null,
    earnedLastActionReason: null,
  };
}

export const SHOPOCLICK_SPB_STORES: StoreName[] = [
  'Ашан',
  'Верный',
  'Дикси',
  'Лента',
  'Магнит',
  'Метро',
  'Монетка',
  'Перекрёсток',
  'Пятёрочка',
];

export function getActiveBasketTotal(
  items: ShoppingItem[],
  store: StoreName,
  people: PeopleOption | number = 2
): number {
  return items
    .filter((i) => !i.inHome)
    .reduce((sum, i) => sum + getItemPriceForStore(i, store, people), 0);
}

export function getCityMedianBasketTotal(
  items: ShoppingItem[],
  people: PeopleOption | number = 2
): number {
  const totals = SHOPOCLICK_SPB_STORES.map((st) =>
    getActiveBasketTotal(items, st, people)
  ).sort((a, b) => a - b);
  return totals[Math.floor(totals.length / 2)] ?? 0;
}

export function getCurrentListSavings(
  currentTotal: number,
  baselineTotal: number | null,
  lastDepositSnapshot: number | null
): number {
  const ref = lastDepositSnapshot ?? baselineTotal;
  if (typeof ref !== 'number' || !Number.isFinite(ref)) return 0;
  return Math.round(ref - currentTotal);
}

export function formatCompactEarnedBadge(amount: number): string {
  const rounded = Math.max(0, Math.round(amount));
  if (rounded >= 10000) {
    const thousands = Math.round(rounded / 100) / 10;
    return `${thousands.toString().replace('.', ',')} тыс. ₽`;
  }
  return `+${rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0')} ₽`;
}

export function pluralizeRubles(n: number): string {
  const abs = Math.abs(Math.round(n));
  const mod10 = abs % 10;
  const mod100 = abs % 100;
  if (mod10 === 1 && mod100 !== 11) return 'рубль';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'рубля';
  return 'рублей';
}

export function normalizeEarnedHistory(raw: unknown): EarnedHistoryEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (entry): entry is EarnedHistoryEntry =>
        Boolean(entry) &&
        typeof entry === 'object' &&
        typeof (entry as EarnedHistoryEntry).date === 'string' &&
        typeof (entry as EarnedHistoryEntry).amount === 'number' &&
        Number.isFinite((entry as EarnedHistoryEntry).amount) &&
        (entry as EarnedHistoryEntry).amount > 0 &&
        typeof (entry as EarnedHistoryEntry).reason === 'string'
    )
    .map((entry, idx) => ({
      id: typeof entry.id === 'string' && entry.id ? entry.id : `earned-${idx}-${entry.date}`,
      date: entry.date,
      amount: Math.round(entry.amount),
      reason: entry.reason,
    }));
}
