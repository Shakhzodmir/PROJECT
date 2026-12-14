/* hotels.js - REFERENCE SCREEN (package "home"). Search hero band + filter panel + toolbar (count, sort, view toggle) + hotel cards.
   Copy its structure for list pages: build markup from DEMO.data with UI helpers, keep state in one object, re-render the list on every change. */
(function (w, d) {
  'use strict';
  var D = w.DEMO, UI = w.UI, esc = D.esc, data = D.data, main = d.getElementById('main');
  var MAXP = 114000, STEP = 1000, DEF_MAX = 95000;
  var st = { view: D.store.get('hotels.view', 'list'), sort: 'rec', min: 0, max: DEF_MAX, stars: [], meals: [], free: false };
  var mq = w.matchMedia ? w.matchMedia('(max-width: 599px)') : { matches: false };

  function group(title, rows, mod) { return '<div class="filter__group' + (mod ? ' filter__group--' + mod : '') + '"><h3 class="filter__title">' + title + '</h3><div class="filter__rows">' + rows + '</div></div>'; }
  function filterHTML() {
    var stars = [5, 4, 3, 2, 1].map(function (n) { return UI.checkbox({ name: 'stars', value: n, html: UI.stars(n, { size: 24, cls: 'stars--24' }), checked: st.stars.indexOf(n) >= 0, attrs: 'aria-label="' + n + ' звёзд"' }); });
    stars.push(UI.checkbox({ name: 'stars', value: 0, label: 'Без звёзд', checked: st.stars.indexOf(0) >= 0 }));
    var meals = data.meals.map(function (m) { return UI.checkbox({ name: 'meal', value: m.id, label: m.label, checked: st.meals.indexOf(m.id) >= 0 }); });
    return '<div class="filter">' +
      '<div class="filter__group filter__group--price"><h3 class="filter__title">Цена за ночь</h3>' +
      '<div class="price-inputs"><label class="price-input"><span>от</span><input type="text" inputmode="numeric" data-pmin value="' + UI.price(st.min) + '"></label>' +
      '<label class="price-input"><span>до</span><input type="text" inputmode="numeric" data-pmax value="' + UI.price(st.max) + '"></label></div>' +
      '<div class="range"><div class="range__track"></div><div class="range__fill"></div>' +
      '<input type="range" min="0" max="' + MAXP + '" step="' + STEP + '" value="' + st.min + '" data-rmin aria-label="Цена от">' +
      '<input type="range" min="0" max="' + MAXP + '" step="' + STEP + '" value="' + st.max + '" data-rmax aria-label="Цена до"></div></div>' +
      '<hr class="divider">' + group('Количество звёзд', stars.join('')) + '<hr class="divider">' + group('Питание', meals.join('')) + '<hr class="divider">' +
      group('Условия отмены', UI.checkbox({ name: 'free', value: '1', label: 'Бесплатная отмена', checked: st.free }), 'cancel') +
      '<div class="filter__actions"><button type="button" class="btn btn--soft" data-freset>Сбросить</button><button type="button" class="btn" data-fapply>Показать</button></div></div>';
  }
  /* host = element that receives the filter panel; done() runs after "Показать"/"Сбросить" (e.g. closes the sheet) */
  function mountFilter(host, done) {
    host.innerHTML = filterHTML();
    var pmin = D.$('[data-pmin]', host), pmax = D.$('[data-pmax]', host), rmin = D.$('[data-rmin]', host), rmax = D.$('[data-rmax]', host), fill = D.$('.range__fill', host);
    function paint() { fill.style.left = 'calc(10.5px + (100% - 21px) * ' + (rmin.value / MAXP) + ')'; fill.style.right = 'calc(10.5px + (100% - 21px) * ' + (1 - rmax.value / MAXP) + ')'; }
    function num(el) { return Math.max(0, Math.min(MAXP, parseInt(el.value.replace(/\D/g, ''), 10) || 0)); }
    rmin.addEventListener('input', function () { if (+rmin.value > +rmax.value - STEP) rmin.value = +rmax.value - STEP; pmin.value = UI.price(+rmin.value); paint(); });
    rmax.addEventListener('input', function () { if (+rmax.value < +rmin.value + STEP) rmax.value = +rmin.value + STEP; pmax.value = UI.price(+rmax.value); paint(); });
    pmin.addEventListener('change', function () { var v = Math.min(num(pmin), +rmax.value - STEP); rmin.value = v; pmin.value = UI.price(v); paint(); });
    pmax.addEventListener('change', function () { var v = Math.max(num(pmax), +rmin.value + STEP); rmax.value = v; pmax.value = UI.price(v); paint(); });
    paint();
    D.$('[data-fapply]', host).addEventListener('click', function () {
      st.min = +rmin.value; st.max = +rmax.value;
      st.stars = D.$$('input[name=stars]:checked', host).map(function (i) { return +i.value; });
      st.meals = D.$$('input[name=meal]:checked', host).map(function (i) { return i.value; });
      st.free = !!D.$('input[name=free]:checked', host);
      renderList(true); if (done) done();
    });
    D.$('[data-freset]', host).addEventListener('click', function () { resetFilters(); mountFilter(host, done); renderList('Фильтры сброшены'); if (done) done(); });
  }
  function resetFilters() { st.min = 0; st.max = DEF_MAX; st.stars = []; st.meals = []; st.free = false; st.sort = 'rec'; UI.search.set({ q: '' }); var i = D.$('.search__dest-input'); if (i) i.value = ''; }

  function perNight(h) { return Math.round(h.price / h.nights); }
  function matches(h) {
    var q = (UI.search.get().q || '').toLowerCase();
    if (perNight(h) < st.min || perNight(h) > st.max) return false;
    if (st.stars.length && st.stars.indexOf(h.stars) < 0) return false;
    if (st.meals.length && st.meals.indexOf(h.meal) < 0) return false;
    if (st.free && !h.freeCancel) return false;
    if (q && (h.name + ' ' + h.area).toLowerCase().indexOf(q) < 0) return false;
    return true;
  }
  function isActive() { return st.min > 0 || st.max !== DEF_MAX || st.stars.length || st.meals.length || st.free || st.sort !== 'rec' || !!UI.search.get().q; }
  function visible() {
    var list = isActive() ? data.hotels.filter(matches) : data.hotels.filter(function (h) { return h.designed; });
    if (st.sort === 'price-asc') list.sort(function (a, b) { return a.price - b.price; });
    else if (st.sort === 'price-desc') list.sort(function (a, b) { return b.price - a.price; });
    else if (st.sort === 'stars') list.sort(function (a, b) { return b.stars - a.stars; });
    return list;
  }
  function offers(n) { return n + ' ' + UI.plural(n, ['предложение', 'предложения', 'предложений']); }

  function countText(list) { return isActive() ? offers(list.length) : data.total + ' предложений'; }
  /* renderList(true) = after a user action: also confirms with a toast ("Найдено: N"); renderList('text') = toast with that text */
  function renderList(say) {
    var list = visible(), view = mq.matches ? 'grid' : st.view, host = D.$('[data-list]', main);
    D.$('[data-count]', main).textContent = countText(list);
    D.$('[data-sort-label]', main).textContent = data.sorts.filter(function (s) { return s.id === st.sort; })[0].label;
    D.$$('[data-view]', main).forEach(function (b) {
      var on = b.getAttribute('data-view') === st.view; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on);
      if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    if (say) D.toast(say === true ? 'Найдено: ' + countText(list) : say);
    host.className = 'list' + (view === 'grid' ? ' list--grid' : '');
    host.innerHTML = list.length ? list.map(function (h) { return UI.hotelCard(h, view); }).join('') :
      '<div class="card empty"><h3>Ничего не найдено</h3><p>Попробуйте изменить фильтры или условия поиска</p><button type="button" class="btn btn--sm" data-reset-all>Сбросить фильтры</button></div>';
  }

  /* ---------- page markup ---------- */
  main.innerHTML = '<div class="hero-band"><div class="hero-band__inner">' + UI.searchBar() + '</div></div>' +
    '<div class="hotels"><aside class="hotels__aside"><h2 class="hotels__title">Фильтр</h2><div data-filter-host></div></aside>' +
    '<section class="hotels__main"><div class="toolbar"><div class="toolbar__left"><span class="toolbar__count" data-count></span>' +
    '<button type="button" class="sort-btn" data-sort><span data-sort-label></span>' + D.icon('arrow-down', { size: 24 }) + '</button>' +
    '<button type="button" class="btn btn--soft btn--sm filter-open" data-filter-open>Фильтр</button></div>' +
    '<div class="seg" role="tablist" aria-label="Вид списка"><button type="button" class="seg__item" role="tab" data-view="list">' + D.icon('row', { size: 20 }) + 'Список</button>' +
    '<button type="button" class="seg__item" role="tab" data-view="grid">' + D.icon('grid', { size: 20 }) + 'Таблица</button></div></div><div data-list></div></section></div>';

  mountFilter(D.$('[data-filter-host]', main));
  UI.mountSearch(main, { onSubmit: function () { renderList(true); } });
  D.on(main, 'click', '[data-view]', function (e, b) { st.view = b.getAttribute('data-view'); D.store.set('hotels.view', st.view); renderList(); });
  D.on(main, 'click', '[data-sort]', function (e, b) {
    UI.menu(b, data.sorts.map(function (s) { return { label: s.label, active: s.id === st.sort, fn: function () { st.sort = s.id; renderList(); } }; }));
  });
  D.on(main, 'click', '[data-filter-open]', function () {
    var s = D.sheet('<div class="modal-pad"><div class="menu-links__head" style="padding:0"><span>Фильтр</span><button type="button" class="icon-btn" data-close aria-label="Закрыть">' + D.icon('close', { size: 24 }) + '</button></div><div data-sheet-filter></div></div>');
    mountFilter(D.$('[data-sheet-filter]', s.el), s.close);
  });
  D.on(main, 'click', '[data-reset-all]', function () { resetFilters(); mountFilter(D.$('[data-filter-host]', main)); renderList('Фильтры сброшены'); });
  if (mq.addEventListener) mq.addEventListener('change', function () { renderList(); });
  renderList();
})(window, document);
