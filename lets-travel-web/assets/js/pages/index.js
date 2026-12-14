/* index.js - Home page (package "home"). Figma: desktop 2:39313, tablet 2:39396, mobile 2:41090 (dark twins 2:42877 / 2:42960 / 2:44704).
   hero (title + service tabs + search) -> popular destinations -> bonus banner -> hot tours -> excursions -> rent a car. Header and footer come from layout.js.
   Everything below is mock data (invented, "Demo"): see README. Class prefix: ix- */
(function (w, d) {
  'use strict';
  var D = w.DEMO, UI = w.UI, esc = D.esc, main = d.getElementById('main');
  var IMG = 'assets/img/index/';
  var NOT_YET = 'Demo — этот раздел недоступен в демо-версии';

  /* ---------- mock data ---------- */
  var TABS = [
    { id: 'hotels', label: 'Отели', img: 'tab-hotels' },
    { id: 'tours', label: 'Туры', img: 'tab-tours' },
    { id: 'excursions', label: 'Экскурсии', img: 'tab-excursions', href: 'excursions.html' },
    { id: 'car', label: 'Аренда авто', img: 'tab-car' },
    { id: 'taxi', label: 'Такси', img: 'tab-taxi' },
    { id: 'flights', label: 'Авиабилеты', img: 'tab-flights' }
  ];
  var COUNTRIES = [
    { name: 'Uzbekistan', img: 'dest-uzbekistan' }, { name: 'Turkiye', img: 'dest-turkiye' }, { name: 'United Arab Emirates', img: 'dest-uae' },
    { name: 'Egypt', img: 'dest-egypt' }, { name: 'Vietnam', img: 'dest-vietnam' }
  ];
  /* hot tours: id = hotel id of DEMO.data.hotels (there is no tour page, the hotel page is the closest detail page) */
  var TOURS = [
    { id: 'h1', name: 'Aroma Boutique Hotel 2*', photo: 'tour-1', room: 'Классический номер' },
    { id: 'h2', name: 'Citymax Hotel Ras Al Khaimah', photo: 'tour-2', room: 'Standard номер' },
    { id: 'h3', name: 'Aroma Boutique Hotel 2*', photo: 'tour-3', room: 'Классический номер' },
    { id: 'h4', name: 'Aroma Boutique Hotel 2*', photo: 'tour-4', room: 'Классический номер' }
  ];
  var CITIES = [['Ташкента', 'Ташкент'], ['Самарканда', 'Самарканд'], ['Бухары', 'Бухара'], ['Нукуса', 'Нукус'], ['Андижана', 'Андижан']];
  var EXC = {
    tashkent: { title: 'Однодневная экскурсия в Ташкент', img: 'exc-tashkent' },
    khiva: { title: 'Двухдневная экскурсия в Khiva', img: 'exc-khiva' },
    samarkand: { title: 'Двухдневная экскурсия в Самарканд', img: 'exc-samarkand' },
    bukhara: { title: 'Экскурсия в древнюю Бухару', img: 'exc-bukhara' }
  };
  var CARS = ['car-1', 'car-2', 'car-3', 'car-4'];
  var CAR_CHIPS = [['verified', 'Good condition', 1], ['finger', 'Free cancellation', 1], ['manual', 'Automatic'], ['cooler', 'A/C'], ['speed', '1500 km/rental'], ['gas', 'Gasonline'], ['seat', '5 seats'], ['luggage', '2 luggage'], ['calendar-event', 'Min. 2 days rental']];
  var DEMO_CAR = 'Demo — аренда авто недоступна в демо-версии';

  /* ---------- small pieces ---------- */
  function chip(icon, text, ok) { return '<li class="ix-chip' + (ok ? ' ix-chip--ok' : '') + '">' + D.icon(icon, { size: 20 }) + '<span>' + esc(text) + '</span></li>'; }
  function oldNow(old, now, cls) { return '<div class="' + cls + '"><s class="ix-old">' + old + '</s><b class="ix-now">' + now + '</b></div>'; }

  function heroHTML() {
    var tabs = TABS.map(function (t, i) {
      var img = '<img src="assets/img/home/' + t.img + '.png" alt="" width="24" height="24">';
      if (i === 0) return '<button type="button" class="ix-tab is-active" role="tab" aria-selected="true" aria-current="true">' + img + t.label + '</button>';
      if (t.href) return '<a class="ix-tab" role="tab" aria-selected="false" href="' + t.href + '">' + img + t.label + '</a>';
      return '<button type="button" class="ix-tab" role="tab" aria-selected="false" data-tab="' + t.id + '"' + (t.id === 'car' ? '' : ' data-demo="Demo — раздел «' + esc(t.label) + '» недоступен в демо-версии"') + '>' + img + t.label + '</button>';
    }).join('');
    return '<section class="hero-band hero-band--home ix-hero"><div class="hero-band__inner ix-hero__inner">' +
      '<h1 class="ix-hero__title">Откройте удивительные места <span>с Let\'s Trip</span></h1>' +
      '<div class="ix-tabs" role="tablist" aria-label="Что вы ищете">' + tabs + '</div>' + UI.searchBar({ btn: 'Найти отели' }) + '</div></section>';
  }

  function destHTML() {
    return '<section class="ix-sec ix-dest" id="destinations"><h2 class="ix-title">Популярные направления</h2><div class="ix-dest__row">' + COUNTRIES.map(function (c) {
      return '<a class="ix-country" href="hotels.html" data-country><img src="' + IMG + c.img + '.jpg" alt="" width="269" height="390"><span class="ix-country__name">' + esc(c.name) + '</span></a>';
    }).join('') + '</div></section>';
  }

  function adsHTML() {
    return '<section class="ix-ads" aria-labelledby="ix-ads-title"><div class="ix-ads__art" aria-hidden="true"><div class="ix-ads__art-in"><span class="ix-ads__shadow"></span><img src="' + IMG + 'gift.png" alt="" width="202" height="202"></div></div>' +
      '<div class="ix-ads__text"><div class="ix-ads__head"><h2 class="ix-ads__title" id="ix-ads-title">Зарегистрируйтесь и получите бонус!</h2>' +
      '<p>Новым зарегистрированным пользователям предоставляется бонус в размере 10$. Этот бонус можно использовать для покупки турпакетов</p></div>' +
      '<button type="button" class="btn ix-ads__btn" data-register>Зарегистрируйтесь сейчас</button></div></section>';
  }

  function tourHTML(t) {
    var chips = [['calendar-range', '12-16 декабря'], ['moon', '4 ночей'], ['hotel', t.room], ['tiket', 'Авиаперелёт'], ['food', 'Ультра все включено'], ['sheet', 'Мед. страхование'], ['bus', 'Груп. трансфер']]
      .map(function (c) { return chip(c[0], c[1]); }).join('');
    return '<article class="ix-tour"><img class="ix-tour__photo" src="' + IMG + t.photo + '.jpg" alt="" width="342" height="226">' +
      '<span class="badge ix-badge ix-tour__sale">-37%</span><span class="ix-badge ix-badge--hot ix-tour__left">осталось 2 дня</span>' +
      '<div class="ix-tour__body"><h3 class="ix-tour__title"><a class="ix-stretch" href="' + D.href('hotel', 'id=' + t.id) + '">' + esc(t.name) + '</a></h3>' +
      '<div class="ix-tour__place">Турция, Стамбул</div><ul class="ix-chips">' + chips + '</ul>' +
      '<div class="ix-tour__price"><div class="ix-tour__for">Цена за<br>2 взрослых</div>' + oldNow('от 679 USD', 'от 609 USD', 'ix-tour__sum') + '</div></div></article>';
  }
  function toursHTML() {
    return '<section class="ix-sec ix-sec--head ix-tours-sec" id="tours"><h2 class="ix-title">Горящие туры из ' +
      '<button type="button" class="ix-city" data-city aria-haspopup="true"><span class="ix-city__name" data-city-name>Ташкента</span>' + D.icon('arrow-down', { size: 24 }) + '</button></h2>' +
      '<a class="ix-all" href="hotels.html">Просмотреть все</a><div class="ix-sec__body ix-tours">' + TOURS.map(tourHTML).join('') + '</div></section>';
  }

  function excCard(key) {
    var e = EXC[key];
    return '<article class="ix-ecard ix-ecard--' + key + '"><img class="ix-ecard__img" src="' + IMG + e.img + '.jpg" alt="" width="464" height="188">' +
      '<div class="ix-ecard__body"><h3 class="ix-ecard__title"><a class="ix-stretch" href="excursion.html">' + esc(e.title) + '</a></h3>' + oldNow('от 679 USD', 'от 609 USD', 'ix-ecard__price') + '</div></article>';
  }
  function excHTML() {
    return '<section class="ix-sec ix-exc" id="excursions"><h2 class="ix-title">Экскурсии</h2><div class="ix-exc__grid">' +
      '<div class="ix-exc__col">' + excCard('tashkent') + excCard('khiva') + '</div>' +
      '<div class="ix-exc__col">' + excCard('samarkand') + '</div>' +
      '<div class="ix-exc__col">' + excCard('bukhara') + '<a class="ix-all ix-all--lg" href="excursion-list.html">Просмотреть все</a></div></div></section>';
  }

  function carHTML(photo) {
    return '<article class="ix-car"><img class="ix-car__photo" src="' + IMG + photo + '.jpg" alt="" width="250" height="226"><span class="badge ix-badge ix-car__sale">-37%</span>' +
      '<div class="ix-car__body"><h3 class="ix-car__title"><button type="button" class="ix-stretch" data-demo="' + DEMO_CAR + '">Nissan Sunny 2023</button><i class="ix-dot" aria-hidden="true"></i><span>Or similar sedan</span></h3>' +
      '<ul class="ix-chips">' + CAR_CHIPS.map(function (c) { return chip(c[0], c[1], c[2]); }).join('') + '</ul>' +
      oldNow('679 USD / day', '609 USD / day', 'ix-car__price') + '</div></article>';
  }
  function carsHTML() {
    return '<section class="ix-sec ix-sec--head ix-cars-sec" id="cars"><h2 class="ix-title">Аренда авто</h2>' +
      '<button type="button" class="ix-all" data-demo="' + DEMO_CAR + '">Просмотреть все</button><div class="ix-sec__body ix-cars">' + CARS.map(carHTML).join('') + '</div></section>';
  }

  /* ---------- page ---------- */
  main.innerHTML = heroHTML() + '<div class="ix-page">' + destHTML() + adsHTML() + toursHTML() + excHTML() + carsHTML() + '</div>';

  /* search: "Найти отели" saves the query and opens the hotel list (default of UI.mountSearch) */
  UI.mountSearch(main);

  /* tab "Аренда авто" scrolls to the rent-a-car block of this page, the other tabs without a page show a Demo toast (data-demo) */
  D.on(main, 'click', '[data-tab="car"]', function () { var s = d.getElementById('cars'); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); });

  /* country cards open the hotel list without a leftover search text */
  D.on(main, 'click', '[data-country]', function () { UI.search.set({ q: '' }); });

  /* "Горящие туры из <city>": small city menu, the heading follows the choice */
  var city = CITIES[0][0];
  D.on(main, 'click', '[data-city]', function (e, btn) {
    UI.menu(btn, CITIES.map(function (c) {
      return { label: c[1], active: c[0] === city, fn: function () { city = c[0]; D.$('[data-city-name]', main).textContent = c[0]; D.toast('Горящие туры из ' + c[0]); } };
    }));
  });

  /* bonus banner: "registers" the demo account (the header switches to the signed-in variant) */
  D.on(main, 'click', '[data-register]', function () {
    if (D.auth.isIn()) { D.toast('Вы уже в демо-аккаунте — бонус 10$ начислен (демо)'); return; }
    D.auth.set(true);
    D.toast('Демо: аккаунт создан, бонус 10$ начислен');
  });
})(window, document);
