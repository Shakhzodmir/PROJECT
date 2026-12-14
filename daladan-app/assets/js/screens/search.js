/* screens/search.js - package "search": Search + filter.   Screen prefix: sr-
 * Routes: search, filter.  Contract: top of router.js and .work/BUILD_NOTES.md.  Figma: search 2:20677 (+ typing 2:21031, no result 2:21080, dark twins), filter 2:23418 (dark only).
 *
 * search = ONE route, the states are DOM changes inside it:
 *   default    field + "Yaqinda qidirgansiz:" (recent words, store key "recent") + "Ko'p qidirilganlar" (product grid), tab bar (Bosh sahifa)
 *   typing     live suggestions (prefix match on a small word list); the tab bar is hidden (the iOS keyboard is not drawn, its space stays free)
 *   no result  "Topilmadi" illustration: nothing matches the typed word, or a search found no product
 *   results    Enter / a tapped suggestion or recent word: grid of matching products (title or section), the tab bar is back
 *   Review deep links:  #/search?q=K (typing)   #/search?q=Afdeffvdv (no result)   #/search?q=Kartoshka&s=1 (results)   (+ &theme=dark)
 * filter = "Viloyat" / "Tuman" selects + "Saqlash": writes store key "filter" {region, district}; search applies it to its grids and shows a removable chip.
 * The typed text is drawn 17 px regular like the placeholder (the light frames show 13 bold, the dark twins 17 regular: the dark one is used for both). */
(function () {
  'use strict';
  var D = window.DEMO, U = window.UI, S = D.store, esc = D.esc, A = '’';

  /* ---------- mock vocabulary of the live suggestions: "K" gives exactly Kartoshka / Karam / Ko’kat like the design ---------- */
  var WORDS = ['Kartoshka', 'Karam', 'Ko' + A + 'kat', 'Olma', 'Nok', 'Piyoz', 'Pomidor', 'Sabzi', 'Handalak', 'Qavoq', 'Qovun', 'Tarvuz', 'Bulg' + A + 'or qalampir',
    'Loviya', 'No' + A + 'xat', 'Mosh', 'Bug' + A + 'doy', 'Makkajo' + A + 'xori', 'Sholi', 'Zig' + A + 'ir', 'Uzum', 'Anor'];
  var POP_FIRST = [2, 1, 3, 4, 5];                 /* the grid of the design starts: Handalak, Kartoshka Aqrab navi, Piyoz, Qavoq, Ko’kat */
  var MAX_RECENT = 5, MAX_SUGGEST = 5;

  function trim(s) { return String(s === undefined || s === null ? '' : s).replace(/^\s+|\s+$/g, ''); }
  /* lower case, apostrophes of every kind removed, single spaces: "Ko’kat" == "ko'kat" == "kokat" */
  function norm(s) { return trim(s).toLowerCase().replace(/[‘’ʻʼʹ´`']/g, '').replace(/\s+/g, ' '); }
  function suggest(q) {
    var n = norm(q), out = [], i;
    if (!n) return out;
    for (i = 0; i < WORDS.length && out.length < MAX_SUGGEST; i++) if ((' ' + norm(WORDS[i])).indexOf(' ' + n) >= 0) out.push(WORDS[i]);   /* the word, or a word of the phrase, starts with the text */
    return out;
  }
  function find(q) {                                /* products whose title or section contains the text ("Sabzi" finds "Qizil sabzi") */
    var n = norm(q);
    if (!n) return [];
    return U.products().filter(function (p) { return p.feed !== false && (norm(p.title).indexOf(n) >= 0 || norm(p.section).indexOf(n) >= 0); });
  }
  function popular() {
    var feed = U.feed(), out = [];
    POP_FIRST.forEach(function (id) { feed.forEach(function (p) { if (p.id === id) out.push(p); }); });
    feed.forEach(function (p) { if (POP_FIRST.indexOf(p.id) < 0) out.push(p); });
    return out;
  }
  function canon(word) {                            /* recent words look like the vocabulary: "sabzi" -> "Sabzi", "kokat" -> "Ko’kat" */
    var n = norm(word), i;
    for (i = 0; i < WORDS.length; i++) if (norm(WORDS[i]) === n) return WORDS[i];
    return word.charAt(0).toUpperCase() + word.slice(1);
  }
  function recents() { return S.get('recent', D.data.defaults.recent); }
  function addRecent(q) {
    var n = norm(q), list = recents().filter(function (w) { return norm(w) !== n; });
    list.unshift(q);
    S.set('recent', list.slice(0, MAX_RECENT));
  }
  function activeFilter() { var f = S.get('filter', null); return f && f.region ? f : null; }
  function applyFilter(list) {
    var f = activeFilter();
    return f ? list.filter(function (p) { return p.region === f.region && (!f.district || p.district === f.district); }) : list;
  }

  /* ---------- html pieces ---------- */
  function rowHtml(word, withX) {                   /* 345x30 row: word + (x only for words that are in the recent list) */
    return '<div class="sr-row" data-q="' + esc(word) + '"><button type="button" class="sr-row__t">' + esc(word) + '</button>' +
      (withX ? '<button type="button" class="sr-x" data-rm="' + esc(word) + '" aria-label="O' + A + 'chirish">' + U.icon('close', 8) + '</button>' : '') + '</div>';
  }
  function chipHtml() {
    var f = activeFilter();
    return f ? '<div class="sr-fchip"><button type="button" class="chip is-active" data-act="rm-filter" aria-label="Filterni o' + A + 'chirish"><span>' + esc(f.region + (f.district ? ', ' + f.district : '')) + '</span>' + U.icon('close', 8) + '</button></div>' : '';
  }
  function cardsHtml(list) { return '<div class="pgrid">' + list.map(function (p) { return U.productCard(p); }).join('') + '</div>'; }
  function emptyHtml(small) {                       /* "Topilmadi": 240x193 illustration, 24 bold title, centred 17 text (texts copied from the frame, plain apostrophes) */
    return '<div class="sr-empty' + (small ? ' sr-empty--sm' : '') + '"><img class="sr-empty__img" src="assets/img/search/topilmadi.png" width="240" height="193" alt="">' +
      '<div class="sr-empty__txt"><h2 class="sr-empty__title">Topilmadi</h2><p class="sr-empty__text">Kechirasiz, siz kiritgan kalit so\'z topilmadi, iltimos yana tekshiring yoki boshqa kalit so\'z bilan qidiring.</p></div></div>';
  }
  function defaultHtml() {
    var rec = recents(), pop = applyFilter(popular()), h = chipHtml();
    if (rec.length) h += '<section class="sr-sec sr-recent"><div class="sr-titlerow"><h2 class="sr-title">Yaqinda qidirgansiz:</h2><button type="button" class="link-btn link-btn--b" data-act="clear">Tozalash</button></div>' +
      '<div class="sr-list">' + rec.map(function (w) { return rowHtml(w, true); }).join('') + '</div></section>';
    return h + '<section class="sr-sec sr-pop"><h2 class="sr-title">Ko\'p qidirilganlar</h2>' + (pop.length ? cardsHtml(pop) : emptyHtml(true)) + '</section>';
  }
  function suggestHtml(words) {
    var rec = recents().map(norm);
    return '<div class="sr-list sr-sugg">' + words.map(function (w) { return rowHtml(w, rec.indexOf(norm(w)) >= 0); }).join('') + '</div>';
  }
  function resultsHtml(q) {
    var list = applyFilter(find(q));
    if (!list.length) return chipHtml() + emptyHtml();
    return chipHtml() + '<section class="sr-sec"><div class="sr-titlerow"><h2 class="sr-title">Natijalar</h2><span class="sr-count">' + list.length + ' ta</span></div>' + cardsHtml(list) + '</section>';
  }
  /* what the body shows for a state {q, done}: kind = default | suggest | results (the "Topilmadi" block belongs to results) */
  function view(st) {
    var q = trim(st.q), sg;
    if (!q) return { kind: 'default', html: defaultHtml(), typing: false };
    if (st.done) return { kind: 'results', html: resultsHtml(q), typing: false };
    sg = suggest(q);
    return sg.length ? { kind: 'suggest', html: suggestHtml(sg), typing: true } : { kind: 'results', html: resultsHtml(q), typing: true };
  }

  /* ============ search ============ */
  var pending = null;       /* state handed from render to mount */
  var memo = null;          /* the last search state: restored when the user comes back from "filter" or a product page, never on a fresh visit */

  D.register('search', {
    title: 'Qidirish',
    pkg: 'search',
    layout: 'fixed',
    className: 'sr-screen',
    render: function (params, query) {
      var prev = D.current(), from = prev && prev.pattern, st;
      if (query && query.q !== undefined) st = { q: query.q, done: query.s === '1' };
      else if (memo && (from === 'filter' || from === 'product/:id')) st = { q: memo.q, done: !!trim(memo.q) };   /* back from filter / product: the keyboard is gone, show the results of what was typed */
      else st = { q: '', done: false };
      pending = st;
      return '<header class="sr-head"><div class="searchbar sr-field">' +
          '<label class="sr-field__main"><span class="sr-field__ic">' + U.icon('search', 20) + '</span>' +
            '<input class="sr-input" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Qidirish..." aria-label="Qidirish" value="' + esc(st.q) + '"></label>' +
          '<button type="button" class="sr-sliders" data-go="filter" aria-label="Filter">' + U.icon('sliders', 18) + '</button>' +
        '</div></header>' +
        '<div class="scroll"><div class="sr-page sr-body">' + view(st).html + '</div></div>' +
        U.tabbar('home');
    },
    mount: function (el) {
      var st = pending || { q: '', done: false }, v0 = view(st), kind = v0.kind;
      var input = el.querySelector('.sr-input'), body = el.querySelector('.sr-body'), scroller = el.querySelector('.scroll');
      el.classList.toggle('is-typing', v0.typing);
      memo = { q: st.q, done: st.done };

      function paint() {                            /* repaint the body for the current state (the field itself is never re-rendered: the caret stays) */
        var v = view(st);
        body.innerHTML = v.html;
        el.classList.toggle('is-typing', v.typing);
        if (v.kind !== kind) { kind = v.kind; scroller.scrollTop = 0; }
        memo = { q: st.q, done: st.done };
      }
      function update(value, done) {                /* ONE entry: typing, Escape, rows and the deep link all go through the state {q, done} */
        st.q = value; st.done = !!done && !!trim(value);
        if (input.value !== value) input.value = value;
        paint();
      }
      function commit(word) {                       /* Enter / tapped word: search it, remember it, close the (mobile) keyboard */
        word = trim(word);
        if (!word) return;
        word = canon(word);
        addRecent(word);
        update(word, true);
        if (document.activeElement === input) input.blur();
      }

      input.addEventListener('input', function () { update(input.value, false); });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); commit(input.value); }
        else if (e.key === 'Escape' && input.value) { e.preventDefault(); update('', false); }
      });
      D.on(el, 'click', '.sr-row', function (e, row) { if (!e.target.closest('.sr-x')) commit(row.getAttribute('data-q')); });
      D.on(el, 'click', '.sr-x', function (e, x) {
        var n = norm(x.getAttribute('data-rm'));
        S.set('recent', recents().filter(function (w) { return norm(w) !== n; }));
        paint();
      });
      D.on(el, 'click', '[data-act="clear"]', function () { S.set('recent', []); paint(); });                      /* [] (not del): the five defaults must not come back */
      D.on(el, 'click', '[data-act="rm-filter"]', function () { S.del('filter'); paint(); });
    }
  });

  /* ============ filter (dark-only frame; light derives from the tokens) ============ */
  var fromSearch = false;   /* opened from the search screen: "Saqlash" goes BACK (clean history, search restores its state), otherwise it navigates to search */
  function districtsOf(region) {
    var r = D.data.regions.filter(function (x) { return x.name === region; })[0];
    return r ? r.districts : [];
  }
  function withAll(names) { return [{ value: '', label: 'Hammasi' }].concat(names.map(function (n) { return { value: n, label: n }; })); }   /* "Hammasi" = no limit, so a saved filter can be cleared here */

  D.register('filter', {
    title: 'Filter',
    pkg: 'search',
    layout: 'fixed',
    className: 'sr-screen sr-filter',
    render: function () {
      var prev = D.current(), f = S.get('filter', null) || {};
      fromSearch = !!(prev && prev.pattern === 'search');
      return U.appbar({ title: 'Filter', root: true }) +
        '<div class="scroll"><div class="sr-fpage">' +
          U.field({ label: 'Viloyat', html: U.select({ id: 'sr-region', placeholder: 'Viloyat', title: 'Viloyat', options: withAll(D.data.regions.map(function (r) { return r.name; })), value: f.region }) }) +
          U.field({ label: 'Tuman', html: U.select({ id: 'sr-district', placeholder: 'Tuman', title: 'Tuman', options: f.region ? withAll(districtsOf(f.region)) : [], value: f.district, empty: 'Avval viloyatni tanlang' }) }) +
        '</div></div>' +
        '<div class="sr-fcta">' + U.button({ label: 'Saqlash', cls: 'btn--lg btn--primary btn--block sr-save', go: 'search' }) + '</div>' +
        '<button type="button" class="sr-only" ' + (fromSearch ? 'data-back' : 'data-go="search"') + '>Orqaga</button>';       /* keyboard / screen-reader way out; the design draws no back arrow */
    },
    mount: function (el) {
      el.addEventListener('change', function (e) {                    /* Tuman depends on Viloyat */
        if (e.target.id !== 'sr-region') return;
        U.setSelectOptions('sr-district', e.detail.value ? withAll(districtsOf(e.detail.value)) : []);
      });
      D.on(el, 'click', '.sr-save', function (e) {                    /* listener on the screen runs before core's document handler (data-go="search") */
        var region = U.selectValue('sr-region'), district = U.selectValue('sr-district');
        if (region) S.set('filter', { region: region, district: district || '' }); else S.del('filter');
        if (fromSearch) { e.stopPropagation(); D.back(); }
      });
      el.__srKey = function (e) {                                     /* Esc = leave without saving (not while a select sheet is open) */
        if (e.key !== 'Escape' || document.querySelector('.demo-layer')) return;
        if (fromSearch) D.back(); else D.go('search');
      };
      document.addEventListener('keydown', el.__srKey);
    },
    unmount: function (el) { if (el.__srKey) document.removeEventListener('keydown', el.__srKey); }
  });
})();
