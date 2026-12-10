// Готовое меню TGB. Используется, пока в Firestore нет ни одной позиции,
// и загружается в базу одним нажатием из админ-панели владельца.
export const menuSeed = [
  {
    id: 'dish-beshbarmak',
    name: 'Бешбармак',
    cat: 'Национальное',
    weight: '900 г',
    price: 890,
    desc: 'Домашняя лапша ручной работы, томлёная конина и баранина, насыщенный бульон, лук и зелень. Подаём на традиционном блюде.',
    img: './images/beshbarmak.jpg'
  },
  {
    id: 'dish-kuurdak',
    name: 'Куурдак',
    cat: 'Национальное',
    weight: '400 г',
    price: 780,
    desc: 'Баранина, обжаренная в казане с луком, картофелем и специями. Глубокий вкус открытого огня.',
    img: './images/kuurdak.jpg'
  },
  {
    id: 'dish-lagman',
    name: 'Лагман',
    cat: 'Горячее',
    weight: '380 г',
    price: 420,
    desc: 'Тянутая вручную лапша, говядина и овощи в ароматном соусе джусай, с острым соусом на выбор.',
    img: './images/lagman.jpg'
  },
  {
    id: 'dish-plov',
    name: 'Плов',
    cat: 'Горячее',
    weight: '350 г',
    price: 480,
    desc: 'Плов на курдючном жире: рис девзира, баранина, жёлтая морковь, зира и барбарис.',
    img: './images/plov.jpg'
  },
  {
    id: 'dish-manty',
    name: 'Манты',
    cat: 'Горячее',
    weight: '320 г / 4 шт',
    price: 390,
    desc: 'Сочные манты с рубленой бараниной и луком, тонкое тесто, подаём со сметаной и соусом.',
    img: './images/manty.jpg'
  },
  {
    id: 'dish-shashlik',
    name: 'Шашлык из баранины',
    cat: 'Горячее',
    weight: '300 г',
    price: 550,
    desc: 'Мякоть молодого барашка на углях, маринад из лука и специй, с лавашом и свежими овощами.',
    img: './images/shashlik.jpg'
  },
  {
    id: 'dish-shorpo',
    name: 'Шорпо',
    cat: 'Супы',
    weight: '400 мл',
    price: 340,
    desc: 'Крепкий бараний бульон с крупными кусками мяса, картофелем и морковью. Согревает и возвращает силы.',
    img: './images/shorpo.jpg'
  },
  {
    id: 'dish-ashlyamfu',
    name: 'Ашлямфу',
    cat: 'Супы',
    weight: '350 г',
    price: 320,
    desc: 'Холодный острый суп с тянутой лапшой, овощами и домашним соусом. Освежающая классика Каракола.',
    img: './images/ashlyamfu.jpg'
  },
  {
    id: 'dish-samsa',
    name: 'Самса',
    cat: 'Закуски',
    weight: '180 г',
    price: 150,
    desc: 'Слоёная самса с бараниной из тандыра. Хрустящее тесто и сочная начинка.',
    img: './images/samsa.jpg'
  },
  {
    id: 'dish-boorsok',
    name: 'Боорсоки',
    cat: 'Закуски',
    weight: '150 г',
    price: 180,
    desc: 'Тёплые боорсоки по домашнему рецепту, с мёдом и каймаком. Идеально к чаю.',
    img: './images/boorsok.jpg'
  },
  {
    id: 'dish-salad',
    name: 'Салат из свежих овощей',
    cat: 'Закуски',
    weight: '250 г',
    price: 260,
    desc: 'Помидоры, огурцы, красный лук и зелень, заправка из домашнего масла и лимона.',
    img: './images/salad.jpg'
  },
  {
    id: 'dish-tandyr-nan',
    name: 'Тандырная лепёшка',
    cat: 'Закуски',
    weight: '220 г',
    price: 90,
    desc: 'Горячая лепёшка из тандыра, подаём с каймаком и сливочным маслом.',
    img: './images/tandyr-nan.jpg'
  },
  {
    id: 'bar-tea-green',
    name: 'Чай зелёный с чабрецом',
    cat: 'Бар',
    weight: '1 л / чайник',
    price: 220,
    desc: 'Крупнолистовой зелёный чай с горным чабрецом, подаём в чайнике с пиалами.',
    img: './images/tea-green.jpg'
  },
  {
    id: 'bar-tea-lemon',
    name: 'Чай чёрный с лимоном и мёдом',
    cat: 'Бар',
    weight: '1 л / чайник',
    price: 240,
    desc: 'Насыщенный чёрный чай, лимон и мёд из горных трав.',
    img: './images/tea-lemon.jpg'
  },
  {
    id: 'bar-tea-seabuckthorn',
    name: 'Чай облепиховый',
    cat: 'Бар',
    weight: '0,5 л',
    price: 290,
    desc: 'Облепиха, апельсин и мёд — витаминный напиток с ярким вкусом.',
    img: './images/tea-seabuckthorn.jpg'
  },
  {
    id: 'bar-latte',
    name: 'Латте',
    cat: 'Бар',
    weight: '300 мл',
    price: 280,
    desc: 'Двойной эспрессо на свежеобжаренном зерне и мягкое молоко с плотной пеной.',
    img: './images/latte.jpg'
  },
  {
    id: 'bar-cappuccino',
    name: 'Капучино',
    cat: 'Бар',
    weight: '250 мл',
    price: 260,
    desc: 'Классический капучино: бархатное молоко, ореховый эспрессо и идеальный баланс.',
    img: './images/cappuccino.jpg'
  },
  {
    id: 'bar-orange-juice',
    name: 'Апельсиновый фреш',
    cat: 'Бар',
    weight: '300 мл',
    price: 320,
    desc: 'Свежевыжатый сок из спелых апельсинов, без сахара и воды.',
    img: './images/orange-juice.jpg'
  },
  {
    id: 'bar-mors',
    name: 'Ягодный морс',
    cat: 'Бар',
    weight: '300 мл',
    price: 220,
    desc: 'Домашний морс из смородины и малины, лёгкая кислинка и минимум сахара.',
    img: './images/mors.jpg'
  },
  {
    id: 'bar-lemonade',
    name: 'Домашний лимонад',
    cat: 'Бар',
    weight: '400 мл',
    price: 260,
    desc: 'Клубника, лимон, мята и тархун — освежающий авторский лимонад со льдом.',
    img: './images/lemonade.jpg'
  },
  {
    id: 'bar-kymyz',
    name: 'Кымыз',
    cat: 'Бар',
    weight: '250 мл',
    price: 250,
    desc: 'Натуральный кымыз из кобыльего молока, освежающий и слегка игристый.',
    img: './images/kymyz.jpg'
  },
  {
    id: 'bar-ayran',
    name: 'Айран',
    cat: 'Бар',
    weight: '250 мл',
    price: 150,
    desc: 'Домашний айран из натурального кефира, с солью и зеленью — к плову и шашлыку.',
    img: './images/ayran.jpg'
  },
  {
    id: 'bar-beer',
    name: 'Пиво светлое',
    cat: 'Бар',
    weight: '0,5 л',
    price: 320,
    desc: 'Светлый лагер с мягкой хмелевой горчинкой, подаём охлаждённым в бокале.',
    img: './images/beer.jpg'
  },
  {
    id: 'bar-water',
    name: 'Вода минеральная',
    cat: 'Бар',
    weight: '0,5 л',
    price: 120,
    desc: 'Горная минеральная вода: негазированная или с газом.',
    img: './images/water.jpg'
  }
];
