/* UI helpers: plain functions on window.UI (classic script). Needs core.js (DEMO), icons-data.js and data.js. Load BEFORE layout.js.
   Every UI.xxx(...) that returns markup returns a STRING; UI.mountXxx(root) wires behaviour on already inserted markup. */
(function (w, d) {
  'use strict';
  var D = w.DEMO, UI = (w.UI = w.UI || {}), esc = D.esc, NB = ' ';
  var MON = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  var MONF = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
  var DOW = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function iso(t) { return t.getFullYear() + '-' + p2(t.getMonth() + 1) + '-' + p2(t.getDate()); }
  function parse(s) { var a = s.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); }

  /* ---------- formatting ---------- */
  UI.num = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB); };            // 95000 -> "95 000" (non-breaking spaces)
  UI.price = function (n, cur) { return UI.num(n) + NB + (cur || D.data.currency); };                       // "1 402 USD"
  UI.plural = function (n, f) { n = Math.abs(n) % 100; var n1 = n % 10; if (n > 10 && n < 20) return f[2]; if (n1 > 1 && n1 < 5) return f[1]; if (n1 === 1) return f[0]; return f[2]; }; // f = ['ночь','ночи','ночей']
  UI.stayText = function (nights, guests) { return nights + ' ' + UI.plural(nights, ['ночь', 'ночи', 'ночей']) + ', ' + guests + ' ' + UI.plural(guests, ['гость', 'гостя', 'гостей']); }; // "3 ночи, 2 гостя"
  UI.guestsText = function (g) {                                                                           // "2 взрослых, 1 ребенок, 1 младенец"
    var p = [g.adults + ' ' + UI.plural(g.adults, ['взрослый', 'взрослых', 'взрослых'])];
    if (g.children) p.push(g.children + ' ' + UI.plural(g.children, ['ребенок', 'ребенка', 'детей']));
    if (g.infants) p.push(g.infants + ' ' + UI.plural(g.infants, ['младенец', 'младенца', 'младенцев']));
    return p.join(', ');
  };
  UI.fmtDate = function (t) { return t.getDate() + ' ' + MON[t.getMonth()] + ', ' + DOW[t.getDay()]; };   // "10 янв, пт"
  UI.ic = function (name, size, cls) { return D.icon(name, { size: size, cls: cls }); };

  /* ---------- small markup helpers ---------- */
  UI.stars = function (n, o) {                                                                             // UI.stars(5, {size:24})
    o = o || {}; var s = '';
    for (var i = 0; i < n; i++) s += D.icon('star', { size: o.size || 20 });
    return '<span class="stars' + (o.cls ? ' ' + o.cls : '') + '" role="img" aria-label="' + n + ' ' + UI.plural(n, ['звезда', 'звезды', 'звёзд']) + '">' + s + '</span>';
  };
  UI.badge = function (text) { return '<span class="badge">' + esc(text) + '</span>'; };
  UI.chip = function (text, icon) { return '<span class="chip">' + (icon ? D.icon(icon, { size: 20 }) : '') + esc(text) + '</span>'; };
  UI.info = function (text, icon) { return '<div class="info">' + D.icon(icon || 'guarante', { size: 24 }) + '<span>' + text + '</span></div>'; };
  UI.checkbox = function (o) { return '<label class="check"><input type="checkbox"' + (o.name ? ' name="' + esc(o.name) + '"' : '') + (o.value != null ? ' value="' + esc(o.value) + '"' : '') + (o.checked ? ' checked' : '') + (o.attrs ? ' ' + o.attrs : '') + '><span class="check__box"></span><span' + (o.html != null ? ' class="check__html"' : '') + '>' + (o.html != null ? o.html : esc(o.label)) + '</span></label>'; };
  UI.radio = function (o) { return '<label class="radio"><input type="radio" name="' + esc(o.name) + '" value="' + esc(o.value) + '"' + (o.checked ? ' checked' : '') + '><span class="radio__box"></span><span>' + (o.html != null ? o.html : esc(o.label)) + '</span></label>'; };
  UI.switchEl = function (o) { return '<label class="switch"><input type="checkbox"' + (o.name ? ' name="' + esc(o.name) + '"' : '') + (o.checked ? ' checked' : '') + (o.attrs ? ' ' + o.attrs : '') + '><span class="switch__track"></span><span>' + esc(o.label || '') + '</span></label>'; };

  /* counter: UI.counter({key:'adults', value:2, min:1, max:10}) + UI.bindCounters(root, function(key, value, el){}) */
  UI.counter = function (o) {
    var v = o.value, min = o.min == null ? 0 : o.min, max = o.max == null ? 99 : o.max;
    return '<div class="counter" data-counter="' + esc(o.key) + '" data-min="' + min + '" data-max="' + max + '">' +
      '<button type="button" class="counter__btn" data-dir="-1" aria-label="Меньше"' + (v <= min ? ' disabled' : '') + '>' + D.icon('remove', { size: 24 }) + '</button>' +
      '<span class="counter__val" aria-live="polite">' + v + '</span>' +
      '<button type="button" class="counter__btn" data-dir="1" aria-label="Больше"' + (v >= max ? ' disabled' : '') + '>' + D.icon('add', { size: 24 }) + '</button></div>';
  };
  UI.bindCounters = function (root, onChange) {
    D.on(root, 'click', '.counter__btn', function (e, btn) {
      var c = btn.closest('.counter'), val = c.querySelector('.counter__val'), min = +c.getAttribute('data-min'), max = +c.getAttribute('data-max');
      var v = Math.max(min, Math.min(max, (+val.textContent) + (+btn.getAttribute('data-dir'))));
      val.textContent = v;
      c.querySelector('[data-dir="-1"]').disabled = v <= min;
      c.querySelector('[data-dir="1"]').disabled = v >= max;
      if (onChange) onChange(c.getAttribute('data-counter'), v, c);
    });
  };

  /* stepper / breadcrumb strip: UI.stepper(2) -> "Поиск > Выбор номера > [icon]Гости > Оплата" (index 0..3 = current step) */
  UI.stepper = function (cur, o) {
    o = o || {};
    var steps = o.steps || [['Поиск', 'hotels.html'], ['Выбор номера', 'hotel.html'], ['Гости', 'hotel-booking.html'], ['Оплата', null]];
    var h = '<div class="stepper"><nav class="stepper__row" aria-label="Шаги бронирования">';
    steps.forEach(function (s, i) {
      if (i) h += D.icon('chevron-right', { size: 20, cls: 'stepper__sep' });
      var cls = 'stepper__step' + (i === cur ? ' is-current' : i > cur ? ' is-next' : '');
      var label = (i === cur ? D.icon('man-with-suitcase', { size: 20 }) : '') + esc(s[0]);
      if (i < cur && s[1]) h += '<a class="' + cls + '" href="' + s[1] + '">' + label + '</a>';
      else if (i === cur) h += '<span class="' + cls + '" aria-current="step">' + label + '</span>';
      else h += '<button type="button" class="' + cls + '" data-demo>' + label + '</button>';
    });
    return h + '</nav></div>';
  };

  /* hotel card: UI.hotelCard(hotel, 'list'|'grid') */
  UI.hotelCard = function (h, view) {
    var meal = D.data.meals.filter(function (m) { return m.id === h.meal; })[0] || D.data.meals[6];
    var url = 'hotel.html?id=' + encodeURIComponent(h.id);
    var cancel = h.freeCancel ? '<div class="is-ok">' + D.icon('reply', { size: 20 }) + 'Бесплатная отмена</div>' : '<div class="is-off">' + D.icon('reply', { size: 20 }) + 'Отмена платная</div>';
    return '<article class="hotel-card' + (view === 'grid' ? ' hotel-card--grid' : '') + '" data-id="' + esc(h.id) + '">' +
      '<img class="hotel-card__photo" src="assets/img/home/' + esc(h.photo) + '.jpg" alt="' + esc(h.name) + '" width="342" height="285">' +
      (h.discount ? '<span class="badge hotel-card__badge">-' + h.discount + '%</span>' : '') +
      '<div class="hotel-card__body"><div class="hotel-card__main">' +
        '<div class="hotel-card__kind">' + (h.stars ? '<span class="hotel-card__stars">' + UI.stars(h.stars) + '</span>' : '') + '<span>' + esc(h.kind) + '</span></div>' +
        '<h3 class="hotel-card__title"><a href="' + url + '">' + esc(h.name) + '</a></h3>' +
        '<div class="hotel-card__meta"><button type="button" data-demo="Demo — карта недоступна в демо-версии">' + esc(h.area) + '</button><span aria-hidden="true">•</span><button type="button" data-demo="Demo — карта недоступна в демо-версии">Показать на карте</button></div>' +
      '</div><div class="hotel-card__extra">' + cancel +
        '<div class="' + (h.meal === 'none' ? 'is-off' : 'is-ok') + '">' + D.icon('food', { size: 20 }) + esc(meal.text) + '</div></div></div>' +
      '<div class="hotel-card__price">' + (h.old ? '<div class="hotel-card__old">' + UI.price(h.old) + '</div>' : '') +
        '<div class="hotel-card__now">' + UI.price(h.price) + '</div>' +
        '<div class="hotel-card__nights">' + UI.stayText(h.nights, h.guests) + '</div>' +
        '<a class="btn btn--sm" href="' + url + '">Выбрать</a></div></article>';
  };

  /* review card (shared by the hotel and excursion pages). "еще" carries data-review="<id>": the page opens its own lightbox. */
  UI.reviewCard = function (r) {
    var th = '';
    for (var i = 0; i < Math.min(r.photos || 0, 4); i++) th += '<span class="review__thumb"></span>';
    return '<article class="review" data-review="' + esc(r.id) + '"><div class="review__head">' + D.icon('avatar', { size: 48, cls: 'avatar' }) +
      '<div class="review__who"><div class="review__name">' + esc(r.name) + '</div><div class="review__sub">' + UI.stars(r.stars, { size: 16 }) + '<span>' + esc(r.when) + '</span></div></div></div>' +
      '<div class="review__title">' + esc(r.title) + '</div><p class="review__text">' + esc(r.text) + '</p>' +
      '<button type="button" class="review__more" data-review-more="' + esc(r.id) + '">еще</button>' + (th ? '<div class="review__thumbs">' + th + '</div>' : '') + '</article>';
  };

  /* ---------- popover (one at a time; closes on outside click / Esc / scroll) ---------- */
  var cur = null;
  UI.closePopover = function () {
    if (!cur) return;
    var c = cur; cur = null;
    if (c.el.parentNode) c.el.parentNode.removeChild(c.el);
    d.removeEventListener('mousedown', c.onDoc, true); d.removeEventListener('keydown', c.onKey); w.removeEventListener('scroll', c.onScroll, true); w.removeEventListener('resize', UI.closePopover);
    if (c.onClose) c.onClose();
  };
  UI.isOpenFor = function (anchor) { return !!cur && cur.anchor === anchor; };
  UI.popover = function (anchor, html, o) {                                                                // returns {el, close, place}
    o = o || {}; UI.closePopover();
    var el = d.createElement('div'); el.className = 'pop' + (o.cls ? ' ' + o.cls : ''); el.innerHTML = html;
    (d.getElementById('overlays') || d.body).appendChild(el);
    function place() {
      var r = anchor.getBoundingClientRect(), pw = el.offsetWidth, ph = el.offsetHeight;
      var left = o.align === 'right' ? r.right - pw : r.left; left = Math.max(8, Math.min(left, w.innerWidth - pw - 8));
      var top = r.bottom + (o.gap == null ? 8 : o.gap); if (top + ph > w.innerHeight - 8 && r.top - ph - 8 > 0) top = r.top - ph - 8;
      el.style.left = left + 'px'; el.style.top = top + 'px';
    }
    place();
    var c = { el: el, anchor: anchor, place: place, close: UI.closePopover, onClose: o.onClose };
    c.onDoc = function (e) { if (!el.contains(e.target) && !anchor.contains(e.target)) UI.closePopover(); };
    c.onKey = function (e) { if (e.key === 'Escape') UI.closePopover(); };
    c.onScroll = function (e) { if (!el.contains(e.target)) UI.closePopover(); };
    d.addEventListener('mousedown', c.onDoc, true); d.addEventListener('keydown', c.onKey); w.addEventListener('scroll', c.onScroll, true); w.addEventListener('resize', UI.closePopover);
    cur = c; return c;
  };
  /* menu popover: UI.menu(anchor, [{label, active, icon, href, demo, fn}], {align:'right'}) */
  UI.menu = function (anchor, items, o) {
    if (UI.isOpenFor(anchor)) { UI.closePopover(); return null; }
    var h = items.map(function (it, i) {
      if (it === '-') return '<div class="pop__sep"></div>';
      var inner = (it.icon ? '<img src="' + it.icon + '" alt="">' : '') + '<span>' + esc(it.label) + '</span>';
      var cls = 'pop__item' + (it.active ? ' is-active' : '');
      return it.href ? '<a class="' + cls + '" href="' + it.href + '">' + inner + '</a>' : '<button type="button" class="' + cls + '" data-i="' + i + '">' + inner + '</button>';
    }).join('');
    var c = UI.popover(anchor, h, o);
    D.on(c.el, 'click', '[data-i]', function (e, b) { var it = items[+b.getAttribute('data-i')]; UI.closePopover(); if (it.fn) it.fn(); else D.toast(it.demo || null); });
    return c;
  };

  /* ---------- search state (kept in DEMO.store 'search') + the search field group ---------- */
  UI.search = {
    get: function () { var s = D.store.get('search', null) || {}, def = D.data.search; return { q: s.q || '', from: s.from || null, to: s.to || null, adults: s.adults || def.adults, children: s.children == null ? def.children : s.children, infants: s.infants == null ? def.infants : s.infants }; },
    set: function (p) { var s = Object.assign(UI.search.get(), p); D.store.set('search', s); return s; },
    datesText: function (s) { s = s || UI.search.get(); return s.from && s.to ? UI.fmtDate(parse(s.from)) + ' - ' + UI.fmtDate(parse(s.to)) : D.data.search.defaultDates; }
  };
  /* UI.searchBar({btn:'Найти отели'}) -> markup of the 4-part search group; then UI.mountSearch(root, {onSubmit: function(state){}}) */
  UI.searchBar = function (o) {
    o = o || {}; var s = UI.search.get();
    return '<div class="search" data-search>' +
      '<div class="search__field search__field--dest"><input class="search__dest-input" type="text" autocomplete="off" aria-label="Куда хотите поехать?" placeholder="Куда хотите поехать?" value="' + esc(s.q) + '"></div>' +
      '<button type="button" class="search__field search__field--dates" data-field="dates"><span class="search__label">Заезд - Выезд</span><span class="search__value" data-v="dates">' + esc(UI.search.datesText(s)) + '</span></button>' +
      '<button type="button" class="search__field search__field--guests" data-field="guests"><span class="search__label">Кто едет</span><span class="search__value" data-v="guests">' + esc(UI.guestsText(s)) + '</span></button>' +
      '<button type="button" class="search__btn" data-search-submit>' + esc(o.btn || 'Найти отели') + '</button></div>';
  };
  function monthHTML(y, m, from, to, prev, next, today) {
    var startDow = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
    function nav(dir) { return '<button type="button" class="cal__nav" data-nav="' + dir + '" aria-label="' + (dir < 0 ? 'Предыдущий месяц' : 'Следующий месяц') + '">' + D.icon('chevron-right', { size: 20 }).replace('<svg', '<svg' + (dir < 0 ? ' style="transform:rotate(180deg)"' : '')) + '</button>'; }
    var h = '<div class="cal__month"><div class="cal__head">' + (prev ? nav(-1) : '<span class="cal__nav is-hidden"></span>') + '<span>' + MONF[m] + ' ' + y + '</span>' + (next ? nav(1) : '<span class="cal__nav is-hidden"></span>') + '</div><div class="cal__grid">';
    ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].forEach(function (x) { h += '<div class="cal__dow">' + x + '</div>'; });
    for (var i = 0; i < startDow; i++) h += '<div></div>';
    for (var day = 1; day <= days; day++) {
      var t = new Date(y, m, day), cls = 'cal__day';
      if (t < today) cls += ' is-past';
      if (from && +t === +from) cls += ' is-start';
      if (to && +t === +to) cls += ' is-end';
      if (from && to && t > from && t < to) cls += ' is-in';
      h += '<button type="button" class="' + cls + '" data-day="' + iso(t) + '">' + day + '</button>';
    }
    return h + '</div></div>';
  }
  UI.mountSearch = function (root, o) {
    o = o || {};
    var box = root.matches && root.matches('[data-search]') ? root : root.querySelector('[data-search]');
    if (!box) return;
    var input = box.querySelector('.search__dest-input'), dField = box.querySelector('[data-field=dates]'), gField = box.querySelector('[data-field=guests]');
    var vDates = box.querySelector('[data-v=dates]'), vGuests = box.querySelector('[data-v=guests]');
    function submit() { var s = UI.search.set({ q: input.value.trim() }); UI.closePopover(); if (o.onSubmit) o.onSubmit(s); else w.location.href = 'hotels.html'; }
    box.querySelector('[data-search-submit]').addEventListener('click', submit);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
    function showDest() {
      var q = input.value.trim().toLowerCase();
      var list = D.data.search.destinations.filter(function (x) { return !q || x.name.toLowerCase().indexOf(q) === 0; });
      if (!list.length) { UI.closePopover(); return; }
      var c = UI.popover(input.parentNode, '<div class="dest-list">' + list.map(function (x) { return '<button type="button" class="pop__item" data-dest="' + esc(x.name) + '"><span>' + esc(x.name) + '</span><small>' + esc(x.sub) + '</small></button>'; }).join('') + '</div>');
      D.on(c.el, 'click', '[data-dest]', function (e, b) { input.value = b.getAttribute('data-dest'); UI.search.set({ q: input.value }); UI.closePopover(); });
    }
    input.addEventListener('focus', showDest); input.addEventListener('input', showDest);
    dField.addEventListener('click', function () {
      if (UI.isOpenFor(dField)) { UI.closePopover(); return; }
      var s = UI.search.get(), today = new Date(); today = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      var from = s.from ? parse(s.from) : null, to = s.to ? parse(s.to) : null, base = from || today, view = new Date(base.getFullYear(), base.getMonth(), 1);
      var c = UI.popover(dField, '', { cls: 'pop--wide' });
      function draw() {
        var y2 = view.getFullYear(), m2 = view.getMonth() + 1; if (m2 > 11) { m2 = 0; y2++; }
        c.el.innerHTML = '<div class="cal">' + monthHTML(view.getFullYear(), view.getMonth(), from, to, true, false, today) + monthHTML(y2, m2, from, to, false, true, today) + '</div>' +
          '<div class="cal__foot"><span>' + (from && !to ? 'Выберите дату выезда' : from && to ? UI.fmtDate(from) + ' - ' + UI.fmtDate(to) : 'Выберите даты заезда и выезда') + '</span></div>';
        c.place();
      }
      draw();
      D.on(c.el, 'click', '[data-nav]', function (e, b) { view = new Date(view.getFullYear(), view.getMonth() + (+b.getAttribute('data-nav')), 1); draw(); });
      D.on(c.el, 'click', '[data-day]', function (e, b) {
        var t = parse(b.getAttribute('data-day'));
        if (!from || (from && to)) { from = t; to = null; }
        else if (+t < +from) from = t;
        else if (+t === +from) return;
        else to = t;
        if (from && to) { UI.search.set({ from: iso(from), to: iso(to) }); vDates.textContent = UI.search.datesText(); draw(); setTimeout(UI.closePopover, 250); } else draw();
      });
    });
    gField.addEventListener('click', function () {
      if (UI.isOpenFor(gField)) { UI.closePopover(); return; }
      var g = UI.search.get();
      function row(key, title, sub, min, max) { return '<div class="guests__row"><div>' + title + '<small>' + sub + '</small></div>' + UI.counter({ key: key, value: g[key], min: min, max: max }) + '</div>'; }
      var c = UI.popover(gField, '<div class="guests">' + row('adults', 'Взрослые', 'от 18 лет', 1, 10) + row('children', 'Дети', 'от 2 до 17 лет', 0, 6) + row('infants', 'Младенцы', 'до 2 лет', 0, 4) + '<button type="button" class="btn btn--sm btn--block" data-done>Готово</button></div>', { cls: 'pop--wide', align: 'right' });
      UI.bindCounters(c.el, function (key, v) { var p = {}; p[key] = v; UI.search.set(p); vGuests.textContent = UI.guestsText(UI.search.get()); });
      D.on(c.el, 'click', '[data-done]', function () { UI.closePopover(); });
    });
  };
})(window, document);
