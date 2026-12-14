/* Shared header + footer (rendered into #site-header / #site-footer), theme, auth flag, mobile menu, demo strip.
   Load order (every page): routes.js, core.js, icons-data.js, data.js, ui.js, layout.js, pages/<page>.js
   API: DEMO.auth.isIn()/set(bool) (event 'demo:auth'), DEMO.href(route[, query]), DEMO.stub(), DEMO.layout.render()/renderHeader()/openMenu() */
(function (w, d) {
  'use strict';
  var D = w.DEMO, UI = w.UI, esc = D.esc, page = d.body.getAttribute('data-page') || 'index';
  var q = new URLSearchParams(w.location.search);

  /* ---------- theme: stored choice, ?theme=dark|light, else prefers-color-scheme ---------- */
  D.theme.init();
  var qt = q.get('theme');
  if (qt === 'dark' || qt === 'light') D.theme.set(qt);
  else if (D.store.get('theme', null) === null && w.matchMedia && w.matchMedia('(prefers-color-scheme: dark)').matches) d.documentElement.setAttribute('data-theme', 'dark');

  /* ---------- auth flag (mock): ?auth=in|out sets it, stored in DEMO.store ---------- */
  var qa = q.get('auth');
  if (qa === 'in' || qa === 'out') D.store.set('auth', qa);
  D.auth = {
    isIn: function () { return D.store.get('auth', 'out') === 'in'; },
    set: function (v) { D.store.set('auth', v ? 'in' : 'out'); renderHeader(); d.dispatchEvent(new CustomEvent('demo:auth', { detail: !!v })); }
  };
  D.href = function (route, query) { return route + '.html' + (query ? '?' + query : ''); };

  var LABEL = { index: 'Главная', hotels: 'Отели', hotel: 'Отель', excursions: 'Экскурсии', 'excursion-list': 'Список экскурсий', excursion: 'Экскурсия', 'hotel-booking': 'Бронирование отеля', 'excursion-booking': 'Бронирование экскурсии' };
  var NAV = [
    { label: 'Главная', href: 'index.html', pages: ['index'] },
    { label: 'Отели', href: 'hotels.html', pages: ['hotels', 'hotel', 'hotel-booking'] },
    { label: 'Экскурсии', href: 'excursions.html', pages: ['excursions', 'excursion-list', 'excursion', 'excursion-booking'] }
  ];
  var NOT_DEMO = 'Demo — эта функция недоступна в демо-версии';

  /* ---------- markup ---------- */
  function headerHTML() {
    var home = page === 'index' || d.body.getAttribute('data-header') === 'home';
    var auth = D.auth.isIn()
      ? '<button type="button" class="nav-link" data-demo="' + NOT_DEMO + '">Мои бронирования</button>' +
        '<button type="button" class="profile-chip" data-pop="profile">' + D.icon('avatar', { size: 32, cls: 'avatar-ic' }) + '<span>Профиль</span>' + D.icon('arrow-down', { size: 24 }) + '</button>'
      : '<button type="button" class="btn btn-signin" data-signin>' + D.icon('login', { size: 24 }) + 'Sign in / Register</button>';
    return '<header class="site-header' + (home ? ' site-header--home' : '') + '"><div class="site-header__row">' +
      '<a class="logo" href="index.html" aria-label="Let\'s Trip - на главную"><img src="assets/img/shared/logo-white.png" alt="Let\'s Trip" width="81" height="77"></a>' +
      '<nav class="site-nav" aria-label="Главное меню">' +
        '<a class="nav-link" href="#app">Приложение</a>' +
        '<button type="button" class="nav-link" data-demo="' + NOT_DEMO + '">Помощь</button>' +
        '<button type="button" class="nav-link" data-pop="lang"><img src="assets/img/shared/flag-ru.svg" alt="" width="24" height="24">РУ</button>' +
        '<button type="button" class="nav-link" data-pop="cur">USD</button>' + auth + '</nav>' +
      '<div class="site-header__mobile"><button type="button" class="hdr-avatar" data-pop="profile" aria-label="Профиль">' + D.icon('avatar', { size: 32 }) + '</button>' +
        '<button type="button" class="hdr-menu" data-menu aria-label="Меню">' + D.icon('menu', { size: 32 }) + '</button></div></div></header>';
  }
  function footerHTML() {
    var links = D.data.footerLinks.map(function (t) { return '<button type="button" data-demo>' + esc(t) + '</button>'; }).join('');
    var soc = [['telegram', 'Telegram'], ['facebook', 'Facebook'], ['instagram', 'Instagram'], ['phone-outline', 'Телефон']].map(function (s) {
      return '<button type="button" class="social" data-demo aria-label="' + s[1] + '">' + D.icon(s[0], { size: 24 }) + '</button>';
    }).join('');
    var pages = (D.routes || []).map(function (r) { return '<a href="' + r.route + '.html"' + (r.route === page ? ' aria-current="page"' : '') + '>' + (LABEL[r.route] || r.title) + '</a>'; }).join('');
    return '<footer class="site-footer">' +
      '<section class="footer-app" id="app"><div class="footer-app__card"><div class="footer-app__text">' +
        '<h2 class="footer-app__title">Your orders are always at your fingertips – even in offline mode!</h2>' +
        '<p class="footer-app__lead">Managing your orders is now easier than ever! You can access them even while traveling, in offline mode! 🚀</p></div>' +
        '<div class="store-badges"><button type="button" data-demo="Demo — ссылки на магазины приложений отключены" aria-label="App Store"><img src="assets/img/shared/badge-appstore.png" alt="Download on the App Store" width="166" height="44"></button>' +
        '<button type="button" data-demo="Demo — ссылки на магазины приложений отключены" aria-label="Google Play"><img src="assets/img/shared/badge-gplay.png" alt="Get it on Google Play" width="164" height="44"></button></div></div></section>' +
      '<div class="footer-bar"><a class="footer-bar__logo" href="index.html" aria-label="Let\'s Trip - на главную"><img src="assets/img/shared/logo-blue.png" alt="Let\'s Trip" width="81" height="77"></a>' +
        '<div class="footer-links">' + links + '</div><div class="socials">' + soc + '</div></div>' +
      '<div class="demo-strip"><div class="demo-strip__pages"><span>Demo · mock data. Страницы:</span>' + pages + '</div>' +
        '<div class="demo-strip__tools"><label class="switch"><input type="checkbox" data-theme-toggle><span class="switch__track"></span><span>Тёмная тема</span></label><button type="button" data-reset>Сбросить демо</button></div></div></footer>';
  }
  function syncTheme() { D.$$('[data-theme-toggle]').forEach(function (i) { i.checked = D.theme.get() === 'dark'; }); }
  function renderHeader() { var h = d.getElementById('site-header'); if (h) h.innerHTML = headerHTML(); }
  function render() { renderHeader(); var f = d.getElementById('site-footer'); if (f) f.innerHTML = footerHTML(); syncTheme(); }

  /* ---------- mobile / tablet menu (right drawer) ---------- */
  function openMenu() {
    var inn = D.auth.isIn();
    var html = '<div class="menu-links__head"><span>Меню</span><button type="button" class="icon-btn" data-close aria-label="Закрыть">' + D.icon('close', { size: 24 }) + '</button></div><nav class="menu-links">' +
      NAV.map(function (n) { return '<a href="' + n.href + '"' + (n.pages.indexOf(page) >= 0 ? ' aria-current="page"' : '') + '>' + n.label + '</a>'; }).join('') + '<hr>' +
      '<a href="#app" data-close>Приложение</a><button type="button" data-demo="' + NOT_DEMO + '">Помощь</button>' +
      '<button type="button" data-demo="' + NOT_DEMO + '"><span>Язык</span><span>РУ</span></button><button type="button" data-demo="' + NOT_DEMO + '"><span>Валюта</span><span>USD</span></button><hr>' +
      (inn ? '<button type="button" data-demo="' + NOT_DEMO + '">Мои бронирования</button><button type="button" data-demo="' + NOT_DEMO + '">Профиль</button><button type="button" data-signout>Выйти</button>'
           : '<button type="button" data-signin>Sign in / Register</button>') + '<hr>' +
      '<div style="padding:8px 16px 24px"><label class="switch"><input type="checkbox" data-theme-toggle><span class="switch__track"></span><span>Тёмная тема</span></label></div></nav>';
    D.sheet(html, { className: 'menu-sheet' });
    syncTheme();
  }

  /* ---------- events (delegated on document, so re-rendering the header needs no re-binding) ---------- */
  D.on(d, 'click', '[data-signin]', function () { D.closeLayers(); D.auth.set(true); D.toast('Вы вошли в демо-аккаунт'); });
  D.on(d, 'click', '[data-signout]', function () { D.closeLayers(); D.auth.set(false); D.toast('Вы вышли из демо-аккаунта'); });
  D.on(d, 'click', '[data-menu]', function () { openMenu(); });
  D.on(d, 'click', '[data-reset]', function () { D.reset(); });
  D.on(d, 'change', '[data-theme-toggle]', function () { D.theme.toggle(); syncTheme(); });
  D.on(d, 'click', '[data-pop]', function (e, el) {
    var k = el.getAttribute('data-pop'), nd = { demo: 'Demo — переключение недоступно в демо-версии' };
    if (k === 'lang') UI.menu(el, [{ label: 'РУ', active: true, icon: 'assets/img/shared/flag-ru.svg', fn: function () {} }, { label: 'EN', demo: nd.demo }, { label: 'UZ', demo: nd.demo }], { align: 'right' });
    else if (k === 'cur') UI.menu(el, [{ label: 'USD', active: true, fn: function () {} }, { label: 'EUR', demo: nd.demo }, { label: 'RUB', demo: nd.demo }, { label: 'UZS', demo: nd.demo }], { align: 'right' });
    else if (k === 'profile') {
      UI.menu(el, D.auth.isIn()
        ? [{ label: 'Мои бронирования', demo: NOT_DEMO }, { label: 'Профиль', demo: NOT_DEMO }, '-', { label: 'Выйти', fn: function () { D.auth.set(false); D.toast('Вы вышли из демо-аккаунта'); } }]
        : [{ label: 'Войти / Регистрация', fn: function () { D.auth.set(true); D.toast('Вы вошли в демо-аккаунт'); } }], { align: 'right' });
    }
  });

  /* ---------- placeholder for pages that are not built yet ---------- */
  D.stub = function () {
    var r = (D.routes || []).filter(function (x) { return x.route === page; })[0] || { title: d.title };
    var m = d.getElementById('main'); if (!m) return;
    m.innerHTML = '<section class="stub"><h1>' + esc(r.title) + '</h1><p>Эта страница ещё не собрана. Остальные страницы демо уже связаны ссылками.</p><div class="stub__links">' +
      (D.routes || []).filter(function (x) { return x.route !== page; }).map(function (x) { return '<a class="btn btn--soft btn--sm" href="' + x.route + '.html">' + (LABEL[x.route] || x.title) + '</a>'; }).join('') + '</div></section>';
  };

  D.layout = { render: render, renderHeader: renderHeader, openMenu: openMenu, headerHTML: headerHTML, footerHTML: footerHTML };
  render();
})(window, document);
