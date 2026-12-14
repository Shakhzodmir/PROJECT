/* screens/home.js - package "home": Home feed + notifications
 * Routes: home (tab-bar root, "Bosh sahifa"), notifications ("Bildirishnoma").  Screen prefix: hm- (css classes, private store keys).
 * home:          header (search field -> search, bell -> notifications) + banner carousel + category chips + [section title + sub-chips] + product grid.
 *                States: the selected category ("Poliz ekinlar" ... frame 2:20203; kept in the private store key hm_cat, #/home?cat=poliz forces one) and the selected sub-chip.
 * notifications: back arrow, tabs Yangiliklar / Shikoyatlar, notification cards (tap = detail sheet), "Tozalash" clears the tab -> empty state.
 * Contract: see the top of router.js and .work/BUILD_NOTES.md. */
(function () {
  'use strict';
  var D = window.DEMO, U = window.UI, S = D.store, esc = D.esc, A = '’';

  /* the one icon of this package that the shared set does not have: warning triangle of the "Shikoyatlar" banner (Figma "Attention_Icon_UIA", also assets/icons/home-attention.svg) */
  D.icons['home-attention'] = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 10.0625C7.6925 10.0625 7.4375 9.8075 7.4375 9.5V5.75C7.4375 5.4425 7.6925 5.1875 8 5.1875C8.3075 5.1875 8.5625 5.4425 8.5625 5.75V9.5C8.5625 9.8075 8.3075 10.0625 8 10.0625Z" fill="currentColor"/><path d="M8 12.4999C7.955 12.4999 7.9025 12.4924 7.85 12.4849C7.805 12.4774 7.76 12.4624 7.715 12.4399C7.67 12.4249 7.625 12.4024 7.58 12.3724C7.5425 12.3424 7.505 12.3124 7.4675 12.2824C7.3325 12.1399 7.25 11.9449 7.25 11.7499C7.25 11.5549 7.3325 11.3599 7.4675 11.2174C7.505 11.1874 7.5425 11.1574 7.58 11.1274C7.625 11.0974 7.67 11.0749 7.715 11.0599C7.76 11.0374 7.805 11.0224 7.85 11.0149C7.9475 10.9924 8.0525 10.9924 8.1425 11.0149C8.195 11.0224 8.24 11.0374 8.285 11.0599C8.33 11.0749 8.375 11.0974 8.42 11.1274C8.4575 11.1574 8.495 11.1874 8.5325 11.2174C8.6675 11.3599 8.75 11.5549 8.75 11.7499C8.75 11.9449 8.6675 12.1399 8.5325 12.2824C8.495 12.3124 8.4575 12.3424 8.42 12.3724C8.375 12.4024 8.33 12.4249 8.285 12.4399C8.24 12.4624 8.195 12.4774 8.1425 12.4849C8.0975 12.4924 8.045 12.4999 8 12.4999Z" fill="currentColor"/><path d="M12.5047 16H3.49221C2.04218 16 0.934209 15.4409 0.369069 14.4331C-0.188635 13.4252 -0.114275 12.126 0.592151 10.7795L5.0984 2.19685C5.84201 0.779528 6.86818 0 7.99846 0C9.12874 0 10.1549 0.779528 10.8985 2.19685L15.4048 10.7874C16.1112 12.1339 16.193 13.4252 15.6279 14.4409C15.0627 15.4409 13.9547 16 12.5047 16ZM7.99846 1.1811C7.29947 1.1811 6.61536 1.74803 6.07252 2.77165L1.57371 11.3622C1.06806 12.3228 0.986262 13.2047 1.33576 13.8425C1.68525 14.4803 2.4586 14.8268 3.49965 14.8268H12.5121C13.5532 14.8268 14.3191 14.4803 14.676 13.8425C15.033 13.2047 14.9437 12.3307 14.4381 11.3622L9.9244 2.77165C9.38157 1.74803 8.69745 1.1811 7.99846 1.1811Z" fill="currentColor"/></svg>';

  /* ======================================================================================================================================== */
  /* notification state (store key "notifRead" = ids of read notifications; first run = the design: news card 1 unread, 2 + 3 read, every complaint unread) */
  var DEFAULT_READ = [2, 3];
  function readIds() { return S.get('notifRead', DEFAULT_READ); }
  function markRead(id) { var a = readIds().slice(); if (a.indexOf(id) < 0) { a.push(id); S.set('notifRead', a); } }
  function unreadCount() {
    var r = readIds();
    return D.data.notifications.concat(D.data.complaints).filter(function (n) { return r.indexOf(n.id) < 0; }).length;
  }

  /* ======================================================================================================================================== */
  /* HOME */
  var CATS = D.data.categories;
  var CHIP_W = { hot: 50, poliz: 68, sabzavot: 67, dukkak: 89, don: 71, moy: 62, meva: 44 };   /* label widths of the design (the chips hug their label) */
  var CHIP_SM = { moy: 1, meva: 1 };                                                              /* the design sets these two labels 11 px semibold */
  function catByKey(k) { return CATS.filter(function (c) { return c.key === k; })[0] || null; }
  function curCat(query) {
    var k = query && query.cat;
    if (!k || !catByKey(k)) k = S.get('hm_cat', 'hot');
    return catByKey(k) ? k : 'hot';
  }

  function catChip(c, on) {
    return '<button type="button" class="catchip hm-cat' + (on ? ' is-active' : '') + (CHIP_SM[c.key] ? ' hm-cat--sm' : '') + '" data-cat="' + c.key + '"' + (on ? ' aria-current="true"' : '') + ' style="--cw:' + (CHIP_W[c.key] || 44) + 'px">' +
      '<span class="catchip__ic"><img src="' + D.data.catIcon(c.icon) + '" alt=""></span><span>' + esc(c.label) + '</span></button>';
  }
  function bannerHtml() {
    return '<div class="hm-banner hscroll" data-i="0">' +
      '<button type="button" class="hm-slide" aria-label="Aksiya 1"><img src="assets/img/shared/banner-1.jpg" alt=""></button>' +
      '<button type="button" class="hm-slide" aria-label="Aksiya 2"><img src="assets/img/shared/banner-2.jpg" alt=""></button></div>';
  }

  /* products of a category (sec = one of its sections or ''): own new listings first (newest on top), the design's first row is Handalak + Kartoshka */
  function feedItems(cat, sec) {
    var all = U.feed(cat);
    var mine = all.filter(function (p) { return p.id >= 100; }).sort(function (a, b) { return b.id - a.id; });
    var rest = all.filter(function (p) { return p.id < 100; });
    if (rest.length > 1 && rest[0].id === 1 && rest[1].id === 2) { var t = rest[0]; rest[0] = rest[1]; rest[1] = t; }
    var out = mine.concat(rest);
    return sec ? out.filter(function (p) { return p.section === sec; }) : out;
  }
  function noneHtml(cat, sec) {
    var inCat = sec && feedItems(cat, '').length;                 /* the category has listings, only this section is empty */
    return '<div class="hm-none">' + U.empty({ title: 'E' + A + 'lonlar topilmadi', text: inCat ? 'Bu bo' + A + 'limda hozircha e' + A + 'lonlar yo' + A + 'q' : 'Bu toifada hozircha e' + A + 'lonlar yo' + A + 'q' }) +
      (inCat ? U.button({ label: 'Hammasi', cls: 'btn--outline', attrs: 'data-sub=""' }) : U.button({ label: 'Mashhur e' + A + 'lonlar', cls: 'btn--outline', attrs: 'data-cat="hot"' })) + '</div>';
  }
  function bodyHtml(cat, sec) {
    var items = feedItems(cat, sec);
    return items.length ? '<div class="hm-grid"><div class="pgrid">' + items.map(function (p) { return U.productCard(p); }).join('') + '</div></div>' : noneHtml(cat, sec);
  }
  function feedHtml(cat, sec) {
    var h = '';
    if (cat !== 'hot') {                                          /* a selected category adds its title and the sub-chip row ("Hammasi" + its sections) */
      h = '<h2 class="hm-sec__title">' + esc(catByKey(cat).label) + '</h2><div class="hm-subs hscroll">' +
        [''].concat(D.data.sections[cat] || []).map(function (s) {
          var on = s === sec;
          return '<button type="button" class="hm-sub' + (on ? ' is-active' : '') + '" data-sub="' + esc(s) + '"' + (on ? ' aria-current="true"' : '') + '>' + esc(s || 'Hammasi') + '</button>';
        }).join('') + '</div>';
    }
    return h + '<div class="hm-body">' + bodyHtml(cat, sec) + '</div>';
  }

  D.register('home', {
    title: 'Bosh sahifa', pkg: 'home', root: true, layout: 'fixed',
    render: function (params, query) {
      var cat = curCat(query);
      return '<header class="hm-head">' +
          '<button type="button" class="searchbar hm-search" data-go="search"><span>Qidirish...</span><span class="ic-box ic-box--24">' + U.icon('search', 20) + '</span></button>' +
          '<button type="button" class="icon-btn icon-btn--soft hm-bell" data-go="notifications" aria-label="Bildirishnoma"><span class="hm-bell__ic">' + U.icon('bell', '17x18') + (unreadCount() ? '<i class="hm-bell__dot"></i>' : '') + '</span></button>' +
        '</header>' +
        '<div class="scroll"><div class="hm-page">' + bannerHtml() +
          '<div class="hm-cats hscroll" role="group" aria-label="Toifalar">' + CATS.map(function (c) { return catChip(c, c.key === cat); }).join('') + '</div>' +
          '<div class="hm-feed' + (cat === 'hot' ? ' hm-feed--hot' : '') + '">' + feedHtml(cat, '') + '</div>' +
        '</div></div>' + U.tabbar('home');
    },
    mount: function (el, params, query) {
      var cat = curCat(query), sec = '';
      var feed = el.querySelector('.hm-feed'), banner = el.querySelector('.hm-banner');
      function flag(nodes, attr, val) {                           /* is-active + aria-current on the node whose attribute equals val */
        nodes.forEach(function (n) {
          var on = n.getAttribute(attr) === val;
          n.classList.toggle('is-active', on);
          if (on) n.setAttribute('aria-current', 'true'); else n.removeAttribute('aria-current');
        });
      }

      /* category chips -> new title, sub-chips and grid (the chip row keeps its scroll position) */
      D.on(el, 'click', '[data-cat]', function (e, b) {
        var k = b.getAttribute('data-cat');
        if (k === cat) return;
        cat = k; sec = '';
        S.set('hm_cat', cat);
        flag(D.$$('.hm-cat', el), 'data-cat', cat);
        feed.className = 'hm-feed' + (cat === 'hot' ? ' hm-feed--hot' : '');
        feed.innerHTML = feedHtml(cat, sec);
        var act = el.querySelector('.hm-cat.is-active');
        if (act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      });
      /* sub-chips ("Hammasi" / section) -> only the grid is replaced */
      D.on(el, 'click', '[data-sub]', function (e, b) {
        var v = b.getAttribute('data-sub');
        if (v === sec) return;
        sec = v;
        flag(D.$$('.hm-sub', el), 'data-sub', sec);
        el.querySelector('.hm-body').innerHTML = bodyHtml(cat, sec);
      });

      /* banner carousel: a tap shows the next slide, it also advances by itself every 5 s (not under webdriver: UI.after) */
      var STEP = 357;                                             /* slide 345 + gap 12 */
      function idx() { return Math.round(banner.scrollLeft / STEP); }
      function show(i) {
        banner.setAttribute('data-i', i);
        if (banner.scrollTo) banner.scrollTo({ left: i * STEP, behavior: 'smooth' }); else banner.scrollLeft = i * STEP;
      }
      D.on(el, 'click', '.hm-slide', function () { show((idx() + 1) % 2); });
      banner.addEventListener('scroll', function () {             /* a swipe by hand: remember the slide once it has settled */
        var i = idx();
        if (Math.abs(banner.scrollLeft - i * STEP) < 2 && banner.getAttribute('data-i') !== String(i)) banner.setAttribute('data-i', i);
      }, { passive: true });
      (function tick() { U.after(5000, function () { if (!el.isConnected) return; show((idx() + 1) % 2); tick(); }); })();
    }
  });

  /* ======================================================================================================================================== */
  /* NOTIFICATIONS */
  var NEWS_GO = { 1: 'product/3', 2: 'product/6', 3: 'product/10' };     /* the news cards are about "Piyoz": their CTA opens a Piyoz listing */
  var TABS = [{ key: 'news', label: 'Yangiliklar' }, { key: 'complaints', label: 'Shikoyatlar' }];
  var WARN = 'Shikoyat yuborilgan eloningiz uni qayta tahrirlamaguningizcha vaqtincha blok holatida turadi va u qolganlarga ko' + A + 'rinmaydi';
  function items(tab) { return tab === 'complaints' ? D.data.complaints : D.data.notifications; }

  function warnHtml() { return '<div class="hm-warn"><span class="hm-warn__ic">' + U.icon('home-attention', 16) + '</span><p class="hm-warn__text">' + esc(WARN) + '</p></div>'; }
  function listHtml(tab, cleared) {
    var list = cleared ? [] : items(tab), r = readIds();
    if (!list.length) return '<div class="hm-empty">Hozircha bildirishnomalar yo' + A + 'q</div>';
    return '<div class="hm-nlist' + (tab === 'complaints' ? ' hm-nlist--warn' : '') + '">' + (tab === 'complaints' ? warnHtml() : '') +
      list.map(function (n) { return U.notificationCard({ id: n.id, title: n.title, text: n.text, date: n.date, read: r.indexOf(n.id) >= 0 }); }).join('') + '</div>';
  }
  /* content of the detail sheet of one notification; the CTA of a news card opens its product, the CTA of a complaint opens the listing editor */
  function sheetHtml(n, tab) {
    var edit = tab === 'complaints';
    return '<div class="hm-sheet"><div class="hm-sheet__head"><h2 class="hm-sheet__title">' + esc(n.title) + '</h2><p class="hm-sheet__date">' + esc(n.date) + '</p></div>' +
      '<p class="hm-sheet__text">' + U.txt(n.long) + '</p>' +
      U.button({ label: edit ? 'Maxsulotni tahrirlash' : 'Davom etish', cls: 'btn--primary btn--block hm-sheet__cta', go: edit ? 'edit-listing' : (NEWS_GO[n.id] || 'product/1') }) + '</div>';
  }
  function sheetsHtml() {                                         /* hidden copies in the screen: the sheet is built from them on tap (and the CTA links are part of the page) */
    return TABS.map(function (t) { return items(t.key).map(function (n) { return '<div data-sheet="' + n.id + '">' + sheetHtml(n, t.key) + '</div>'; }).join(''); }).join('');
  }

  D.register('notifications', {
    title: 'Bildirishnoma', pkg: 'home', layout: 'fixed',
    render: function (params, query) {
      var tab = query && query.tab === 'complaints' ? 'complaints' : 'news';
      return U.appbar({ back: 'home', title: 'Bildirishnoma', md: true }) +
        '<div class="hm-ntabs">' + U.tabs(TABS, tab, 'notif') + '</div>' +
        '<div class="scroll">' + listHtml(tab, false) + '</div>' +
        '<div class="hm-clear">' + U.button({ label: 'Tozalash', cls: 'btn--outline btn--block', attrs: 'data-clear' }) + '</div>' +
        '<div class="hm-sheets" hidden>' + sheetsHtml() + '</div>' +
        U.tabbar('home');
    },
    mount: function (el, params, query) {
      var tab = query && query.tab === 'complaints' ? 'complaints' : 'news';
      var cleared = { news: false, complaints: false };           /* "Tozalash" empties the tab until the screen is opened again */
      var scroll = el.querySelector('.scroll'), clear = el.querySelector('.hm-clear');
      function flagTabs() {                                       /* the selected tab is the current one (a tap on it changes nothing) */
        D.$$('.tabs__item', el).forEach(function (t) { if (t.getAttribute('data-tab') === tab) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
      }
      function paint() {
        scroll.innerHTML = listHtml(tab, cleared[tab]);
        scroll.scrollTop = 0;
        clear.classList.toggle('is-off', !!cleared[tab] || !items(tab).length);
        flagTabs();
      }
      flagTabs();
      D.on(el, 'tabchange', '.tabs', function (e) { tab = e.detail.key; paint(); });
      D.on(el, 'click', '[data-clear]', function () { cleared[tab] = true; paint(); });
      D.on(el, 'click', '[data-note]', function (e, card) {
        var id = card.getAttribute('data-note'), tpl = el.querySelector('[data-sheet="' + id + '"]');
        if (!tpl) return;
        markRead(Number(id));
        card.classList.add('is-read');
        U.sheet(tpl.innerHTML);
      });
    }
  });
})();
