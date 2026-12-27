export const PAYWALL_ENABLED = false;

export type AppView = 'start' | 'setup' | 'list' | 'menu' | 'now' | 'pay';

export type PeopleOption = '1' | '2' | '3' | '4' | '5';
export type MealsPerDay = 2 | 3 | 4 | 5;
export type MealSlot = 'breakfast' | 'lunch' | 'dinner';
export type PrepDaysOption = '1' | '2' | '3';
export type DietType = 'omnivore' | 'pescatarian' | 'vegetarian' | 'vegan';
export type StoreName =
  | 'Верный'
  | 'Да!'
  | 'Дикси'
  | 'Доброцен'
  | 'Лента'
  | 'Магнит'
  | 'Маяк'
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
}

export interface DishSwapOption {
  id: string;
  dish: string;
  time: string;
  portions: string;
  image: string;
  leftover: string;
  note: string;
  ingredients: { name: string; amountBase: string }[];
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
  note: string;
  ingredients: { name: string; amountBase: string }[];
  steps: string[];
  swaps: DishSwapOption[];
}

export interface BatonState {
  view: AppView;
  people: PeopleOption;
  mealsPerDay: MealsPerDay;
  mealSlots: MealSlot[];
  store: StoreName;
  budget: number;
  prepDays: PrepDaysOption;
  lunchbox: boolean;
  lunchboxCount: number;
  includeVitamins: boolean;
  autoAdjustEconomy: boolean;
  dietType: DietType;
  hasRestrictions: boolean;
  excludedTags: string[];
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
}

export const STORE_LIST: StoreName[] = [
  'Верный',
  'Да!',
  'Дикси',
  'Доброцен',
  'Лента',
  'Магнит',
  'Маяк',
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

// Опорные коэффициенты относительно Пятёрочки (1.00 = −2% к медиане города).
// Для 7 сетей ниже взяты из среза Shopoclick СПб (ноябрь 2026, цены на 12.11.2026).
export const STORE_MULTIPLIERS: Record<StoreName, number> = {
  'Верный': 1.04, // +2% к городу (но очень выгодные СТМ: −5,2% к Ашану)
  'Да!': 0.91,
  'Дикси': 1.01, // −1% к городу
  'Доброцен': 0.88,
  'Лента': 1.34, // +31% к городу
  'Магнит': 1.03, // +1% к городу (Магнит Семейный: −2%)
  'Маяк': 0.87,
  'Монетка': 0.96, // −6% к городу (самая дешёвая корзина брендов)
  'Народный': 0.85,
  'Низкоцен': 0.89,
  'Перекрёсток': 1.04, // +2% к городу (выгодные бренды, но дорогие СТМ)
  'Победа': 0.87,
  'Пятёрочка': 1.0, // −2% к городу (база расчёта)
  'Светофор': 0.86,
  'Семишагофф': 0.89,
  'Чижик': 0.9,
};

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
  // Гречка СТМ, приведено к 800 г из цены 1 кг (раздел 5 отчёта)
  buckwheat: {
    'Дикси': 43,
    'Лента': 46,
    'Верный': 62,
    'Магнит': 65,
    'Монетка': 70,
    'Пятёрочка': 83,
    'Перекрёсток': 85,
  },
};

export const STORE_NOTES: Record<StoreName, string> = {
  'Верный': '+2% к городу · выгодные свои марки · срез нояб. 2026',
  'Да!': 'дискаунтер · ориентир без среза Shopoclick',
  'Дикси': '−1% к обычной цене по СПб · срез нояб. 2026',
  'Доброцен': 'склад-магазин · ориентир без среза Shopoclick',
  'Лента': '+31% к обычной цене по СПб · срез нояб. 2026',
  'Магнит': '+1% к обычной цене по СПб · срез нояб. 2026',
  'Маяк': 'крупный дискаунтер · ориентир без среза Shopoclick',
  'Монетка': '−6% к обычной цене по СПб · срез нояб. 2026',
  'Народный': 'ориентир по низким ценам · без среза Shopoclick',
  'Низкоцен': 'жёсткий дискаунтер · ориентир без среза Shopoclick',
  'Перекрёсток': '+2% к городу · выгодные бренды, дороже СТМ · нояб. 2026',
  'Победа': 'продсклад · ориентир без среза Shopoclick',
  'Пятёрочка': '−2% к обычной цене по СПб · срез нояб. 2026',
  'Светофор': 'крупные фасовки · ориентир без среза Shopoclick',
  'Семишагофф': 'ультрабюджетный формат · ориентир без среза Shopoclick',
  'Чижик': 'жёсткий дискаунтер · ориентир без среза Shopoclick',
};

export const PANTRY_OPTIONS: string[] = [
  'Соль и перец',
  'Раст. масло',
  'Сахар',
  'Мука',
  'Лавровый лист',
  'Чай',
];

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

export function formatPreferencesSummary(
  dietType: DietType,
  hasRestrictions: boolean,
  excludedTags: string[]
): string | null {
  const parts: string[] = [];
  if (dietType !== 'omnivore') {
    parts.push(getDietLabel(dietType));
  }
  if (hasRestrictions && excludedTags.length > 0) {
    const names = excludedTags.slice(0, 4).map(getExclusionLabel);
    const tail = excludedTags.length > 4 ? ` +${excludedTags.length - 4}` : '';
    parts.push(`Без: ${names.join(', ')}${tail}`);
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
    unit: '800 г',
    dept: 'Мясо и рыба',
    price: 389,
    usage: 'котлеты на 2 ужина и контейнер',
    checked: false,
    inHome: false,
    swaps: [
      {
        name: 'Фарш из куриного бедра',
        unit: '800 г',
        price: 319,
        note: 'нежнее и дешевле на 70 ₽',
      },
      {
        name: 'Фарш из индейки',
        unit: '700 г',
        price: 379,
        note: 'постнее, подходит для котлет',
      },
    ],
  },
  {
    id: 'chicken',
    name: 'Филе куриной грудки',
    unit: '1 кг',
    dept: 'Мясо и рыба',
    price: 369,
    usage: 'паста с курицей и щи',
    checked: false,
    inHome: false,
    swaps: [
      {
        name: 'Филе куриного бедра без кости',
        unit: '1 кг',
        price: 349,
        note: 'сочнее в пасте и супе',
      },
      {
        name: 'Голень куриная',
        unit: '1,2 кг',
        price: 279,
        note: 'наваристый бульон для супа',
      },
    ],
  },
  {
    id: 'fish',
    name: 'Филе минтая замороженное',
    unit: '800 г',
    dept: 'Мясо и рыба',
    price: 319,
    usage: 'запечённая рыба с картошкой',
    checked: false,
    inHome: false,
    swaps: [
      {
        name: 'Филе хека',
        unit: '750 г',
        price: 329,
        note: 'мягкий вкус, почти без костей',
      },
      {
        name: 'Куриная грудка (если не едите рыбу)',
        unit: '700 г',
        price: 269,
        note: 'быстрая замена без роста чека',
      },
    ],
  },
  {
    id: 'buckwheat',
    name: 'Гречка ядрица',
    unit: '800 г',
    dept: 'Крупы и бакалея',
    price: 83,
    usage: 'гарнир к котлетам на 2 дня',
    checked: false,
    inHome: false,
    swaps: [
      {
        name: 'Рис круглозёрный',
        unit: '800 г',
        price: 94,
        note: 'хорошо хранится в контейнере',
      },
      {
        name: 'Булгур',
        unit: '500 г',
        price: 99,
        note: 'варится за 12 минут',
      },
    ],
  },
  {
    id: 'pasta',
    name: 'Макароны перья (твёрдые сорта)',
    unit: '450 г',
    dept: 'Крупы и бакалея',
    price: 70,
    usage: 'быстрая паста с курицей',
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
    unit: '2 кг',
    dept: 'Овощи и зелень',
    price: 118,
    usage: 'в щи и к запечённой рыбе',
    checked: false,
    inHome: false,
    swaps: [],
  },
  {
    id: 'onion_carrot',
    name: 'Лук репчатый и морковь',
    unit: '1 кг',
    dept: 'Овощи и зелень',
    price: 74,
    usage: 'в фарш, пасту и зажарку для супа',
    checked: false,
    inHome: false,
    swaps: [],
  },
  {
    id: 'cabbage',
    name: 'Капуста белокочанная',
    unit: '1,2 кг',
    dept: 'Овощи и зелень',
    price: 62,
    usage: 'основа щей и свежий салат',
    checked: false,
    inHome: false,
    swaps: [
      {
        name: 'Пекинская капуста',
        unit: '800 г',
        price: 119,
        note: 'мягче для свежего салата',
      },
    ],
  },
  {
    id: 'cucumber_tomato',
    name: 'Огурцы и помидоры черри',
    unit: '700 г',
    dept: 'Овощи и зелень',
    price: 239,
    usage: 'свежая нарезка и ссобойки',
    checked: false,
    inHome: false,
    swaps: [
      {
        name: 'Огурцы среднеплодные',
        unit: '600 г',
        price: 139,
        note: 'выгоднее зимой',
      },
    ],
  },
  {
    id: 'dill',
    name: 'Укроп и петрушка',
    unit: '1 пучок',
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
    name: 'Батон нарезной и ржаной хлеб',
    unit: '2 шт',
    dept: 'Хлеб',
    price: 108,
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
    image: '/images/dish-lunchbox-prep.jpg',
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
    image: '/images/dish-soup-cabbage.jpg',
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
    image: '/images/dish-chicken-pasta.jpg',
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
    a: 'Мы показываем вилку с запасом ±10% и обновляем ориентиры по популярным сетям. Если какой-то продукт на полке оказался дороже — нажмите «Заменить», и список сразу предложит аналог без роста чека.',
  },
  {
    q: 'Нужно ли скачивать приложение из магазина?',
    a: 'Нет. «Батон» открывается прямо в браузере телефона и сохраняет список локально — удобно открывать даже в магазине со слабой связью.',
  },
  {
    q: 'Зачем повторять блюда на 2–3 дня?',
    a: 'Чтобы не стоять у плиты каждый вечер и не выбрасывать половину пачки фарша или кочана капусты. Режим всегда можно переключить на «Каждый день свежее».',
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
  { name: string; unit: string; price: number; usage: string }
> = {
  mince: {
    name: 'Куриная печень и сердечки (субпродукты)',
    unit: '900 г',
    price: 219,
    usage: 'сытное тушение с гречкой и луком на 2–3 дня',
  },
  chicken: {
    name: 'Окорочка и голень куриная',
    unit: '1,2 кг',
    price: 239,
    usage: 'наваристый суп и запекание в духовке',
  },
  fish: {
    name: 'Филе куриного бедра (вместо рыбы)',
    unit: '800 г',
    price: 229,
    usage: 'сытный ужин с картошкой без переплаты',
  },
  cucumber_tomato: {
    name: 'Сезонные овощи: морковь, свёкла и капуста',
    unit: '1,5 кг',
    price: 94,
    usage: 'хрустящие салаты и витамины на всю неделю',
  },
};

export const ECONOMY_SWAP_SUMMARY: { from: string; to: string }[] = [
  { from: 'Мясо и рыба', to: 'Курица и субпродукты' },
  { from: 'Черри и огурцы', to: 'Сезонные овощи' },
  { from: 'Сложные гарниры', to: 'Гречка, рис, картофель' },
];

export function getEconomySwapSavings(
  store: StoreName,
  items?: ShoppingItem[]
): number {
  const baseById = new Map(INITIAL_SHOPPING_ITEMS.map((i) => [i.id, i]));
  const source = items ? items.filter((i) => !i.inHome) : INITIAL_SHOPPING_ITEMS;
  return source.reduce((sum, item) => {
    const swap = ECONOMY_SWAPS[item.id];
    const base = baseById.get(item.id);
    if (!swap || !base) return sum;
    const oldPrice = getItemPriceForStore(base, store);
    const newPrice = getItemPriceForStore(
      { ...item, name: swap.name, unit: swap.unit, price: swap.price, usage: swap.usage },
      store
    );
    return sum + Math.max(0, oldPrice - newPrice);
  }, 0);
}

export function applyEconomyMode(items: ShoppingItem[]): ShoppingItem[] {
  return items.map((item) => {
    const swap = ECONOMY_SWAPS[item.id];
    if (!swap) return item;
    return {
      ...item,
      name: swap.name,
      unit: swap.unit,
      price: swap.price,
      usage: swap.usage,
    };
  });
}

export function restoreStandardItems(items: ShoppingItem[]): ShoppingItem[] {
  const baseById = new Map(INITIAL_SHOPPING_ITEMS.map((i) => [i.id, i]));
  return items.map((item) => {
    const base = baseById.get(item.id);
    if (!base || !ECONOMY_SWAPS[item.id]) return item;
    return {
      ...item,
      name: base.name,
      unit: base.unit,
      price: base.price,
      usage: base.usage,
    };
  });
}

export function getItemPriceForStore(item: ShoppingItem, store: StoreName): number {
  const defaultItem = INITIAL_SHOPPING_ITEMS.find((i) => i.id === item.id);
  const isOriginalSku = defaultItem && defaultItem.name === item.name;
  if (isOriginalSku) {
    const exact = SHOPOCLICK_SPB_NOV_2026_ITEM_PRICES[item.id]?.[store];
    if (typeof exact === 'number') return exact;
  }
  const mult = STORE_MULTIPLIERS[store] || 1;
  return Math.round(item.price * mult);
}

export function getActualSwapSavings(items: ShoppingItem[], store: StoreName): number {
  const baseById = new Map(INITIAL_SHOPPING_ITEMS.map((i) => [i.id, i]));
  return items.reduce((sum, item) => {
    if (item.inHome) return sum;
    const base = baseById.get(item.id);
    if (!base) return sum;
    const basePrice = getItemPriceForStore(base, store);
    const currentPrice = getItemPriceForStore(item, store);
    const diff = basePrice - currentPrice;
    return diff > 0 ? sum + diff : sum;
  }, 0);
}

export const VITAMIN_ITEMS: ShoppingItem[] = [
  {
    id: 'vit_fruits',
    name: 'Сезонные фрукты (яблоки и бананы)',
    unit: '1,2 кг',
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
    dept: 'Витамины: фрукты, ягоды, орехи',
    price: 149,
    usage: 'к рыбе, в воду и чай',
    checked: false,
    inHome: false,
    swaps: [],
  },
];

export const VITAMIN_ITEM_IDS = new Set(VITAMIN_ITEMS.map((v) => v.id));

export function normalizePeopleOption(raw: unknown): PeopleOption {
  if (raw === '1' || raw === '2' || raw === '3' || raw === '4' || raw === '5') {
    return raw;
  }
  if (raw === '4+') return '4';
  return '2';
}

export function getPeopleCount(people: PeopleOption): number {
  return Number(people) || 2;
}

export function formatMouths(count: number): string {
  if (count === 1) return '1 рот';
  if (count >= 2 && count <= 4) return `${count} рта`;
  return `${count} ртов`;
}

export function getBudgetBounds(people: PeopleOption): { min: number; max: number } {
  const count = getPeopleCount(people);
  if (count === 1) return { min: 1000, max: 12000 };
  if (count === 2) return { min: 1000, max: 18000 };
  if (count === 3) return { min: 1000, max: 22000 };
  if (count === 4) return { min: 1000, max: 26000 };
  return { min: 1000, max: 32000 };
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
  people: PeopleOption,
  store: StoreName,
  mealsPerDay: number = 3,
  lunchboxCount: number = 0
): { available: boolean; amount: number; coreCost: number } {
  const count = getPeopleCount(people);
  const mult = STORE_MULTIPLIERS[store] || 1;
  const mealMult = getMealsMultiplier(mealsPerDay);
  // Small extra allowance per extra container portion per day (uses leftovers smartly)
  const lunchboxExtra = Math.max(0, lunchboxCount) * 180 * mult;
  const coreCost = Math.round((count * 1650 * mult * mealMult + lunchboxExtra) / 50) * 50;
  const rawLeft = Math.round((budget - coreCost) / 50) * 50;
  const perMouth = budget / count;
  const minComfortPerMouth = 1800 * mealMult;
  const available = perMouth >= minComfortPerMouth && rawLeft >= 450;
  return {
    available,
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
}

export function getBudgetInsight(
  budget: number,
  people: PeopleOption,
  store: StoreName,
  mealsPerDay: number = 3
): BudgetInsight {
  const count = getPeopleCount(people);
  const mealMult = getMealsMultiplier(mealsPerDay);
  const mult = STORE_MULTIPLIERS[store] || 1;
  const exactPerPerson = budget / count;
  const perPerson = Math.round(exactPerPerson / 50) * 50;
  const perDay = Math.max(10, Math.round(exactPerPerson / 7));

  // Effective thresholds scaled by meal slots per day & store price index
  const scale = mealMult * Math.max(0.85, mult);
  const survivalMax = 750 * scale;
  const hungryMax = 1200 * scale;
  const veryEconomMax = 1750 * scale;
  const modestMax = 2500 * scale;
  const comfortMax = 3600 * scale;

  const isOneMouth = count === 1;
  const portionsFactor = count * mealMult;

  const round5 = (n: number) => Math.max(25, Math.round(n / 5) * 5);

  const exactBuckwheat = SHOPOCLICK_SPB_NOV_2026_ITEM_PRICES.buckwheat?.[store];
  const exactPasta = SHOPOCLICK_SPB_NOV_2026_ITEM_PRICES.pasta?.[store];
  const exactEggs = SHOPOCLICK_SPB_NOV_2026_ITEM_PRICES.eggs?.[store];

  // Unit prices for 1 mouth at 3 meals/day using Shopoclick SPb (Nov 2026) where available
  const unitBreadMin = 130 * mult;
  const unitGrainsMin =
    (typeof exactBuckwheat === 'number' ? exactBuckwheat : 65 * mult) + 52 * mult;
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
  const fmtEggs = () => `${Math.max(5, Math.round(10 * portionsFactor / 5) * 5)} шт`;
  const fmtBreadLoaves = (baseMin: number, baseMax: number) => {
    const lo = Math.max(1, Math.round(baseMin * portionsFactor));
    const hi = Math.max(lo, Math.round(baseMax * portionsFactor));
    return lo === hi ? `${lo} шт` : `${lo}–${hi} шт`;
  };

  if (exactPerPerson < survivalMax) {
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

    return {
      perPerson,
      perDay,
      tone: 'red',
      tier: 'Впроголодь (критично)',
      desc: `По ~${formatRub(perDay)} в день на рот — без домашних запасов прожить тяжело.`,
      verdictTitle: 'Впроголодь — почти только батон и крупа',
      verdictDesc: `На ${formatRub(budget)} для ${formatMouths(count)} хватит лишь на самый дешёвый базовый минимум в «${store}». Проверьте, что уже есть дома (масло, соль, чай, крупы), и берите крупные фасовки в дискаунтере.`,
      sampleTitle: `Примерный минимум на ~${formatRub(exactMinSum)} (${formatMouths(count)}, неделя):`,
      sampleBasket: rows.map((r) => ({ name: r.name, price: `~${formatRub(r.numPrice)}` })),
      sampleNote: `Итого ~${formatRub(exactMinSum)}: каши, суп на картошке и капусте, макароны, хлеб и немного белка. Без сыра, фруктов и сладостей.`,
    };
  }

  if (exactPerPerson < hungryMax) {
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

    return {
      perPerson,
      perDay,
      tone: 'red',
      tier: 'Впроголодь',
      desc: `По ~${formatRub(perDay)} в день на рот — выжить можно, но рацион очень простой.`,
      verdictTitle: 'Впроголодь — жёсткий минимум',
      verdictDesc: isOneMouth
        ? `На 1 рот за ${formatRub(budget)} неделю прожить реально, если готовить дома из дешёвых продуктов в «${store}» и не покупать готовое.`
        : `На ${formatMouths(count)} выйдет строго базовый набор: сытно за счёт круп и картофеля, почти без разнообразия и перекусов.`,
      sampleTitle: `Примерный набор на ~${formatRub(exactHungrySum)} (${formatMouths(count)}, неделя):`,
      sampleBasket: rows.map((r) => ({ name: r.name, price: `~${formatRub(r.numPrice)}` })),
      sampleNote: `Итого ~${formatRub(exactHungrySum)}: овсянка/яйца утром, постные или куриные щи в обед, гречка/макароны с курицей или печенью вечером.`,
    };
  }

  if (perPerson < veryEconomMax) {
    return {
      perPerson,
      perDay,
      tone: 'amber',
      tier: 'Очень экономно',
      desc: `По ~${formatRub(perDay)} в день на рот — крупы, сезонные овощи, курица и яйца.`,
      verdictTitle: 'Очень экономно — голодными не останетесь',
      verdictDesc: `В «${store}» хватит на простую домашнюю еду на всю неделю, если готовить впрок на 2–3 дня и обходиться без сыра, колбас и сладостей.`,
      sampleTitle: 'Что можно позволить себе:',
      sampleBasket: [
        { name: 'Крупы: гречка, рис, овсянка, макароны', price: 'основа' },
        { name: 'Сезонные овощи: картофель, капуста, морковь, лук', price: 'на салаты и суп' },
        { name: 'Курица (голень, бедро), субпродукты и яйца', price: 'белок на каждый день' },
        { name: 'Хлеб, батон, сметана и чай', price: 'к завтраку и обеду' },
      ],
      sampleNote: 'Фрукты, сыр, красная рыба и сладости пока не поместятся — упор на сытность.',
    };
  }

  if (perPerson < modestMax) {
    return {
      perPerson,
      perDay,
      tone: 'green',
      tier: 'Скромно, но сытно',
      desc: `По ~${formatRub(perDay)} в день на рот — мясо или курица, рыба, свежие овощи и яйца.`,
      verdictTitle: 'Хороший рабочий бюджет',
      verdictDesc:
        'Хватит на сытные домашние завтраки, обеды с собой и ужины без жёсткой экономии. Не забудьте добавить витаминов — орехи, ягоды, фрукты и сезонную зелень.',
      sampleTitle: 'Что можно позволить себе:',
      sampleBasket: [
        { name: 'Фарш, куриное филе и белая рыба (минтай)', price: 'чередуем всю неделю' },
        { name: 'Крупы, макароны и картофель', price: 'сытные гарниры' },
        { name: 'Огурцы, помидоры, капуста и зелень', price: 'свежие салаты' },
        { name: 'Яйца, сметана, хлеб и базовые фрукты', price: 'завтраки и перекусы' },
      ],
    };
  }

  if (perPerson < comfortMax) {
    return {
      perPerson,
      perDay,
      tone: 'green',
      tier: 'Баланс',
      desc: `По ~${formatRub(perDay)} в день на рот — разнообразное меню, молочное, сыр и фрукты.`,
      verdictTitle: 'Комфортный бюджет',
      verdictDesc:
        'Можно спокойно питаться без чувства экономии и собирать контейнеры с собой. Не забудьте добавить витаминов — орехи, ягоды, фрукты и цитрусы.',
      sampleTitle: 'Что можно позволить себе:',
      sampleBasket: [
        { name: 'Мясо, индейка, курица и рыба', price: 'свободный выбор' },
        { name: 'Свежие овощи, зелень и салаты', price: 'каждый день' },
        { name: 'Молочное, яйца, сыр к завтраку', price: 'разнообразные утра' },
        { name: 'Фрукты, ягоды и немного орехов', price: 'витамины на неделю' },
      ],
    };
  }

  return {
    perPerson,
    perDay,
    tone: 'green',
    tier: 'Комфортно с запасом',
    desc: `По ~${formatRub(perDay)} в день на рот — хватит и на вкусные ужины, и на витамины.`,
    verdictTitle: 'Отличный бюджет с запасом',
    verdictDesc:
      'Хватит на всё меню, качественное мясо и рыбу, свежие салаты и полезные перекусы — не забудьте добавить витаминов: орехи, ягоды, фрукты и цитрусы.',
    sampleTitle: 'Что можно позволить себе:',
    sampleBasket: [
      { name: 'Любое мясо, птица, красная и белая рыба', price: 'без ограничений' },
      { name: 'Свежие овощи, зелень и сезонные салаты', price: 'к каждому приёму пищи' },
      { name: 'Сыры, творог, йогурты и яйца', price: 'полноценные завтраки' },
      { name: 'Ягоды, фрукты, цитрусы и орехи', price: 'полный набор витаминов' },
    ],
  };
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
  people: PeopleOption,
  store: StoreName,
  mealsPerDay: number = 3,
  prepDays: PrepDaysOption = '2',
  autoAdjustEconomy: boolean = false,
  includeVitamins: boolean = false,
  pantrySavings: number = 0
): BudgetScenario {
  const count = getPeopleCount(people);
  const mealMult = getMealsMultiplier(mealsPerDay);
  const perPerson = Math.round(budget / count / 50) * 50;
  const tightThreshold = 1600 * mealMult;
  const comfortThreshold = 3200 * mealMult;
  void prepDays;

  // Real store swap savings from switching meat/fish/cherries -> chicken/subproducts/seasonal veggies
  const economyBonus = getEconomySwapSavings(store);

  // Only real verifiable savings (no invented baseline)
  const baseSavings = Math.max(0, Math.round(pantrySavings));
  const totalSavings = baseSavings + (autoAdjustEconomy ? economyBonus : 0);

  if (perPerson < tightThreshold) {
    return {
      tier: 'tight',
      adjustTitle: 'Автоподстройка под ваш бюджет',
      adjustDesc: `Окей, за ${formatRub(budget)} можно: убираем дорогое мясо и рыбу, заменяем их на курицу и субпродукты, крупы и сезонные овощи.`,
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
      adjustDesc: `За ${formatRub(budget)} основа уже сытная. Если хотите отложить ещё ${formatPlusRub(economyBonus)}, заменим мясо и рыбу на курицу, субпродукты и сезонные овощи.`,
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
    adjustDesc: `В ${formatRub(budget)} спокойно входят рыба, мясо и свежие овощи. А если заменить их на курицу и субпродукты — отложите сверху ${formatPlusRub(economyBonus)}.`,
    excludedTitle: 'Честно — без лишнего шума',
    excludedDesc:
      'Даже с хорошим запасом мы не забиваем корзину снеками, сладкой газировкой и полуфабрикатами — только еда, которая реально уйдёт за неделю.',
    excludedItems: ['Снеки и газировка', 'Полуфабрикаты', 'Спонтанные покупки'],
    economyBonus,
    baseSavings,
    totalSavings,
  };
}

export function getPrepLabel(prep: PrepDaysOption): string {
  if (prep === '1') return 'каждый день свежее';
  if (prep === '3') return 'впрок на 3 дня';
  return 'впрок на 2 дня';
}

export function scaleAmountHint(base: string, people: PeopleOption): string {
  const count = getPeopleCount(people);
  if (count === 2) return base;
  const mult = count === 1 ? 0.6 : count === 3 ? 1.35 : count === 4 ? 1.7 : 2.1;
  const match = base.match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/);
  if (!match) return base;
  const raw = parseFloat(match[1].replace(',', '.'));
  const unit = match[2];
  if (Number.isNaN(raw)) return base;
  if (unit.startsWith('шт') || unit.startsWith('веточ')) {
    const val = Math.max(1, Math.round(raw * mult));
    return `${val} ${unit}`;
  }
  const scaled =
    raw < 10
      ? Math.max(0.5, Math.round(raw * mult * 2) / 2)
      : Math.round((raw * mult) / 10) * 10;
  return `${scaled.toString().replace('.', ',')} ${unit}`;
}

export function getEffectiveMenuDays(days: MenuDay[], prepDays: PrepDaysOption): MenuDay[] {
  if (prepDays === '1') {
    return days.map((d) => ({ ...d, isBatchRepeat: false, repeatFrom: undefined }));
  }
  const blockSize = prepDays === '3' ? 3 : 2;
  return days.map((d, idx) => {
    const anchorIdx = Math.floor(idx / blockSize) * blockSize;
    if (idx === anchorIdx) {
      return { ...d, isBatchRepeat: false, repeatFrom: undefined };
    }
    const anchor = days[anchorIdx];
    return {
      ...d,
      isBatchRepeat: true,
      repeatFrom: anchor.day,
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
  ingredients: { name: string; amountBase: string }[];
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
      image: '/images/hero-baton-table.jpg',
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
      image: '/images/dish-cutlets-buckwheat.jpg',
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
      image: '/images/dish-lunchbox-prep.jpg',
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
      image: '/images/dish-fish-potatoes.jpg',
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
      image: '/images/dish-chicken-pasta.jpg',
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
    mealsPerDay: 3,
    mealSlots: ['breakfast', 'lunch', 'dinner'],
    store: 'Пятёрочка',
    budget: 5000,
    prepDays: '2',
    lunchbox: true,
    lunchboxCount: 2,
    includeVitamins: false,
    autoAdjustEconomy: false,
    dietType: 'omnivore',
    hasRestrictions: false,
    excludedTags: [],
    selectedPlan: 'sub',
    unlockedAll: !PAYWALL_ENABLED,
    activeDayId: 'mon',
    activeMealSlot: 'breakfast',
    daySlotDishes: {},
    likedDishIds: [],
    dislikedDishIds: [],
    pantryHome: ['Соль и перец', 'Раст. масло'],
    cookedIds: [],
    items: INITIAL_SHOPPING_ITEMS.map((i) => ({
      ...i,
      swaps: i.swaps.map((s) => ({ ...s })),
    })),
    menuDays: INITIAL_MENU_DAYS.map((d) => ({
      ...d,
      locked: PAYWALL_ENABLED ? d.locked : false,
      ingredients: d.ingredients.map((ig) => ({ ...ig })),
      steps: [...d.steps],
      swaps: d.swaps.map((sw) => ({ ...sw })),
    })),
  };
}
