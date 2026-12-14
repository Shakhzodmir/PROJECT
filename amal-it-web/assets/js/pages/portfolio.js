/* portfolio.js - page script of portfolio.html (builder: package "content"). Runs after layout.js.
 * Design: 4 filter tabs (Barchasi active) + 21 cards = 7 rows x 3 (cover 400x285 r8 + title 24 px). All titles read "Amal IT - Veb-sayt", only 6 cover
 * images exist and they repeat in a fixed order (rows: abc def bac dfe cab edf acb). The design only shows the "Barchasi" state, so the categories
 * below are MOCK DATA: each of the 6 covers belongs to one category; a tab hides the cards of the other categories (state of this page, no new route).
 * Cards have no detail page in the design -> click = Demo toast (decision 3 of PLAN.md). Covers: assets/img/content/portfolio-a.jpg ... portfolio-f.jpg. */
(function () {
  'use strict';

  var CATEGORIES = [
    { key: 'all', label: 'Barchasi' },
    { key: 'web', label: 'Veb-saytlar' },
    { key: 'mobile', label: 'Mobil ilovalar' },
    { key: 'branding', label: 'Branding' }
  ];
  /* mock category per cover image (a SaaS landing, b e-learning app, c illustration kit, d agency landing, e wildlife landing, f API product) */
  var COVER_CAT = { a: 'web', b: 'mobile', c: 'branding', d: 'web', e: 'web', f: 'mobile' };
  var TITLE = 'Amal IT - Veb-sayt';                          /* the design copy, the same on every card (edit per item here if titles should differ) */
  var ORDER = 'abcdefbacdfecabedfacb'.split('');             /* 21 cards in the design order: abc / def / bac / dfe / cab / edf / acb */

  var items = ORDER.map(function (cover) { return { cover: cover, cat: COVER_CAT[cover], title: TITLE }; });

  function card(it) {
    return '<button type="button" class="portfolio-card" data-cat="' + it.cat + '" data-demo>' +
      '<img class="portfolio-card__img" src="assets/img/content/portfolio-' + it.cover + '.jpg" alt="" width="400" height="285" loading="lazy">' +
      '<span class="portfolio-card__title">' + UI.esc(it.title) + '</span></button>';
  }

  var grid = UI.mount('#portfolio-grid', items.map(card).join(''));
  var tabsBox = UI.mount('#portfolio-tabs', UI.tabs(CATEGORIES, 'all'));

  /* filter: show the cards of one category, hide the rest (the shared [hidden] rule removes them from the grid, the rest re-flows) */
  function mark(key) {                                       /* aria-current on the active tab (the audit treats it as inert) + tabpanel link */
    DEMO.$$('.tab', tabsBox).forEach(function (t) {
      if (t.getAttribute('data-tab') === key) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
    });
  }
  function apply(key) {
    DEMO.$$('.portfolio-card', grid).forEach(function (c) { c.hidden = !(key === 'all' || c.getAttribute('data-cat') === key); });
    mark(key);
  }
  DEMO.$$('.tab', tabsBox).forEach(function (t) { t.setAttribute('aria-controls', 'portfolio-grid'); });
  UI.initTabs(tabsBox, apply);
  mark('all');

  /* keyboard: left / right arrows move between the tabs */
  tabsBox.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var tabs = DEMO.$$('.tab', tabsBox), i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    next.focus();
    next.click();
    e.preventDefault();
  });
})();
