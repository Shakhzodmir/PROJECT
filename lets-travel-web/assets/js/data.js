/* Mock data for the whole demo. Everything here is invented / placeholder ("Demo - mock data"). Other builders: ADD keys, do not rename existing ones. */
window.DEMO = window.DEMO || {};
DEMO.data = {
  currency: 'USD',
  total: 5278,                       // the "5278 предложений" shown when no filter is active
  search: {
    defaultDates: '10 янв, пт - 17 янв, пт',   // label of the design until the visitor picks dates
    adults: 2, children: 1, infants: 1,
    destinations: [
      { name: 'Стамбул', sub: 'Турция' }, { name: 'Анталья', sub: 'Турция' }, { name: 'Бухара', sub: 'Узбекистан' },
      { name: 'Самарканд', sub: 'Узбекистан' }, { name: 'Ташкент', sub: 'Узбекистан' }, { name: 'Дубай', sub: 'ОАЭ' }
    ]
  },
  meals: [
    { id: 'breakfast', label: 'Завтрак', text: 'Завтрак включён' },
    { id: 'allinc', label: 'Всё включено', text: 'Всё включено' },
    { id: 'bld', label: 'Завтрак, обед и ужин', text: 'Завтрак, обед и ужин' },
    { id: 'bl', label: 'Завтрак + обед или ужин', text: 'Завтрак + обед или ужин' },
    { id: 'lunch', label: 'Обед', text: 'Обед включён' },
    { id: 'dinner', label: 'Ужин', text: 'Ужин включён' },
    { id: 'none', label: 'Не включено', text: 'Питание не включено' }
  ],
  sorts: [
    { id: 'rec', label: 'Сначала рекомендованные' }, { id: 'price-asc', label: 'Сначала дешёвые' },
    { id: 'price-desc', label: 'Сначала дорогие' }, { id: 'stars', label: 'По количеству звёзд' }
  ],
  /* hotels: h1..h5 are the five cards of the Figma list (identical texts, different photos, flag designed:true); h6..h11 are variants for filters/sort.
     photo = file name in assets/img/home/ without .jpg; price = total for the stay (USD) */
  hotels: [
    { id: 'h1', designed: true, name: 'Sunflower Avenue ZONT Hotel Group (Санфлауэр Авеню Отель Москва)', stars: 5, kind: 'Отель', area: 'Бейоглу, Стамбул', photo: 'hotel-1', price: 1402, old: 1550, discount: 37, nights: 3, guests: 2, freeCancel: true, meal: 'none' },
    { id: 'h2', designed: true, name: 'Sunflower Avenue ZONT Hotel Group (Санфлауэр Авеню Отель Москва)', stars: 5, kind: 'Отель', area: 'Бейоглу, Стамбул', photo: 'hotel-2', price: 1402, old: 1550, discount: 37, nights: 3, guests: 2, freeCancel: true, meal: 'none' },
    { id: 'h3', designed: true, name: 'Sunflower Avenue ZONT Hotel Group (Санфлауэр Авеню Отель Москва)', stars: 5, kind: 'Отель', area: 'Бейоглу, Стамбул', photo: 'hotel-3', price: 1402, old: 1550, discount: 37, nights: 3, guests: 2, freeCancel: true, meal: 'none' },
    { id: 'h4', designed: true, name: 'Sunflower Avenue ZONT Hotel Group (Санфлауэр Авеню Отель Москва)', stars: 5, kind: 'Отель', area: 'Бейоглу, Стамбул', photo: 'hotel-4', price: 1402, old: 1550, discount: 37, nights: 3, guests: 2, freeCancel: true, meal: 'none' },
    { id: 'h5', designed: true, name: 'Sunflower Avenue ZONT Hotel Group (Санфлауэр Авеню Отель Москва)', stars: 5, kind: 'Отель', area: 'Бейоглу, Стамбул', photo: 'hotel-5', price: 1402, old: 1550, discount: 37, nights: 3, guests: 2, freeCancel: true, meal: 'none' },
    { id: 'h6', name: 'Grand Bosphorus Palace', stars: 5, kind: 'Отель', area: 'Шишли, Стамбул', photo: 'hotel-2', price: 1860, old: 2190, discount: 15, nights: 3, guests: 2, freeCancel: true, meal: 'bld' },
    { id: 'h7', name: 'Blue Lagoon Resort & Spa', stars: 4, kind: 'Курортный отель', area: 'Кемер, Анталья', photo: 'hotel-3', price: 980, old: 1150, discount: 15, nights: 3, guests: 2, freeCancel: false, meal: 'allinc' },
    { id: 'h8', name: 'Silk Road Boutique Hotel', stars: 3, kind: 'Отель', area: 'Старый город, Бухара', photo: 'hotel-4', price: 320, nights: 3, guests: 2, freeCancel: true, meal: 'breakfast' },
    { id: 'h9', name: 'Registan Plaza', stars: 4, kind: 'Отель', area: 'Центр, Самарканд', photo: 'hotel-1', price: 540, old: 600, discount: 10, nights: 3, guests: 2, freeCancel: true, meal: 'breakfast' },
    { id: 'h10', name: 'Marina Suites Apartments', stars: 0, kind: 'Апартаменты', area: 'Дубай Марина, Дубай', photo: 'hotel-5', price: 760, nights: 3, guests: 2, freeCancel: false, meal: 'none' },
    { id: 'h11', name: 'Club Sera Garden', stars: 2, kind: 'Отель', area: 'Лара, Анталья', photo: 'hotel-5', price: 410, old: 520, discount: 21, nights: 3, guests: 2, freeCancel: false, meal: 'dinner' }
  ],
  /* placeholder reviewers (names are placeholders) */
  reviews: [
    { id: 'r1', name: 'Оля', stars: 5, when: '4 дня назад', title: 'Отличная поездка', text: 'Всё прошло отлично: встретили вовремя, гид рассказывал интересно, места красивые. Рекомендую брать эту экскурсию с утра, пока не жарко и мало людей. Спасибо организаторам за заботу.', photos: 3 },
    { id: 'r2', name: 'Дима', stars: 4, when: '1 неделю назад', title: 'Понравилось, но было жарко', text: 'Маршрут продуманный, времени на фото хватило. Из минусов — в середине дня очень жарко, берите воду и головной убор. В целом остались довольны.', photos: 0 },
    { id: 'r3', name: 'Sanjar', stars: 5, when: '2 недели назад', title: 'Лучшее, что мы сделали в поездке', text: 'Очень душевно и без спешки. Гид отвечал на все вопросы, показал места, о которых нет в путеводителях. Обязательно вернёмся ещё раз.', photos: 5 }
  ],
  footerLinks: ['About Us', 'Customer Support', 'Terms & Conditions']
};
