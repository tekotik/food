import {
  INITIAL_SHOPPING_ITEMS,
  SLOT_RECIPE_OPTIONS,
  STORE_MULTIPLIERS,
  VITAMIN_ITEMS,
  filterVitaminItemsByPrefs,
  getMealsMultiplier,
  getOrderedMealSlots,
  getPeopleCount,
  type DietType,
  type MealSlot,
  type PeopleOption,
  type PrepDaysOption,
  type ShoppingItem,
  type SlotRecipeOption,
  type StoreName,
} from '@/lib/baton-data';

export interface RussianSwipeDish extends SlotRecipeOption {
  /** Diets allowed to eat this dish */
  diets: DietType[];
  /** Allergen & dislike tag IDs present in this dish (matches ALL_EXCLUSION_OPTIONS.id) */
  tags: string[];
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
      image: '/images/hero-baton-table.jpg',
      note: 'Домашняя классика на завтрак — нежные, румяные и очень сытные.',
      leftover: 'Вкусные даже остывшими — можно взять с собой',
      requiredItemIds: ['eggs', 'sourcream', 'bread'],
      ingredients: [
        { name: 'Творог 5–9%', amountBase: '350 г' },
        { name: 'Яйцо куриное С1', amountBase: '1 шт' },
        { name: 'Мука пшеничная', amountBase: '2 ст. л.' },
        { name: 'Сметана 15%', amountBase: '2 ст. л.' },
      ],
      steps: [
        'Разомните творог вилкой с яйцом, щепоткой соли и ложкой муки.',
        'Сформируйте небольшие шайбы и слегка обваляйте в муке.',
        'Обжарьте на тихом огне по 3 минуты с каждой стороны до золотистой корочки.',
        'Подавайте тёплыми со сметаной.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['lactose', 'eggs', 'gluten'],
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
      image: '/images/hero-baton-table.jpg',
      note: 'Бюджетный тёплый завтрак за 10 минут — заряжает энергией до обеда.',
      requiredItemIds: ['buckwheat'],
      ingredients: [
        { name: 'Хлопья овсяные (геркулес)', amountBase: '120 г' },
        { name: 'Вода или молоко', amountBase: '400 мл' },
        { name: 'Яблоко свежее', amountBase: '1 шт' },
        { name: 'Корица и щепотка соли', amountBase: 'по вкусу' },
      ],
      steps: [
        'Вскипятите воду или молоко, всыпьте овсяные хлопья и щепотку соли.',
        'Варите на тихом огне 6–7 минут, периодически помешивая.',
        'Нарежьте яблоко кубиками и вмешайте в готовую кашу вместе с корицей.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: [],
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
        'Вылейте на сковороду на слабом огне и плавно помешивайте 3 минуты.',
        'Выложите на тёплый хлеб и посыпьте рубленым укропом.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['eggs', 'gluten', 'lactose'],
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
      image: '/images/dish-cutlets-buckwheat.jpg',
      note: 'Удобно использовать гречку, сваренную с вечера.',
      requiredItemIds: ['buckwheat', 'eggs', 'sourcream'],
      ingredients: [
        { name: 'Гречка ядрица', amountBase: '120 г' },
        { name: 'Яйца куриные С1', amountBase: '2 шт' },
        { name: 'Сметана 15%', amountBase: '2 ст. л.' },
        { name: 'Укроп свежий', amountBase: '2 веточки' },
      ],
      steps: [
        'Отварите гречку в воде 1:2 на тихом огне 15 минут (или разогрейте вчерашнюю).',
        'Сварите яйца всмятку или вкрутую за 7–9 минут.',
        'Выложите гречку с ложкой сметаны, яйцом и свежей зеленью.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['eggs', 'lactose'],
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
      image: '/images/dish-lunchbox-prep.jpg',
      note: 'Лёгкий и яркий завтрак без глютена.',
      requiredItemIds: ['eggs', 'cucumber_tomato', 'dill'],
      ingredients: [
        { name: 'Яйца куриные С1', amountBase: '4 шт' },
        { name: 'Помидоры черри', amountBase: '120 г' },
        { name: 'Укроп и петрушка', amountBase: '2 веточки' },
        { name: 'Растительное масло', amountBase: '1 ч. л.' },
      ],
      steps: [
        'Нарежьте помидоры половинками и слегка прогрейте на сковороде 2 минуты.',
        'Залейте взбитыми с солью яйцами, накройте крышкой и готовьте 5 минут.',
        'Посыпьте свежей зеленью перед подачей.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['eggs'],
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
      image: '/images/dish-cutlets-buckwheat.jpg',
      note: 'Сытный растительный завтрак, который легко приготовить сразу на 2 утра.',
      leftover: 'Удобно взять с собой в контейнере',
      requiredItemIds: ['buckwheat', 'onion_carrot', 'dill'],
      ingredients: [
        { name: 'Гречка ядрица', amountBase: '150 г' },
        { name: 'Лук репчатый', amountBase: '1 шт' },
        { name: 'Растительное масло', amountBase: '1 ст. л.' },
        { name: 'Укроп свежий', amountBase: '2 веточки' },
      ],
      steps: [
        'Отварите гречку 1:2 с щепоткой соли под крышкой 15 минут.',
        'Обжарьте мелко нарезанный лук до мягкой золотистости.',
        'Смешайте гречку с луком и свежим укропом.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: ['onion'],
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
        'Поджарьте хлеб на сухой сковороде до лёгкого хруста.',
        'Отварите яйца вкрутую и нарежьте кружочками.',
        'Выложите сверху огурцы, помидоры и зелень.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['eggs', 'gluten'],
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
      image: '/images/hero-baton-table.jpg',
      note: 'Простая нежная каша без молока и глютена.',
      requiredItemIds: [],
      ingredients: [
        { name: 'Рис круглозёрный', amountBase: '130 г' },
        { name: 'Вода', amountBase: '450 мл' },
        { name: 'Яблоко или груша', amountBase: '1 шт' },
        { name: 'Щепотка соли', amountBase: 'по вкусу' },
      ],
      steps: [
        'Промойте рис и залейте водой, доведите до кипения.',
        'Варите на тихом огне под крышкой 15–17 минут.',
        'Добавьте натёртое яблоко и дайте настояться 3 минуты.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: [],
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
      image: '/images/dish-lunchbox-prep.jpg',
      note: 'Моментальный завтрак без плиты — подходит и для ссобойки.',
      requiredItemIds: ['cucumber_tomato', 'dill'],
      ingredients: [
        { name: 'Хлебцы гречневые', amountBase: '6 шт' },
        { name: 'Хумус или паштет из нута', amountBase: '100 г' },
        { name: 'Огурец свежий', amountBase: '1 шт' },
        { name: 'Укроп', amountBase: '2 веточки' },
      ],
      steps: [
        'Намажьте хлебцы хумусом.',
        'Сверху выложите тонкие ломтики огурца и веточки укропа.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: ['sesame'],
      priceForTwo: 145,
      batchFriendly: false,
      categoryLabel: 'За 5 минут',
      proteinG: 8,
      carbsG: 36,
    },
  ],

  lunch: [
    {
      id: 'ru-ln-shchi-chicken',
      slot: 'lunch',
      dish: 'Домашние куриные щи с капустой и хлебом',
      time: '35 мин',
      portions: '4–6 порций',
      image: '/images/dish-soup-cabbage.jpg',
      note: 'Кастрюля сразу на 2–3 дня — на следующий день щи только вкуснее.',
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
        'Залейте курицу 2 л холодной воды, доведите до кипения, снимите пену и варите 15 минут.',
        'Добавьте картофель кубиками и тонко нашинкованную капусту.',
        'Обжарьте лук с морковью и добавьте за 10 минут до готовности.',
        'Посолите, добавьте лавровый лист и подавайте с хлебом.',
      ],
      diets: ['omnivore'],
      tags: ['onion', 'gluten'],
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
      image: '/images/dish-soup-cabbage.jpg',
      note: 'Любимый русский суп впрок — экономит и время, и деньги на обедах.',
      leftover: 'Отлично стоит 3 дня в холодильнике',
      requiredItemIds: ['cabbage', 'potato', 'onion_carrot', 'sourcream'],
      ingredients: [
        { name: 'Свёкла свежая', amountBase: '2 шт' },
        { name: 'Капуста белокочанная', amountBase: '350 г' },
        { name: 'Картофель', amountBase: '4 шт' },
        { name: 'Морковь и лук', amountBase: '1 шт + 1 шт' },
        { name: 'Сметана 15%', amountBase: '2 ст. л.' },
      ],
      steps: [
        'Отварите нарезанный картофель и капусту в подсоленной воде 12 минут.',
        'Натрите свёклу и морковь, слегка потушите на сковороде с луком 7 минут.',
        'Переложите зажарку в кастрюлю и потомите под крышкой ещё 10 минут.',
        'Подавайте со сметаной и свежей зеленью.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['onion', 'lactose'],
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
      image: '/images/dish-soup-cabbage.jpg',
      note: 'Очень сытный и бюджетный суп — много белка без мяса.',
      leftover: 'На 2–3 сытных обеда без доплаты',
      requiredItemIds: ['potato', 'onion_carrot', 'dill'],
      ingredients: [
        { name: 'Горох колотый жёлтый', amountBase: '250 г' },
        { name: 'Картофель', amountBase: '4 шт' },
        { name: 'Морковь', amountBase: '1 шт' },
        { name: 'Укроп свежий', amountBase: '2 веточки' },
      ],
      steps: [
        'Промойте горох, залейте 2 л воды и варите 25 минут до мягкости.',
        'Добавьте кубики картофеля и натёртую морковь, варите ещё 15 минут.',
        'Посолите, добавьте лавровый лист и укроп.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: [],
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
      image: '/images/dish-fish-potatoes.jpg',
      note: 'Лёгкий и наваристый рыбный суп на 2 дня.',
      leftover: 'Быстро разогревается на следующий обед',
      requiredItemIds: ['fish', 'potato', 'onion_carrot', 'dill'],
      ingredients: [
        { name: 'Филе минтая', amountBase: '400 г' },
        { name: 'Картофель', amountBase: '4 шт' },
        { name: 'Морковь', amountBase: '1 шт' },
        { name: 'Укроп свежий', amountBase: '3 веточки' },
      ],
      steps: [
        'Отварите нарезанный картофель и морковь в 1,8 л подсоленной воды 12 минут.',
        'Добавьте кусочки минтая и лавровый лист, варите на тихом огне 10 минут.',
        'Посыпьте укропом и дайте настояться 5 минут.',
      ],
      diets: ['omnivore', 'pescatarian'],
      tags: ['fish'],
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
      image: '/images/dish-soup-cabbage.jpg',
      note: 'Быстрый растительный суп с нежным вкусом — без глютена и лактозы.',
      requiredItemIds: ['onion_carrot', 'potato'],
      ingredients: [
        { name: 'Чечевица красная', amountBase: '220 г' },
        { name: 'Морковь', amountBase: '1 шт' },
        { name: 'Картофель', amountBase: '2 шт' },
        { name: 'Растительное масло', amountBase: '1 ст. л.' },
      ],
      steps: [
        'Промойте чечевицу, добавьте кубики картофеля и моркови, залейте водой.',
        'Варите 18–20 минут до полной мягкости овощей и чечевицы.',
        'Посолите, приправьте зеленью и при желании пробейте блендером.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: [],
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
      image: '/images/dish-chicken-pasta.jpg',
      note: 'Быстрый горячий обед — хорошо держит форму в контейнере.',
      leftover: 'Отлично на ссобойку завтра',
      requiredItemIds: ['chicken', 'pasta', 'onion_carrot', 'sourcream'],
      ingredients: [
        { name: 'Филе куриной грудки', amountBase: '400 г' },
        { name: 'Макароны перья', amountBase: '280 г' },
        { name: 'Лук репчатый', amountBase: '1 шт' },
        { name: 'Сметана 15%', amountBase: '3 ст. л.' },
      ],
      steps: [
        'Отварите перья в подсоленной воде, оставив полкружки воды от варки.',
        'Обжарьте кусочки курицы с луком 7–8 минут до золотистости.',
        'Вмешайте сметану с водой от пасты, прогрейте 2 минуты и соедините с макаронами.',
      ],
      diets: ['omnivore'],
      tags: ['gluten', 'lactose', 'onion'],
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
      image: '/images/dish-lunchbox-prep.jpg',
      note: 'Настоящее домашнее блюдо из доступных сезонных овощей.',
      leftover: 'Разогревается за 2 минуты — идеально впрок',
      requiredItemIds: ['cabbage', 'potato', 'onion_carrot', 'dill'],
      ingredients: [
        { name: 'Капуста белокочанная', amountBase: '600 г' },
        { name: 'Картофель', amountBase: '400 г' },
        { name: 'Морковь', amountBase: '1 шт' },
        { name: 'Растительное масло', amountBase: '2 ст. л.' },
      ],
      steps: [
        'Нашинкуйте капусту, натрите морковь и нарежьте картофель кубиками.',
        'Обжарьте морковь с капустой 7 минут, добавьте картофель и полстакана воды.',
        'Тушите под крышкой 20 минут до мягкости, посолите и посыпьте укропом.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: [],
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
      image: '/images/dish-cutlets-buckwheat.jpg',
      note: 'Сытно, полезно и заметно дешевле филе — выручает при скромном бюджете.',
      leftover: 'Отлично хранится 2 дня',
      requiredItemIds: ['buckwheat', 'onion_carrot'],
      ingredients: [
        { name: 'Печень куриная', amountBase: '450 г' },
        { name: 'Гречка ядрица', amountBase: '220 г' },
        { name: 'Лук репчатый', amountBase: '1 шт' },
        { name: 'Сметана 15%', amountBase: '2 ст. л.' },
      ],
      steps: [
        'Отварите гречку 1:2 на тихом огне 15 минут.',
        'Обжарьте лук до прозрачности, добавьте печень и готовьте 8–10 минут.',
        'Добавьте ложку сметаны, соль и прогрейте 2 минуты. Подайте с гречкой.',
      ],
      diets: ['omnivore'],
      tags: ['onion', 'lactose'],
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
      image: '/images/dish-fish-potatoes.jpg',
      note: 'Один противень — минимум мытья посуды и обед на два дня.',
      requiredItemIds: ['chicken', 'potato', 'cucumber_tomato', 'dill'],
      ingredients: [
        { name: 'Филе куриное', amountBase: '450 г' },
        { name: 'Картофель', amountBase: '600 г' },
        { name: 'Огурцы и черри', amountBase: '250 г' },
        { name: 'Укроп', amountBase: '2 веточки' },
      ],
      steps: [
        'Нарежьте картофель дольками, сбрызните маслом, посолите и запекайте 15 минут (190 °C).',
        'Добавьте кусочки курицы рядом и готовьте ещё 15 минут.',
        'Подайте со свежими овощами и укропом.',
      ],
      diets: ['omnivore'],
      tags: [],
      priceForTwo: 265,
      batchFriendly: true,
      categoryLabel: 'Без глютена',
      proteinG: 34,
      carbsG: 48,
    },
    {
      id: 'ru-ln-lean-shchi',
      slot: 'lunch',
      dish: 'Постные щи с капустой и картофелем',
      time: '30 мин',
      portions: '5–6 порций',
      image: '/images/dish-soup-cabbage.jpg',
      note: 'Лёгкий и очень дешёвый русский суп — выручает в любой день.',
      requiredItemIds: ['cabbage', 'potato', 'onion_carrot', 'dill'],
      ingredients: [
        { name: 'Капуста белокочанная', amountBase: '500 г' },
        { name: 'Картофель', amountBase: '4 шт' },
        { name: 'Морковь', amountBase: '1 шт' },
        { name: 'Укроп и лавровый лист', amountBase: 'по вкусу' },
      ],
      steps: [
        'Вскипятите 2 л воды, добавьте кубики картофеля и варите 10 минут.',
        'Положите нашинкованную капусту и натёртую морковь, варите ещё 15 минут.',
        'Посолите, добавьте лавровый лист и укроп.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: [],
      priceForTwo: 95,
      batchFriendly: true,
      categoryLabel: 'Суп · ультрабюджет',
      proteinG: 5,
      carbsG: 32,
    },
  ],

  dinner: [
    {
      id: 'ru-dn-cutlets-buckwheat',
      slot: 'dinner',
      dish: 'Котлеты с гречкой и свежим салатом',
      time: '25 мин',
      portions: '4–6 порций',
      image: '/images/dish-cutlets-buckwheat.jpg',
      note: 'Классический сытный ужин — сразу закладываем порцию на завтра.',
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
        'Промойте гречку, залейте водой 1:2, посолите и варите 15 минут.',
        'Смешайте фарш с луком, яйцом и солью. Сформируйте 6–8 котлет.',
        'Обжарьте по 4 минуты с каждой стороны и дотушите 5 минут под крышкой.',
        'Подайте со свежим салатом.',
      ],
      diets: ['omnivore'],
      tags: ['pork', 'red_meat', 'eggs', 'onion'],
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
      image: '/images/dish-cutlets-buckwheat.jpg',
      note: 'Нежнее и дешевле свинины — нравится и взрослым, и детям.',
      leftover: 'Легко брать на работу в контейнере',
      requiredItemIds: ['chicken', 'potato', 'cucumber_tomato', 'dill'],
      ingredients: [
        { name: 'Фарш из курицы', amountBase: '450 г' },
        { name: 'Картофель', amountBase: '600 г' },
        { name: 'Огурец свежий', amountBase: '2 шт' },
        { name: 'Укроп', amountBase: '2 веточки' },
      ],
      steps: [
        'Отварите картофель до мягкости и разомните с ложкой отвара.',
        'Сформируйте котлеты из куриного фарша и обжарьте по 4–5 минут с каждой стороны.',
        'Подайте с нарезанным огурцом и укропом.',
      ],
      diets: ['omnivore'],
      tags: [],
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
      image: '/images/dish-lunchbox-prep.jpg',
      note: 'Одна кастрюля на 2–3 ужина — ароматный и очень выгодный вариант.',
      leftover: 'На следующий день становится ещё рассыпчатее',
      requiredItemIds: ['chicken', 'onion_carrot'],
      ingredients: [
        { name: 'Курица (бедро или филе)', amountBase: '500 г' },
        { name: 'Рис длиннозёрный', amountBase: '300 г' },
        { name: 'Морковь', amountBase: '2 шт' },
        { name: 'Лук репчатый', amountBase: '1 шт' },
      ],
      steps: [
        'Обжарьте кусочки курицы с морковью соломкой и луком 10 минут.',
        'Всыпьте промытый рис, залейте водой на 1,5 см выше крупы и посолите.',
        'Томите под крышкой на самом тихом огне 20 минут, не перемешивая.',
      ],
      diets: ['omnivore'],
      tags: ['onion'],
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
        'Выложите филе минтая рядом и готовьте ещё 15 минут.',
        'Посыпьте свежим укропом.',
      ],
      diets: ['omnivore', 'pescatarian'],
      tags: ['fish'],
      priceForTwo: 270,
      batchFriendly: true,
      categoryLabel: 'Лёгкий ужин',
      proteinG: 30,
      carbsG: 46,
    },
    {
      id: 'ru-dn-chicken-drumsticks',
      slot: 'dinner',
      dish: 'Запечённая куриная голень с картошкой',
      time: '40 мин',
      portions: '4–5 порций',
      image: '/images/dish-fish-potatoes.jpg',
      note: 'Один из самых бюджетных мясных ужинов: поставил в духовку и готово.',
      requiredItemIds: ['potato', 'dill'],
      ingredients: [
        { name: 'Голень куриная', amountBase: '700 г' },
        { name: 'Картофель', amountBase: '700 г' },
        { name: 'Растительное масло', amountBase: '1 ст. л.' },
        { name: 'Соль и паприка', amountBase: 'по вкусу' },
      ],
      steps: [
        'Перемешайте картофель и голени с маслом, солью и паприкой.',
        'Выложите на противень и запекайте 35–40 минут при 190 °C до румяной корочки.',
      ],
      diets: ['omnivore'],
      tags: [],
      priceForTwo: 205,
      batchFriendly: true,
      categoryLabel: 'Хит экономии',
      proteinG: 29,
      carbsG: 48,
    },
    {
      id: 'ru-dn-pasta-navy',
      slot: 'dinner',
      dish: 'Макароны по-флотски с фаршем',
      time: '20 мин',
      portions: '4 порции',
      image: '/images/dish-chicken-pasta.jpg',
      note: 'Знакомый с детства быстрый ужин сразу на пару дней.',
      requiredItemIds: ['pasta', 'mince', 'onion_carrot'],
      ingredients: [
        { name: 'Макароны перья или рожки', amountBase: '300 г' },
        { name: 'Фарш домашний', amountBase: '350 г' },
        { name: 'Лук репчатый', amountBase: '1 шт' },
      ],
      steps: [
        'Отварите макароны в подсоленной воде.',
        'Обжарьте лук и фарш до рассыпчатости и румяности (10 минут).',
        'Соедините с макаронами и прогрейте вместе 2 минуты.',
      ],
      diets: ['omnivore'],
      tags: ['gluten', 'pork', 'red_meat', 'onion'],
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
        'Отварите макароны в подсоленной воде.',
        'Обжарьте лук до золотистости, вмешайте сметану и ложку воды от пасты.',
        'Соедините с макаронами и посыпьте зеленью.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['gluten', 'onion', 'lactose'],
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
      image: '/images/dish-fish-potatoes.jpg',
      note: 'Простое русское блюдо без лишних трат — вкусно с любым салатом.',
      requiredItemIds: ['potato', 'dill'],
      ingredients: [
        { name: 'Картофель', amountBase: '700 г' },
        { name: 'Растительное масло', amountBase: '2 ст. л.' },
        { name: 'Укроп свежий', amountBase: '3 веточки' },
        { name: 'Соль', amountBase: 'по вкусу' },
      ],
      steps: [
        'Нарежьте картофель соломкой или тонкими ломтиками и обсушите.',
        'Жарьте на хорошо разогретом масле 15–18 минут, переворачивая 3 раза.',
        'Посолите в конце и посыпьте свежим укропом.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: [],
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
      image: '/images/dish-lunchbox-prep.jpg',
      note: 'Сытный растительный ужин с белком — готовится быстрее мяса.',
      leftover: 'Удобно брать в контейнере с рисом или гречкой',
      requiredItemIds: ['onion_carrot', 'dill'],
      ingredients: [
        { name: 'Фасоль красная (банка)', amountBase: '400 г' },
        { name: 'Морковь', amountBase: '1 шт' },
        { name: 'Томатная паста', amountBase: '1 ст. л.' },
        { name: 'Укроп и петрушка', amountBase: '2 веточки' },
      ],
      steps: [
        'Обжарьте натёртую морковь на ложке масла 5 минут.',
        'Добавьте фасоль, томатную пасту и 3 ст. л. воды, тушите 8 минут.',
        'Посолите и щедро посыпьте свежей зеленью.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: [],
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
      image: '/images/dish-lunchbox-prep.jpg',
      note: 'Полезный сытный ужин без глютена и молочных продуктов.',
      requiredItemIds: ['cucumber_tomato', 'dill'],
      ingredients: [
        { name: 'Рис круглозёрный', amountBase: '200 г' },
        { name: 'Нут консервированный', amountBase: '250 г' },
        { name: 'Огурцы и помидоры', amountBase: '250 г' },
        { name: 'Укроп свежий', amountBase: '2 веточки' },
      ],
      steps: [
        'Отварите рис в подсоленной воде 15 минут.',
        'Прогрейте нут на сковороде с каплей масла 3 минуты и смешайте с рисом.',
        'Подайте со свежими овощами и зеленью.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'],
      tags: [],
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
      image: '/images/dish-fish-potatoes.jpg',
      note: 'Простой белковый ужин — отлично заходит и на следующий обед.',
      requiredItemIds: ['fish', 'cucumber_tomato', 'dill'],
      ingredients: [
        { name: 'Филе минтая', amountBase: '450 г' },
        { name: 'Рис', amountBase: '220 г' },
        { name: 'Огурец свежий', amountBase: '2 шт' },
        { name: 'Укроп', amountBase: '2 веточки' },
      ],
      steps: [
        'Отварите рис до готовности.',
        'Обжарьте филе минтая по 4 минуты с каждой стороны со щепоткой соли.',
        'Подайте с рисом, огурцами и зеленью.',
      ],
      diets: ['omnivore', 'pescatarian'],
      tags: ['fish'],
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
      image: '/images/dish-chicken-pasta.jpg',
      note: 'Уютный русский ужин на скорую руку — когда нет сил стоять у плиты.',
      requiredItemIds: ['onion_carrot', 'sourcream'],
      ingredients: [
        { name: 'Вареники с картошкой', amountBase: '500 г' },
        { name: 'Лук репчатый', amountBase: '1 шт' },
        { name: 'Сметана 15%', amountBase: '2 ст. л.' },
      ],
      steps: [
        'Отварите вареники в подсоленной воде 4–5 минут после всплытия.',
        'Обжарьте лук до золотистого цвета и полейте им вареники.',
        'Подавайте со сметаной.',
      ],
      diets: ['omnivore', 'pescatarian', 'vegetarian'],
      tags: ['gluten', 'onion', 'lactose'],
      priceForTwo: 165,
      batchFriendly: false,
      categoryLabel: 'Уютно за 15 мин',
      proteinG: 10,
      carbsG: 66,
    },
  ],
};

export function estimateDishCost(
  dish: RussianSwipeDish,
  people: PeopleOption,
  store: StoreName
): number {
  const peopleCount = getPeopleCount(people);
  const storeMult = STORE_MULTIPLIERS[store] || 1;
  return Math.max(40, Math.round((dish.priceForTwo * (peopleCount / 2) * storeMult) / 5) * 5);
}

export function getMatchingDishesForSlot(
  slot: MealSlot,
  dietType: DietType,
  hasRestrictions: boolean,
  excludedTags: string[],
  budget: number,
  people: PeopleOption,
  store: StoreName,
  mealSlotsCount: number
): RussianSwipeDish[] {
  const blocked = new Set(hasRestrictions ? excludedTags : []);
  const all = RUSSIAN_SWIPE_DISHES[slot];

  let filtered = all.filter(
    (d) => d.diets.includes(dietType) && !d.tags.some((t) => blocked.has(t))
  );

  // Relax dislike tags only if user excluded everything in this slot
  if (filtered.length === 0) {
    filtered = all.filter((d) => d.diets.includes(dietType));
  }
  if (filtered.length === 0) {
    filtered = all;
  }

  // Approximate fair share of weekly budget for this meal slot
  const mealMult = getMealsMultiplier(Math.max(1, mealSlotsCount));
  const perSlotTarget =
    (budget / 7 / Math.max(1, mealMult)) * (slot === 'breakfast' ? 0.65 : 1.15);

  return [...filtered].sort((a, b) => {
    const costA = estimateDishCost(a, people, store);
    const costB = estimateDishCost(b, people, store);
    const fitsA = costA <= perSlotTarget * 1.35 ? 1 : 0;
    const fitsB = costB <= perSlotTarget * 1.35 ? 1 : 0;
    if (fitsA !== fitsB) return fitsB - fitsA;
    if (a.batchFriendly !== b.batchFriendly) return a.batchFriendly ? -1 : 1;
    return costA - costB;
  });
}

/** Interleaved day-free tasting deck of Russian dishes for user to swipe likes/dislikes */
export function buildPreferenceSwipeDeck(
  mealSlots: MealSlot[],
  poolsBySlot: Record<MealSlot, RussianSwipeDish[]>,
  maxCards = 12
): RussianSwipeDish[] {
  const ordered = getOrderedMealSlots(mealSlots);
  const deck: RussianSwipeDish[] = [];
  const maxLen = Math.max(...ordered.map((s) => poolsBySlot[s].length));

  for (let round = 0; round < maxLen && deck.length < maxCards; round += 1) {
    for (const slot of ordered) {
      const candidate = poolsBySlot[slot][round];
      if (candidate && deck.length < maxCards) {
        deck.push(candidate);
      }
    }
  }
  return deck;
}

/**
 * Builds a complete 7-day meal plan with zero skipped meals:
 * - Prioritizes user's liked dishes
 * - Replaces any disliked dish automatically with safe matching alternatives
 * - Groups consecutive days when prepDays is 2 or 3
 */
export function buildAutoWeeklyPlan(
  mealSlots: MealSlot[],
  prepDays: PrepDaysOption,
  likedIds: Set<string>,
  dislikedIds: Set<string>,
  poolsBySlot: Record<MealSlot, RussianSwipeDish[]>
): Record<string, Partial<Record<MealSlot, string>>> {
  const ordered = getOrderedMealSlots(mealSlots);
  const blockSize = prepDays === '3' ? 3 : prepDays === '2' ? 2 : 1;
  const plan: Record<string, Partial<Record<MealSlot, string>>> = {};

  for (const d of WEEK_DAYS) {
    plan[d.id] = {};
  }

  for (const slot of ordered) {
    const allSafe = poolsBySlot[slot];
    const liked = allSafe.filter((d) => likedIds.has(d.id));
    const neutral = allSafe.filter(
      (d) => !likedIds.has(d.id) && !dislikedIds.has(d.id)
    );
    // Guarantee non-empty pool so no meal slot is ever skipped
    const rotation =
      liked.length > 0
        ? [...liked, ...neutral]
        : neutral.length > 0
          ? neutral
          : allSafe;

    let cursor = 0;
    for (let start = 0; start < WEEK_DAYS.length; start += blockSize) {
      const chosen = rotation[cursor % rotation.length];
      cursor += 1;
      for (let i = start; i < Math.min(WEEK_DAYS.length, start + blockSize); i += 1) {
        plan[WEEK_DAYS[i].id][slot] = chosen.id;
      }
    }
  }

  return plan;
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
  people: PeopleOption,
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
    totalServings: filledMealsPerPerson * peopleCount,
    bySlotCount,
    replacements,
  };
}

/** Extra catalog products triggered by Russian dishes not already in INITIAL_SHOPPING_ITEMS */
const EXTRA_PLAN_ITEMS: Record<
  string,
  { matchSubstrings: string[]; item: Omit<ShoppingItem, 'checked' | 'inHome'> }
> = {
  tvorog: {
    matchSubstrings: ['творог'],
    item: {
      id: 'ext_tvorog',
      name: 'Творог 5–9%',
      unit: '700 г',
      dept: 'Молочное и яйца',
      price: 219,
      usage: 'на домашние сырники',
      swaps: [],
    },
  },
  oats: {
    matchSubstrings: ['геркулес', 'овсян'],
    item: {
      id: 'ext_oats',
      name: 'Хлопья овсяные (геркулес)',
      unit: '500 г',
      dept: 'Крупы и бакалея',
      price: 59,
      usage: 'на утренние каши',
      swaps: [],
    },
  },
  apples: {
    matchSubstrings: ['яблок'],
    item: {
      id: 'ext_apples',
      name: 'Яблоки сезонные',
      unit: '800 г',
      dept: 'Овощи и зелень',
      price: 99,
      usage: 'в утреннюю кашу',
      swaps: [],
    },
  },
  beet: {
    matchSubstrings: ['свёкл'],
    item: {
      id: 'ext_beet',
      name: 'Свёкла свежая',
      unit: '800 г',
      dept: 'Овощи и зелень',
      price: 49,
      usage: 'в домашний борщ',
      swaps: [],
    },
  },
  split_peas: {
    matchSubstrings: ['горох'],
    item: {
      id: 'ext_peas',
      name: 'Горох колотый жёлтый',
      unit: '800 г',
      dept: 'Крупы и бакалея',
      price: 69,
      usage: 'на густой гороховый суп',
      swaps: [],
    },
  },
  red_lentils: {
    matchSubstrings: ['чечевиц'],
    item: {
      id: 'ext_lentils',
      name: 'Чечевица красная',
      unit: '450 г',
      dept: 'Крупы и бакалея',
      price: 119,
      usage: 'на крем-суп и гарнир',
      swaps: [],
    },
  },
  rice: {
    matchSubstrings: ['рис'],
    item: {
      id: 'ext_rice',
      name: 'Рис круглозёрный или длиннозёрный',
      unit: '800 г',
      dept: 'Крупы и бакалея',
      price: 94,
      usage: 'на плов, кашу или гарнир к рыбе',
      swaps: [],
    },
  },
  chicken_liver: {
    matchSubstrings: ['печень куриная'],
    item: {
      id: 'ext_liver',
      name: 'Печень куриная',
      unit: '700 г',
      dept: 'Мясо и рыба',
      price: 199,
      usage: 'тушёная печень к гречке',
      swaps: [],
    },
  },
  drumsticks: {
    matchSubstrings: ['голень куриная'],
    item: {
      id: 'ext_drumsticks',
      name: 'Голень куриная',
      unit: '1,2 кг',
      dept: 'Мясо и рыба',
      price: 239,
      usage: 'запекание с картошкой в духовке',
      swaps: [],
    },
  },
  beans: {
    matchSubstrings: ['фасоль'],
    item: {
      id: 'ext_beans',
      name: 'Фасоль красная консервированная',
      unit: '2 банки',
      dept: 'Крупы и бакалея',
      price: 158,
      usage: 'быстрое тушёное блюдо с белком',
      swaps: [],
    },
  },
  chickpeas: {
    matchSubstrings: ['нут консерв'],
    item: {
      id: 'ext_chickpeas',
      name: 'Нут консервированный',
      unit: '1 банка',
      dept: 'Крупы и бакалея',
      price: 109,
      usage: 'к рису и салатам',
      swaps: [],
    },
  },
  hummus: {
    matchSubstrings: ['хумус'],
    item: {
      id: 'ext_hummus',
      name: 'Хумус классический',
      unit: '200 г',
      dept: 'Овощи и зелень',
      price: 129,
      usage: 'на утренние хлебцы',
      swaps: [],
    },
  },
  varenyky: {
    matchSubstrings: ['вареники'],
    item: {
      id: 'ext_varenyky',
      name: 'Вареники с картофелем',
      unit: '500 г',
      dept: 'Заморозка',
      price: 149,
      usage: 'быстрый ужин за 15 минут',
      swaps: [],
    },
  },
};

/**
 * Rebuilds the shopping list directly from the dishes actually present
 * in the 7-day plan so rejected dishes disappear and replacement ingredients appear.
 */
export function buildShoppingListForWeeklyPlan(
  plan: Record<string, Partial<Record<MealSlot, string>>>,
  mealSlots: MealSlot[],
  dietType: DietType,
  hasRestrictions: boolean,
  excludedTags: string[],
  includeVitamins: boolean,
  prevItems: ShoppingItem[]
): ShoppingItem[] {
  const ordered = getOrderedMealSlots(mealSlots);
  const blocked = new Set(hasRestrictions ? excludedTags : []);
  const prevById = new Map(prevItems.map((i) => [i.id, i]));

  // Gather unique dishes in the 7-day plan
  const dishIds = new Set<string>();
  const usedBaseIds = new Map<string, string[]>();
  const extraMatches = new Map<string, string[]>();

  for (const day of WEEK_DAYS) {
    for (const slot of ordered) {
      const id = plan[day.id]?.[slot];
      if (!id || dishIds.has(id)) continue;
      dishIds.add(id);
      const dish = findAnyRussianDish(slot, id);
      if (!dish) continue;

      for (const reqId of dish.requiredItemIds) {
        const list = usedBaseIds.get(reqId) || [];
        if (!list.includes(dish.dish)) list.push(dish.dish);
        usedBaseIds.set(reqId, list);
      }

      const ingText = dish.ingredients.map((ig) => ig.name.toLowerCase()).join(' | ');
      for (const [extKey, cfg] of Object.entries(EXTRA_PLAN_ITEMS)) {
        if (cfg.matchSubstrings.some((s) => ingText.includes(s))) {
          // Respect allergen tags for extra items too
          if (extKey === 'tvorog' && (dietType === 'vegan' || blocked.has('lactose'))) continue;
          if (extKey === 'hummus' && blocked.has('sesame')) continue;
          if (extKey === 'varenyky' && blocked.has('gluten')) continue;
          if (
            (extKey === 'chicken_liver' || extKey === 'drumsticks') &&
            dietType !== 'omnivore'
          ) {
            continue;
          }
          const list = extraMatches.get(extKey) || [];
          if (!list.includes(dish.dish)) list.push(dish.dish);
          extraMatches.set(extKey, list);
        }
      }
    }
  }

  const next: ShoppingItem[] = [];

  for (const base of INITIAL_SHOPPING_ITEMS) {
    const usedBy = usedBaseIds.get(base.id);
    if (!usedBy || usedBy.length === 0) continue;

    // Enforce diet & restriction safety even if a fallback dish mentioned it
    if (base.id === 'mince' && dietType !== 'omnivore') continue;
    if (base.id === 'chicken' && dietType !== 'omnivore') continue;
    if (
      base.id === 'fish' &&
      (dietType === 'vegetarian' || dietType === 'vegan' || blocked.has('fish'))
    ) {
      continue;
    }
    if (base.id === 'eggs' && (dietType === 'vegan' || blocked.has('eggs'))) continue;

    const prev = prevById.get(base.id);
    const keepChecked = prev?.checked ?? false;
    const keepHome = prev?.inHome ?? false;
    const usageText =
      usedBy.length === 1
        ? usedBy[0]
        : `${usedBy.slice(0, 2).join(', ')}${usedBy.length > 2 ? ` +${usedBy.length - 2}` : ''}`;

    if (base.id === 'mince' && (blocked.has('pork') || blocked.has('red_meat'))) {
      next.push({
        ...base,
        name: 'Фарш из курицы или индейки (без свинины и говядины)',
        price: 319,
        usage: usageText,
        checked: keepChecked,
        inHome: keepHome,
        swaps: base.swaps.map((s) => ({ ...s })),
      });
      continue;
    }

    if (base.id === 'sourcream' && (dietType === 'vegan' || blocked.has('lactose'))) {
      next.push({
        ...base,
        name:
          dietType === 'vegan'
            ? 'Соус растительный или хумус'
            : 'Сметана безлактозная 15%',
        unit: '250 г',
        price: dietType === 'vegan' ? 149 : 139,
        usage: usageText,
        checked: keepChecked,
        inHome: keepHome,
        swaps: [],
      });
      continue;
    }

    if (base.id === 'pasta' && blocked.has('gluten')) {
      next.push({
        ...base,
        name: 'Макароны без глютена (рисовые или кукурузные)',
        unit: '400 г',
        price: 149,
        usage: usageText,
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
        usage: usageText,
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
        usage: usageText,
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

    next.push({
      ...(prev && !isStaleRestrictionName ? prev : base),
      name: prev && !isStaleRestrictionName && prev.name !== base.name ? prev.name : base.name,
      unit: prev && !isStaleRestrictionName ? prev.unit : base.unit,
      price: prev && !isStaleRestrictionName ? prev.price : base.price,
      usage: usageText,
      checked: keepChecked,
      inHome: keepHome,
      swaps: (prev && !isStaleRestrictionName ? prev.swaps : base.swaps).map((s) => ({
        ...s,
      })),
    });
  }

  // Append dish-specific extra ingredients (beet, peas, tvorog, oats, rice, lentils, etc.)
  for (const [extKey, usedBy] of extraMatches.entries()) {
    const cfg = EXTRA_PLAN_ITEMS[extKey];
    if (!cfg) continue;
    const prev = prevById.get(cfg.item.id);
    const usageText =
      usedBy.length === 1 ? usedBy[0] : `${usedBy.slice(0, 2).join(', ')}`;
    next.push({
      ...cfg.item,
      usage: usageText,
      checked: prev?.checked ?? false,
      inHome: prev?.inHome ?? false,
      swaps: cfg.item.swaps.map((s) => ({ ...s })),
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
}

export function estimatePlanNutrition(
  plan: Record<string, Partial<Record<MealSlot, string>>>,
  mealSlots: MealSlot[],
  people: PeopleOption,
  includeVitamins: boolean,
  hasRestrictions: boolean,
  excludedTags: string[],
  dietType: DietType
): PlanNutritionSummary {
  const ordered = getOrderedMealSlots(mealSlots);
  const peopleCount = getPeopleCount(people);
  const blocked = new Set(hasRestrictions ? excludedTags : []);

  let totalP = 0;
  let totalC = 0;
  for (const day of WEEK_DAYS) {
    for (const slot of ordered) {
      const dish = findAnyRussianDish(slot, plan[day.id]?.[slot]);
      if (dish) {
        totalP += dish.proteinG;
        totalC += dish.carbsG;
      }
    }
  }

  // Add modest protein/carbs boost when fruit/berries/nuts vitamin pack is included
  const extraNutsAllowed =
    includeVitamins && !blocked.has('nuts') && !blocked.has('peanuts');
  const vitaminProteinBonus = includeVitamins ? (extraNutsAllowed ? 5 : 2) : 0;
  const vitaminCarbsBonus = includeVitamins ? 22 : 0;

  const avgProteinG = Math.round(totalP / 7 + vitaminProteinBonus);
  const avgCarbsG = Math.round(totalC / 7 + vitaminCarbsBonus);

  // Typical balanced daily adult reference norm
  const proteinNormG = 80;
  const carbsNormG = 250;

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

  return {
    avgProteinG,
    avgCarbsG,
    proteinNormG,
    carbsNormG,
    proteinPct: Math.min(100, Math.round((avgProteinG / proteinNormG) * 100)),
    carbsPct: Math.min(100, Math.round((avgCarbsG / carbsNormG) * 100)),
    totalWeeklyPortions: peopleCount * ordered.length * 7,
    mealsPerDay: ordered.length,
    vitamins,
    extraVitaminsIncluded: includeVitamins,
  };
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
