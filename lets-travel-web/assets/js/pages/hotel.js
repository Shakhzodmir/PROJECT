/* hotel.js - Hotel page (package "hotel"): Figma 2:42691 (+ sold-out state 2:42748, tablet / mobile / dark twins are CSS).
   URL: hotel.html?id=h2 picks the hotel from DEMO.data.hotels (falls back to h1); ?soldout=1 opens the sold-out state.
   Behaviour: gallery lightbox, "Все удобства" / "Всё о номере" modals, expandable description, date range + guests popovers,
   "Обновить" (re-runs the mock search: dates with a red dot in the calendar - the 20th to the 25th - are sold out), "Забронировать" -> hotel-booking.html.
   Choice for the booking page: link hotel-booking.html?id=<hotel>&room=<room> and DEMO.store key "hotel.pick" (hotel, room, dates, nights, guests, price). */
(function (w, d) {
  'use strict';
  var D = w.DEMO, UI = w.UI, esc = D.esc, data = D.data, main = d.getElementById('main');
  var qs = new URLSearchParams(w.location.search);
  var hotel = data.hotels.filter(function (h) { return h.id === qs.get('id'); })[0] || data.hotels[0];

  /* ---------- mock content (copy of the design; other hotels get a short generated text) ---------- */
  var IMG = 'assets/img/hotel/';
  var PHOTOS = [1, 2, 3, 4, 5].map(function (n) { return IMG + 'gallery-' + n + '.jpg'; });
  var ROOM_PHOTOS = [1, 2, 3, 4].map(function (n) { return IMG + 'room-' + n + '.jpg'; });
  var ROOM_TITLE = 'Standard Double room with city view (twin beds) (Child bed is not included, extra bed not included)';
  var ROOM_IDS = ['r1', 'r2', 'r3'];
  var ADDRESS = 'Московская область, Одинцовский район, с. Немчиновка, ул. 2-я Запрудная, д. 36';
  var ABOUT_1 = '«Oscar Boutique Hotel» находится в Ташкенте. Этот бутик-отель находится в 4 км от центра города. Вы можете прогуляться и изучить окрестности бутик-отеля — Музей изобразительных искусств Узбекистана, Оперный театр имени Навои и Памятник Амиру Тимуру.';
  var ABOUT_2 = ['Вы можете зайти в бар. Самое время вкусно поесть! Загляните в ресторан. Выпейте чашечку кофе в кафе, и, кто знает, может быть, оно окажется лучшим в городе. На территории есть бесплатный Wi-Fi. Более подробную информацию уточняйте при регистрации. Если вы путешествуете на машине, вы можете припарковаться на парковке. Также для гостей доступны следующие услуги: массажный кабинет, сауна, спа-центр, баня, хамам и врач. Любители спорта оценят фитнес-центр и тренажерный зал. Вам не придется скучать, так как в бутик-отеле есть караоке. Туристы, которые не могут жить без плавания, оценят бассейн, крытый бассейн и открытый бассейн. Если вы хотите сделать свое путешествие еще более комфортным, вы можете заказать трансфер. Доступно для гостей с ограниченными возможностями: лифт помогает им подняться на самые высокие этажи. Для гостей бутик-отеля доступны и другие услуги. Например, прачечная, химчистка, банкомат, индивидуальная регистрация заезда и отъезда, глажка и прокат автомобилей.',
    'Персонал бутик-отеля говорит на английском и русском языках.'];
  var AMEN = [
    ['В номере', ['Ванная комната', 'Двуспальная кровать', 'Вид во двор', 'Кондиционер', 'Телевизор', 'Фен']],
    ['Еда и напитки', ['Бар', 'Ресторан', 'Кафе']],
    ['Спорт и отдых', ['Фитнес-центр', 'Тренажерный зал', 'Бассейн', 'Крытый бассейн', 'Открытый бассейн', 'Сауна', 'Баня и хамам', 'Спа-центр', 'Массажный кабинет', 'Караоке']],
    ['Услуги', ['Бесплатный Wi-Fi', 'Парковка', 'Трансфер', 'Прачечная', 'Химчистка', 'Банкомат', 'Прокат автомобилей', 'Глажка', 'Врач', 'Лифт для гостей с ограниченными возможностями']]
  ];
  var ROOM_FEATS = ['Площадь 28 м²', 'Две односпальные кровати (twin)', 'Вид на город', 'Собственная ванная комната с душем', 'Кондиционер', 'Телевизор и бесплатный Wi-Fi', 'Мини-бар', 'Сейф'];
  var RATE = hotel.designed ? 2500 : Math.round(hotel.price / hotel.nights);   // USD per night; designed hotels = 7 500 USD for 3 nights like the Figma card
  var DEF_DATES = '11 февр, вт — 14 февр, пт';                                  // the label of the design until the visitor picks dates
  var MON = ['янв', 'февр', 'март', 'апр', 'мая', 'июн', 'июл', 'авг', 'сент', 'окт', 'нояб', 'дек'];
  var MONF = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
  var DOW = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  var NIGHTS = ['ночь', 'ночи', 'ночей'];

  function aboutText(h) { return h.designed ? ABOUT_1 : '«' + h.name + '» находится в районе ' + h.area + '. Объект расположен в 4 км от центра города. Вы можете прогуляться и изучить окрестности: музеи, театры и главные памятники города.'; }
  function addressOf(h) { return h.designed ? ADDRESS : h.area + ', ул. Центральная, д. 12'; }

  /* ---------- dates ---------- */
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function iso(t) { return t.getFullYear() + '-' + p2(t.getMonth() + 1) + '-' + p2(t.getDate()); }
  function parse(s) { var a = s.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); }
  function today() { var t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); }
  function fmt(t) { return t.getDate() + ' ' + MON[t.getMonth()] + ', ' + DOW[t.getDay()]; }
  function busy(t) { var n = t.getDate(); return n >= 20 && n <= 25; }                            // demo rule: nights on the 20th-25th are sold out
  function busyRange(a) { for (var t = new Date(a.from); t < a.to; t.setDate(t.getDate() + 1)) if (busy(t)) return true; return false; }
  function nightsOf(a) { return Math.max(1, Math.round((a.to - a.from) / 86400000)); }

  /* ---------- state: the picked values (pending) and the values the room list was built for (applied) ---------- */
  var saved = D.store.get('search', null) || {};
  var st = { from: null, to: null, custom: false, adults: 2, children: 1, infants: 0, guestsCustom: false, applied: null, soldout: qs.get('soldout') === '1' };
  if (saved.from && saved.to) { st.from = parse(saved.from); st.to = parse(saved.to); st.custom = true; }
  else { var f0 = new Date(today().getFullYear(), 1, 11); if (f0 <= today()) f0 = new Date(f0.getFullYear() + 1, 1, 11); st.from = f0; st.to = new Date(f0.getFullYear(), 1, 14); }
  if (saved.adults != null) { st.adults = saved.adults; st.children = saved.children || 0; st.infants = saved.infants || 0; st.guestsCustom = true; }
  function snap() { return { from: st.from, to: st.to, adults: st.adults, children: st.children, infants: st.infants }; }
  st.applied = snap();
  if (!st.soldout) st.soldout = busyRange(st.applied);

  function datesLabel() { return st.custom ? fmt(st.from) + ' — ' + fmt(st.to) : DEF_DATES; }
  function guestsLabel() {
    var s = st.adults + ' ' + UI.plural(st.adults, ['взрослый', 'взрослых', 'взрослых']);
    if (st.children) s += ', ' + st.children + ' ' + UI.plural(st.children, ['ребёнок', 'ребёнка', 'детей']);
    if (st.infants) s += ', ' + st.infants + ' ' + UI.plural(st.infants, ['младенец', 'младенца', 'младенцев']);
    return s;
  }
  function persist() {   // carry the visitor's own choice to the next pages (the search state is shared with index / hotels)
    var p = {};
    if (st.custom) { p.from = iso(st.from); p.to = iso(st.to); }
    if (st.guestsCustom) { p.adults = st.adults; p.children = st.children; p.infants = st.infants; }
    if (Object.keys(p).length) UI.search.set(p);
  }

  /* ---------- markup ---------- */
  function chip(icon, text) { return '<span class="chip">' + D.icon(icon, { size: 20 }) + text + '</span>'; }
  function chipsHTML() { return '<div class="hd-chips"><button type="button" class="chip" data-amen>Все удобства' + D.icon('chevron-right', { size: 20 }) + '</button>' + chip('bath', 'Ванная комната') + chip('hotel', 'Двуспальная кровать') + chip('fullscreen', 'Вид во двор') + '</div>'; }
  function galleryHTML() {
    var tiles = PHOTOS.map(function (src, i) {
      return '<button type="button" class="hd-tile" data-photo="' + i + '" aria-label="Фото ' + (i + 1) + ' из ' + PHOTOS.length + '"><img src="' + src + '" alt="' + esc(hotel.name) + ', фото ' + (i + 1) + '">' +
        (i === PHOTOS.length - 1 ? '<span class="hd-tile__more"><b>83</b><span>Photos</span></span>' : '') + '</button>';
    }).join('');
    return '<div class="hd-gal"><div class="hd-gallery" data-gallery>' + tiles + '</div><span class="hd-pill" data-pill>1/' + PHOTOS.length + '</span></div>';
  }
  function aboutHTML() {
    return '<section class="hd-about"><h2 class="hd-h2">Об отеле и заселении</h2><p class="hd-p">' + esc(aboutText(hotel)) + '</p>' +
      '<div class="hd-more" data-more><div class="hd-more__clip" data-more-clip><p class="hd-p">' + esc(ABOUT_2[0]) + '<br>' + esc(ABOUT_2[1]) + '</p></div>' +
      '<div class="hd-more__fade"><button type="button" class="hd-more__btn" data-more-toggle aria-expanded="false">Развернуть</button></div></div><hr>' +
      '<div class="hd-rules"><h2 class="hd-h2">Правила заселения</h2><div class="hd-rules__row">' +
      '<div class="hd-rule">' + D.icon('arrow-checkin', { size: 24 }) + '<div><b>Заезд</b><span>с 14:00</span></div></div>' +
      '<div class="hd-rule">' + D.icon('arrow-checkout', { size: 24 }) + '<div><b>Выезд</b><span>до 12:00</span></div></div></div></div></section>';
  }
  function mapCardHTML() {
    return '<section class="hd-card hd-mapcard"><button type="button" class="hd-map" data-demo="Demo — карта недоступна в демо-версии" aria-label="Показать на карте"><img src="' + IMG + 'map.jpg" alt="Карта: ' + esc(addressOf(hotel)) + '"></button>' +
      '<div class="hd-addr">' + D.icon('location', { size: 24 }) + '<span>' + esc(addressOf(hotel)) + '</span></div></section>';
  }
  function dateCardHTML() {
    return '<section class="hd-card hd-datecard" aria-label="Даты и гости"><button type="button" class="hd-field" data-field="dates"><small>Заезд - Выезд</small><span data-v="dates">' + esc(datesLabel()) + '</span></button>' +
      '<button type="button" class="hd-field" data-field="guests"><small>Гости</small><span data-v="guests">' + esc(guestsLabel()) + '</span></button>' +
      '<button type="button" class="hd-refresh" data-refresh>' + D.icon('refresh', { size: 24 }) + 'Обновить</button></section>';
  }
  function stayText(a) { var n = nightsOf(a); return n + ' ' + UI.plural(n, NIGHTS) + ' / ' + a.adults + ' ' + UI.plural(a.adults, ['гость', 'гостя', 'гостей']); }
  function bookHref(id) { return D.href('hotel-booking', 'id=' + encodeURIComponent(hotel.id) + '&room=' + id); }
  function roomHTML(id) {
    var a = st.applied, n = nightsOf(a), meal = data.meals.filter(function (m) { return m.id === hotel.meal; })[0] || data.meals[data.meals.length - 1];
    var dl = new Date(a.from); dl.setDate(dl.getDate() - 7);
    var cancel = hotel.freeCancel ? '<div class="is-ok">' + D.icon('reply', { size: 20 }) + 'Бесплатная отмена до ' + (st.custom ? dl.getDate() + ' ' + MON[dl.getMonth()] : '26 дек') + ' 16:59</div>' : '<div class="is-off">' + D.icon('reply', { size: 20 }) + 'Отмена платная</div>';
    var imgs = ROOM_PHOTOS.map(function (src, i) { return '<button type="button" class="hd-room__img" data-room-photo="' + i + '" aria-label="Фото номера ' + (i + 1) + '"><img src="' + src + '" alt="Номер, фото ' + (i + 1) + '"></button>'; }).join('');
    return '<article class="hd-room" data-room="' + id + '"><div class="hd-room__media"><div class="hd-room__imgs" data-slider>' + imgs + '</div><span class="hd-pill" data-pill>1/' + ROOM_PHOTOS.length + '</span></div>' +
      '<h3 class="hd-room__title">' + esc(ROOM_TITLE) + '</h3>' +
      '<div class="hd-room__chips"><button type="button" class="chip" data-room-info="' + id + '">Всё о номере' + D.icon('chevron-right', { size: 20 }) + '</button>' + chip('bath', 'Ванная комната') + chip('hotel', 'Двуспальная кровать') + chip('fullscreen', 'Вид во двор') + '</div>' +
      '<div class="hd-room__extra"><div class="hd-room__terms">' + cancel + '<div class="' + (hotel.meal === 'none' ? 'is-off' : 'is-ok') + '">' + D.icon('food', { size: 20 }) + esc(meal.text) + '</div></div>' +
      '<div class="hd-room__buy"><a class="hd-book" href="' + bookHref(id) + '" data-book="' + id + '"><span>Забронировать</span><b>' + UI.price(RATE * n) + '</b></a><div class="hd-room__nights">' + stayText(a) + '</div></div></div></article>';
  }
  function roomsHTML() {
    if (st.soldout) {
      return '<h2 class="hd-rooms__title">Доступные номера</h2><div class="hd-rooms__list"><div class="hd-soldout" role="status"><span class="hd-soldout__ic">' + D.icon('calendar-event', { size: 32 }) + '</span>' +
        '<div><b>На выбранные даты всё распродано</b><span>Попробуйте выполнить поиск по другой дате.</span></div></div></div>';
    }
    var n = nightsOf(st.applied);
    return '<h2 class="hd-rooms__title">Доступные номера на ' + n + ' ' + UI.plural(n, NIGHTS) + '</h2><div class="hd-rooms__list">' + ROOM_IDS.map(roomHTML).join('') + '</div>';
  }
  function renderRooms() { D.$('[data-rooms]', main).innerHTML = roomsHTML(); }

  d.title = hotel.name + " - Let's travel";
  main.innerHTML = UI.stepper(1) + '<div class="hd"><header class="hd-head"><div class="hd-kind">' + (hotel.stars ? UI.stars(hotel.stars, { size: 20 }) : '') + '<span>' + esc(hotel.kind) + '</span></div>' +
    '<h1 class="hd-title">' + esc(hotel.name) + '</h1></header>' + galleryHTML() +
    '<div class="hd-grid"><div class="hd-main">' + chipsHTML() + aboutHTML() + '<section class="hd-rooms" data-rooms>' + roomsHTML() + '</section></div>' +
    '<aside class="hd-side">' + mapCardHTML() + dateCardHTML() + '</aside></div></div>';

  /* ---------- lightbox (gallery + room photos) and the two info modals ---------- */
  function lightbox(list, start, title) {
    var i = start, n = list.length, s;
    function onKey(e) { if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'ArrowRight') go(1); }
    s = D.modal('<div class="hd-lb"><button type="button" class="icon-btn hd-lb__close" data-close aria-label="Закрыть">' + D.icon('close', { size: 24 }) + '</button>' +
      '<div class="hd-lb__stage"><button type="button" class="round-btn hd-lb__nav hd-lb__nav--prev" data-lb="-1" aria-label="Предыдущее фото">' + D.icon('chevron-right', { size: 24 }) + '</button>' +
      '<img class="hd-lb__img" src="' + list[i] + '" alt="">' +
      '<button type="button" class="round-btn hd-lb__nav hd-lb__nav--next" data-lb="1" aria-label="Следующее фото">' + D.icon('chevron-right', { size: 24 }) + '</button></div>' +
      '<div class="hd-lb__bar"><span>' + esc(title) + '</span><span data-lb-count></span></div></div>', { className: 'wide hd-lbwrap', onClose: function () { d.removeEventListener('keydown', onKey); } });
    var img = D.$('.hd-lb__img', s.el), cnt = D.$('[data-lb-count]', s.el);
    function show() { img.src = list[i]; img.alt = title + ', фото ' + (i + 1); cnt.textContent = (i + 1) + ' / ' + n; }
    function go(dir) { i = (i + dir + n) % n; show(); }
    D.on(s.el, 'click', '[data-lb]', function (e, b) { go(+b.getAttribute('data-lb')); });
    d.addEventListener('keydown', onKey);
    show();
  }
  function amenModal() {
    var h = AMEN.map(function (g) { return '<div><h3>' + g[0] + '</h3><ul class="hd-list">' + g[1].map(function (t) { return '<li>' + D.icon('check-single', { size: 20 }) + '<span>' + esc(t) + '</span></li>'; }).join('') + '</ul></div>'; }).join('');
    D.modal('<div class="hd-modal"><div class="hd-modal__head"><h2>Все удобства</h2><button type="button" class="icon-btn" data-close aria-label="Закрыть">' + D.icon('close', { size: 24 }) + '</button></div>' + h + '</div>', { className: 'wide' });
  }
  function roomModal(id) {
    var a = st.applied, n = nightsOf(a);
    var photos = ROOM_PHOTOS.map(function (src, i) { return '<img src="' + src + '" alt="Номер, фото ' + (i + 1) + '">'; }).join('');
    var feats = ROOM_FEATS.map(function (t) { return '<li>' + D.icon('check-single', { size: 20 }) + '<span>' + esc(t) + '</span></li>'; }).join('');
    D.modal('<div class="hd-modal"><div class="hd-modal__head"><h2>Всё о номере</h2><button type="button" class="icon-btn" data-close aria-label="Закрыть">' + D.icon('close', { size: 24 }) + '</button></div>' +
      '<div class="hd-modal__photos">' + photos + '</div><p>' + esc(ROOM_TITLE) + '</p><ul class="hd-list">' + feats + '</ul>' +
      '<div class="hd-modal__foot"><div class="hd-modal__price">' + UI.price(RATE * n) + '<small>' + stayText(a) + '</small></div><a class="btn" href="' + bookHref(id) + '" data-book="' + id + '">Забронировать</a></div></div>', { className: 'wide' });
  }

  /* ---------- date range + guests popovers (the card edits pending values, "Обновить" applies them) ---------- */
  function setLabel(key, text) { D.$$('[data-v=' + key + ']', main).forEach(function (el) { el.textContent = text; }); }
  function monthHTML(y, m, a, b, prev, next, now) {
    var startDow = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
    function nav(dir) { return '<button type="button" class="cal__nav" data-nav="' + dir + '" aria-label="' + (dir < 0 ? 'Предыдущий месяц' : 'Следующий месяц') + '">' + D.icon('chevron-right', { size: 20 }).replace('<svg', '<svg' + (dir < 0 ? ' style="transform:rotate(180deg)"' : '')) + '</button>'; }
    var h = '<div class="cal__month"><div class="cal__head">' + (prev ? nav(-1) : '<span class="cal__nav is-hidden"></span>') + '<span>' + MONF[m] + ' ' + y + '</span>' + (next ? nav(1) : '<span class="cal__nav is-hidden"></span>') + '</div><div class="cal__grid">';
    ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].forEach(function (x) { h += '<div class="cal__dow">' + x + '</div>'; });
    for (var i = 0; i < startDow; i++) h += '<div></div>';
    for (var day = 1; day <= days; day++) {
      var t = new Date(y, m, day), cls = 'cal__day';
      if (t < now) cls += ' is-past';
      else if (busy(t)) cls += ' is-busy';
      if (a && +t === +a) cls += ' is-start';
      if (b && +t === +b) cls += ' is-end';
      if (a && b && t > a && t < b) cls += ' is-in';
      h += '<button type="button" class="' + cls + '" data-day="' + iso(t) + '">' + day + '</button>';
    }
    return h + '</div></div>';
  }
  function openCalendar(e, btn) {
    if (UI.isOpenFor(btn)) { UI.closePopover(); return; }
    var a = st.from, b = st.to, now = today(), view = new Date(a.getFullYear(), a.getMonth(), 1);
    var c = UI.popover(btn, '', { cls: 'pop--wide hd-cal', onClose: function () { btn.classList.remove('is-open'); } });
    btn.classList.add('is-open');
    function draw() {
      var y2 = view.getFullYear(), m2 = view.getMonth() + 1; if (m2 > 11) { m2 = 0; y2++; }
      var n = a && b ? nightsOf({ from: a, to: b }) : 0;
      c.el.innerHTML = '<div class="cal">' + monthHTML(view.getFullYear(), view.getMonth(), a, b, true, false, now) + monthHTML(y2, m2, a, b, false, true, now) + '</div>' +
        '<div class="cal__foot"><span>' + (a && !b ? 'Выберите дату выезда' : a && b ? fmt(a) + ' — ' + fmt(b) + ' · ' + n + ' ' + UI.plural(n, NIGHTS) : 'Выберите даты заезда и выезда') + '</span><span><i></i>всё распродано</span></div>';
      c.place();
    }
    draw();
    D.on(c.el, 'click', '[data-nav]', function (ev, el) { view = new Date(view.getFullYear(), view.getMonth() + (+el.getAttribute('data-nav')), 1); draw(); });
    D.on(c.el, 'click', '[data-day]', function (ev, el) {
      var t = parse(el.getAttribute('data-day'));
      if (!a || (a && b)) { a = t; b = null; }
      else if (+t < +a) a = t;
      else if (+t === +a) return;
      else b = t;
      if (a && b) { st.from = a; st.to = b; st.custom = true; setLabel('dates', datesLabel()); draw(); setTimeout(UI.closePopover, 250); } else draw();
    });
  }
  function openGuests(e, btn) {
    if (UI.isOpenFor(btn)) { UI.closePopover(); return; }
    function row(key, title, sub, min, max) { return '<div class="guests__row"><div>' + title + '<small>' + sub + '</small></div>' + UI.counter({ key: key, value: st[key], min: min, max: max }) + '</div>'; }
    var c = UI.popover(btn, '<div class="guests">' + row('adults', 'Взрослые', 'от 18 лет', 1, 10) + row('children', 'Дети', 'от 2 до 17 лет', 0, 6) + row('infants', 'Младенцы', 'до 2 лет', 0, 4) + '<button type="button" class="btn btn--sm btn--block" data-done>Готово</button></div>', { cls: 'pop--wide', align: 'right', onClose: function () { btn.classList.remove('is-open'); } });
    btn.classList.add('is-open');
    UI.bindCounters(c.el, function (key, v) { st[key] = v; st.guestsCustom = true; setLabel('guests', guestsLabel()); });
    D.on(c.el, 'click', '[data-done]', function () { UI.closePopover(); });
  }
  function apply() {
    UI.closePopover();
    st.applied = snap();
    st.soldout = busyRange(st.applied);
    renderRooms(); persist();
    var n = nightsOf(st.applied);
    D.toast(st.soldout ? 'На выбранные даты всё распродано' : 'Результаты обновлены: ' + n + ' ' + UI.plural(n, NIGHTS) + ', ' + guestsLabel());
  }
  function remember(id) {   // the choice for hotel-booking.html
    var a = st.applied, n = nightsOf(a);
    D.store.set('hotel.pick', { hotel: hotel.id, name: hotel.name, room: id, title: ROOM_TITLE, from: iso(a.from), to: iso(a.to), nights: n, adults: a.adults, children: a.children, infants: a.infants, price: RATE * n, currency: data.currency });
    persist();
  }
  function toggleMore(e, btn) {
    var box = btn.closest('[data-more]'), clip = D.$('[data-more-clip]', box), open = !box.classList.contains('is-open');
    box.classList.toggle('is-open', open);
    clip.style.height = open ? clip.scrollHeight + 'px' : '';
    btn.textContent = open ? 'Скрыть' : 'Развернуть';
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  D.on(main, 'click', '[data-photo]', function (e, b) { lightbox(PHOTOS, +b.getAttribute('data-photo'), hotel.name); });
  D.on(main, 'click', '[data-room-photo]', function (e, b) { lightbox(ROOM_PHOTOS, +b.getAttribute('data-room-photo'), ROOM_TITLE); });
  D.on(main, 'click', '[data-amen]', amenModal);
  D.on(main, 'click', '[data-room-info]', function (e, b) { roomModal(b.getAttribute('data-room-info')); });
  D.on(main, 'click', '[data-more-toggle]', toggleMore);
  D.on(main, 'click', '[data-field=dates]', openCalendar);
  D.on(main, 'click', '[data-field=guests]', openGuests);
  D.on(main, 'click', '[data-refresh]', apply);
  D.on(d, 'click', '[data-book]', function (e, a) { remember(a.getAttribute('data-book')); });
  main.addEventListener('scroll', function (e) {   // mobile: the gallery and the room photos are swipe sliders with a "1/5" counter
    var el = e.target;
    if (!el.matches || !el.matches('[data-gallery],[data-slider]')) return;
    var pill = el.parentNode.querySelector('[data-pill]');
    if (pill) pill.textContent = (Math.min(el.children.length - 1, Math.round(el.scrollLeft / Math.max(1, el.clientWidth))) + 1) + '/' + el.children.length;
  }, true);
  w.addEventListener('resize', function () { D.$$('.hd-more.is-open [data-more-clip]', main).forEach(function (c) { c.style.height = c.scrollHeight + 'px'; }); });
})(window, document);
