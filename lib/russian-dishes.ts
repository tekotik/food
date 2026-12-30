import {
  DEFAULT_COOK_DAYS,
  DEFAULT_REPEAT_DAYS,
  INITIAL_SHOPPING_ITEMS,
  SLOT_RECIPE_OPTIONS,
  STORE_MULTIPLIERS,
  VITAMIN_ITEMS,
  VITAMIN_ITEM_IDS,
  applyEconomyMode,
  applyEconomySwapsToBudget,
  filterVitaminItemsByPrefs,
  getItemPriceForStore,
  getMealsMultiplier,
  getOrderedMealSlots,
  getPeopleCount,
  normalizeCookDays,
  resolveEffectiveExclusions,
  type BudgetTierId,
  type DietType,
  type EquipmentId,
  type MealSlot,
  type PeopleOption,
  type PortionSize,
  type PrepDaysOption,
  type RepeatDaysOption,
  type ShoppingItem,
  type SlotRecipeOption,
  type StoreName,
  type WeekDayId,
} from '@/lib/baton-data';

export interface RussianSwipeDish extends SlotRecipeOption {
  /** Diets allowed to eat this dish */
  diets: DietType[];
  /** Allergen & dislike tag IDs present in this dish (matches ALL_EXCLUSION_OPTIONS.id) */
  tags: string[];
  /** Valid sets of required kitchen equipment; empty = no heated appliance needed */
  equipmentSets: EquipmentId[][];
  /** Approximate ingredient cost for 2 mouths in Pyaterochka (rubles per cooked batch) */
  priceForTwo: number;
  /** Great for cooking ahead for 2–3 days */
  batchFriendly: boolean;
  /** Short Russian home-food label shown on the swipe card */
  categoryLabel: string;
  /** Approximate protein in grams per 1 adult serving */
  proteinG: number;
  /** Approximate carbohydrates in grams per 1 adult serving */
  carbsG: number;
  /** Pricing tier: comfort dishes (e.g. red fish, omega-3) are promoted on good budgets */
  tier?: 'budget' | 'comfort';
  /** Rich in omega-3 fatty acids and quality protein */
  omega3?: boolean;
  /** Distinguishes main dishes from optional salads toggled by user */
  category?: 'main' | 'salad';
  /** Granular budget tier affinity for salads and fresh farmer products */
  priceCategory?: 'budget' | 'mid' | 'farmer' | 'premium';
  /** Local farmer-style fresh product (poultry, liver, C0 eggs, fresh dairy) */
  isFarmerFresh?: boolean;
}

export const WEEK_DAYS: { id: string; day: string; shortDay: string }[] = [
  { id: 'mon', day: 'Понедельник', shortDay: 'Пн' },
  { id: 'tue', day: 'Вторник', shortDay: 'Вт' },
  { id: 'wed', day: 'Среда', shortDay: 'Ср' },
  { id: 'thu', day: 'Четверг', shortDay: 'Чт' },
  { id: 'fri', day: 'Пятница', shortDay: 'Пт' },
  { id: 'sat', day: 'Суббота', shortDay: 'Сб' },
  { id: 'sun', day: 'Воскресенье', shortDay: 'Вс' },
];

export const RUSSIAN_SWIPE_DISHES: Record<MealSlot, RussianSwipeDish[]> = {
  breakfast: [
    {
      id: 'ru-bf-syrniki',
      slot: 'breakfast',
      dish: 'Сырники со сметаной',
      time: '15 мин',
      portions: '2–3 порции',
      image: '/images/dishes/ru-bf-syrniki-v2.jpg',
      note: 'Домашняя классика на завтрак — нежные, румяные и очень сытные.',
      leftover: 'Вкусные даже остывшими — можно взять с собой',
      requiredItemIds: ['ext_tvorog', 'eggs', 'sourcream'],
      ingredients: [
        { itemId: 'ext_tvorog', name: 'Творог 5–9%', amountBase: '350 г' },
        { itemId: 'eggs', name: 'Яйцо куриное С1', amountBase: '1 шт' },
        { isPantry: true, name: 'Мука пшеничная', amountBase: '2 ст. л.' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '2 ст. л.' },
      ],
      steps: [
        'Разомните творог вилкой с яйцом, щепоткой соли и ложкой муки.',
        'Сформируйте небольшие шайбы и слегка обваляйте в муке.',
        'Обжарьте на тихом огне по 3 минуты с каждой стороны до золотистой корочки.',
        'Подавайте тёплыми со сметаной.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['lactose', 'eggs', 'gluten'],
      equipmentSets: [['stove'], ['grill_pan']],
      priceForTwo: 185,
      batchFriendly: true,
      categoryLabel: 'Классика утра',
      proteinG: 22,
      carbsG: 28,
    },
    {
      id: 'ru-bf-oatmeal-apple',
      slot: 'breakfast',
      dish: 'Овсяная каша с яблоком и корицей',
      time: '10 мин',
      portions: '2 порции',
      image: '/images/dishes/ru-bf-oatmeal-apple-v2.jpg',
      note: 'Бюджетный тёплый завтрак за 10 минут — заряжает энергией до обеда.',
      requiredItemIds: ['ext_oats', 'ext_apples'],
      ingredients: [
        { itemId: 'ext_oats', name: 'Хлопья овсяные (геркулес)', amountBase: '120 г' },
        { isPantry: true, name: 'Вода', amountBase: '400 мл' },
        { itemId: 'ext_apples', name: 'Яблоко свежее', amountBase: '1 шт' },
        { isPantry: true, name: 'Корица и щепотка соли', amountBase: 'по вкусу' },
      ],
      steps: [
        'Вскипятите воду, всыпьте овсяные хлопья и щепотку соли.',
        'Варите на тихом огне 6–7 минут, периодически помешивая.',
        'Нарежьте яблоко кубиками и вмешайте в готовую кашу вместе с корицей.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: [],
      equipmentSets: [['stove'], ['multicooker'], ['microwave']],
      priceForTwo: 75,
      batchFriendly: false,
      categoryLabel: 'Экономно и тепло',
      proteinG: 9,
      carbsG: 52,
    },
    {
      id: 'ru-bf-eggs-toast',
      slot: 'breakfast',
      dish: 'Яичница-болтунья с батоном и укропом',
      time: '10 мин',
      portions: '2 порции',
      image: '/images/dishes/ru-bf-eggs-toast-v2.jpg',
      note: 'Быстрый тёплый завтрак из базовых продуктов — сытно до самого обеда.',
      requiredItemIds: ['eggs', 'bread', 'sourcream', 'dill'],
      ingredients: [
        { itemId: 'eggs', name: 'Яйца куриные С1', amountBase: '4 шт' },
        { itemId: 'bread', name: 'Батон нарезной', amountBase: '4 ломтика' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '1 ст. л.' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '2 веточки' },
      ],
      steps: [
        'Подсушите ломтики батона на сухой сковороде по 1 минуте с каждой стороны.',
        'Взбейте яйца вилкой со сметаной и щепоткой соли.',
        'Вылейте на сковороду на слабом огне и плавно помешивайте 3 минуты.',
        'Выложите на тёплый хлеб и посыпьте рубленым укропом.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['eggs', 'gluten', 'lactose'],
      equipmentSets: [['stove']],
      priceForTwo: 95,
      batchFriendly: false,
      categoryLabel: 'За 10 минут',
      proteinG: 17,
      carbsG: 32,
    },
    {
      id: 'ru-bf-buckwheat-egg',
      slot: 'breakfast',
      dish: 'Гречневая каша со сметаной и яйцом',
      time: '15 мин',
      portions: '2 порции',
      image: '/images/dishes/ru-bf-buckwheat-egg-v2.jpg',
      note: 'Удобно использовать гречку, сваренную с вечера.',
      requiredItemIds: ['buckwheat', 'eggs', 'sourcream', 'dill'],
      ingredients: [
        { itemId: 'buckwheat', name: 'Гречка ядрица', amountBase: '120 г' },
        { itemId: 'eggs', name: 'Яйца куриные С1', amountBase: '2 шт' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '2 ст. л.' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '2 веточки' },
      ],
      steps: [
        'Отварите гречку в воде 1:2 на тихом огне 15 минут (или разогрейте вчерашнюю).',
        'Сварите яйца всмятку или вкрутую за 7–9 минут.',
        'Выложите гречку с ложкой сметаны, яйцом и свежей зеленью.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['eggs', 'lactose'],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 85,
      batchFriendly: true,
      categoryLabel: 'Впрок и сытно',
      proteinG: 15,
      carbsG: 44,
    },
    {
      id: 'ru-bf-omelette-tomato',
      slot: 'breakfast',
      dish: 'Омлет с помидорами и зеленью',
      time: '12 мин',
      portions: '2 порции',
      image: '/images/dishes/ru-bf-omelette-tomato-v2.jpg',
      note: 'Лёгкий и яркий завтрак без глютена.',
      requiredItemIds: ['eggs', 'cucumber_tomato', 'dill'],
      ingredients: [
        { itemId: 'eggs', name: 'Яйца куриные С1', amountBase: '4 шт' },
        { itemId: 'cucumber_tomato', name: 'Помидоры черри', amountBase: '120 г' },
        { itemId: 'dill', name: 'Укроп и петрушка', amountBase: '2 веточки' },
        { isPantry: true, name: 'Растительное масло', amountBase: '1 ч. л.' },
      ],
      steps: [
        'Нарежьте помидоры половинками и слегка прогрейте на сковороде 2 минуты.',
        'Залейте взбитыми с солью яйцами, накройте крышкой и готовьте 5 минут.',
        'Посыпьте свежей зеленью перед подачей.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['eggs'],
      equipmentSets: [['stove'], ['microwave']],
      priceForTwo: 130,
      batchFriendly: false,
      categoryLabel: 'Без глютена',
      proteinG: 16,
      carbsG: 8,
    },
    {
      id: 'ru-bf-buckwheat-onion',
      slot: 'breakfast',
      dish: 'Рассыпчатая гречка с жареным луком и зеленью',
      time: '15 мин',
      portions: '2–3 порции',
      image: '/images/dishes/ru-bf-buckwheat-onion-v2.jpg',
      note: 'Сытный растительный завтрак, который легко приготовить сразу на 2 утра.',
      leftover: 'Удобно взять с собой в контейнере',
      requiredItemIds: ['buckwheat', 'onion_carrot', 'dill'],
      ingredients: [
        { itemId: 'buckwheat', name: 'Гречка ядрица', amountBase: '150 г' },
        { itemId: 'onion_carrot', name: 'Лук репчатый', amountBase: '1 шт' },
        { isPantry: true, name: 'Растительное масло', amountBase: '1 ст. л.' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '2 веточки' },
      ],
      steps: [
        'Отварите гречку 1:2 с щепоткой соли под крышкой 15 минут.',
        'Обжарьте мелко нарезанный лук до мягкой золотистости.',
        'Смешайте гречку с луком и свежим укропом.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: ['onion'],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 65,
      batchFriendly: true,
      categoryLabel: 'Растительный · бюджет',
      proteinG: 10,
      carbsG: 50,
    },
    {
      id: 'ru-bf-veggie-toasts',
      slot: 'breakfast',
      dish: 'Тосты с яйцом и свежими овощами',
      time: '10 мин',
      portions: '2 порции',
      image: '/images/dishes/ru-bf-veggie-toasts-v2.jpg',
      note: 'Удобно съесть дома или завернуть в дорогу.',
      requiredItemIds: ['bread', 'eggs', 'cucumber_tomato', 'dill'],
      ingredients: [
        { itemId: 'bread', name: 'Батон или ржаной хлеб', amountBase: '4 ломтика' },
        { itemId: 'eggs', name: 'Яйца куриные С1', amountBase: '3 шт' },
        { itemId: 'cucumber_tomato', name: 'Огурцы и черри', amountBase: '150 г' },
        { itemId: 'dill', name: 'Зелень', amountBase: '2 веточки' },
      ],
      steps: [
        'Поджарьте хлеб на сухой сковороде до лёгкого хруста.',
        'Отварите яйца вкрутую и нарежьте кружочками.',
        'Выложите сверху огурцы, помидоры и зелень.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['eggs', 'gluten'],
      equipmentSets: [['stove'], ['grill_pan']],
      priceForTwo: 120,
      batchFriendly: false,
      categoryLabel: 'Можно с собой',
      proteinG: 14,
      carbsG: 34,
    },
    {
      id: 'ru-bf-rice-apple',
      slot: 'breakfast',
      dish: 'Тёплая рисовая каша на воде с яблоком',
      time: '20 мин',
      portions: '2–3 порции',
      image: '/images/dishes/ru-bf-rice-apple-v2.jpg',
      note: 'Простая нежная каша без молока и глютена.',
      requiredItemIds: ['ext_rice', 'ext_apples'],
      ingredients: [
        { itemId: 'ext_rice', name: 'Рис круглозёрный', amountBase: '130 г' },
        { isPantry: true, name: 'Вода', amountBase: '450 мл' },
        { itemId: 'ext_apples', name: 'Яблоко или груша', amountBase: '1 шт' },
        { isPantry: true, name: 'Щепотка соли', amountBase: 'по вкусу' },
      ],
      steps: [
        'Промойте рис и залейте водой, доведите до кипения.',
        'Варите на тихом огне под крышкой 15–17 минут.',
        'Добавьте натёртое яблоко и дайте настояться 3 минуты.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: [],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 70,
      batchFriendly: true,
      categoryLabel: 'Без глютена и лактозы',
      proteinG: 6,
      carbsG: 60,
    },
    {
      id: 'ru-bf-hummus-crisps',
      slot: 'breakfast',
      dish: 'Гречневые хлебцы с хумусом и огурцом',
      time: '5 мин',
      portions: '2 порции',
      image: '/images/dishes/ru-bf-hummus-crisps-v2.jpg',
      note: 'Моментальный завтрак без плиты — подходит и для ссобойки.',
      requiredItemIds: ['ext_crisps', 'ext_hummus', 'cucumber_tomato', 'dill'],
      ingredients: [
        { itemId: 'ext_crisps', name: 'Хлебцы гречневые', amountBase: '6 шт' },
        { itemId: 'ext_hummus', name: 'Хумус или паштет из нута', amountBase: '100 г' },
        { itemId: 'cucumber_tomato', name: 'Огурец свежий', amountBase: '1 шт' },
        { itemId: 'dill', name: 'Укроп', amountBase: '2 веточки' },
      ],
      steps: [
        'Намажьте хлебцы хумусом.',
        'Сверху выложите тонкие ломтики огурца и веточки укропа.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: ['sesame'],
      equipmentSets: [],
      priceForTwo: 145,
      batchFriendly: false,
      categoryLabel: 'За 5 минут',
      proteinG: 8,
      carbsG: 36,
    },
    {
      id: 'ru-bf-salmon-toast',
      slot: 'breakfast',
      dish: 'Тосты с красной рыбой и яйцом',
      time: '10 мин',
      portions: '2 порции',
      image: '/images/dishes/ru-bf-salmon-toast-v2.jpg',
      note: 'Качественный белок и омега-3 с утра — идеально, когда позволяет бюджет.',
      requiredItemIds: ['ext_salmon', 'ext_cream_cheese', 'bread', 'eggs', 'cucumber_tomato', 'dill'],
      ingredients: [
        { itemId: 'bread', name: 'Хлеб ржаной или цельнозерновой', amountBase: '4 ломтика' },
        { itemId: 'ext_cream_cheese', name: 'Творожный сыр сливочный', amountBase: '60 г' },
        { itemId: 'ext_salmon', name: 'Красная рыба (филе лосося / форели)', amountBase: '120 г' },
        { itemId: 'eggs', name: 'Яйца варёные', amountBase: '2 шт' },
        { itemId: 'cucumber_tomato', name: 'Огурец свежий', amountBase: '1 шт' },
        { itemId: 'dill', name: 'Укроп', amountBase: '2 веточки' },
      ],
      steps: [
        'Отварите яйца вкрутую (8 минут), остудите и нарежьте кружочками.',
        'Подсушите хлеб на сухой сковороде, намажьте творожным сыром.',
        'Выложите тонкие ломтики красной рыбы, яйцо, огурец и свежий укроп.',
      ],
      diets: ['omnivore', 'pescatarian'],
      tags: ['fish', 'gluten', 'lactose', 'eggs'],
      equipmentSets: [['stove']],
      priceForTwo: 460,
      batchFriendly: false,
      categoryLabel: 'Омега-3 · белок',
      proteinG: 24,
      carbsG: 28,
      tier: 'comfort',
      omega3: true,
      priceCategory: 'premium',
    },
    {
      id: 'ru-bf-glazunya-bread',
      slot: 'breakfast',
      dish: 'Яичница-глазунья с тёплым хлебом и зеленью',
      time: '10 мин',
      portions: '2 порции',
      image: '/images/dishes/ru-bf-glazunya-bread-v2.jpg',
      note: 'Быстрый домашний завтрак с цельным белком — отлично насыщает до обеда.',
      requiredItemIds: ['eggs', 'bread', 'dill'],
      ingredients: [
        { itemId: 'eggs', name: 'Яйца куриные С0/С1', amountBase: '4 шт' },
        { itemId: 'bread', name: 'Хлеб ржаной или батон', amountBase: '4 ломтика' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '2 веточки' },
        { isPantry: true, name: 'Растительное масло', amountBase: '1 ч. л.' },
      ],
      steps: [
        'Подсушите ломтики хлеба на сухой сковороде по 1 минуте с каждой стороны.',
        'Разогрейте каплю масла, аккуратно разбейте яйца и жарьте 3–4 минуты до нужной густоты желтка.',
        'Посолите, посыпьте укропом и подавайте с тёплым хлебом.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['eggs', 'gluten'],
      equipmentSets: [['stove']],
      priceForTwo: 105,
      batchFriendly: false,
      categoryLabel: 'Яйца · 10 мин',
      proteinG: 18,
      carbsG: 26,
      isFarmerFresh: true,
      priceCategory: 'farmer',
    },
    {
      id: 'ru-bf-crisps-tvorog',
      slot: 'breakfast',
      dish: 'Хлебцы с творожным сыром и свежим огурцом',
      time: '5 мин',
      portions: '2 порции',
      image: '/images/dishes/ru-bf-crisps-tvorog-v2.jpg',
      note: 'Лёгкий свежий завтрак без плиты — кальций и хрустящие овощи за 5 минут.',
      requiredItemIds: ['ext_crisps', 'ext_cream_cheese', 'cucumber_tomato', 'dill'],
      ingredients: [
        { itemId: 'ext_crisps', name: 'Хлебцы гречневые', amountBase: '6 шт' },
        { itemId: 'ext_cream_cheese', name: 'Творожный сыр сливочный', amountBase: '90 г' },
        { itemId: 'cucumber_tomato', name: 'Огурцы свежие', amountBase: '150 г' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '2 веточки' },
      ],
      steps: [
        'Намажьте гречневые хлебцы творожным сыром.',
        'Выложите тонкие кружочки огурца и свежий укроп.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['lactose'],
      equipmentSets: [],
      priceForTwo: 165,
      batchFriendly: false,
      categoryLabel: 'Без глютена · 5 мин',
      proteinG: 12,
      carbsG: 24,
      isFarmerFresh: true,
      priceCategory: 'mid',
    },
    {
      id: 'ru-bf-apple-pancakes',
      slot: 'breakfast',
      dish: 'Овсяноблин с яблоком и сметаной',
      time: '12 мин',
      portions: '2 порции',
      image: '/images/dishes/ru-bf-apple-pancakes-v2.jpg',
      note: 'Сытный завтрак из овсянки и яйца — держит энергию лучше обычной каши.',
      requiredItemIds: ['ext_oats', 'eggs', 'ext_apples', 'sourcream'],
      ingredients: [
        { itemId: 'ext_oats', name: 'Хлопья овсяные (геркулес)', amountBase: '100 г' },
        { itemId: 'eggs', name: 'Яйца куриные С1', amountBase: '2 шт' },
        { itemId: 'ext_apples', name: 'Яблоко свежее', amountBase: '1 шт' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '2 ст. л.' },
      ],
      steps: [
        'Смешайте овсяные хлопья с яйцами и 2 ст. л. воды, оставьте на 3 минуты.',
        'Вылейте на слегка смазанную сковороду и обжарьте под крышкой по 3 минуты с каждой стороны.',
        'Выложите нарезанное дольками яблоко и подавайте со сметаной.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['eggs', 'lactose'],
      equipmentSets: [['stove']],
      priceForTwo: 135,
      batchFriendly: false,
      categoryLabel: 'Сытный завтрак',
      proteinG: 16,
      carbsG: 42,
      isFarmerFresh: true,
      priceCategory: 'mid',
    },
    {
      id: 'ru-bf-curd-casserole',
      slot: 'breakfast',
      dish: 'Творожная запеканка со сметаной',
      time: '35 мин',
      portions: '3–4 порции',
      image: '/images/dishes/ru-bf-curd-casserole-v2.jpg',
      note: 'Пышная домашняя запеканка — удобно испечь с вечера и завтракать 2–3 дня подряд.',
      leftover: 'Отлично держит форму — удобно взять с собой на работу или учёбу',
      requiredItemIds: ['ext_tvorog', 'eggs', 'sourcream'],
      ingredients: [
        { itemId: 'ext_tvorog', name: 'Творог 5–9%', amountBase: '450 г' },
        { itemId: 'eggs', name: 'Яйца куриные С1', amountBase: '2 шт' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '3 ст. л.' },
        { isPantry: true, name: 'Мука пшеничная', amountBase: '2 ст. л.' },
        { isPantry: true, name: 'Сахар и щепотка соли', amountBase: '2 ст. л.' },
      ],
      steps: [
        'Смешайте творог, яйца, ложку сметаны, сахар и муку до однородной массы.',
        'Выложите в смазанную форму и разровняйте верх.',
        'Запекайте при 180 °C около 28–30 минут до румяной корочки.',
        'Остудите 10 минут и подавайте со сметаной.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['lactose', 'eggs', 'gluten'],
      equipmentSets: [['oven'], ['multicooker']],
      priceForTwo: 225,
      batchFriendly: true,
      categoryLabel: 'Комфорт · на 2–3 дня',
      proteinG: 24,
      carbsG: 30,
      tier: 'comfort',
      isFarmerFresh: true,
      priceCategory: 'mid',
    },
    {
      id: 'ru-bf-shakshuka-simple',
      slot: 'breakfast',
      dish: 'Яичница с томатами, луком и зеленью',
      time: '15 мин',
      portions: '2 порции',
      image: '/images/dishes/ru-bf-shakshuka-simple-v2.jpg',
      note: 'Яркий горячий завтрак в одной сковороде — сочные томаты, лук и хлеб к желткам.',
      requiredItemIds: ['eggs', 'cucumber_tomato', 'onion_carrot', 'dill', 'bread'],
      ingredients: [
        { itemId: 'eggs', name: 'Яйца куриные С1', amountBase: '4 шт' },
        { itemId: 'cucumber_tomato', name: 'Помидоры черри или свежие', amountBase: '250 г' },
        { itemId: 'onion_carrot', name: 'Лук репчатый', amountBase: '1 шт' },
        { itemId: 'dill', name: 'Укроп и петрушка', amountBase: '2 веточки' },
        { itemId: 'bread', name: 'Хлеб ржаной или батон', amountBase: '2 ломтика' },
      ],
      steps: [
        'Мелко нарежьте лук и слегка обжарьте на сковороде с каплей масла 3 минуты.',
        'Добавьте половинки помидоров, посолите и тушите 4–5 минут до сочности.',
        'Сделайте углубления, разбейте яйца и готовьте под крышкой 3–4 минуты.',
        'Посыпьте зеленью и подавайте с тёплым хлебом.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['eggs', 'onion', 'gluten'],
      equipmentSets: [['stove'], ['grill_pan']],
      priceForTwo: 145,
      batchFriendly: false,
      categoryLabel: 'Бюджет · горячий',
      proteinG: 16,
      carbsG: 26,
      tier: 'budget',
      priceCategory: 'budget',
    },
    {
      id: 'ru-bf-cream-cheese-eggs',
      slot: 'breakfast',
      dish: 'Скрэмбл со сливочным сыром на тосте',
      time: '10 мин',
      portions: '2 порции',
      image: '/images/dishes/ru-bf-cream-cheese-eggs-v2.jpg',
      note: 'Нежный завтрак как в кафе — всего 4 продукта и минимум посуды.',
      requiredItemIds: ['eggs', 'ext_cream_cheese', 'bread', 'dill'],
      ingredients: [
        { itemId: 'eggs', name: 'Яйца куриные С1', amountBase: '4 шт' },
        { itemId: 'ext_cream_cheese', name: 'Сыр сливочный / творожный', amountBase: '60 г' },
        { itemId: 'bread', name: 'Хлеб нарезной или ржаной', amountBase: '2 ломтика' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '2 веточки' },
      ],
      steps: [
        'Подсушите ломтики хлеба на сухой сковороде или в тостере.',
        'Взбейте яйца вилкой со щепоткой соли и вылейте на тихий огонь.',
        'Помешивайте лопаткой, в конце добавьте сливочный сыр для кремовой текстуры.',
        'Выложите на тосты, посыпьте чёрным перцем и укропом.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['eggs', 'lactose', 'gluten'],
      equipmentSets: [['stove'], ['grill_pan']],
      priceForTwo: 195,
      batchFriendly: false,
      categoryLabel: 'Комфорт · 10 мин',
      proteinG: 18,
      carbsG: 28,
      tier: 'comfort',
      priceCategory: 'mid',
    },
    {
      id: 'ru-bf-lazy-vareniki',
      slot: 'breakfast',
      dish: 'Ленивые вареники из творога со сметаной',
      time: '15 мин',
      portions: '2–3 порции',
      image: '/images/dishes/ru-bf-lazy-vareniki-v2.jpg',
      note: 'Нежные домашние вареники без долгой лепки — нравятся и взрослым, и детям.',
      requiredItemIds: ['ext_tvorog', 'eggs', 'sourcream'],
      ingredients: [
        { itemId: 'ext_tvorog', name: 'Творог 5–9%', amountBase: '350 г' },
        { itemId: 'eggs', name: 'Яйцо куриное С1', amountBase: '1 шт' },
        { isPantry: true, name: 'Мука пшеничная', amountBase: '3 ст. л.' },
        { isPantry: true, name: 'Сахар и щепотка соли', amountBase: '1 ст. л.' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '2 ст. л.' },
      ],
      steps: [
        'Разомните творог с яйцом, сахаром, щепоткой соли и мукой.',
        'Скатайте колбаску на присыпанной мукой доске и нарежьте кусочками.',
        'Опустите в кипящую подсоленную воду и варите 2–3 минуты после всплытия.',
        'Подавайте тёплыми со сметаной и свежей зеленью.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['lactose', 'eggs', 'gluten'],
      equipmentSets: [['stove']],
      priceForTwo: 165,
      batchFriendly: true,
      categoryLabel: 'Бюджет · домашний',
      proteinG: 21,
      carbsG: 34,
      tier: 'budget',
      priceCategory: 'budget',
    },
  ],

  lunch: [
    {
      id: 'ru-ln-shchi-chicken',
      slot: 'lunch',
      dish: 'Домашние куриные щи с капустой и хлебом',
      time: '35 мин',
      portions: '4–6 порций',
      image: '/images/dishes/ru-ln-shchi-chicken-v2.jpg',
      note: 'Кастрюля сразу на 2–3 дня — на следующий день щи только вкуснее.',
      leftover: 'Удобно налить в термос или взять с собой',
      requiredItemIds: ['chicken', 'cabbage', 'potato', 'onion_carrot', 'bread'],
      ingredients: [
        { itemId: 'chicken', name: 'Филе куриной грудки', amountBase: '350 г' },
        { itemId: 'cabbage', name: 'Капуста белокочанная', amountBase: '400 г' },
        { itemId: 'potato', name: 'Картофель', amountBase: '4 шт' },
        { itemId: 'onion_carrot', name: 'Лук и морковь', amountBase: '1 шт + 1 шт' },
        { itemId: 'bread', name: 'Ржаной хлеб', amountBase: '4 ломтика' },
      ],
      steps: [
        'Залейте курицу 2 л холодной воды, доведите до кипения, снимите пену и варите 15 минут.',
        'Добавьте картофель кубиками и тонко нашинкованную капусту.',
        'Обжарьте лук с морковью и добавьте за 10 минут до готовности.',
        'Посолите, добавьте лавровый лист и подавайте с хлебом.',
      ],
      diets: ['omnivore'],
      tags: ['onion', 'gluten'],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 240,
      batchFriendly: true,
      categoryLabel: 'Суп на 2–3 дня',
      proteinG: 24,
      carbsG: 46,
    },
    {
      id: 'ru-ln-borscht',
      slot: 'lunch',
      dish: 'Борщ домашний со сметаной',
      time: '45 мин',
      portions: '6 порций',
      image: '/images/dishes/ru-ln-borscht-v2.jpg',
      note: 'Любимый русский суп впрок — экономит и время, и деньги на обедах.',
      leftover: 'Отлично стоит 3 дня в холодильнике',
      requiredItemIds: ['ext_beet', 'cabbage', 'potato', 'onion_carrot', 'sourcream'],
      ingredients: [
        { itemId: 'ext_beet', name: 'Свёкла свежая', amountBase: '2 шт' },
        { itemId: 'cabbage', name: 'Капуста белокочанная', amountBase: '350 г' },
        { itemId: 'potato', name: 'Картофель', amountBase: '4 шт' },
        { itemId: 'onion_carrot', name: 'Морковь и лук', amountBase: '1 шт + 1 шт' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '2 ст. л.' },
      ],
      steps: [
        'Отварите нарезанный картофель и капусту в подсоленной воде 12 минут.',
        'Натрите свёклу и морковь, слегка потушите на сковороде с луком 7 минут.',
        'Переложите зажарку в кастрюлю и потомите под крышкой ещё 10 минут.',
        'Подавайте со сметаной и свежей зеленью.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['onion', 'lactose'],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 195,
      batchFriendly: true,
      categoryLabel: 'Суп впрок',
      proteinG: 12,
      carbsG: 44,
    },
    {
      id: 'ru-ln-pea-soup',
      slot: 'lunch',
      dish: 'Густой гороховый суп с картофелем',
      time: '40 мин',
      portions: '6 порций',
      image: '/images/dishes/ru-ln-pea-soup-v2.jpg',
      note: 'Очень сытный и бюджетный суп — много белка без мяса.',
      leftover: 'На 2–3 сытных обеда без доплаты',
      requiredItemIds: ['ext_peas', 'potato', 'onion_carrot', 'dill'],
      ingredients: [
        { itemId: 'ext_peas', name: 'Горох колотый жёлтый', amountBase: '250 г' },
        { itemId: 'potato', name: 'Картофель', amountBase: '4 шт' },
        { itemId: 'onion_carrot', name: 'Морковь', amountBase: '1 шт' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '2 веточки' },
      ],
      steps: [
        'Промойте горох, залейте 2 л воды и варите 25 минут до мягкости.',
        'Добавьте кубики картофеля и натёртую морковь, варите ещё 15 минут.',
        'Посолите, добавьте лавровый лист и укроп.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: [],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 120,
      batchFriendly: true,
      categoryLabel: 'Супервыгодно',
      proteinG: 18,
      carbsG: 56,
    },
    {
      id: 'ru-ln-ukha-pollock',
      slot: 'lunch',
      dish: 'Домашняя уха из минтая с картофелем',
      time: '30 мин',
      portions: '4–5 порций',
      image: '/images/dishes/ru-ln-ukha-pollock-v2.jpg',
      note: 'Лёгкий и наваристый рыбный суп на 2 дня.',
      leftover: 'Быстро разогревается на следующий обед',
      requiredItemIds: ['fish', 'potato', 'onion_carrot', 'dill'],
      ingredients: [
        { itemId: 'fish', name: 'Филе минтая', amountBase: '400 г' },
        { itemId: 'potato', name: 'Картофель', amountBase: '4 шт' },
        { itemId: 'onion_carrot', name: 'Морковь', amountBase: '1 шт' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '3 веточки' },
      ],
      steps: [
        'Отварите нарезанный картофель и морковь в 1,8 л подсоленной воды 12 минут.',
        'Добавьте кусочки минтая и лавровый лист, варите на тихом огне 10 минут.',
        'Посыпьте укропом и дайте настояться 5 минут.',
      ],
      diets: ['omnivore', 'pescatarian'],
      tags: ['fish'],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 225,
      batchFriendly: true,
      categoryLabel: 'Рыбный суп',
      proteinG: 26,
      carbsG: 34,
    },
    {
      id: 'ru-ln-lentil-soup',
      slot: 'lunch',
      dish: 'Крем-суп из красной чечевицы и моркови',
      time: '25 мин',
      portions: '4–5 порций',
      image: '/images/dishes/ru-ln-lentil-soup-v2.jpg',
      note: 'Быстрый растительный суп с нежным вкусом — без глютена и лактозы.',
      requiredItemIds: ['ext_lentils', 'onion_carrot', 'potato'],
      ingredients: [
        { itemId: 'ext_lentils', name: 'Чечевица красная', amountBase: '220 г' },
        { itemId: 'onion_carrot', name: 'Морковь', amountBase: '1 шт' },
        { itemId: 'potato', name: 'Картофель', amountBase: '2 шт' },
        { isPantry: true, name: 'Растительное масло', amountBase: '1 ст. л.' },
      ],
      steps: [
        'Промойте чечевицу, добавьте кубики картофеля и моркови, залейте водой.',
        'Варите 18–20 минут до полной мягкости овощей и чечевицы.',
        'Посолите, приправьте зеленью и при желании пробейте блендером.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: [],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 145,
      batchFriendly: true,
      categoryLabel: 'Растительный · 25 мин',
      proteinG: 19,
      carbsG: 54,
    },
    {
      id: 'ru-ln-chicken-pasta',
      slot: 'lunch',
      dish: 'Паста с курицей в сметанном соусе',
      time: '20 мин',
      portions: '4 порции',
      image: '/images/dishes/ru-ln-chicken-pasta-v2.jpg',
      note: 'Быстрый горячий обед — хорошо держит форму в контейнере.',
      leftover: 'Отлично на ссобойку завтра',
      requiredItemIds: ['chicken', 'pasta', 'onion_carrot', 'sourcream'],
      ingredients: [
        { itemId: 'chicken', name: 'Филе куриной грудки', amountBase: '400 г' },
        { itemId: 'pasta', name: 'Макароны перья', amountBase: '280 г' },
        { itemId: 'onion_carrot', name: 'Лук репчатый', amountBase: '1 шт' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '3 ст. л.' },
      ],
      steps: [
        'Отварите перья в подсоленной воде, оставив полкружки воды от варки.',
        'Обжарьте кусочки курицы с луком 7–8 минут до золотистости.',
        'Вмешайте сметану с водой от пасты, прогрейте 2 минуты и соедините с макаронами.',
      ],
      diets: ['omnivore'],
      tags: ['gluten', 'lactose', 'onion'],
      equipmentSets: [['stove']],
      priceForTwo: 255,
      batchFriendly: true,
      categoryLabel: 'Хит на 20 мин',
      proteinG: 32,
      carbsG: 64,
    },
    {
      id: 'ru-ln-cabbage-stew',
      slot: 'lunch',
      dish: 'Тушёная капуста с картофелем и морковью',
      time: '30 мин',
      portions: '4–5 порций',
      image: '/images/dishes/ru-ln-cabbage-stew-v2.jpg',
      note: 'Настоящее домашнее блюдо из доступных сезонных овощей.',
      leftover: 'Разогревается за 2 минуты — идеально впрок',
      requiredItemIds: ['cabbage', 'potato', 'onion_carrot', 'dill'],
      ingredients: [
        { itemId: 'cabbage', name: 'Капуста белокочанная', amountBase: '600 г' },
        { itemId: 'potato', name: 'Картофель', amountBase: '400 г' },
        { itemId: 'onion_carrot', name: 'Морковь', amountBase: '1 шт' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '2 веточки' },
        { isPantry: true, name: 'Растительное масло', amountBase: '2 ст. л.' },
      ],
      steps: [
        'Нашинкуйте капусту, натрите морковь и нарежьте картофель кубиками.',
        'Обжарьте морковь с капустой 7 минут, добавьте картофель и полстакана воды.',
        'Тушите под крышкой 20 минут до мягкости, посолите и посыпьте укропом.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: [],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 110,
      batchFriendly: true,
      categoryLabel: 'Впрок · бюджет',
      proteinG: 6,
      carbsG: 42,
    },
    {
      id: 'ru-ln-buckwheat-liver',
      slot: 'lunch',
      dish: 'Гречка с куриной печенью и луком',
      time: '25 мин',
      portions: '4 порции',
      image: '/images/dishes/ru-ln-buckwheat-liver-v2.jpg',
      note: 'Сытно, полезно и заметно дешевле филе — выручает при скромном бюджете.',
      leftover: 'Отлично хранится 2 дня',
      requiredItemIds: ['ext_liver', 'buckwheat', 'onion_carrot', 'sourcream'],
      ingredients: [
        { itemId: 'ext_liver', name: 'Печень куриная', amountBase: '450 г' },
        { itemId: 'buckwheat', name: 'Гречка ядрица', amountBase: '220 г' },
        { itemId: 'onion_carrot', name: 'Лук репчатый', amountBase: '1 шт' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '2 ст. л.' },
      ],
      steps: [
        'Отварите гречку 1:2 на тихом огне 15 минут.',
        'Обжарьте лук до прозрачности, добавьте печень и готовьте 8–10 минут.',
        'Добавьте ложку сметаны, соль и прогрейте 2 минуты. Подайте с гречкой.',
      ],
      diets: ['omnivore'],
      tags: ['onion', 'lactose'],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 185,
      batchFriendly: true,
      categoryLabel: 'Максимум пользы',
      proteinG: 30,
      carbsG: 52,
    },
    {
      id: 'ru-ln-potato-chicken-tray',
      slot: 'lunch',
      dish: 'Запечённый картофель с курицей и салатом',
      time: '30 мин',
      portions: '4 порции',
      image: '/images/dishes/ru-ln-potato-chicken-tray-v2.jpg',
      note: 'Один противень — минимум мытья посуды и обед на два дня.',
      requiredItemIds: ['chicken', 'potato', 'cucumber_tomato', 'dill'],
      ingredients: [
        { itemId: 'chicken', name: 'Филе куриное', amountBase: '450 г' },
        { itemId: 'potato', name: 'Картофель', amountBase: '600 г' },
        { itemId: 'cucumber_tomato', name: 'Огурцы и черри', amountBase: '250 г' },
        { itemId: 'dill', name: 'Укроп', amountBase: '2 веточки' },
      ],
      steps: [
        'Нарежьте картофель дольками, сбрызните маслом, посолите и запекайте 15 минут (190 °C).',
        'Добавьте кусочки курицы рядом и готовьте ещё 15 минут.',
        'Подайте со свежими овощами и укропом.',
      ],
      diets: ['omnivore'],
      tags: [],
      equipmentSets: [['oven'], ['airfryer']],
      priceForTwo: 265,
      batchFriendly: true,
      categoryLabel: 'Без глютена · духовка',
      proteinG: 34,
      carbsG: 48,
    },
    {
      id: 'ru-ln-lean-shchi',
      slot: 'lunch',
      dish: 'Постные щи с капустой и картофелем',
      time: '30 мин',
      portions: '5–6 порций',
      image: '/images/dishes/ru-ln-lean-shchi-v2.jpg',
      note: 'Лёгкий и очень дешёвый русский суп — выручает в любой день.',
      requiredItemIds: ['cabbage', 'potato', 'onion_carrot', 'dill'],
      ingredients: [
        { itemId: 'cabbage', name: 'Капуста белокочанная', amountBase: '500 г' },
        { itemId: 'potato', name: 'Картофель', amountBase: '4 шт' },
        { itemId: 'onion_carrot', name: 'Морковь', amountBase: '1 шт' },
        { itemId: 'dill', name: 'Укроп и петрушка', amountBase: '2 веточки' },
      ],
      steps: [
        'Вскипятите 2 л воды, добавьте кубики картофеля и варите 10 минут.',
        'Положите нашинкованную капусту и натёртую морковь, варите ещё 15 минут.',
        'Посолите, добавьте лавровый лист и укроп.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: [],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 95,
      batchFriendly: true,
      categoryLabel: 'Суп · ультрабюджет',
      proteinG: 5,
      carbsG: 32,
    },
    {
      id: 'ru-ln-salmon-soup',
      slot: 'lunch',
      dish: 'Уха из красной рыбы с картофелем и укропом',
      time: '30 мин',
      portions: '4–5 порций',
      image: '/images/dishes/ru-ln-salmon-soup-v2.jpg',
      note: 'Наваристый суп с лососем или форелью: легко усваивается и богат омега-3.',
      requiredItemIds: ['ext_salmon', 'potato', 'onion_carrot', 'dill'],
      ingredients: [
        { itemId: 'ext_salmon', name: 'Красная рыба (филе лосося / форели)', amountBase: '350 г' },
        { itemId: 'potato', name: 'Картофель', amountBase: '4 шт' },
        { itemId: 'onion_carrot', name: 'Морковь и лук', amountBase: '2 шт' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '3 веточки' },
      ],
      steps: [
        'Вскипятите 1,8 л воды, добавьте кубики картофеля, морковь и лук, варите 12 минут.',
        'Опустите крупные кусочки красной рыбы и томите на слабом огне ещё 10 минут.',
        'Посолите, добавьте лавровый лист и щедро посыпьте укропом.',
      ],
      diets: ['omnivore', 'pescatarian'],
      tags: ['fish'],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 520,
      batchFriendly: true,
      categoryLabel: 'Омега-3 · суп',
      proteinG: 26,
      carbsG: 24,
      tier: 'comfort',
      omega3: true,
      priceCategory: 'premium',
    },
    {
      id: 'ru-ln-chicken-noodle',
      slot: 'lunch',
      dish: 'Куриная лапша домашняя с укропом',
      time: '30 мин',
      portions: '4–5 порций',
      image: '/images/dishes/ru-ln-chicken-noodle-v2.jpg',
      note: 'Лёгкий ароматный бульон с курицей и вермишелью — нравится всей семье.',
      leftover: 'Удобно разогреть или взять в термосе',
      requiredItemIds: ['chicken', 'pasta', 'onion_carrot', 'dill'],
      ingredients: [
        { itemId: 'chicken', name: 'Филе куриной грудки или бедро', amountBase: '350 г' },
        { itemId: 'pasta', name: 'Макароны или лапша', amountBase: '160 г' },
        { itemId: 'onion_carrot', name: 'Морковь и лук', amountBase: '1 шт + 1 шт' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '2 веточки' },
      ],
      steps: [
        'Сварите курицу в 1,8 л воды 15 минут, снимите пену.',
        'Добавьте нарезанные морковь и лук, варите 7 минут.',
        'Всыпьте макароны, варите ещё 7 минут до готовности и посыпьте укропом.',
      ],
      diets: ['omnivore'],
      tags: ['gluten', 'onion'],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 225,
      batchFriendly: true,
      categoryLabel: 'Лёгкий суп · 30 мин',
      proteinG: 25,
      carbsG: 38,
      isFarmerFresh: true,
      priceCategory: 'farmer',
    },
    {
      id: 'ru-ln-chicken-buckwheat',
      slot: 'lunch',
      dish: 'Куриная грудка с гречкой и томатами',
      time: '25 мин',
      portions: '4 порции',
      image: '/images/dishes/ru-ln-chicken-buckwheat-v2.jpg',
      note: 'Чистый белок, медленные углеводы и свежие овощи — идеален на ссобойку.',
      leftover: 'Хорошо держит вкус 2 дня в контейнере',
      requiredItemIds: ['chicken', 'buckwheat', 'cucumber_tomato', 'dill'],
      ingredients: [
        { itemId: 'chicken', name: 'Филе куриной грудки', amountBase: '450 г' },
        { itemId: 'buckwheat', name: 'Гречка ядрица', amountBase: '220 г' },
        { itemId: 'cucumber_tomato', name: 'Помидоры и огурцы', amountBase: '250 г' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '2 веточки' },
      ],
      steps: [
        'Отварите гречку 1:2 на тихом огне 15 минут.',
        'Нарежьте грудку полосками и обжарьте на сковороде с солью по 4 минуты с каждой стороны.',
        'Подайте с нарезанными томатами, огурцами и укропом.',
      ],
      diets: ['omnivore'],
      tags: [],
      equipmentSets: [['stove'], ['grill_pan']],
      priceForTwo: 260,
      batchFriendly: true,
      categoryLabel: 'Белок и гречка',
      proteinG: 36,
      carbsG: 48,
      isFarmerFresh: true,
      priceCategory: 'farmer',
    },
    {
      id: 'ru-ln-vinaigrette',
      slot: 'lunch',
      dish: 'Домашний винегрет со свёклой и картофелем',
      time: '30 мин',
      portions: '4–5 порций',
      image: '/images/dishes/ru-sl-vinaigrette-v2.jpg',
      note: 'Сытный овощной салат из сезонных корнеплодов — вкусно и холодный, и с собой.',
      leftover: 'Отлично стоит в холодильнике 2–3 дня',
      requiredItemIds: ['ext_beet', 'potato', 'onion_carrot', 'dill'],
      ingredients: [
        { itemId: 'ext_beet', name: 'Свёкла свежая', amountBase: '350 г' },
        { itemId: 'potato', name: 'Картофель', amountBase: '350 г' },
        { itemId: 'onion_carrot', name: 'Морковь и лук', amountBase: '2 шт' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '2 веточки' },
        { isPantry: true, name: 'Растительное масло', amountBase: '2 ст. л.' },
      ],
      steps: [
        'Отварите свёклу, картофель и морковь в кожуре или кубиками до мягкости и остудите.',
        'Нарежьте овощи небольшими кубиками, добавьте мелко рубленый лук и зелень.',
        'Заправьте ароматным растительным маслом и посолите.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: ['onion'],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 115,
      batchFriendly: true,
      categoryLabel: 'Салат · клетчатка',
      proteinG: 5,
      carbsG: 34,
      category: 'salad',
      priceCategory: 'budget',
    },
    {
      id: 'ru-sl-veg-mix',
      slot: 'lunch',
      dish: 'Свежий салат из огурцов, помидоров и укропа',
      time: '7 мин',
      portions: '2–3 порции',
      image: '/images/dishes/ru-sl-veg-mix-v2.jpg',
      note: 'Лёгкий витаминный салат без плиты — добавляет свежести в любой обед.',
      requiredItemIds: ['cucumber_tomato', 'dill'],
      ingredients: [
        { itemId: 'cucumber_tomato', name: 'Огурцы и помидоры черри', amountBase: '350 г' },
        { itemId: 'dill', name: 'Укроп и петрушка', amountBase: '3 веточки' },
        { isPantry: true, name: 'Растительное масло', amountBase: '1 ст. л.' },
      ],
      steps: [
        'Крупно нарежьте огурцы и помидоры черри.',
        'Порубите укроп и петрушку, заправьте растительным маслом и щепоткой соли.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: [],
      equipmentSets: [],
      priceForTwo: 115,
      batchFriendly: false,
      categoryLabel: 'Свежий салат · 7 мин',
      proteinG: 3,
      carbsG: 12,
      category: 'salad',
      priceCategory: 'budget',
    },
    {
      id: 'ru-sl-chicken-warm',
      slot: 'lunch',
      dish: 'Тёплый фермерский салат с куриной печенью и томатами',
      time: '18 мин',
      portions: '2–3 порции',
      image: '/images/dishes/ru-sl-chicken-warm-v2.jpg',
      note: 'Богатый железом и белком салат из фермерской печени со свежими томатами и зеленью.',
      requiredItemIds: ['ext_liver', 'cucumber_tomato', 'dill'],
      ingredients: [
        { itemId: 'ext_liver', name: 'Печень куриная охлаждённая', amountBase: '300 г' },
        { itemId: 'cucumber_tomato', name: 'Помидоры черри и огурцы', amountBase: '300 г' },
        { itemId: 'dill', name: 'Укроп и петрушка', amountBase: '3 веточки' },
        { isPantry: true, name: 'Растительное масло', amountBase: '1 ст. л.' },
      ],
      steps: [
        'Обсушите печень и обжарьте на среднем огне по 3–4 минуты с каждой стороны до готовности.',
        'Выложите на тарелку нарезанные черри, огурцы и зелень.',
        'Добавьте сверху тёплую печень, сбрызните маслом и слегка посолите.',
      ],
      diets: ['omnivore'],
      tags: [],
      equipmentSets: [['stove'], ['grill_pan']],
      priceForTwo: 245,
      batchFriendly: false,
      categoryLabel: 'Фермерский салат · железо',
      proteinG: 26,
      carbsG: 14,
      category: 'salad',
      priceCategory: 'farmer',
      isFarmerFresh: true,
    },
    {
      id: 'ru-ln-potato-soup-egg',
      slot: 'lunch',
      dish: 'Сытный картофельный суп с яйцом и зеленью',
      time: '25 мин',
      portions: '4 порции',
      image: '/images/dishes/ru-ln-potato-soup-egg-v2.jpg',
      note: 'Лёгкий и очень недорогой домашний суп — спасает бюджет и быстро готовится.',
      leftover: 'Удобно сварить кастрюлю сразу на 2 дня',
      requiredItemIds: ['potato', 'onion_carrot', 'eggs', 'dill'],
      ingredients: [
        { itemId: 'potato', name: 'Картофель', amountBase: '500 г' },
        { itemId: 'onion_carrot', name: 'Лук и морковь', amountBase: '2 шт' },
        { itemId: 'eggs', name: 'Яйца куриные С1', amountBase: '2 шт' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '3 веточки' },
        { isPantry: true, name: 'Лавровый лист и соль', amountBase: 'по вкусу' },
      ],
      steps: [
        'Нарежьте картофель кубиками и поставьте вариться в 1,5 л подсоленной воды.',
        'Морковь и лук слегка пассеруйте на ложке масла и добавьте в суп.',
        'За 3 минуты до готовности влейте тонкой струйкой взбитые яйца, помешивая.',
        'Посыпьте рубленым укропом и дайте настояться 5 минут.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['eggs', 'onion'],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 95,
      batchFriendly: true,
      categoryLabel: 'Бюджет · суп',
      proteinG: 10,
      carbsG: 36,
      tier: 'budget',
      priceCategory: 'budget',
    },
    {
      id: 'ru-ln-chicken-stew-veg',
      slot: 'lunch',
      dish: 'Тушёная курица с картофелем и морковью',
      time: '35 мин',
      portions: '4 порции',
      image: '/images/dishes/ru-ln-chicken-stew-veg-v2.jpg',
      note: 'Сытное жаркое в одной кастрюле — мясо пропитывается овощным соусом и сметаной.',
      leftover: 'На следующий день становится ещё ароматнее',
      requiredItemIds: ['chicken', 'potato', 'onion_carrot', 'sourcream', 'dill'],
      ingredients: [
        { itemId: 'chicken', name: 'Филе куриной грудки', amountBase: '450 г' },
        { itemId: 'potato', name: 'Картофель', amountBase: '550 г' },
        { itemId: 'onion_carrot', name: 'Морковь и лук', amountBase: '2 шт' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '2 ст. л.' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '2 веточки' },
      ],
      steps: [
        'Нарежьте курицу крупными кусочками и обжарьте с луком и морковью 5 минут.',
        'Добавьте крупный картофель, стакан горячей воды и тушите под крышкой 20 минут.',
        'Вмешайте сметану, посолите, потомите ещё 5 минут и посыпьте укропом.',
      ],
      diets: ['omnivore'],
      tags: ['lactose', 'onion'],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 235,
      batchFriendly: true,
      categoryLabel: 'Комфорт · жаркое',
      proteinG: 29,
      carbsG: 38,
      tier: 'budget',
      priceCategory: 'mid',
      isFarmerFresh: true,
    },
    {
      id: 'ru-ln-buckwheat-cutlets',
      slot: 'lunch',
      dish: 'Гречаники — румяные котлеты с гречкой',
      time: '30 мин',
      portions: '4 порции',
      image: '/images/dishes/ru-ln-buckwheat-cutlets-v2.jpg',
      note: 'Хитовый рецепт для экономии — фарш плюс гречка дают вдвое больше сытных порций.',
      leftover: 'Удобно брать с собой и разогревать на обед',
      requiredItemIds: ['mince', 'buckwheat', 'eggs', 'onion_carrot', 'sourcream'],
      ingredients: [
        { itemId: 'mince', name: 'Фарш домашний', amountBase: '350 г' },
        { itemId: 'buckwheat', name: 'Гречка отварная', amountBase: '200 г' },
        { itemId: 'eggs', name: 'Яйцо куриное С1', amountBase: '1 шт' },
        { itemId: 'onion_carrot', name: 'Лук репчатый', amountBase: '1 шт' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '2 ст. л.' },
      ],
      steps: [
        'Отварите гречку до готовности и слегка остудите.',
        'Смешайте фарш, гречку, яйцо, мелко рубленый лук, соль и перец.',
        'Сформируйте котлеты и обжарьте по 4–5 минут с каждой стороны до корочки.',
        'Подавайте со сметаной и свежей зеленью.',
      ],
      diets: ['omnivore'],
      tags: ['eggs', 'onion', 'lactose'],
      equipmentSets: [['stove'], ['oven']],
      priceForTwo: 210,
      batchFriendly: true,
      categoryLabel: 'Бюджет · впрок',
      proteinG: 25,
      carbsG: 32,
      tier: 'budget',
      priceCategory: 'budget',
    },
    {
      id: 'ru-ln-creamy-chicken-rice',
      slot: 'lunch',
      dish: 'Курица в сливочно-сметанном соусе с рисом',
      time: '25 мин',
      portions: '3–4 порции',
      image: '/images/dishes/ru-ln-creamy-chicken-rice-v2.jpg',
      note: 'Нежное комфортное блюдо — сочная курица в бархатистом соусе и рассыпчатый рис.',
      leftover: 'Прекрасно разогревается в контейнере на следующий день',
      requiredItemIds: ['chicken', 'ext_rice', 'sourcream', 'onion_carrot', 'dill'],
      ingredients: [
        { itemId: 'chicken', name: 'Филе куриной грудки', amountBase: '450 г' },
        { itemId: 'ext_rice', name: 'Рис круглозёрный или длинный', amountBase: '240 г' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '4 ст. л.' },
        { itemId: 'onion_carrot', name: 'Лук репчатый', amountBase: '1 шт' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '2 веточки' },
      ],
      steps: [
        'Поставьте вариться промытый рис в подсоленной воде (около 15 минут).',
        'Нарежьте курицу небольшими кусочками и обжарьте с луком до румяности.',
        'Добавьте сметану, полстакана воды, соль и перец — тушите 10 минут под крышкой.',
        'Выложите соус на горячий рис и посыпьте укропом.',
      ],
      diets: ['omnivore'],
      tags: ['lactose', 'onion'],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 265,
      batchFriendly: true,
      categoryLabel: 'Комфорт · белок',
      proteinG: 34,
      carbsG: 46,
      tier: 'comfort',
      isFarmerFresh: true,
      priceCategory: 'mid',
    },
    {
      id: 'ru-sl-cucumber-sourcream',
      slot: 'lunch',
      dish: 'Салат из огурцов со сметаной, яйцом и укропом',
      time: '12 мин',
      portions: '2–3 порции',
      image: '/images/dishes/ru-sl-cucumber-sourcream-v2.jpg',
      note: 'Нежный классический салат — сытнее обычных овощей за счёт яйца и сметаны.',
      requiredItemIds: ['cucumber_tomato', 'eggs', 'sourcream', 'dill'],
      ingredients: [
        { itemId: 'cucumber_tomato', name: 'Огурцы свежие', amountBase: '300 г' },
        { itemId: 'eggs', name: 'Яйца куриные С1', amountBase: '2 шт' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '2 ст. л.' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '3 веточки' },
      ],
      steps: [
        'Отварите яйца вкрутую (8 минут), остудите и нарежьте дольками.',
        'Нарежьте огурцы тонкими кружочками и порубите укроп.',
        'Заправьте сметаной, посолите и поперчите перед подачей.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['eggs', 'lactose'],
      equipmentSets: [['stove']],
      priceForTwo: 125,
      batchFriendly: false,
      categoryLabel: 'Салат · белок',
      proteinG: 10,
      carbsG: 8,
      category: 'salad',
      priceCategory: 'budget',
    },
    {
      id: 'ru-sl-cabbage-egg',
      slot: 'lunch',
      dish: 'Хрустящий салат с капустой, яйцом и сметаной',
      time: '12 мин',
      portions: '3 порции',
      image: '/images/dishes/ru-sl-cabbage-egg-v2.jpg',
      note: 'Очень выгодный и свежий салат с мягкой сметанной заправкой и зеленью.',
      requiredItemIds: ['cabbage', 'eggs', 'sourcream', 'dill'],
      ingredients: [
        { itemId: 'cabbage', name: 'Капуста белокочанная', amountBase: '300 г' },
        { itemId: 'eggs', name: 'Яйца куриные С1', amountBase: '2 шт' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '2 ст. л.' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '2 веточки' },
      ],
      steps: [
        'Тонко нашинкуйте капусту и слегка помните с щепоткой соли.',
        'Отварите яйца вкрутую, остудите и крупно нарежьте.',
        'Соедините с капустой, зеленью и заправьте сметаной.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['eggs', 'lactose'],
      equipmentSets: [['stove']],
      priceForTwo: 105,
      batchFriendly: false,
      categoryLabel: 'Салат · бюджет',
      proteinG: 9,
      carbsG: 12,
      category: 'salad',
      priceCategory: 'budget',
    },
  ],

  dinner: [
    {
      id: 'ru-dn-cutlets-buckwheat',
      slot: 'dinner',
      dish: 'Котлеты с гречкой и свежим салатом',
      time: '25 мин',
      portions: '4–6 порций',
      image: '/images/dishes/ru-dn-cutlets-buckwheat-v2.jpg',
      note: 'Классический сытный ужин — сразу закладываем порцию на завтра.',
      leftover: '2 котлеты и гречка — в контейнер на завтра',
      requiredItemIds: ['mince', 'buckwheat', 'eggs', 'onion_carrot', 'cucumber_tomato'],
      ingredients: [
        { itemId: 'mince', name: 'Фарш домашний', amountBase: '400 г' },
        { itemId: 'buckwheat', name: 'Гречка ядрица', amountBase: '200 г' },
        { itemId: 'eggs', name: 'Яйцо куриное', amountBase: '1 шт' },
        { itemId: 'onion_carrot', name: 'Лук репчатый', amountBase: '1 шт' },
        { itemId: 'cucumber_tomato', name: 'Огурцы и черри', amountBase: '250 г' },
      ],
      steps: [
        'Промойте гречку, залейте водой 1:2, посолите и варите 15 минут.',
        'Смешайте фарш с луком, яйцом и солью. Сформируйте 6–8 котлет.',
        'Обжарьте по 4 минуты с каждой стороны и дотушите 5 минут под крышкой.',
        'Подайте со свежим салатом.',
      ],
      diets: ['omnivore'],
      tags: ['pork', 'red_meat', 'eggs', 'onion'],
      equipmentSets: [['stove']],
      priceForTwo: 295,
      batchFriendly: true,
      categoryLabel: 'Хит на 2 дня',
      proteinG: 29,
      carbsG: 52,
    },
    {
      id: 'ru-dn-chicken-cutlets',
      slot: 'dinner',
      dish: 'Куриные котлеты с пюре и огурцом',
      time: '30 мин',
      portions: '4–6 порций',
      image: '/images/dishes/ru-dn-chicken-cutlets-v2.jpg',
      note: 'Нежнее и дешевле свинины — нравится и взрослым, и детям.',
      leftover: 'Легко брать на работу в контейнере',
      requiredItemIds: ['chicken', 'potato', 'cucumber_tomato', 'dill'],
      ingredients: [
        { itemId: 'chicken', name: 'Фарш из курицы', amountBase: '450 г' },
        { itemId: 'potato', name: 'Картофель', amountBase: '600 г' },
        { itemId: 'cucumber_tomato', name: 'Огурец свежий', amountBase: '2 шт' },
        { itemId: 'dill', name: 'Укроп', amountBase: '2 веточки' },
      ],
      steps: [
        'Отварите картофель до мягкости и разомните с ложкой отвара.',
        'Сформируйте котлеты из куриного фарша и обжарьте по 4–5 минут с каждой стороны.',
        'Подайте с нарезанным огурцом и укропом.',
      ],
      diets: ['omnivore'],
      tags: [],
      equipmentSets: [['stove'], ['steamer']],
      priceForTwo: 245,
      batchFriendly: true,
      categoryLabel: 'Без свинины',
      proteinG: 31,
      carbsG: 48,
    },
    {
      id: 'ru-dn-plov-chicken',
      slot: 'dinner',
      dish: 'Плов домашний с курицей и морковью',
      time: '40 мин',
      portions: '6 порций',
      image: '/images/dishes/ru-dn-plov-chicken-v2.jpg',
      note: 'Одна кастрюля на 2–3 ужина — ароматный и очень выгодный вариант.',
      leftover: 'На следующий день становится ещё рассыпчатее',
      requiredItemIds: ['chicken', 'ext_rice', 'onion_carrot'],
      ingredients: [
        { itemId: 'chicken', name: 'Курица (бедро или филе)', amountBase: '500 г' },
        { itemId: 'ext_rice', name: 'Рис длиннозёрный', amountBase: '300 г' },
        { itemId: 'onion_carrot', name: 'Морковь и лук', amountBase: '3 шт' },
      ],
      steps: [
        'Обжарьте кусочки курицы с морковью соломкой и луком 10 минут.',
        'Всыпьте промытый рис, залейте водой на 1,5 см выше крупы и посолите.',
        'Томите под крышкой на самом тихом огне 20 минут, не перемешивая.',
      ],
      diets: ['omnivore'],
      tags: ['onion'],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 240,
      batchFriendly: true,
      categoryLabel: 'Впрок на 3 дня',
      proteinG: 28,
      carbsG: 66,
    },
    {
      id: 'ru-dn-fish-potato',
      slot: 'dinner',
      dish: 'Запечённый минтай с картофелем и зеленью',
      time: '30 мин',
      portions: '4 порции',
      image: '/images/dishes/ru-dn-fish-potato-v2.jpg',
      note: 'Лёгкий ужин на одном противне — минимум посуды вечером.',
      leftover: 'Хорошо переносится в контейнере',
      requiredItemIds: ['fish', 'potato', 'dill'],
      ingredients: [
        { itemId: 'fish', name: 'Филе минтая', amountBase: '500 г' },
        { itemId: 'potato', name: 'Картофель', amountBase: '650 г' },
        { isPantry: true, name: 'Растительное масло', amountBase: '2 ст. л.' },
        { itemId: 'dill', name: 'Укроп и петрушка', amountBase: '2 веточки' },
      ],
      steps: [
        'Нарежьте картофель дольками, смешайте с маслом и солью, запекайте 15 минут при 190 °C.',
        'Выложите филе минтая рядом и готовьте ещё 15 минут.',
        'Посыпьте свежим укропом.',
      ],
      diets: ['omnivore', 'pescatarian'],
      tags: ['fish'],
      equipmentSets: [['oven'], ['airfryer']],
      priceForTwo: 270,
      batchFriendly: true,
      categoryLabel: 'Лёгкий ужин · духовка',
      proteinG: 30,
      carbsG: 46,
    },
    {
      id: 'ru-dn-chicken-drumsticks',
      slot: 'dinner',
      dish: 'Запечённая куриная голень с картошкой',
      time: '40 мин',
      portions: '4–5 порций',
      image: '/images/dishes/ru-dn-chicken-drumsticks-v2.jpg',
      note: 'Один из самых бюджетных мясных ужинов: поставил в духовку и готово.',
      requiredItemIds: ['ext_drumsticks', 'potato'],
      ingredients: [
        { itemId: 'ext_drumsticks', name: 'Голень куриная', amountBase: '700 г' },
        { itemId: 'potato', name: 'Картофель', amountBase: '700 г' },
        { isPantry: true, name: 'Растительное масло', amountBase: '1 ст. л.' },
        { isPantry: true, name: 'Соль и паприка', amountBase: 'по вкусу' },
      ],
      steps: [
        'Перемешайте картофель и голени с маслом, солью и паприкой.',
        'Выложите на противень и запекайте 35–40 минут при 190 °C до румяной корочки.',
      ],
      diets: ['omnivore'],
      tags: [],
      equipmentSets: [['oven'], ['airfryer']],
      priceForTwo: 205,
      batchFriendly: true,
      categoryLabel: 'Хит экономии · духовка',
      proteinG: 29,
      carbsG: 48,
    },
    {
      id: 'ru-dn-pasta-navy',
      slot: 'dinner',
      dish: 'Макароны по-флотски с фаршем',
      time: '20 мин',
      portions: '4 порции',
      image: '/images/dishes/ru-dn-pasta-navy-v2.jpg',
      note: 'Знакомый с детства быстрый ужин сразу на пару дней.',
      requiredItemIds: ['pasta', 'mince', 'onion_carrot'],
      ingredients: [
        { itemId: 'pasta', name: 'Макароны перья или рожки', amountBase: '300 г' },
        { itemId: 'mince', name: 'Фарш домашний', amountBase: '350 г' },
        { itemId: 'onion_carrot', name: 'Лук репчатый', amountBase: '1 шт' },
      ],
      steps: [
        'Отварите макароны в подсоленной воде.',
        'Обжарьте лук и фарш до рассыпчатости и румяности (10 минут).',
        'Соедините с макаронами и прогрейте вместе 2 минуты.',
      ],
      diets: ['omnivore'],
      tags: ['gluten', 'pork', 'red_meat', 'onion'],
      equipmentSets: [['stove']],
      priceForTwo: 235,
      batchFriendly: true,
      categoryLabel: 'Классика за 20 мин',
      proteinG: 27,
      carbsG: 68,
    },
    {
      id: 'ru-dn-pasta-onion',
      slot: 'dinner',
      dish: 'Сытная паста с жареным луком и сметаной',
      time: '20 мин',
      portions: '4 порции',
      image: '/images/dishes/ru-dn-pasta-onion-v2.jpg',
      note: 'Максимально бюджетный ужин из того, что всегда под рукой.',
      requiredItemIds: ['pasta', 'onion_carrot', 'sourcream', 'dill'],
      ingredients: [
        { itemId: 'pasta', name: 'Макароны перья', amountBase: '250 г' },
        { itemId: 'onion_carrot', name: 'Лук репчатый', amountBase: '1 шт' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '3 ст. л.' },
        { itemId: 'dill', name: 'Свежая зелень', amountBase: '2 веточки' },
      ],
      steps: [
        'Отварите макароны в подсоленной воде.',
        'Обжарьте лук до золотистости, вмешайте сметану и ложку воды от пасты.',
        'Соедините с макаронами и посыпьте зеленью.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['gluten', 'onion', 'lactose'],
      equipmentSets: [['stove']],
      priceForTwo: 120,
      batchFriendly: true,
      categoryLabel: 'Бюджетный ужин',
      proteinG: 11,
      carbsG: 72,
    },
    {
      id: 'ru-dn-fried-potato',
      slot: 'dinner',
      dish: 'Домашняя жареная картошка с укропом',
      time: '25 мин',
      portions: '3–4 порции',
      image: '/images/dishes/ru-dn-fried-potato-v2.jpg',
      note: 'Простое русское блюдо без лишних трат — вкусно с любым салатом.',
      requiredItemIds: ['potato', 'dill'],
      ingredients: [
        { itemId: 'potato', name: 'Картофель', amountBase: '700 г' },
        { isPantry: true, name: 'Растительное масло', amountBase: '2 ст. л.' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '3 веточки' },
        { isPantry: true, name: 'Соль', amountBase: 'по вкусу' },
      ],
      steps: [
        'Нарежьте картофель соломкой или тонкими ломтиками и обсушите.',
        'Жарьте на хорошо разогретом масле 15–18 минут, переворачивая 3 раза.',
        'Посолите в конце и посыпьте свежим укропом.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: [],
      equipmentSets: [['stove']],
      priceForTwo: 80,
      batchFriendly: false,
      categoryLabel: 'Народный хит',
      proteinG: 5,
      carbsG: 56,
    },
    {
      id: 'ru-dn-bean-ragout',
      slot: 'dinner',
      dish: 'Тушёная фасоль с морковью и зеленью',
      time: '20 мин',
      portions: '4 порции',
      image: '/images/dishes/ru-dn-bean-ragout-v2.jpg',
      note: 'Сытный растительный ужин с белком — готовится быстрее мяса.',
      leftover: 'Удобно брать в контейнере с рисом или гречкой',
      requiredItemIds: ['ext_beans', 'onion_carrot', 'dill'],
      ingredients: [
        { itemId: 'ext_beans', name: 'Фасоль красная (банка)', amountBase: '400 г' },
        { itemId: 'onion_carrot', name: 'Морковь', amountBase: '1 шт' },
        { isPantry: true, name: 'Томатная паста', amountBase: '1 ст. л.' },
        { itemId: 'dill', name: 'Укроп и петрушка', amountBase: '2 веточки' },
      ],
      steps: [
        'Обжарьте натёртую морковь на ложке масла 5 минут.',
        'Добавьте фасоль, томатную пасту и 3 ст. л. воды, тушите 8 минут.',
        'Посолите и щедро посыпьте свежей зеленью.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: [],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 140,
      batchFriendly: true,
      categoryLabel: 'Растительный · белок',
      proteinG: 18,
      carbsG: 48,
    },
    {
      id: 'ru-dn-rice-chickpeas',
      slot: 'dinner',
      dish: 'Рис с нутом и свежими овощами',
      time: '20 мин',
      portions: '4 порции',
      image: '/images/dishes/ru-dn-rice-chickpeas-v2.jpg',
      note: 'Полезный сытный ужин без глютена и молочных продуктов.',
      requiredItemIds: ['ext_rice', 'ext_chickpeas', 'cucumber_tomato', 'dill'],
      ingredients: [
        { itemId: 'ext_rice', name: 'Рис круглозёрный', amountBase: '200 г' },
        { itemId: 'ext_chickpeas', name: 'Нут консервированный', amountBase: '250 г' },
        { itemId: 'cucumber_tomato', name: 'Огурцы и помидоры', amountBase: '250 г' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '2 веточки' },
      ],
      steps: [
        'Отварите рис в подсоленной воде 15 минут.',
        'Прогрейте нут на сковороде с каплей масла 3 минуты и смешайте с рисом.',
        'Подайте со свежими овощами и зеленью.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: [],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 175,
      batchFriendly: true,
      categoryLabel: 'Без глютена и лактозы',
      proteinG: 15,
      carbsG: 64,
    },
    {
      id: 'ru-dn-fish-rice',
      slot: 'dinner',
      dish: 'Рыба на сковороде с рисом и огурцами',
      time: '25 мин',
      portions: '4 порции',
      image: '/images/dishes/ru-dn-fish-rice-v2.jpg',
      note: 'Простой белковый ужин — отлично заходит и на следующий обед.',
      requiredItemIds: ['fish', 'ext_rice', 'cucumber_tomato', 'dill'],
      ingredients: [
        { itemId: 'fish', name: 'Филе минтая', amountBase: '450 г' },
        { itemId: 'ext_rice', name: 'Рис', amountBase: '220 г' },
        { itemId: 'cucumber_tomato', name: 'Огурец свежий', amountBase: '2 шт' },
        { itemId: 'dill', name: 'Укроп', amountBase: '2 веточки' },
      ],
      steps: [
        'Отварите рис до готовности.',
        'Обжарьте филе минтая по 4 минуты с каждой стороны со щепоткой соли.',
        'Подайте с рисом, огурцами и зеленью.',
      ],
      diets: ['omnivore', 'pescatarian'],
      tags: ['fish'],
      equipmentSets: [['stove'], ['grill_pan'], ['steamer']],
      priceForTwo: 265,
      batchFriendly: true,
      categoryLabel: 'Рыба · без глютена',
      proteinG: 31,
      carbsG: 54,
    },
    {
      id: 'ru-dn-varenyky',
      slot: 'dinner',
      dish: 'Вареники с картофелем и жареным луком',
      time: '15 мин',
      portions: '3–4 порции',
      image: '/images/dishes/ru-dn-varenyky-v2.jpg',
      note: 'Уютный русский ужин на скорую руку — когда нет сил стоять у плиты.',
      requiredItemIds: ['ext_varenyky', 'onion_carrot', 'sourcream'],
      ingredients: [
        { itemId: 'ext_varenyky', name: 'Вареники с картошкой', amountBase: '500 г' },
        { itemId: 'onion_carrot', name: 'Лук репчатый', amountBase: '1 шт' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '2 ст. л.' },
      ],
      steps: [
        'Отварите вареники в подсоленной воде 4–5 минут после всплытия.',
        'Обжарьте лук до золотистого цвета и полейте им вареники.',
        'Подавайте со сметаной.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['gluten', 'onion', 'lactose'],
      equipmentSets: [['stove'], ['steamer']],
      priceForTwo: 165,
      batchFriendly: false,
      categoryLabel: 'Уютно за 15 мин',
      proteinG: 10,
      carbsG: 66,
    },
    {
      id: 'ru-dn-salmon-rice',
      slot: 'dinner',
      dish: 'Красная рыба с рисом и свежим салатом',
      time: '25 мин',
      portions: '2–3 порции',
      image: '/images/dishes/ru-dn-salmon-rice-v2.jpg',
      note: 'Сытный ужин с качественным белком, омега-3 и витамином D — украшение хорошего бюджета.',
      requiredItemIds: ['ext_salmon', 'ext_rice', 'cucumber_tomato', 'dill'],
      ingredients: [
        { itemId: 'ext_salmon', name: 'Красная рыба (филе лосося / форели)', amountBase: '320 г' },
        { itemId: 'ext_rice', name: 'Рис круглозёрный', amountBase: '180 г' },
        { itemId: 'cucumber_tomato', name: 'Огурцы и помидоры', amountBase: '2 шт' },
        { itemId: 'dill', name: 'Укроп', amountBase: '2 веточки' },
      ],
      steps: [
        'Отварите рис до рассыпчатости в подсоленной воде (15–18 минут).',
        'Обжарьте филе красной рыбы на сковороде по 3–4 минуты с каждой стороны (или запеките 15 минут при 190 °C).',
        'Нарежьте свежие огурцы и помидоры, посыпьте укропом и подавайте рядом с рыбой и рисом.',
      ],
      diets: ['omnivore', 'pescatarian'],
      tags: ['fish'],
      equipmentSets: [['stove'], ['oven']],
      priceForTwo: 590,
      batchFriendly: false,
      categoryLabel: 'Омега-3 · ужин',
      proteinG: 32,
      carbsG: 38,
      tier: 'comfort',
      omega3: true,
      priceCategory: 'premium',
    },
    {
      id: 'ru-dn-pasta-bake',
      slot: 'dinner',
      dish: 'Макароны с курицей под сметанной заливкой',
      time: '25 мин',
      portions: '4 порции',
      image: '/images/dishes/ru-dn-pasta-bake-v2.jpg',
      note: 'Нежная запеканка или сковорода с курицей и сметаной — удобно на два вечера.',
      leftover: 'Разогревается за 3 минуты на следующий день',
      requiredItemIds: ['pasta', 'chicken', 'eggs', 'sourcream'],
      ingredients: [
        { itemId: 'pasta', name: 'Макароны перья', amountBase: '250 г' },
        { itemId: 'chicken', name: 'Филе куриной грудки', amountBase: '350 г' },
        { itemId: 'eggs', name: 'Яйцо куриное С1', amountBase: '1 шт' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '3 ст. л.' },
      ],
      steps: [
        'Отварите макароны до полуготовности и обжарьте нарезанную курицу 7 минут.',
        'Смешайте яйцо со сметаной и щепоткой соли.',
        'Соедините макароны с курицей, полейте заливкой и прогрейте под крышкой или в духовке 10 минут.',
      ],
      diets: ['omnivore'],
      tags: ['gluten', 'eggs', 'lactose'],
      equipmentSets: [['stove'], ['oven']],
      priceForTwo: 255,
      batchFriendly: true,
      categoryLabel: 'Сытный ужин',
      proteinG: 31,
      carbsG: 58,
      isFarmerFresh: true,
      priceCategory: 'farmer',
    },
    {
      id: 'ru-dn-chicken-sourcream',
      slot: 'dinner',
      dish: 'Тушёная курица в сметане с картофелем',
      time: '35 мин',
      portions: '4–5 порций',
      image: '/images/dishes/ru-dn-chicken-sourcream-v2.jpg',
      note: 'Домашняя классика без лишних усилий: нежная курица в сметанной подливке и отварной картофель.',
      leftover: 'Отлично стоит 2–3 дня в холодильнике',
      requiredItemIds: ['chicken', 'potato', 'sourcream', 'onion_carrot', 'dill'],
      ingredients: [
        { itemId: 'chicken', name: 'Куриное бедро или филе', amountBase: '450 г' },
        { itemId: 'potato', name: 'Картофель', amountBase: '600 г' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '3 ст. л.' },
        { itemId: 'onion_carrot', name: 'Лук и морковь', amountBase: '2 шт' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '2 веточки' },
      ],
      steps: [
        'Отварите очищенный картофель в подсоленной воде 20 минут.',
        'Обжарьте кусочки курицы с луком и морковью 8 минут, добавьте сметану и полстакана воды.',
        'Тушите под крышкой 12 минут и подавайте с картофелем и укропом.',
      ],
      diets: ['omnivore'],
      tags: ['lactose', 'onion'],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 265,
      batchFriendly: true,
      categoryLabel: 'Фермерский ужин',
      proteinG: 30,
      carbsG: 46,
      isFarmerFresh: true,
      priceCategory: 'farmer',
    },
    {
      id: 'ru-dn-fish-cutlets',
      slot: 'dinner',
      dish: 'Рыбные биточки из минтая с гречкой',
      time: '30 мин',
      portions: '4 порции',
      image: '/images/dishes/ru-dn-fish-cutlets-v2.jpg',
      note: 'Мягкие сочные биточки с гречкой — вкусная альтернатива обычной запечённой рыбе.',
      leftover: 'Подходят для контейнера на работу',
      requiredItemIds: ['fish', 'buckwheat', 'eggs', 'onion_carrot'],
      ingredients: [
        { itemId: 'fish', name: 'Филе минтая', amountBase: '450 г' },
        { itemId: 'buckwheat', name: 'Гречка ядрица', amountBase: '200 г' },
        { itemId: 'eggs', name: 'Яйцо куриное С1', amountBase: '1 шт' },
        { itemId: 'onion_carrot', name: 'Лук репчатый', amountBase: '1 шт' },
      ],
      steps: [
        'Отварите гречку 1:2 на тихом огне 15 минут.',
        'Мелко порубите филе минтая, смешайте с тёртым луком, яйцом, солью и ложкой муки.',
        'Обжарьте биточки по 4 минуты с каждой стороны и подавайте с гречкой.',
      ],
      diets: ['omnivore', 'pescatarian'],
      tags: ['fish', 'eggs', 'onion', 'gluten'],
      equipmentSets: [['stove'], ['steamer']],
      priceForTwo: 255,
      batchFriendly: true,
      categoryLabel: 'Рыба · без мяса',
      proteinG: 31,
      carbsG: 48,
      priceCategory: 'mid',
    },
    {
      id: 'ru-sl-coleslaw',
      slot: 'dinner',
      dish: 'Салат из свежей капусты с морковью и зеленью',
      time: '10 мин',
      portions: '3–4 порции',
      image: '/images/dishes/ru-sl-coleslaw-v2.jpg',
      note: 'Хрустящий витаминный салат на каждый день — минимум затрат и много клетчатки.',
      requiredItemIds: ['cabbage', 'onion_carrot', 'dill'],
      ingredients: [
        { itemId: 'cabbage', name: 'Капуста белокочанная', amountBase: '350 г' },
        { itemId: 'onion_carrot', name: 'Морковь свежая', amountBase: '1 шт' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '2 веточки' },
        { isPantry: true, name: 'Растительное масло', amountBase: '1 ст. л.' },
      ],
      steps: [
        'Тонко нашинкуйте капусту и разомните со щепоткой соли до мягкости.',
        'Натрите морковь, добавьте рубленый укроп и заправьте маслом.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: [],
      equipmentSets: [],
      priceForTwo: 75,
      batchFriendly: true,
      categoryLabel: 'Салат · витамин C',
      proteinG: 3,
      carbsG: 14,
      category: 'salad',
      priceCategory: 'budget',
    },
    {
      id: 'ru-sl-beet-curd',
      slot: 'dinner',
      dish: 'Салат из свёклы с творогом и сметаной',
      time: '25 мин',
      portions: '2–3 порции',
      image: '/images/dishes/ru-sl-beet-curd-v2.jpg',
      note: 'Лёгкий ужин или гарнирный салат с высоким содержанием кальция и клетчатки.',
      requiredItemIds: ['ext_beet', 'ext_tvorog', 'sourcream', 'dill'],
      ingredients: [
        { itemId: 'ext_beet', name: 'Свёкла свежая', amountBase: '300 г' },
        { itemId: 'ext_tvorog', name: 'Творог 5–9%', amountBase: '150 г' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '2 ст. л.' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '2 веточки' },
      ],
      steps: [
        'Отварите свёклу до мягкости, остудите и нарежьте кубиками или натрите.',
        'Соедините с рассыпчатым творогом, рубленым укропом и сметаной.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['lactose'],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 165,
      batchFriendly: false,
      categoryLabel: 'Салат · кальций',
      proteinG: 16,
      carbsG: 20,
      category: 'salad',
      priceCategory: 'mid',
      isFarmerFresh: true,
    },
    {
      id: 'ru-sl-fish-cherry',
      slot: 'dinner',
      dish: 'Салат с красной рыбой, огурцами и черри',
      time: '12 мин',
      portions: '2 порции',
      image: '/images/dishes/ru-sl-fish-cherry-v2.jpg',
      note: 'Лёгкий премиум-салат с красной рыбой, омега-3 и свежими овощами.',
      requiredItemIds: ['ext_salmon', 'cucumber_tomato', 'dill'],
      ingredients: [
        { itemId: 'ext_salmon', name: 'Красная рыба (филе лосося / форели)', amountBase: '180 г' },
        { itemId: 'cucumber_tomato', name: 'Огурцы и помидоры черри', amountBase: '300 г' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '3 веточки' },
        { isPantry: true, name: 'Растительное масло', amountBase: '1 ст. л.' },
      ],
      steps: [
        'Нарежьте красную рыбу тонкими ломтиками (или быстро обжарьте по 2 минуты с каждой стороны).',
        'Соедините с огурцами, половинками черри и укропом, сбрызните маслом.',
      ],
      diets: ['omnivore', 'pescatarian'],
      tags: ['fish'],
      equipmentSets: [],
      priceForTwo: 460,
      batchFriendly: false,
      categoryLabel: 'Салат · омега-3',
      proteinG: 26,
      carbsG: 10,
      tier: 'comfort',
      omega3: true,
      category: 'salad',
      priceCategory: 'premium',
    },
    {
      id: 'ru-sl-tuna-spinach',
      slot: 'dinner',
      dish: 'Салат со шпинатом, тунцом и брынзой',
      time: '10 мин',
      portions: '2 порции',
      image: '/images/dishes/ru-sl-tuna-spinach-v2.jpg',
      note: 'Белковый салат ресторанного уровня без варки: свежий шпинат, тунец, брынза и хрустящие овощи.',
      requiredItemIds: ['ext_tuna', 'ext_spinach', 'ext_bryndza', 'cucumber_tomato'],
      ingredients: [
        { itemId: 'ext_tuna', name: 'Тунец в собственном соку', amountBase: '185 г' },
        { itemId: 'ext_spinach', name: 'Шпинат свежий или зелень салатная', amountBase: '120 г' },
        { itemId: 'ext_bryndza', name: 'Брынза или фета', amountBase: '100 г' },
        { itemId: 'cucumber_tomato', name: 'Огурцы и помидоры черри', amountBase: '250 г' },
      ],
      steps: [
        'Выложите листья шпината в миску, добавьте нарезанные огурцы и помидоры черри.',
        'Слейте сок с тунца, выложите рыбу и кубики брынзы сверху.',
        'Аккуратно перемешайте и сбрызните ложкой растительного масла.',
      ],
      diets: ['omnivore', 'pescatarian'],
      tags: ['fish', 'lactose'],
      equipmentSets: [],
      priceForTwo: 390,
      batchFriendly: false,
      categoryLabel: 'Салат · белок + зелень',
      proteinG: 28,
      carbsG: 12,
      tier: 'comfort',
      omega3: true,
      category: 'salad',
      priceCategory: 'premium',
    },
    {
      id: 'ru-dn-potato-casserole',
      slot: 'dinner',
      dish: 'Картофельная запеканка с фаршем и сметаной',
      time: '45 мин',
      portions: '4–5 порций',
      image: '/images/dishes/ru-dn-potato-casserole-v2.jpg',
      note: 'Сытный семейный ужин из простых продуктов — румяная корочка и сочная начинка.',
      leftover: 'Удобно нарезать порциями и брать на работу',
      requiredItemIds: ['potato', 'mince', 'onion_carrot', 'sourcream', 'eggs'],
      ingredients: [
        { itemId: 'potato', name: 'Картофель', amountBase: '700 г' },
        { itemId: 'mince', name: 'Фарш домашний', amountBase: '400 г' },
        { itemId: 'onion_carrot', name: 'Лук репчатый', amountBase: '1 шт' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '3 ст. л.' },
        { itemId: 'eggs', name: 'Яйцо куриное С1', amountBase: '1 шт' },
      ],
      steps: [
        'Обжарьте фарш с мелко нарезанным луком 7–8 минут, посолите и поперчите.',
        'Тонко нарежьте картофель кружочками. Выложите половину в форму, сверху фарш и оставшийся картофель.',
        'Смешайте сметану с яйцом, залейте запеканку сверху и запекайте при 180 °C 35–40 минут.',
      ],
      diets: ['omnivore'],
      tags: ['eggs', 'lactose', 'onion'],
      equipmentSets: [['oven'], ['multicooker']],
      priceForTwo: 245,
      batchFriendly: true,
      categoryLabel: 'Комфорт · на 2 дня',
      proteinG: 24,
      carbsG: 42,
      tier: 'budget',
      priceCategory: 'mid',
    },
    {
      id: 'ru-dn-draniki-sourcream',
      slot: 'dinner',
      dish: 'Хрустящие картофельные драники со сметаной',
      time: '25 мин',
      portions: '3 порции',
      image: '/images/dishes/ru-dn-draniki-sourcream-v2.jpg',
      note: 'Любимая уютная классика — копеечная себестоимость и хрустящие кружевные края.',
      requiredItemIds: ['potato', 'eggs', 'onion_carrot', 'sourcream', 'dill'],
      ingredients: [
        { itemId: 'potato', name: 'Картофель', amountBase: '650 г' },
        { itemId: 'onion_carrot', name: 'Лук репчатый', amountBase: '1 шт' },
        { itemId: 'eggs', name: 'Яйцо куриное С1', amountBase: '1 шт' },
        { isPantry: true, name: 'Мука пшеничная', amountBase: '2 ст. л.' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '3 ст. л.' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '2 веточки' },
      ],
      steps: [
        'Натрите картофель и лук на мелкой тёрке, слегка отожмите лишний сок.',
        'Добавьте яйцо, муку, соль и перец, быстро перемешайте.',
        'Обжарьте ложкой на разогретой сковороде по 3 минуты с каждой стороны до хруста.',
        'Подавайте горячими со сметаной и укропом.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['eggs', 'gluten', 'lactose', 'onion'],
      equipmentSets: [['stove'], ['grill_pan']],
      priceForTwo: 115,
      batchFriendly: false,
      categoryLabel: 'Бюджет · классика',
      proteinG: 8,
      carbsG: 48,
      tier: 'budget',
      priceCategory: 'budget',
    },
    {
      id: 'ru-dn-stewed-liver-cream',
      slot: 'dinner',
      dish: 'Куриная печень в сметане с картофелем',
      time: '25 мин',
      portions: '3–4 порции',
      image: '/images/dishes/ru-dn-stewed-liver-cream-v2.jpg',
      note: 'Нежнейшая печень в бархатистом сметанно-луковом соусе — море железа и белка за копейки.',
      leftover: 'Вкусно разогреть на следующий день',
      requiredItemIds: ['ext_liver', 'potato', 'onion_carrot', 'sourcream', 'dill'],
      ingredients: [
        { itemId: 'ext_liver', name: 'Печень куриная охлаждённая', amountBase: '450 г' },
        { itemId: 'potato', name: 'Картофель', amountBase: '500 г' },
        { itemId: 'onion_carrot', name: 'Лук репчатый', amountBase: '1 шт' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '3 ст. л.' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '2 веточки' },
      ],
      steps: [
        'Отварите очищенный картофель в подсоленной воде до мягкости.',
        'На сковороде обжарьте лук полукольцами до мягкости, добавьте печень и жарьте 5–6 минут.',
        'Добавьте сметану, щепотку соли и перца, тушите под крышкой 5 минут.',
        'Подавайте с картофелем и свежим укропом.',
      ],
      diets: ['omnivore'],
      tags: ['lactose', 'onion'],
      equipmentSets: [['stove'], ['multicooker']],
      priceForTwo: 195,
      batchFriendly: true,
      categoryLabel: 'Бюджет · железо',
      proteinG: 28,
      carbsG: 34,
      tier: 'budget',
      isFarmerFresh: true,
      priceCategory: 'budget',
    },
    {
      id: 'ru-dn-tuna-pasta',
      slot: 'dinner',
      dish: 'Паста с тунцом, черри и укропом',
      time: '15 мин',
      portions: '2–3 порции',
      image: '/images/dishes/ru-dn-tuna-pasta-v2.jpg',
      note: 'Быстрый ужин за 15 минут — много белка, минимум жарки и свежие черри.',
      requiredItemIds: ['pasta', 'ext_tuna', 'cucumber_tomato', 'dill'],
      ingredients: [
        { itemId: 'pasta', name: 'Макароны перья (твёрдые сорта)', amountBase: '250 г' },
        { itemId: 'ext_tuna', name: 'Тунец в собственном соку', amountBase: '185 г' },
        { itemId: 'cucumber_tomato', name: 'Помидоры черри', amountBase: '200 г' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '2 веточки' },
        { isPantry: true, name: 'Растительное масло', amountBase: '1 ст. л.' },
      ],
      steps: [
        'Отварите пасту аль денте согласно инструкции на упаковке и слейте воду.',
        'На сковороде слегка прогрейте половинки черри с каплей масла 2 минуты.',
        'Добавьте тунец (слив сок), пасту, рубленый укроп и чёрный перец, аккуратно перемешайте.',
      ],
      diets: ['omnivore', 'pescatarian'],
      tags: ['fish', 'gluten'],
      equipmentSets: [['stove']],
      priceForTwo: 295,
      batchFriendly: false,
      categoryLabel: 'Комфорт · 15 мин',
      proteinG: 27,
      carbsG: 52,
      tier: 'comfort',
      omega3: true,
      priceCategory: 'mid',
    },
    {
      id: 'ru-sl-carrot-garlic',
      slot: 'dinner',
      dish: 'Салат из тёртой моркови со сметаной и чесноком',
      time: '8 мин',
      portions: '2–3 порции',
      image: '/images/dishes/ru-sl-carrot-garlic-v2.jpg',
      note: 'Витаминный сладковато-пикантный салат за копейки — без плиты и готовки.',
      requiredItemIds: ['onion_carrot', 'sourcream', 'dill'],
      ingredients: [
        { itemId: 'onion_carrot', name: 'Морковь свежая', amountBase: '300 г' },
        { itemId: 'sourcream', name: 'Сметана 15%', amountBase: '2 ст. л.' },
        { itemId: 'dill', name: 'Укроп свежий', amountBase: '2 веточки' },
        { isPantry: true, name: 'Чеснок и соль (по желанию)', amountBase: '1 зубчик' },
      ],
      steps: [
        'Очистите и натрите морковь на крупной тёрке.',
        'Добавьте щепотку соли, измельчённый чеснок по желанию и сметану.',
        'Перемешайте и украсьте свежим укропом.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['lactose'],
      equipmentSets: [],
      priceForTwo: 70,
      batchFriendly: false,
      categoryLabel: 'Салат · бюджет',
      proteinG: 3,
      carbsG: 14,
      category: 'salad',
      priceCategory: 'budget',
    },
    {
      id: 'ru-sl-warm-chicken',
      slot: 'dinner',
      dish: 'Тёплый салат с куриным филе, черри и шпинатом',
      time: '18 мин',
      portions: '2–3 порции',
      image: '/images/dishes/ru-sl-warm-chicken-v2.jpg',
      note: 'Лёгкий и сытный ужин с сочной куриной грудкой, свежим шпинатом и томатами.',
      requiredItemIds: ['chicken', 'ext_spinach', 'cucumber_tomato', 'dill'],
      ingredients: [
        { itemId: 'chicken', name: 'Филе куриной грудки', amountBase: '300 г' },
        { itemId: 'ext_spinach', name: 'Шпинат свежий или зелень', amountBase: '120 г' },
        { itemId: 'cucumber_tomato', name: 'Огурцы и помидоры черри', amountBase: '280 г' },
        { itemId: 'dill', name: 'Укроп и петрушка', amountBase: '2 веточки' },
      ],
      steps: [
        'Посолите, поперчите куриное филе и обжарьте на сковороде по 4–5 минут с каждой стороны.',
        'Нарежьте шпинат, черри и огурцы, разложите по тарелкам.',
        'Нарежьте тёплую курицу ломтиками, выложите сверху и сбрызните ложкой масла.',
      ],
      diets: ['omnivore'],
      tags: [],
      equipmentSets: [['stove'], ['grill_pan']],
      priceForTwo: 295,
      batchFriendly: false,
      categoryLabel: 'Салат · комфорт',
      proteinG: 33,
      carbsG: 10,
      tier: 'comfort',
      isFarmerFresh: true,
      category: 'salad',
      priceCategory: 'mid',
    },
  ],
};

export function matchesEquipment(
  dish: RussianSwipeDish,
  equipment: EquipmentId[] = ['stove']
): boolean {
  if (!dish.equipmentSets || dish.equipmentSets.length === 0) return true;
  const available = new Set(equipment.length > 0 ? equipment : ['stove']);
  return dish.equipmentSets.some((reqSet) =>
    reqSet.every((eq) => available.has(eq))
  );
}

export function matchesDishFilters(
  dish: RussianSwipeDish,
  dietType: DietType,
  hasRestrictions: boolean,
  excludedTags: string[],
  customExclusions: string[] = [],
  equipment: EquipmentId[] = ['stove']
): boolean {
  if (!dish.diets.includes(dietType)) return false;
  if (!matchesEquipment(dish, equipment)) return false;

  const { tagIds, freeTerms } = resolveEffectiveExclusions(
    hasRestrictions ? excludedTags : [],
    customExclusions
  );
  if (tagIds.length > 0 && dish.tags.some((t) => tagIds.includes(t))) {
    return false;
  }
  if (freeTerms.length > 0) {
    const titleLower = dish.dish.toLowerCase();
    const ingLower = dish.ingredients.map((ig) => ig.name.toLowerCase()).join(' ');
    for (const term of freeTerms) {
      if (titleLower.includes(term) || ingLower.includes(term)) {
        return false;
      }
    }
  }
  return true;
}

export function estimateDishCost(
  dish: RussianSwipeDish,
  people: PeopleOption | number,
  store: StoreName
): number {
  const peopleCount = getPeopleCount(people);
  const storeMult = STORE_MULTIPLIERS[store] || 1;
  return Math.max(
    40,
    Math.round((dish.priceForTwo * (peopleCount / 2) * storeMult) / 5) * 5
  );
}

/** Key culinary base tags used to maximize dish variety across a day and swipe deck */
function getDishBases(dish: RussianSwipeDish): string[] {
  const req = new Set(dish.requiredItemIds);
  const bases: string[] = [];
  if (req.has('mince')) bases.push('mince');
  if (req.has('chicken') || req.has('ext_drumsticks')) bases.push('chicken');
  if (req.has('ext_liver')) bases.push('liver');
  if (req.has('fish')) bases.push('fish');
  if (req.has('ext_tuna')) {
    bases.push('fish');
    bases.push('tuna');
  }
  if (req.has('ext_salmon')) {
    bases.push('fish');
    bases.push('salmon');
  }
  if (req.has('pasta')) bases.push('pasta');
  if (req.has('buckwheat')) bases.push('buckwheat');
  if (req.has('ext_rice')) bases.push('rice');
  if (req.has('ext_tvorog')) bases.push('tvorog');
  if (req.has('ext_oats')) bases.push('oats');
  if (req.has('ext_varenyky')) bases.push('varenyky');
  if (
    req.has('ext_peas') ||
    req.has('ext_lentils') ||
    req.has('ext_beans') ||
    req.has('ext_chickpeas') ||
    req.has('ext_hummus')
  ) {
    bases.push('legumes');
  }
  if (req.has('ext_beet')) bases.push('beet');
  if (req.has('cabbage')) bases.push('cabbage');
  if (req.has('potato') && !req.has('cabbage') && !req.has('ext_peas') && !req.has('ext_lentils')) {
    bases.push('potato');
  }
  if (req.has('eggs') && bases.length === 0) bases.push('eggs');
  return bases.length > 0 ? bases : [dish.id];
}

/** Filters dishes by diet/restrictions/equipment without budget-dependent reordering */
export function getSafeDishesForSlot(
  slot: MealSlot,
  dietType: DietType,
  hasRestrictions: boolean,
  excludedTags: string[],
  customExclusions: string[] = [],
  equipment: EquipmentId[] = ['stove']
): RussianSwipeDish[] {
  const all = RUSSIAN_SWIPE_DISHES[slot];

  let filtered = all.filter((d) =>
    matchesDishFilters(d, dietType, hasRestrictions, excludedTags, customExclusions, equipment)
  );

  // Relax custom free-text/dislike tags while keeping diet + allergies + equipment if possible
  if (filtered.length === 0) {
    filtered = all.filter((d) =>
      matchesDishFilters(d, dietType, hasRestrictions, excludedTags, [], equipment)
    );
  }
  if (filtered.length === 0) {
    filtered = all.filter((d) =>
      matchesDishFilters(d, dietType, hasRestrictions, excludedTags, [], ['stove', 'oven'])
    );
  }
  if (filtered.length === 0) {
    filtered = all.filter((d) => d.diets.includes(dietType));
  }
  if (filtered.length === 0) {
    filtered = all;
  }
  return filtered;
}

export type BudgetDishProfile = 'frugal' | 'balanced' | 'comfort';

export function resolveBudgetDishProfile(
  budget: number,
  people: PeopleOption | number,
  store: StoreName,
  mealSlotsCount: number
): BudgetDishProfile {
  const peopleCount = getPeopleCount(people);
  const storeMult = Math.max(0.88, STORE_MULTIPLIERS[store] || 1);
  const mealMult = Math.max(0.58, getMealsMultiplier(Math.max(1, mealSlotsCount)));
  const normalizedPerPerson = budget / Math.max(0.6, peopleCount) / (mealMult * storeMult);
  if (normalizedPerPerson >= 2600) return 'comfort';
  if (normalizedPerPerson >= 1450) return 'balanced';
  return 'frugal';
}

export function resolveBudgetTier(
  budget: number,
  people: PeopleOption | number,
  store: StoreName,
  mealSlotsCount: number
): BudgetTierId {
  const peopleCount = getPeopleCount(people);
  const storeMult = Math.max(0.88, STORE_MULTIPLIERS[store] || 1);
  const mealMult = Math.max(0.58, getMealsMultiplier(Math.max(1, mealSlotsCount)));
  const normalizedPerPerson = budget / Math.max(0.6, peopleCount) / (mealMult * storeMult);
  if (normalizedPerPerson >= 6500) return 'premium';
  if (normalizedPerPerson >= 4000) return 'farmer';
  if (normalizedPerPerson >= 2850) return 'comfort';
  return 'modest';
}

export function getMatchingDishesForSlot(
  slot: MealSlot,
  dietType: DietType,
  hasRestrictions: boolean,
  excludedTags: string[],
  budget: number,
  people: PeopleOption | number,
  store: StoreName,
  mealSlotsCount: number,
  customExclusions: string[] = [],
  equipment: EquipmentId[] = ['stove'],
  profileOverride?: BudgetDishProfile,
  options?: { includeSalads?: boolean; budgetTier?: BudgetTierId }
): RussianSwipeDish[] {
  const safeAll = getSafeDishesForSlot(
    slot,
    dietType,
    hasRestrictions,
    excludedTags,
    customExclusions,
    equipment
  );
  const nonSalads = safeAll.filter((d) => d.category !== 'salad');
  const filtered =
    options?.includeSalads || nonSalads.length === 0 ? safeAll : nonSalads;

  const profile =
    profileOverride ?? resolveBudgetDishProfile(budget, people, store, mealSlotsCount);
  const budgetTier =
    options?.budgetTier ?? resolveBudgetTier(budget, people, store, mealSlotsCount);
  const mealMult = getMealsMultiplier(Math.max(1, mealSlotsCount));
  const isTightBudget = profile === 'frugal';
  const isComfortBudget = profile === 'comfort';
  const isPremiumTier = budgetTier === 'premium';
  const isFarmerTier = budgetTier === 'farmer';

  const perSlotTarget =
    (budget / 7 / Math.max(1, mealMult)) * (slot === 'breakfast' ? 0.65 : 1.15);

  return [...filtered].sort((a, b) => {
    const costA = estimateDishCost(a, people, store);
    const costB = estimateDishCost(b, people, store);
    if (isTightBudget) {
      const comfortA = a.tier === 'comfort' ? 1 : 0;
      const comfortB = b.tier === 'comfort' ? 1 : 0;
      if (comfortA !== comfortB) return comfortA - comfortB;
      if (costA !== costB) return costA - costB;
      if (a.batchFriendly !== b.batchFriendly) return a.batchFriendly ? -1 : 1;
      return 0;
    }
    if (isComfortBudget) {
      if (isPremiumTier) {
        const omegaA = a.omega3 ? 1 : 0;
        const omegaB = b.omega3 ? 1 : 0;
        if (omegaA !== omegaB) return omegaB - omegaA;
        const premA = a.priceCategory === 'premium' || a.tier === 'comfort' ? 1 : 0;
        const premB = b.priceCategory === 'premium' || b.tier === 'comfort' ? 1 : 0;
        if (premA !== premB) return premB - premA;
      } else if (isFarmerTier) {
        const premA = a.omega3 || a.priceCategory === 'premium' ? 1 : 0;
        const premB = b.omega3 || b.priceCategory === 'premium' ? 1 : 0;
        if (premA !== premB) return premA - premB;
        const farmerA = a.isFarmerFresh ? 1 : 0;
        const farmerB = b.isFarmerFresh ? 1 : 0;
        if (farmerA !== farmerB) return farmerB - farmerA;
      } else {
        const premA = a.omega3 || a.priceCategory === 'premium' ? 1 : 0;
        const premB = b.omega3 || b.priceCategory === 'premium' ? 1 : 0;
        if (premA !== premB) return premA - premB;
      }
      if (a.proteinG !== b.proteinG) return b.proteinG - a.proteinG;
      return costB - costA;
    }
    const fitsA = costA <= perSlotTarget * 1.35 ? 1 : 0;
    const fitsB = costB <= perSlotTarget * 1.35 ? 1 : 0;
    if (fitsA !== fitsB) return fitsB - fitsA;
    if (a.batchFriendly !== b.batchFriendly) return a.batchFriendly ? -1 : 1;
    return costB - costA;
  });
}

/**
 * Picks slot-ordered alternatives for MenuView and NowRecipeView:
 * - Excludes disliked dishes unless fewer than `limit` safe options exist
 * - Places liked dishes earlier and always keeps `selectedDishId` visible
 */
export function getOrderedSlotAlternatives(
  slot: MealSlot,
  selectedDishId: string | undefined,
  dietType: DietType,
  hasRestrictions: boolean,
  excludedTags: string[],
  budget: number,
  people: PeopleOption | number,
  store: StoreName,
  mealSlotsCount: number,
  customExclusions: string[] = [],
  equipment: EquipmentId[] = ['stove'],
  likedDishIds: string[] = [],
  dislikedDishIds: string[] = [],
  limit = 6,
  options?: { includeSalads?: boolean }
): RussianSwipeDish[] {
  const pool = getMatchingDishesForSlot(
    slot,
    dietType,
    hasRestrictions,
    excludedTags,
    budget,
    people,
    store,
    mealSlotsCount,
    customExclusions,
    equipment,
    undefined,
    options
  );
  const likedSet = new Set(likedDishIds);
  const dislikedSet = new Set(dislikedDishIds);
  const nonDisliked = pool.filter((d) => !dislikedSet.has(d.id));
  const preferredPool = nonDisliked.length >= Math.min(limit, pool.length) ? nonDisliked : pool;

  const sorted = [...preferredPool].sort((a, b) => {
    const aSel = a.id === selectedDishId ? 1 : 0;
    const bSel = b.id === selectedDishId ? 1 : 0;
    if (aSel !== bSel) return bSel - aSel;
    const aLike = likedSet.has(a.id) ? 1 : 0;
    const bLike = likedSet.has(b.id) ? 1 : 0;
    if (aLike !== bLike) return bLike - aLike;
    return 0;
  });

  const result = sorted.slice(0, limit);
  if (selectedDishId && !result.some((d) => d.id === selectedDishId)) {
    const chosen = pool.find((d) => d.id === selectedDishId);
    if (chosen) {
      result.pop();
      result.unshift(chosen);
    }
  }
  return result;
}

/**
 * Interleaved, stable, and maximally varied tasting deck of Russian dishes.
 * Keeps card order immune to mid-setup budget/store changes and avoids picking
 * two dishes with the same primary base back-to-back within a slot.
 */
export function buildPreferenceSwipeDeck(
  mealSlots: MealSlot[],
  poolsBySlot: Record<MealSlot, RussianSwipeDish[]>,
  maxCards = 12
): RussianSwipeDish[] {
  const ordered = getOrderedMealSlots(mealSlots);
  const targetPerSlot = Math.max(1, Math.ceil(maxCards / Math.max(1, ordered.length)));

  const diverseQueues = new Map<MealSlot, RussianSwipeDish[]>();
  const globalUsedBases = new Set<string>();

  for (const slot of ordered) {
    const pool = poolsBySlot[slot] || [];
    const remaining = [...pool];
    const picked: RussianSwipeDish[] = [];
    const slotUsedBases = new Set<string>();

    while (remaining.length > 0 && picked.length < targetPerSlot) {
      let bestIdx = 0;
      let bestScore = Infinity;

      for (let i = 0; i < remaining.length; i += 1) {
        const cand = remaining[i];
        const bases = getDishBases(cand);
        const slotOverlap = bases.filter((b) => slotUsedBases.has(b)).length;
        const globalOverlap = bases.filter((b) => globalUsedBases.has(b)).length;
        // Prefer dishes with fresh main ingredients in this slot first, then across deck, with mild bias to original order
        const score = slotOverlap * 100 + globalOverlap * 12 + i * 0.5;
        if (score < bestScore) {
          bestScore = score;
          bestIdx = i;
        }
      }

      const [chosen] = remaining.splice(bestIdx, 1);
      picked.push(chosen);
      for (const b of getDishBases(chosen)) {
        slotUsedBases.add(b);
        globalUsedBases.add(b);
      }
    }

    diverseQueues.set(slot, picked);
  }

  const deck: RussianSwipeDish[] = [];
  for (let round = 0; round < targetPerSlot && deck.length < maxCards; round += 1) {
    for (const slot of ordered) {
      const candidate = diverseQueues.get(slot)?.[round];
      if (candidate && deck.length < maxCards) {
        deck.push(candidate);
      }
    }
  }
  return deck;
}

export interface PlanBudgetContext {
  budget: number;
  people: PeopleOption | number;
  portionSize?: PortionSize;
  store: StoreName;
  dietType: DietType;
  hasRestrictions: boolean;
  excludedTags: string[];
  customExclusions?: string[];
  equipment?: EquipmentId[];
  includeVitamins: boolean;
  includeSalads?: boolean;
  budgetTier?: BudgetTierId;
  profileOverride?: BudgetDishProfile;
}

function getKnownItemPriceMap(
  store: StoreName,
  people: PeopleOption | number
): Map<string, number> {
  const map = new Map<string, number>();
  for (const base of INITIAL_SHOPPING_ITEMS) {
    map.set(base.id, getItemPriceForStore({ ...base, packsCount: 1 }, store, people));
  }
  for (const item of Object.values(EXTRA_PLAN_ITEMS)) {
    const asItem: ShoppingItem = {
      ...item,
      packsCount: 1,
      checked: false,
      inHome: false,
    };
    map.set(item.id, getItemPriceForStore(asItem, store, people));
  }
  return map;
}

function parseBaseServings(portions: string): number {
  const rangeMatch = portions.match(/(\d+)\s*[–-]\s*(\d+)/);
  if (rangeMatch) {
    return (Number(rangeMatch[1]) + Number(rangeMatch[2])) / 2;
  }
  const singleMatch = portions.match(/(\d+)/);
  if (singleMatch) return Math.max(1, Number(singleMatch[1]));
  return 2;
}

/** Parses an ingredient amountBase string into either grams or piece count */
function parseIngredientNeed(
  amountBase: string,
  item: { id: string; packGrams?: number; packCount?: number }
): { grams: number; count: number } {
  const m = amountBase.match(/(\d+(?:[.,]\d+)?)\s*(кг|г|шт|веточ|ломтик|ст\.\s*л|ч\.\s*л)/i);
  if (!m) {
    return { grams: item.packGrams ? Math.round(item.packGrams * 0.25) : 0, count: 0 };
  }
  const val = parseFloat(m[1].replace(',', '.'));
  const u = m[2].toLowerCase();

  if (u === 'кг') return { grams: val * 1000, count: 0 };
  if (u === 'г') return { grams: val, count: 0 };
  if (u.startsWith('ст')) return { grams: val * 25, count: 0 };
  if (u.startsWith('ч')) return { grams: val * 8, count: 0 };
  if (u.startsWith('ломтик')) {
    return { grams: val * 30, count: Math.max(1, Math.round(val / 14)) };
  }
  if (u.startsWith('веточ')) {
    return { grams: val * 6, count: Math.max(0.25, val / 6) };
  }
  if (u === 'шт') {
    if (item.packCount && !item.packGrams) {
      return { grams: 0, count: val };
    }
    // Convert piece weights (potato/onion/carrot/apple/cucumber) into approximate grams
    const gramsPerPiece =
      item.id === 'potato'
        ? 120
        : item.id === 'ext_beet'
          ? 160
          : item.id === 'ext_apples'
            ? 150
            : item.id === 'cucumber_tomato'
              ? 120
              : 110;
    return { grams: val * gramsPerPiece, count: val };
  }
  return { grams: 100, count: 1 };
}

/**
 * Builds a complete 7-day meal plan with zero skipped meals:
 * - Prioritizes user's liked dishes
 * - Excludes disliked dishes when alternatives exist
 * - Minimizes cost & maximizes shared ingredients on tight budgets
 * - Groups consecutive days when prepDays is 2 or 3
 */
export function buildAutoWeeklyPlan(
  mealSlots: MealSlot[],
  cookDays: WeekDayId[] | PrepDaysOption,
  likedIds: Set<string>,
  dislikedIds: Set<string>,
  poolsBySlot: Record<MealSlot, RussianSwipeDish[]>,
  budgetContext?: PlanBudgetContext,
  repeatDays: RepeatDaysOption = DEFAULT_REPEAT_DAYS
): Record<string, Partial<Record<MealSlot, string>>> {
  const ordered = getOrderedMealSlots(mealSlots);
  const normalizedCook = Array.isArray(cookDays)
    ? normalizeCookDays(cookDays)
    : normalizeCookDays(undefined, cookDays);
  const effectiveRepeat: RepeatDaysOption = Array.isArray(cookDays)
    ? repeatDays
    : cookDays === '1'
      ? 1
      : cookDays === '3'
        ? 3
        : 2;

  const cookSet = new Set<string>(normalizedCook);
  const foundIdx = WEEK_DAYS.findIndex((d) => cookSet.has(d.id));
  const firstCookIdx = foundIdx >= 0 ? foundIdx : 0;
  const batches: number[][] = [];
  let currentBatch: number[] = [];
  for (let step = 0; step < WEEK_DAYS.length; step += 1) {
    const dayIdx = (firstCookIdx + step) % WEEK_DAYS.length;
    if (cookSet.has(WEEK_DAYS[dayIdx].id) && currentBatch.length > 0) {
      batches.push(currentBatch);
      currentBatch = [dayIdx];
    } else {
      currentBatch.push(dayIdx);
    }
  }
  if (currentBatch.length > 0) batches.push(currentBatch);

  const dishBlocks: number[][] = [];
  for (const batch of batches) {
    for (let i = 0; i < batch.length; i += effectiveRepeat) {
      dishBlocks.push(batch.slice(i, i + effectiveRepeat));
    }
  }

  const plan: Record<string, Partial<Record<MealSlot, string>>> = {};

  for (const d of WEEK_DAYS) {
    plan[d.id] = {};
  }

  const priceMap = budgetContext
    ? getKnownItemPriceMap(budgetContext.store, budgetContext.people)
    : null;
  const usedItemIds = new Set<string>();
  const resolvedProfile: BudgetDishProfile =
    budgetContext?.profileOverride ??
    (budgetContext
      ? resolveBudgetDishProfile(
          budgetContext.budget,
          budgetContext.people,
          budgetContext.store,
          Math.max(1, ordered.length)
        )
      : 'balanced');
  const isTightBudget = resolvedProfile === 'frugal';
  const isComfortBudget = resolvedProfile === 'comfort';
  const includeSalads = Boolean(budgetContext?.includeSalads);
  const resolvedTier: BudgetTierId =
    budgetContext?.budgetTier ??
    (budgetContext
      ? resolveBudgetTier(
          budgetContext.budget,
          budgetContext.people,
          budgetContext.store,
          Math.max(1, ordered.length)
        )
      : 'comfort');
  const maxSaladsForTier = !includeSalads
    ? 0
    : resolvedTier === 'premium'
      ? 3
      : resolvedTier === 'farmer'
        ? 2
        : 1;
  let saladsChosenTotal = 0;

  const usedBasesOnDay = new Map<number, Set<string>>();
  for (let i = 0; i < WEEK_DAYS.length; i += 1) {
    usedBasesOnDay.set(i, new Set());
  }

  for (const slot of ordered) {
    const allSafe = poolsBySlot[slot];
    const liked = allSafe.filter((d) => likedIds.has(d.id));
    const neutral = allSafe.filter(
      (d) => !likedIds.has(d.id) && !dislikedIds.has(d.id)
    );
    const nonDisliked = [...liked, ...neutral];
    const rotation = nonDisliked.length > 0 ? nonDisliked : allSafe;

    const chosenInSlotCounts = new Map<string, number>();
    const usedBasesInSlot = new Set<string>();

    for (let blockIdx = 0; blockIdx < dishBlocks.length; blockIdx += 1) {
      const block = dishBlocks[blockIdx];
      const isMultiDayBlock = block.length > 1;
      const hasNonSaladInRotation = rotation.some((d) => d.category !== 'salad');
      let bestDish = rotation.find((d) => d.category !== 'salad') || rotation[0];
      let bestScore = Infinity;

      for (let idx = 0; idx < rotation.length; idx += 1) {
        const cand = rotation[idx];
        const isLiked = likedIds.has(cand.id);
        const isSalad = cand.category === 'salad';

        if (isSalad && hasNonSaladInRotation) {
          if (!includeSalads && !isLiked) continue;
          if (includeSalads && saladsChosenTotal >= maxSaladsForTier && !isLiked) continue;
          if (includeSalads && resolvedTier === 'modest' && (cand.priceCategory === 'farmer' || cand.priceCategory === 'premium') && !isLiked) {
            continue;
          }
          if (includeSalads && resolvedTier === 'comfort' && cand.priceCategory === 'premium' && !isLiked) {
            continue;
          }
          if (includeSalads && resolvedTier === 'farmer' && (cand.priceCategory === 'premium' || cand.omega3) && !isLiked) {
            continue;
          }
        }

        const candBases = getDishBases(cand);
        const timesUsedInSlot = chosenInSlotCounts.get(cand.id) ?? 0;

        // 1. Strongly avoid repeating any dish within the same week when alternatives exist
        const repeatPenalty = timesUsedInSlot * 1000;

        // 2. Always prioritize unused liked dishes (even if batchFriendly is false)
        const likeBonus =
          timesUsedInSlot === 0
            ? isLiked
              ? -320
              : 0
            : isLiked && rotation.length < dishBlocks.length
              ? -80
              : 0;

        // 3. Avoid repeating the same culinary base within the slot or on the same days across slots
        const sameSlotBaseOverlap = candBases.filter((b) => usedBasesInSlot.has(b)).length;
        let sameDayBaseOverlap = 0;
        for (const dayIdx of block) {
          const dayBases = usedBasesOnDay.get(dayIdx);
          if (dayBases) {
            for (const b of candBases) {
              if (dayBases.has(b)) {
                sameDayBaseOverlap = 1;
                break;
              }
            }
          }
          if (sameDayBaseOverlap > 0) break;
        }

        // 4. Gentle batch-friendly preference on multi-day neutral dishes (never excludes liked)
        const batchBonus = isMultiDayBlock && cand.batchFriendly && !isLiked ? -28 : 0;

        // 5. Budget / shared-pantry efficiency without sacrificing variety
        let marginalCost = 0;
        for (const reqId of cand.requiredItemIds) {
          if (!usedItemIds.has(reqId)) {
            marginalCost += priceMap ? (priceMap.get(reqId) ?? 90) : 40;
          }
        }
        const dishCost =
          budgetContext && priceMap
            ? estimateDishCost(cand, budgetContext.people, budgetContext.store)
            : cand.priceForTwo;

        const isPremDish = Boolean(cand.omega3 || cand.priceCategory === 'premium');
        const farmerVsPremAdj =
          resolvedTier === 'farmer'
            ? (cand.isFarmerFresh ? -145 : 0) + (isPremDish && !isLiked ? 520 : 0)
            : resolvedTier === 'comfort'
              ? isPremDish && !isLiked
                ? 420
                : 0
              : resolvedTier === 'premium'
                ? -(cand.omega3 ? 210 : 0) - (isPremDish || cand.tier === 'comfort' ? 110 : 0)
                : 0;

        const needGuaranteedSalad =
          includeSalads &&
          saladsChosenTotal === 0 &&
          (slot === 'lunch' || slot === 'dinner') &&
          blockIdx === dishBlocks.length - 1;
        const saladBonus =
          includeSalads && isSalad
            ? needGuaranteedSalad
              ? -420
              : resolvedTier === 'premium' && cand.priceCategory === 'premium'
                ? -150
                : resolvedTier === 'farmer' && cand.priceCategory === 'farmer'
                  ? -150
                  : -90
            : 0;

        const budgetScore = isTightBudget
          ? marginalCost * 0.65 +
            dishCost * 0.14 +
            (cand.tier === 'comfort' || isPremDish ? 350 : 0)
          : isComfortBudget
            ? marginalCost * 0.04 + farmerVsPremAdj - cand.proteinG * 3.0
            : marginalCost * 0.08 + farmerVsPremAdj + (cand.tier === 'comfort' ? 90 : 0);

        const score =
          repeatPenalty +
          likeBonus +
          sameSlotBaseOverlap * 95 +
          sameDayBaseOverlap * 160 +
          batchBonus +
          saladBonus +
          budgetScore +
          idx * 0.25;

        if (score < bestScore) {
          bestScore = score;
          bestDish = cand;
        }
      }

      const chosen = bestDish;
      if (chosen.category === 'salad') {
        saladsChosenTotal += 1;
      }
      chosenInSlotCounts.set(chosen.id, (chosenInSlotCounts.get(chosen.id) ?? 0) + 1);
      for (const reqId of chosen.requiredItemIds) {
        usedItemIds.add(reqId);
      }
      const chosenBases = getDishBases(chosen);
      for (const b of chosenBases) {
        usedBasesInSlot.add(b);
      }
      for (const dayIdx of block) {
        const dayBases = usedBasesOnDay.get(dayIdx);
        if (dayBases) {
          for (const b of chosenBases) dayBases.add(b);
        }
        plan[WEEK_DAYS[dayIdx].id][slot] = chosen.id;
      }
    }
  }

  return plan;
}

const VITAMIN_PRIORITY_ORDER = [
  'vit_fruits',
  'vit_citrus',
  'vit_berries',
  'vit_nuts',
  'vit_honey',
] as const;

/**
 * Selects only the vitamin items that fit inside leftover spare budget after the food core.
 * Ensures higher budgets monotonically afford more vitamins and never trigger false over-budget jumps.
 */
export function selectAffordableVitaminIds(
  spareBudget: number,
  store: StoreName,
  people: PeopleOption | number,
  excludedTags: string[] = [],
  customExclusions: string[] = []
): string[] {
  const { tagIds, freeTerms } = resolveEffectiveExclusions(excludedTags, customExclusions);
  const allowed = filterVitaminItemsByPrefs(VITAMIN_ITEMS, tagIds).filter(
    (v) => !isItemBlockedByCustomTerms(v.name, freeTerms)
  );
  if (allowed.length === 0) return [];

  const effectiveEaters = getPeopleCount(people);
  const vitPacks = Math.max(1, Math.ceil(effectiveEaters / 2.5));
  const byId = new Map(allowed.map((v) => [v.id, v]));

  let remaining = Math.max(0, Math.floor(spareBudget));
  const picked: string[] = [];
  if (remaining > 0) {
    for (const id of VITAMIN_PRIORITY_ORDER) {
      const item = byId.get(id);
      if (!item) continue;
      const cost = getItemPriceForStore(
        { ...item, packsCount: vitPacks },
        store,
        effectiveEaters
      );
      if (cost <= remaining) {
        picked.push(item.id);
        remaining -= cost;
      }
    }
  }

  // Even on a modest/tight budget, always offer at least one small fruit pack
  if (picked.length === 0) {
    const mini = byId.get('vit_apple_mini');
    if (mini) return [mini.id];
    const cheapest = [...allowed].sort(
      (a, b) =>
        getItemPriceForStore({ ...a, packsCount: 1 }, store, effectiveEaters) -
        getItemPriceForStore({ ...b, packsCount: 1 }, store, effectiveEaters)
    )[0];
    if (cheapest) return [cheapest.id];
  }

  return picked;
}

/**
 * Generates a budget-aware plan and scaled shopping list:
 * 1) Evaluates dish profiles downward (comfort -> balanced -> frugal) on the food core first.
 * 2) Adds only the vitamins that fit inside remaining spare budget (`budget - coreTotal`).
 */
export function generateBudgetPlanAndList(
  params: PlanBudgetContext & {
    mealSlots: MealSlot[];
    prepDays?: PrepDaysOption;
    cookDays?: WeekDayId[];
    repeatDays?: RepeatDaysOption;
    likedDishIds?: string[];
    dislikedDishIds?: string[];
    prevItems?: ShoppingItem[];
    autoAdjustEconomy?: boolean;
  }
): {
  plan: Record<string, Partial<Record<MealSlot, string>>>;
  items: ShoppingItem[];
  standardTotal: number;
  minTotal: number;
  actualTotal: number;
  coreTotal: number;
  appliedEconomy: boolean;
  affordableVitaminIds: string[];
  hasHoneyAndNuts: boolean;
  hasOmega3: boolean;
  budgetTier: BudgetTierId;
  hasSalads: boolean;
} {
  const count = Math.max(1, params.mealSlots.length);
  const customExcl = params.customExclusions || [];
  const equipment = params.equipment || ['stove'];
  const effectiveEaters = getPeopleCount(params.people);
  const includeSalads = Boolean(params.includeSalads);
  const resolvedTier =
    params.budgetTier ??
    resolveBudgetTier(params.budget, effectiveEaters, params.store, count);
  const { tagIds } = resolveEffectiveExclusions(
    params.hasRestrictions ? params.excludedTags : [],
    customExcl
  );
  const hasAnyRestriction =
    params.hasRestrictions || tagIds.length > 0 || customExcl.length > 0;

  const resolvedCookDays =
    params.cookDays && params.cookDays.length > 0
      ? params.cookDays
      : params.prepDays
        ? normalizeCookDays(undefined, params.prepDays)
        : DEFAULT_COOK_DAYS;
  const resolvedRepeatDays: RepeatDaysOption =
    params.repeatDays ??
    (params.prepDays === '1' ? 1 : params.prepDays === '3' ? 3 : DEFAULT_REPEAT_DAYS);

  const sumItems = (arr: ShoppingItem[]) =>
    arr
      .filter((i) => !i.inHome)
      .reduce((sum, i) => sum + getItemPriceForStore(i, params.store, effectiveEaters), 0);

  const targetProfile =
    params.profileOverride ??
    resolveBudgetDishProfile(params.budget, effectiveEaters, params.store, count);

  const candidateProfiles: BudgetDishProfile[] =
    targetProfile === 'comfort'
      ? ['comfort', 'balanced', 'frugal']
      : targetProfile === 'balanced'
        ? ['balanced', 'frugal']
        : ['frugal'];

  const likedSet = new Set(params.likedDishIds || []);
  const dislikedSet = new Set(params.dislikedDishIds || []);

  let chosen: {
    plan: Record<string, Partial<Record<MealSlot, string>>>;
    coreStdItems: ShoppingItem[];
    coreStdTotal: number;
    coreMinTotal: number;
    coreEffectiveItems: ShoppingItem[];
    coreEffectiveTotal: number;
    appliedEconomy: boolean;
  } | null = null;

  for (const profile of candidateProfiles) {
    const pools: Record<MealSlot, RussianSwipeDish[]> = {
      breakfast: getMatchingDishesForSlot(
        'breakfast',
        params.dietType,
        params.hasRestrictions,
        params.excludedTags,
        params.budget,
        effectiveEaters,
        params.store,
        count,
        customExcl,
        equipment,
        profile,
        { includeSalads, budgetTier: resolvedTier }
      ),
      lunch: getMatchingDishesForSlot(
        'lunch',
        params.dietType,
        params.hasRestrictions,
        params.excludedTags,
        params.budget,
        effectiveEaters,
        params.store,
        count,
        customExcl,
        equipment,
        profile,
        { includeSalads, budgetTier: resolvedTier }
      ),
      dinner: getMatchingDishesForSlot(
        'dinner',
        params.dietType,
        params.hasRestrictions,
        params.excludedTags,
        params.budget,
        effectiveEaters,
        params.store,
        count,
        customExcl,
        equipment,
        profile,
        { includeSalads, budgetTier: resolvedTier }
      ),
    };

    const plan = buildAutoWeeklyPlan(
      params.mealSlots,
      resolvedCookDays,
      likedSet,
      dislikedSet,
      pools,
      { ...params, includeSalads, budgetTier: resolvedTier, profileOverride: profile },
      resolvedRepeatDays
    );

    const coreStdItems = buildShoppingListForWeeklyPlan(
      plan,
      params.mealSlots,
      params.dietType,
      hasAnyRestriction,
      tagIds,
      false,
      params.prevItems || [],
      effectiveEaters,
      customExcl,
      { preserveCustomizations: false }
    );

    const coreStdTotal = sumItems(coreStdItems);
    const fullEconomyCore = applyEconomyMode(coreStdItems, params.dietType, tagIds);
    const coreMinTotal = sumItems(fullEconomyCore);

    let coreEffectiveItems = coreStdItems;
    let appliedEconomy = false;
    if (params.autoAdjustEconomy) {
      if (coreStdTotal > params.budget) {
        const res = applyEconomySwapsToBudget(
          coreStdItems,
          params.budget,
          params.store,
          effectiveEaters,
          params.dietType,
          tagIds
        );
        coreEffectiveItems = res.items;
        appliedEconomy = res.appliedCount > 0;
      } else {
        coreEffectiveItems = fullEconomyCore;
        appliedEconomy = true;
      }
    }

    const coreEffectiveTotal = sumItems(coreEffectiveItems);
    chosen = {
      plan,
      coreStdItems,
      coreStdTotal,
      coreMinTotal,
      coreEffectiveItems,
      coreEffectiveTotal,
      appliedEconomy,
    };

    const fitsCore = params.autoAdjustEconomy
      ? coreMinTotal <= params.budget
      : coreStdTotal <= params.budget;
    if (fitsCore) {
      break;
    }
  }

  const finalCore = chosen!;
  const vitaminSpare = Math.max(0, params.budget - finalCore.coreEffectiveTotal);
  const affordableVitaminIds = selectAffordableVitaminIds(
    vitaminSpare,
    params.store,
    effectiveEaters,
    tagIds,
    customExcl
  );

  let finalItems = finalCore.coreEffectiveItems;
  let vitCost = 0;

  if (params.includeVitamins && affordableVitaminIds.length > 0) {
    const allowedSet = new Set(affordableVitaminIds);
    const withVitRaw = buildShoppingListForWeeklyPlan(
      finalCore.plan,
      params.mealSlots,
      params.dietType,
      hasAnyRestriction,
      tagIds,
      true,
      params.prevItems || [],
      effectiveEaters,
      customExcl,
      { preserveCustomizations: false, allowedVitaminIds: allowedSet }
    );
    const onlyVitItems = withVitRaw.filter((i) => VITAMIN_ITEM_IDS.has(i.id));
    vitCost = sumItems(onlyVitItems);
    finalItems = [...finalCore.coreEffectiveItems, ...onlyVitItems];
  }

  const orderedSlots = getOrderedMealSlots(params.mealSlots);
  let hasOmega3 = false;
  let hasSalads = false;
  for (const day of WEEK_DAYS) {
    for (const slot of orderedSlots) {
      const dish = findAnyRussianDish(slot, finalCore.plan[day.id]?.[slot]);
      if (dish) {
        if (dish.omega3 || dish.requiredItemIds.includes('ext_salmon')) {
          hasOmega3 = true;
        }
        if (dish.category === 'salad') {
          hasSalads = true;
        }
      }
    }
  }

  return {
    plan: finalCore.plan,
    items: finalItems,
    standardTotal: finalCore.coreStdTotal + vitCost,
    minTotal: finalCore.coreMinTotal,
    actualTotal: sumItems(finalItems),
    coreTotal: finalCore.coreEffectiveTotal,
    appliedEconomy: finalCore.appliedEconomy,
    affordableVitaminIds,
    hasHoneyAndNuts:
      affordableVitaminIds.includes('vit_honey') ||
      affordableVitaminIds.includes('vit_nuts'),
    hasOmega3,
    budgetTier: resolvedTier,
    hasSalads,
  };
}

export function estimatePlanBasketCost(
  params: PlanBudgetContext & {
    mealSlots: MealSlot[];
    prepDays?: PrepDaysOption;
    cookDays?: WeekDayId[];
    repeatDays?: RepeatDaysOption;
    likedDishIds?: string[];
    dislikedDishIds?: string[];
    autoAdjustEconomy?: boolean;
  }
): number {
  return generateBudgetPlanAndList(params).actualTotal;
}

export interface PlanReplacementNote {
  slot: MealSlot;
  removedDish: string;
  replacedWith: string;
}

export interface WeeklyPlanSummary {
  totalMealsPerPerson: number;
  filledMealsPerPerson: number;
  totalServings: number;
  bySlotCount: Record<MealSlot, number>;
  replacements: PlanReplacementNote[];
}

export function summarizeWeeklyPlan(
  plan: Record<string, Partial<Record<MealSlot, string>>>,
  mealSlots: MealSlot[],
  people: PeopleOption | number,
  dislikedIds: Set<string>,
  poolsBySlot: Record<MealSlot, RussianSwipeDish[]>
): WeeklyPlanSummary {
  const ordered = getOrderedMealSlots(mealSlots);
  const peopleCount = getPeopleCount(people);
  const bySlotCount: Record<MealSlot, number> = {
    breakfast: 0,
    lunch: 0,
    dinner: 0,
  };
  let filledMealsPerPerson = 0;

  for (const day of WEEK_DAYS) {
    for (const slot of ordered) {
      const id = plan[day.id]?.[slot];
      if (id) {
        filledMealsPerPerson += 1;
        bySlotCount[slot] += 1;
      }
    }
  }

  const replacements: PlanReplacementNote[] = [];
  for (const slot of ordered) {
    const chosenIds = Array.from(
      new Set(
        WEEK_DAYS.map((d) => plan[d.id]?.[slot]).filter(
          (id): id is string => typeof id === 'string'
        )
      )
    );
    const chosenDishes = chosenIds
      .map((id) => findAnyRussianDish(slot, id))
      .filter((d): d is RussianSwipeDish => Boolean(d));

    const dislikedInSlot = poolsBySlot[slot].filter((d) => dislikedIds.has(d.id));
    dislikedInSlot.forEach((removed, idx) => {
      const fallback = chosenDishes[idx % Math.max(1, chosenDishes.length)];
      if (fallback && fallback.id !== removed.id) {
        replacements.push({
          slot,
          removedDish: removed.dish,
          replacedWith: fallback.dish,
        });
      }
    });
  }

  return {
    totalMealsPerPerson: WEEK_DAYS.length * ordered.length,
    filledMealsPerPerson,
    totalServings: Math.round(filledMealsPerPerson * peopleCount),
    bySlotCount,
    replacements,
  };
}

/** Extra catalog products triggered strictly by dish.requiredItemIds / ing.itemId (no fuzzy substring matching) */
const EXTRA_PLAN_ITEMS: Record<string, Omit<ShoppingItem, 'checked' | 'inHome'>> = {
  ext_tvorog: {
    id: 'ext_tvorog',
    name: 'Творог 5–9%',
    unit: '350 г',
    packGrams: 350,
    dept: 'Молочное и яйца',
    price: 119,
    usage: 'на домашние сырники',
    swaps: [],
  },
  ext_oats: {
    id: 'ext_oats',
    name: 'Хлопья овсяные (геркулес)',
    unit: '500 г',
    packGrams: 500,
    dept: 'Крупы и бакалея',
    price: 55,
    usage: 'на утренние каши',
    swaps: [],
  },
  ext_apples: {
    id: 'ext_apples',
    name: 'Яблоки сезонные',
    unit: '800 г',
    packGrams: 800,
    dept: 'Овощи и зелень',
    price: 99,
    usage: 'в утреннюю кашу',
    swaps: [],
  },
  ext_beet: {
    id: 'ext_beet',
    name: 'Свёкла свежая',
    unit: '800 г',
    packGrams: 800,
    dept: 'Овощи и зелень',
    price: 49,
    usage: 'в домашний борщ',
    swaps: [],
  },
  ext_peas: {
    id: 'ext_peas',
    name: 'Горох колотый жёлтый',
    unit: '800 г',
    packGrams: 800,
    dept: 'Крупы и бакалея',
    price: 69,
    usage: 'на густой гороховый суп',
    swaps: [],
  },
  ext_lentils: {
    id: 'ext_lentils',
    name: 'Чечевица красная',
    unit: '450 г',
    packGrams: 450,
    dept: 'Крупы и бакалея',
    price: 119,
    usage: 'на крем-суп и гарнир',
    swaps: [],
  },
  ext_rice: {
    id: 'ext_rice',
    name: 'Рис Националь (круглозёрный или длиннозёрный)',
    unit: '900 г',
    packGrams: 900,
    dept: 'Крупы и бакалея',
    price: 150,
    usage: 'на плов, кашу или гарнир к рыбе',
    swaps: [],
  },
  ext_liver: {
    id: 'ext_liver',
    name: 'Печень куриная',
    unit: '500 г',
    packGrams: 500,
    dept: 'Мясо и рыба',
    price: 145,
    usage: 'тушёная печень к гречке',
    swaps: [],
  },
  ext_drumsticks: {
    id: 'ext_drumsticks',
    name: 'Голень куриная',
    unit: '800 г',
    packGrams: 800,
    dept: 'Мясо и рыба',
    price: 169,
    usage: 'запекание с картошкой в духовке',
    swaps: [],
  },
  ext_beans: {
    id: 'ext_beans',
    name: 'Фасоль красная консервированная',
    unit: '1 банка',
    packCount: 1,
    dept: 'Крупы и бакалея',
    price: 79,
    usage: 'быстрое тушёное блюдо с белком',
    swaps: [],
  },
  ext_chickpeas: {
    id: 'ext_chickpeas',
    name: 'Нут консервированный',
    unit: '1 банка',
    packCount: 1,
    dept: 'Крупы и бакалея',
    price: 109,
    usage: 'к рису и салатам',
    swaps: [],
  },
  ext_crisps: {
    id: 'ext_crisps',
    name: 'Хлебцы гречневые',
    unit: '1 уп.',
    packCount: 1,
    dept: 'Хлеб',
    price: 89,
    usage: 'на быстрый завтрак с хумусом',
    swaps: [],
  },
  ext_hummus: {
    id: 'ext_hummus',
    name: 'Хумус классический',
    unit: '200 г',
    packGrams: 200,
    dept: 'Овощи и зелень',
    price: 129,
    usage: 'на утренние хлебцы',
    swaps: [],
  },
  ext_varenyky: {
    id: 'ext_varenyky',
    name: 'Вареники с картофелем',
    unit: '500 г',
    packGrams: 500,
    dept: 'Заморозка',
    price: 149,
    usage: 'быстрый ужин за 15 минут',
    swaps: [],
  },
  ext_salmon: {
    id: 'ext_salmon',
    name: 'Красная рыба (филе лосося / форели)',
    unit: '400 г',
    packGrams: 400,
    dept: 'Мясо и рыба',
    price: 499,
    usage: 'источник белка и омега-3',
    swaps: [],
  },
  ext_cream_cheese: {
    id: 'ext_cream_cheese',
    name: 'Творожный сыр сливочный',
    unit: '140 г',
    packGrams: 140,
    dept: 'Молочное и яйца',
    price: 129,
    usage: 'на тосты с рыбой',
    swaps: [],
  },
  ext_tuna: {
    id: 'ext_tuna',
    name: 'Тунец в собственном соку',
    unit: '1 банка (185 г)',
    packCount: 1,
    dept: 'Мясо и рыба',
    price: 189,
    usage: 'в белковый салат со шпинатом',
    swaps: [],
  },
  ext_bryndza: {
    id: 'ext_bryndza',
    name: 'Брынза или фета',
    unit: '200 г',
    packGrams: 200,
    dept: 'Молочное и яйца',
    price: 169,
    usage: 'в свежий салат с зеленью',
    swaps: [],
  },
  ext_spinach: {
    id: 'ext_spinach',
    name: 'Шпинат свежий или салатная зелень',
    unit: '125 г',
    packGrams: 125,
    dept: 'Овощи и зелень',
    price: 129,
    usage: 'основа для салата с тунцом',
    swaps: [],
  },
};

function isItemBlockedByCustomTerms(itemName: string, freeTerms: string[]): boolean {
  if (freeTerms.length === 0) return false;
  const lower = itemName.toLowerCase();
  return freeTerms.some((t) => lower.includes(t));
}

/**
 * Rebuilds the shopping list strictly from the dishes present in the 7-day plan
 * using explicit itemId mapping (no fuzzy substring guessing) and scales pack counts
 * dynamically from total weekly ingredient demand for `effectiveEaters`.
 */
export function buildShoppingListForWeeklyPlan(
  plan: Record<string, Partial<Record<MealSlot, string>>>,
  mealSlots: MealSlot[],
  dietType: DietType,
  hasRestrictions: boolean,
  excludedTags: string[],
  includeVitamins: boolean,
  prevItems: ShoppingItem[],
  people: PeopleOption | number = 2,
  customExclusions: string[] = [],
  options?: { preserveCustomizations?: boolean; allowedVitaminIds?: Set<string> }
): ShoppingItem[] {
  const preserveCustomizations = options?.preserveCustomizations ?? true;
  const ordered = getOrderedMealSlots(mealSlots);
  const { tagIds, freeTerms } = resolveEffectiveExclusions(
    hasRestrictions ? excludedTags : [],
    customExclusions
  );
  const blocked = new Set(tagIds);
  const prevById = new Map(prevItems.map((i) => [i.id, i]));
  const effectiveEaters = getPeopleCount(people);

  const catalogById = new Map<string, { packGrams?: number; packCount?: number }>();
  for (const base of INITIAL_SHOPPING_ITEMS) {
    catalogById.set(base.id, { packGrams: base.packGrams, packCount: base.packCount });
  }
  for (const ext of Object.values(EXTRA_PLAN_ITEMS)) {
    catalogById.set(ext.id, { packGrams: ext.packGrams, packCount: ext.packCount });
  }

  // Track unique dish usage labels AND aggregate total weekly demand per itemId
  const usedByItemId = new Map<string, string[]>();
  const demandByItemId = new Map<string, { grams: number; count: number }>();

  for (const day of WEEK_DAYS) {
    for (const slot of ordered) {
      const id = plan[day.id]?.[slot];
      if (!id) continue;
      const dish = findAnyRussianDish(slot, id);
      if (!dish) continue;

      const baseServings = parseBaseServings(dish.portions);
      const scaleFactor = effectiveEaters / baseServings;

      for (const reqId of dish.requiredItemIds) {
        const list = usedByItemId.get(reqId) || [];
        if (!list.includes(dish.dish)) list.push(dish.dish);
        usedByItemId.set(reqId, list);
      }

      for (const ig of dish.ingredients) {
        if (!ig.itemId || ig.isPantry) continue;
        const list = usedByItemId.get(ig.itemId) || [];
        if (!list.includes(dish.dish)) list.push(dish.dish);
        usedByItemId.set(ig.itemId, list);

        const cat = catalogById.get(ig.itemId) || { packGrams: 400 };
        const parsed = parseIngredientNeed(ig.amountBase, { id: ig.itemId, ...cat });
        const acc = demandByItemId.get(ig.itemId) || { grams: 0, count: 0 };
        acc.grams += parsed.grams * scaleFactor;
        acc.count += parsed.count * scaleFactor;
        demandByItemId.set(ig.itemId, acc);
      }
    }
  }

  const computePacksCount = (
    item: { packGrams?: number; packCount?: number },
    itemId: string
  ): number => {
    const demand = demandByItemId.get(itemId);
    if (!demand) return Math.max(1, Math.round(effectiveEaters / 2));
    if (item.packGrams && item.packGrams > 0 && demand.grams > 0) {
      return Math.max(1, Math.ceil(demand.grams / item.packGrams));
    }
    if (item.packCount && item.packCount > 0 && demand.count > 0) {
      return Math.max(1, Math.ceil(demand.count / item.packCount));
    }
    return Math.max(1, Math.round(effectiveEaters / 2));
  };

  const computeNeededMetrics = (itemId: string) => {
    const demand = demandByItemId.get(itemId);
    if (!demand) return { neededGrams: undefined, neededCount: undefined };
    return {
      neededGrams:
        demand.grams > 0 ? Math.max(10, Math.round(demand.grams / 10) * 10) : undefined,
      neededCount:
        demand.count > 0 ? Math.max(1, Math.round(demand.count)) : undefined,
    };
  };

  const next: ShoppingItem[] = [];

  for (const base of INITIAL_SHOPPING_ITEMS) {
    const usedBy = usedByItemId.get(base.id);
    if (!usedBy || usedBy.length === 0) continue;

    // Enforce diet & restriction safety even if a dish referenced it
    if (base.id === 'mince' && dietType !== 'omnivore') continue;
    if (base.id === 'chicken' && dietType !== 'omnivore') continue;
    if (
      base.id === 'fish' &&
      (dietType === 'vegetarian' || dietType === 'vegan' || blocked.has('fish'))
    ) {
      continue;
    }
    if (base.id === 'eggs' && (dietType === 'vegan' || blocked.has('eggs'))) continue;
    if (isItemBlockedByCustomTerms(base.name, freeTerms)) continue;

    const prev = prevById.get(base.id);
    const keepChecked = prev?.checked ?? false;
    const keepHome = prev?.inHome ?? false;
    const usageText =
      usedBy.length === 1
        ? usedBy[0]
        : `${usedBy.slice(0, 2).join(', ')}${usedBy.length > 2 ? ` +${usedBy.length - 2}` : ''}`;
    const needed = computeNeededMetrics(base.id);

    if (base.id === 'mince' && (blocked.has('pork') || blocked.has('red_meat'))) {
      const packsCount = computePacksCount(base, base.id);
      next.push({
        ...base,
        name: 'Фарш из курицы или индейки (без свинины и говядины)',
        price: 199,
        usage: usageText,
        packsCount,
        ...needed,
        checked: keepChecked,
        inHome: keepHome,
        swaps: base.swaps.map((s) => ({ ...s })),
      });
      continue;
    }

    if (base.id === 'sourcream' && (dietType === 'vegan' || blocked.has('lactose'))) {
      const packsCount = computePacksCount({ packGrams: 250 }, base.id);
      next.push({
        ...base,
        name:
          dietType === 'vegan'
            ? 'Соус растительный или хумус'
            : 'Сметана безлактозная 15%',
        unit: '250 г',
        packGrams: 250,
        price: dietType === 'vegan' ? 149 : 139,
        usage: usageText,
        packsCount,
        ...needed,
        checked: keepChecked,
        inHome: keepHome,
        swaps: [],
      });
      continue;
    }

    if (base.id === 'pasta' && blocked.has('gluten')) {
      const packsCount = computePacksCount({ packGrams: 400 }, base.id);
      next.push({
        ...base,
        name: 'Макароны без глютена (рисовые или кукурузные)',
        unit: '400 г',
        packGrams: 400,
        price: 149,
        usage: usageText,
        packsCount,
        ...needed,
        checked: keepChecked,
        inHome: keepHome,
        swaps: [],
      });
      continue;
    }

    if (base.id === 'bread' && blocked.has('gluten')) {
      const packsCount = computePacksCount({ packCount: 1 }, base.id);
      next.push({
        ...base,
        name: 'Хлебцы гречневые или рисовые (без глютена)',
        unit: '1 уп.',
        packGrams: undefined,
        packCount: 1,
        price: 89,
        usage: usageText,
        packsCount,
        ...needed,
        checked: keepChecked,
        inHome: keepHome,
        swaps: [],
      });
      continue;
    }

    if (base.id === 'onion_carrot' && blocked.has('onion')) {
      const packsCount = computePacksCount({ packGrams: 500 }, base.id);
      next.push({
        ...base,
        name: 'Морковь свежая (без лука)',
        unit: '500 г',
        packGrams: 500,
        price: 38,
        usage: usageText,
        packsCount,
        ...needed,
        checked: keepChecked,
        inHome: keepHome,
        swaps: [],
      });
      continue;
    }

    const isStaleRestrictionName =
      prev &&
      (prev.name.includes('(без свинины') ||
        prev.name.includes('(без глютена)') ||
        prev.name.includes('(без лука)') ||
        prev.name.includes('безлактозная') ||
        prev.name === 'Соус растительный или хумус');

    const activeSource =
      preserveCustomizations && prev && !isStaleRestrictionName ? prev : base;
    const packsCount = computePacksCount(activeSource, base.id);

    next.push({
      ...activeSource,
      id: base.id,
      name: activeSource.name,
      unit: activeSource.unit,
      price: activeSource.price,
      packGrams: activeSource.packGrams ?? base.packGrams,
      packCount: activeSource.packCount ?? base.packCount,
      beforeEconomy: preserveCustomizations ? activeSource.beforeEconomy : undefined,
      packsCount,
      ...needed,
      usage: usageText,
      checked: preserveCustomizations ? keepChecked : false,
      inHome: preserveCustomizations ? keepHome : false,
      swaps: (activeSource.swaps || base.swaps).map((s) => ({ ...s })),
    });
  }

  // Append extra dish-specific items strictly by itemId
  for (const ext of Object.values(EXTRA_PLAN_ITEMS)) {
    const usedBy = usedByItemId.get(ext.id);
    if (!usedBy || usedBy.length === 0) continue;

    if (ext.id === 'ext_tvorog' && (dietType === 'vegan' || blocked.has('lactose'))) continue;
    if (ext.id === 'ext_cream_cheese' && (dietType === 'vegan' || blocked.has('lactose'))) continue;
    if (ext.id === 'ext_bryndza' && (dietType === 'vegan' || blocked.has('lactose'))) continue;
    if (ext.id === 'ext_salmon' && (dietType === 'vegetarian' || dietType === 'vegan' || blocked.has('fish'))) continue;
    if (ext.id === 'ext_tuna' && (dietType === 'vegetarian' || dietType === 'vegan' || blocked.has('fish'))) continue;
    if (ext.id === 'ext_hummus' && blocked.has('sesame')) continue;
    if (ext.id === 'ext_varenyky' && blocked.has('gluten')) continue;
    if ((ext.id === 'ext_liver' || ext.id === 'ext_drumsticks') && dietType !== 'omnivore') {
      continue;
    }
    if (isItemBlockedByCustomTerms(ext.name, freeTerms)) continue;

    const prev = prevById.get(ext.id);
    const usageText =
      usedBy.length === 1
        ? usedBy[0]
        : `${usedBy.slice(0, 2).join(', ')}${usedBy.length > 2 ? ` +${usedBy.length - 2}` : ''}`;
    const activeSource = preserveCustomizations && prev ? prev : ext;
    const packsCount = computePacksCount(activeSource, ext.id);
    const needed = computeNeededMetrics(ext.id);

    next.push({
      ...activeSource,
      id: ext.id,
      beforeEconomy: preserveCustomizations ? activeSource.beforeEconomy : undefined,
      packsCount,
      ...needed,
      usage: usageText,
      checked: preserveCustomizations ? (prev?.checked ?? false) : false,
      inHome: preserveCustomizations ? (prev?.inHome ?? false) : false,
      swaps: (activeSource.swaps || ext.swaps).map((s) => ({ ...s })),
    });
  }

  if (includeVitamins) {
    const allowedVitamins = filterVitaminItemsByPrefs(VITAMIN_ITEMS, Array.from(blocked)).filter(
      (v) =>
        !isItemBlockedByCustomTerms(v.name, freeTerms) &&
        (!options?.allowedVitaminIds || options.allowedVitaminIds.has(v.id))
    );
    const vitPacks = Math.max(1, Math.ceil(effectiveEaters / 2.5));
    for (const v of allowedVitamins) {
      const prev = prevById.get(v.id);
      const source = preserveCustomizations && prev ? prev : v;
      next.push({
        ...source,
        beforeEconomy: preserveCustomizations ? source.beforeEconomy : undefined,
        packsCount: v.id === 'vit_apple_mini' ? 1 : vitPacks,
        checked: preserveCustomizations ? (prev?.checked ?? false) : false,
        inHome: preserveCustomizations ? (prev?.inHome ?? false) : false,
        swaps: (source.swaps || v.swaps).map((s) => ({ ...s })),
      });
    }
  }

  return next;
}

export interface VitaminBenefit {
  vitamin: string;
  source: string;
}

export interface PlanNutritionSummary {
  avgProteinG: number;
  avgCarbsG: number;
  proteinNormG: number;
  carbsNormG: number;
  proteinPct: number;
  carbsPct: number;
  totalWeeklyPortions: number;
  mealsPerDay: number;
  vitamins: VitaminBenefit[];
  extraVitaminsIncluded: boolean;
  proteinBoostHint?: string;
}

export function estimatePlanNutrition(
  plan: Record<string, Partial<Record<MealSlot, string>>>,
  mealSlots: MealSlot[],
  people: PeopleOption | number,
  includeVitamins: boolean,
  hasRestrictions: boolean,
  excludedTags: string[],
  dietType: DietType,
  portionSize: PortionSize = 'regular'
): PlanNutritionSummary {
  const ordered = getOrderedMealSlots(mealSlots);
  const peopleCount = getPeopleCount(people);
  const blocked = new Set(hasRestrictions ? excludedTags : []);
  const portionMult = portionSize === 'small' ? 0.8 : portionSize === 'large' ? 1.25 : 1.0;

  let totalP = 0;
  let totalC = 0;
  let hasOmega3Fish = false;
  for (const day of WEEK_DAYS) {
    for (const slot of ordered) {
      const dish = findAnyRussianDish(slot, plan[day.id]?.[slot]);
      if (dish) {
        totalP += dish.proteinG;
        totalC += dish.carbsG;
        if (dish.omega3 || dish.requiredItemIds.includes('ext_salmon')) {
          hasOmega3Fish = true;
        }
      }
    }
  }

  const extraNutsAllowed =
    includeVitamins && !blocked.has('nuts') && !blocked.has('peanuts');
  const vitaminProteinBonus = includeVitamins ? (extraNutsAllowed ? 5 : 2) : 0;
  const vitaminCarbsBonus = includeVitamins ? 22 : 0;

  const avgProteinG = Math.round((totalP / 7 + vitaminProteinBonus) * portionMult);
  const avgCarbsG = Math.round((totalC / 7 + vitaminCarbsBonus) * portionMult);

  const proteinNormG = 80;
  const carbsNormG = 250;
  const proteinPct = Math.min(100, Math.round((avgProteinG / proteinNormG) * 100));
  const carbsPct = Math.min(100, Math.round((avgCarbsG / carbsNormG) * 100));

  let proteinBoostHint: string | undefined;
  if (proteinPct < 70) {
    const boostParts: string[] = [];
    if (dietType === 'omnivore') {
      boostParts.push('курицу или печень');
    } else if (dietType === 'pescatarian' && !blocked.has('fish')) {
      boostParts.push('красную рыбу или минтай');
    }
    if (dietType !== 'vegan' && !blocked.has('eggs')) {
      boostParts.push('яйца');
    }
    if (dietType !== 'vegan' && !blocked.has('lactose')) {
      boostParts.push('творог');
    }
    boostParts.push('фасоль, чечевицу или горох');
    proteinBoostHint =
      portionSize === 'regular'
        ? `Белка маловато (${proteinPct}% нормы). Добавьте в список ${boostParts.slice(0, 3).join(', ')} кнопкой Заменить у любого блюда.`
        : `Белка маловато (${proteinPct}% нормы). Добавьте в меню ${boostParts.slice(0, 3).join(', ')} или выберите порции Обычные.`;
  }

  const vitamins: VitaminBenefit[] = [];
  if (includeVitamins) {
    if (!blocked.has('citrus')) {
      vitamins.push({
        vitamin: 'Витамин C',
        source: 'лимоны, мандарины, капуста и свежие овощи',
      });
    } else {
      vitamins.push({
        vitamin: 'Витамин C',
        source: 'ягоды смородины, капуста, зелень и яблоки',
      });
    }
    if (extraNutsAllowed) {
      vitamins.push({
        vitamin: 'Витамин E и магний',
        source: 'грецкие орехи и миндаль',
      });
    } else {
      vitamins.push({
        vitamin: 'Магний и клетчатка',
        source: 'гречка, крупы и свежая зелень',
      });
    }
    vitamins.push({
      vitamin: 'Антиоксиданты и витамин K',
      source: 'замороженные ягоды, укроп и петрушка',
    });
    vitamins.push({
      vitamin: 'Калий и витамин B6',
      source: 'яблоки, бананы и картофель',
    });
    if (dietType === 'omnivore' || dietType === 'pescatarian') {
      vitamins.push({
        vitamin: 'Витамины группы B и железо',
        source: 'мясо/рыба, крупы и зелень',
      });
    } else {
      vitamins.push({
        vitamin: 'Фолаты (B9) и железо',
        source: 'чечевица, фасоль, гречка и зелень',
      });
    }
  } else {
    vitamins.push({
      vitamin: 'Витамин C и K',
      source: 'капуста, свежие овощи, укроп и петрушка',
    });
    vitamins.push({
      vitamin: 'Калий и группа B',
      source: 'картофель, гречка и цельные крупы',
    });
  }
  if (hasOmega3Fish && !blocked.has('fish') && (dietType === 'omnivore' || dietType === 'pescatarian')) {
    vitamins.unshift({
      vitamin: 'Омега-3 и витамин D',
      source: 'красная рыба (лосось / форель)',
    });
  }
  return {
    avgProteinG,
    avgCarbsG,
    proteinNormG,
    carbsNormG,
    proteinPct,
    carbsPct,
    totalWeeklyPortions: Math.round(peopleCount * ordered.length * 7),
    mealsPerDay: ordered.length,
    vitamins,
    extraVitaminsIncluded: includeVitamins,
    proteinBoostHint,
  };
}

export function matchesDietAndExclusions(
  dish: RussianSwipeDish,
  dietType: DietType,
  hasRestrictions: boolean,
  excludedTags: string[],
  customExclusions: string[] = [],
  equipment: EquipmentId[] = ['stove']
): boolean {
  return matchesDishFilters(
    dish,
    dietType,
    hasRestrictions,
    excludedTags,
    customExclusions,
    equipment
  );
}

export function findAnyRussianDish(
  slot: MealSlot,
  dishId: string | undefined
): RussianSwipeDish | undefined {
  if (!dishId) return undefined;
  return RUSSIAN_SWIPE_DISHES[slot].find((d) => d.id === dishId);
}

export function findAnySlotDish(
  slot: MealSlot,
  dishId: string | undefined
): SlotRecipeOption | undefined {
  if (!dishId) return undefined;
  const fromRussian = findAnyRussianDish(slot, dishId);
  if (fromRussian) return fromRussian;
  return SLOT_RECIPE_OPTIONS[slot].find((d) => d.id === dishId);
}

export function getAnySlotRecipeOption(
  slot: MealSlot,
  dishId: string | undefined,
  dayId: string
): SlotRecipeOption {
  const found = findAnySlotDish(slot, dishId);
  if (found) return found;
  const options = SLOT_RECIPE_OPTIONS[slot];
  const dayIdx = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(dayId);
  const safeIdx = dayIdx >= 0 ? dayIdx : 0;
  return options[safeIdx % options.length];
}

/**
 * Diet-, restriction-, and equipment-safe slot recipe resolver used by MenuView and NowRecipeView.
 */
export function getSafeSlotRecipeOption(
  slot: MealSlot,
  dishId: string | undefined,
  dayId: string,
  dietType: DietType,
  hasRestrictions: boolean,
  excludedTags: string[],
  budget: number,
  people: PeopleOption | number,
  store: StoreName,
  mealSlotsCount: number,
  customExclusions: string[] = [],
  equipment: EquipmentId[] = ['stove']
): RussianSwipeDish {
  const found = findAnyRussianDish(slot, dishId);
  if (
    found &&
    matchesDietAndExclusions(
      found,
      dietType,
      hasRestrictions,
      excludedTags,
      customExclusions,
      equipment
    )
  ) {
    return found;
  }
  const pool = getMatchingDishesForSlot(
    slot,
    dietType,
    hasRestrictions,
    excludedTags,
    budget,
    people,
    store,
    mealSlotsCount,
    customExclusions,
    equipment
  );
  const dayIdx = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(dayId);
  const safeIdx = dayIdx >= 0 ? dayIdx : 0;
  return pool[safeIdx % pool.length];
}
