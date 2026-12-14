/* ui.js - shared UI builders of Daladan: window.UI.  Builders return HTML strings (or open an overlay); behaviour that must be the same on
 * every screen (favourite hearts, custom selects, accordions, tabs, switches, auto-redirect timers) is wired ONCE here with delegated listeners.
 * Signatures + examples: .work/BUILD_NOTES.md.  Loaded after core.js, router.js, icons-data.js and data.js. */
(function (w, d) {
  'use strict';
  var D = w.DEMO, U = w.UI = w.UI || {}, esc = D.esc, S = D.store, A = '’';
  function ext(a, b) { for (var k in b) a[k] = b[k]; return a; }
  function attr(n, v) { return v === undefined || v === null || v === false ? '' : ' ' + n + '="' + esc(v) + '"'; }

  /* ---------- #/route?theme=dark|light forces a theme without touching the store (screenshots, audits, review links) ---------- */
  var themeInit = D.theme.init;
  D.theme.init = function () {
    var m = /[?&]theme=(dark|light)\b/.exec(w.location.hash || '');
    if (m) d.documentElement.setAttribute('data-theme', m[1]); else themeInit();
  };

  /* ---------- icons: UI.icon('arrow-left', 16)  -> inline svg (currentColor), class "ic" ---------- */
  U.icon = function (name, size, cls) {
    var svg = D.icons[name];
    if (!svg) { if (w.console) console.warn('[ui] missing icon: ' + name); return ''; }
    var a = ' class="ic' + (cls ? ' ' + cls : '') + '" aria-hidden="true" focusable="false"';
    if (size) {                                                  /* 16 -> 16x16 box; '12x15' -> width x height */
      var wh = String(size).split('x'); svg = svg.replace(/ width="[^"]*"/, '').replace(/ height="[^"]*"/, ''); a = ' width="' + wh[0] + '" height="' + (wh[1] || wh[0]) + '"' + a;
    }
    return svg.replace('<svg', '<svg' + a);
  };

  /* ---------- formatting ---------- */
  U.money = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };                     /* 3000 -> "3 000" (normal space, as in the design) */
  U.priceText = function (p, spaced) { return p.priceText || U.money(p.price) + ' so' + A + 'm' + (spaced ? ' / ' : '/') + (p.unit || 'kg'); };   /* "3 000 so’m/kg" | "3 000 so’m / kg" */
  U.loc = function (p) { return p.region + ' v. ' + p.district + ' t.'; };                                               /* "Qashqadaryo v. Yakkabog’ t." */
  U.locLong = function (p) { return p.region + ' viloyati ' + p.district + ' tumani'; };                                 /* "Qashqadaryo viloyati Yakkabog’ tumani" */
  /* text for card descriptions with Figma-like wrapping: a hyphenated word ("yem-xashak") never breaks at its hyphen (Chrome would) */
  U.txt = function (str) { return esc(str).replace(/(\S+-\S+)/g, '<span class="nb">$1</span>'); };
  U.today = function () { var t = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; }; return z(t.getDate()) + '.' + z(t.getMonth() + 1) + '.' + t.getFullYear(); };

  /* ---------- store-backed state (keys are documented in BUILD_NOTES) ---------- */
  U.user = function () { return S.get('user', null) || D.data.user; };
  U.favs = function () { return S.get('favourites', D.data.defaults.favourites); };
  U.isFav = function (id) { return U.favs().indexOf(Number(id)) >= 0; };
  U.toggleFav = function (id) {
    id = Number(id);
    var a = U.favs().slice(), i = a.indexOf(id);
    if (i >= 0) a.splice(i, 1); else a.unshift(id);
    S.set('favourites', a);
    d.dispatchEvent(new CustomEvent('demo:fav', { detail: { id: id, on: i < 0 } }));
    return i < 0;
  };
  U.products = function () {                                  /* data + user listings, edits applied, removed ones dropped */
    var ed = S.get('edits', {}), gone = S.get('removed', []);
    return D.data.products.concat(S.get('listings', [])).filter(function (p) { return gone.indexOf(p.id) < 0; }).map(function (p) { return ed[p.id] ? ext(ext({}, p), ed[p.id]) : p; });
  };
  U.product = function (id) { var a = U.products(), n = Number(id); return a.filter(function (p) { return p.id === n; })[0] || a[0]; };   /* unknown id -> first product (no dead deep links) */
  U.feed = function (cat) { return U.products().filter(function (p) { return p.feed && (!cat || cat === 'hot' || p.cat === cat); }); };
  U.mineIds = function () { return S.get('myProducts', D.data.defaults.myProducts); };
  U.mine = function () { var ids = U.mineIds(); return U.products().filter(function (p) { return ids.indexOf(p.id) >= 0; }); };
  U.favourites = function () { var ids = U.favs(); return U.products().filter(function (p) { return ids.indexOf(p.id) >= 0; }); };
  U.removeMine = function (id) { id = Number(id); S.set('myProducts', U.mineIds().filter(function (x) { return x !== id; })); var g = S.get('removed', []); g.push(id); S.set('removed', g); };
  U.saveListing = function (f, id) {                          /* new listing -> returns its id; with id: edits that product */
    if (id) {
      id = Number(id);
      var ls = S.get('listings', []), mine = ls.filter(function (p) { return p.id === id; })[0];
      if (mine) { ext(mine, f); S.set('listings', ls); } else { var ed = S.get('edits', {}); ed[id] = ext(ed[id] || {}, f); S.set('edits', ed); }
      return id;
    }
    var all = S.get('listings', []), nid = all.reduce(function (m, p) { return Math.max(m, p.id); }, 99) + 1;
    all.push(ext({ id: nid, title: '', cat: 'sabzavot', section: '', price: 0, unit: 'kg', weight: '', stock: '', region: '', district: '', date: U.today(), views: 0, desc: '', long: '', feed: true, photo: 'potato.jpg', photos: ['potato.jpg'] }, f));
    S.set('listings', all);
    var ids = U.mineIds().slice(); ids.unshift(nid); S.set('myProducts', ids);
    return nid;
  };

  /* ---------- app bar + tab bar ---------- */
  /* UI.appbar({title, back:true|'route', right:'<html>', md:true (20 px title), root:true (title only), between:true}) */
  U.appbar = function (o) {
    o = o || {};
    var h = '<header class="appbar' + (o.md ? ' appbar--md' : '') + (o.root ? ' appbar--root' : '') + (o.between ? ' appbar--between' : '') + (o.cls ? ' ' + o.cls : '') + '">';
    if (o.back) h += '<button type="button" class="icon-btn" ' + (o.back === true ? 'data-back' : 'data-go="' + esc(o.back) + '"') + ' aria-label="Orqaga">' + U.icon('arrow-left', 16) + '</button>';
    if (o.title) h += '<h1 class="appbar__title">' + esc(o.title) + '</h1>';
    if (o.right) h += '<div class="appbar__right">' + o.right + '</div>';
    return h + '</header>';
  };
  var TABS = [['home', 'home', 'Bosh sahifa', 'home'], ['add', 'add-circle', 'Qo' + A + 'shish', 'add-listing'], ['favourites', 'heart-tab', 'Istaklar', 'favourites'], ['profile', 'profile-circle', 'Profil', 'profile']];
  /* UI.tabbar('home'|'add'|'favourites'|'profile') - the active tab gets aria-current="page"; every tab is a data-go link */
  U.tabbar = function (active) {
    return '<nav class="tabbar" aria-label="Asosiy menyu">' + TABS.map(function (t) {
      return '<a class="tab" href="#/' + t[3] + '" data-go="' + t[3] + '"' + (t[0] === active ? ' aria-current="page"' : '') + '><span class="tab__icon">' + U.icon(t[1], 20) + '</span><span>' + esc(t[2]) + '</span></a>';
    }).join('') + '</nav>';
  };

  /* ---------- buttons, fields, chips, tabs, switch ---------- */
  /* UI.button({label, cls:'btn--primary btn--lg btn--block', go, toast, back, id, disabled, type, icon, attrs}) */
  U.button = function (o) {
    return '<button type="' + (o.type || 'button') + '" class="btn' + (o.cls ? ' ' + o.cls : '') + '"' + attr('id', o.id) + (o.go ? attr('data-go', o.go) : '') + (o.toast !== undefined ? ' data-toast="' + esc(o.toast === true ? '' : o.toast) + '"' : '') + (o.back ? ' data-back' : '') + (o.disabled ? ' disabled' : '') + (o.attrs ? ' ' + o.attrs : '') + '>' + (o.icon ? U.icon(o.icon, 20) : '') + esc(o.label) + '</button>';
  };
  /* UI.field({label, req:true, html:'<control>', id, error}) - label above, optional asterisk */
  U.field = function (o) {
    return '<div class="field"' + attr('id', o.id) + '>' + (o.label ? '<label class="field__label"' + attr('for', o.for) + '>' + esc(o.label) + (o.req ? ' <span class="req">*</span>' : '') + '</label>' : '') + o.html + (o.error ? '<div class="field__error">' + esc(o.error) + '</div>' : '') + '</div>';
  };
  /* UI.input({id, name, type, placeholder, value, inputmode, maxlength, cls}) */
  U.input = function (o) {
    return '<input class="input' + (o.cls ? ' ' + o.cls : '') + '"' + attr('id', o.id) + attr('name', o.name || o.id) + ' type="' + (o.type || 'text') + '"' + attr('placeholder', o.placeholder) + attr('value', o.value) + attr('inputmode', o.inputmode) + attr('maxlength', o.maxlength) + attr('autocomplete', o.autocomplete || 'off') + '>';
  };
  /* UI.chip('Kartoshka', {active:true, go:'search', attrs:'data-q="Kartoshka"'}) */
  U.chip = function (label, o) { o = o || {}; return '<button type="button" class="chip' + (o.active ? ' is-active' : '') + '"' + attr('data-go', o.go) + (o.attrs ? ' ' + o.attrs : '') + '>' + esc(label) + '</button>'; };
  /* UI.tabs([{key,label}], activeKey, name) - underline tabs; clicking fires a bubbling "tabchange" event on .tabs: e.detail = {key, name} */
  U.tabs = function (items, active, name) {
    return '<div class="tabs" role="tablist"' + attr('data-tabs', name) + '>' + items.map(function (t) {
      return '<button type="button" class="tabs__item" role="tab" data-tab="' + esc(t.key) + '" aria-selected="' + (t.key === active) + '">' + esc(t.label) + '</button>';
    }).join('') + '</div>';
  };
  /* UI.switchBtn({on, theme:true}) - theme:true wires it to DEMO.theme (on = dark); otherwise it fires "change" on the button (aria-checked is already toggled) */
  U.switchBtn = function (o) {
    o = o || {};
    var on = o.theme ? D.theme.get() === 'dark' : !!o.on;
    return '<button type="button" class="switch" role="switch" aria-checked="' + on + '"' + (o.theme ? ' data-theme-switch' : '') + attr('id', o.id) + attr('aria-label', o.label) + '><span class="switch__knob"></span></button>';
  };
  /* UI.acc({title, body | html, open}) - accordion item, toggled by the delegated handler below */
  U.acc = function (o) {
    return '<div class="acc' + (o.open ? ' is-open' : '') + '"><button type="button" class="acc__head" aria-expanded="' + !!o.open + '"><span>' + esc(o.title) + '</span><span class="acc__chev">' + U.icon('caret-down', 12) + '</span></button><div class="acc__body">' + (o.html || esc(o.body)) + '</div></div>';
  };
  /* UI.empty({title, text, html}) */
  U.empty = function (o) { return '<div class="empty">' + (o.html || '') + (o.title ? '<h2 class="empty__title">' + esc(o.title) + '</h2>' : '') + (o.text ? '<p class="empty__text">' + esc(o.text) + '</p>' : '') + '</div>'; };

  /* ---------- product pieces ---------- */
  /* heart button: UI.favBtn(id, 'photo'|'row'|'soft') - toggles the store key "favourites" (delegated handler below, stops the click for the parent card) */
  U.favBtn = function (id, kind) {
    var on = U.isFav(id), cls = kind === 'row' ? 'prow__btn' : kind === 'soft' ? 'icon-btn icon-btn--soft' : 'photo-fav';
    return '<button type="button" class="' + cls + (on ? ' is-on' : '') + '" data-fav="' + id + '" aria-pressed="' + on + '" aria-label="Istaklarga qo' + A + 'shish">' + U.icon(on || kind === 'row' ? 'heart-solid' : 'heart', kind === 'soft' ? 20 : 13) + '</button>';
  };
  /* grid card (home, search): UI.productCard(p)  - date only, title, 2-line desc, price (the home design shows no views).
     UI.productCard(p, {lg:true}) = the 181 px card of "O’xshash mahsulotlar": date + views, title, price, no desc.  {views:true} adds the views to the grid card. */
  U.productCard = function (p, o) {
    o = o || {};
    return '<div class="pcard' + (o.lg ? ' pcard--lg' : '') + '" role="link" tabindex="0" data-go="product/' + p.id + '" aria-label="' + esc(p.title) + '">' +
      '<div class="pcard__photo"><img src="' + D.data.img(p.photo) + '" alt="" loading="lazy">' + U.favBtn(p.id) + '<span class="photo-badge">' + U.icon('pin', '12x14') + esc(p.region) + '</span></div>' +
      '<div class="pcard__meta"><span>' + U.icon('clock', 13) + esc(p.date) + '</span>' + (o.views || o.lg ? '<span>' + U.icon('eye', 13) + esc(p.views) + '</span>' : '') + '</div>' +
      '<div class="pcard__body">' + (o.lg ? '' : '<div class="pcard__text">') + '<h3 class="pcard__title">' + esc(p.title) + '</h3>' + (o.lg ? '' : '<p class="pcard__desc">' + U.txt(p.desc) + '</p></div>') + '<div class="pcard__price">' + esc(U.priceText(p)) + '</div></div></div>';
  };
  /* list row (favourites, my products, search results): UI.productRow(p, {kind:'fav'|'menu'}) - menu = dots button with data-menu="id" (the screen opens its own sheet) */
  U.productRow = function (p, o) {
    o = o || {};
    return '<div class="prow" role="link" tabindex="0" data-go="product/' + p.id + '" data-id="' + p.id + '"><div class="prow__photo"><img src="' + D.data.img(p.photo) + '" alt="" loading="lazy"></div>' +
      '<div class="prow__body"><div class="prow__text"><h3 class="prow__title">' + esc(p.title) + '</h3><p class="prow__desc">' + U.txt(p.desc) + '</p><div class="prow__loc">' + U.icon('pin', '12x15') + esc(U.loc(p)) + '</div></div>' +
      '<div class="prow__bottom"><span class="prow__weight">' + esc(p.weight) + '</span><span class="prow__price">' + esc(U.priceText(p)) + '</span></div></div>' +
      (o.kind === 'menu' ? '<button type="button" class="prow__btn prow__btn--menu" data-menu="' + p.id + '" aria-label="Menyu">' + U.icon('dots-vertical', 16) + '</button>' : U.favBtn(p.id, 'row')) + '</div>';
  };
  /* notification card: UI.notificationCard(n) ; the screen decides what a click does (data-note="id" is set) */
  U.notificationCard = function (n) {
    return '<button type="button" class="ncard' + (n.read ? ' is-read' : '') + '" data-note="' + n.id + '"><div class="ncard__title">' + esc(n.title) + '</div><div class="ncard__text">' + U.txt(n.text) + '</div><div class="ncard__date">' + esc(n.date) + '</div></button>';
  };

  /* ---------- custom select (opens a bottom sheet; the native <select> list cannot be styled) ----------
   * HTML:  UI.select({id:'region', placeholder:'Viloyat', title:'Viloyat', options:['A','B'] | [{value,label}], value:'A', empty:'Avval viloyatni tanlang'})
   * read:  UI.selectValue('region')   write: UI.setSelect('region', 'B')   new list: UI.setSelectOptions('district', [...])
   * the button fires a bubbling "change" event (e.detail = {value, label}) when the user picks an option. */
  var SEL = {};
  function normOpts(a) { return (a || []).map(function (x) { return typeof x === 'string' ? { value: x, label: x } : x; }); }
  function selEl(id) { return typeof id === 'string' ? d.getElementById(id) : id; }
  U.select = function (o) {
    var opts = normOpts(o.options), cur = opts.filter(function (x) { return x.value === o.value; })[0];
    SEL[o.id] = { options: opts, placeholder: o.placeholder || '', title: o.title || o.placeholder || '', empty: o.empty };
    return '<button type="button" class="select' + (cur ? '' : ' is-placeholder') + (o.cls ? ' ' + o.cls : '') + '" id="' + o.id + '" data-select="' + o.id + '" data-value="' + esc(cur ? cur.value : '') + '" aria-haspopup="listbox"><span class="select__value">' + esc(cur ? cur.label : o.placeholder || '') + '</span><span class="select__chev">' + U.icon('chevron-down', 13) + '</span></button>';
  };
  U.selectValue = function (id) { var b = selEl(id); return b ? b.getAttribute('data-value') : ''; };
  U.setSelect = function (id, value, silent) {
    var b = selEl(id), c = b && SEL[b.getAttribute('data-select')]; if (!b || !c) return;
    var o = c.options.filter(function (x) { return x.value === value; })[0];
    b.setAttribute('data-value', o ? o.value : '');
    b.classList.toggle('is-placeholder', !o);
    b.querySelector('.select__value').textContent = o ? o.label : c.placeholder;
    if (!silent) b.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { value: o ? o.value : '', label: o ? o.label : '' } }));
  };
  U.setSelectOptions = function (id, options) { var b = selEl(id); if (b && SEL[b.getAttribute('data-select')]) { SEL[b.getAttribute('data-select')].options = normOpts(options); U.setSelect(b, '', true); } };
  function openSelect(b) {
    var id = b.getAttribute('data-select'), c = SEL[id];
    if (!c) return;
    if (!c.options.length) { D.toast(c.empty || 'Ro' + A + 'yxat bo' + A + 'sh'); return; }
    var cur = b.getAttribute('data-value');
    var s = U.sheet((c.title ? '<h2 class="sheet__title sheet__title--md">' + esc(c.title) + '</h2>' : '') + '<div class="sheet__list" role="listbox">' + c.options.map(function (x) {
      var on = x.value === cur;
      return '<button type="button" class="opt" role="option" aria-selected="' + on + '" data-opt="' + esc(x.value) + '"><span>' + esc(x.label) + '</span><span class="opt__radio">' + U.icon(on ? 'radio-on' : 'radio-off', 20) + '</span></button>';
    }).join('') + '</div>');
    s.el.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-opt]') : null;
      if (!t) return;
      U.setSelect(b, t.getAttribute('data-opt'));
      s.close();
    });
  }

  /* ---------- overlays ---------- */
  /* UI.sheet(html, opts) -> {el, root, close}: bottom sheet with the grab handle and the 13/24/24 body padding.  Put [data-close] on a button to close it. */
  U.sheet = function (html, opts) { return D.sheet('<div class="sheet__handle"></div><div class="sheet__body">' + html + '</div>', opts); };
  /* UI.dialog({title, text, html, actions:[{label, cls:'btn--primary', go, toast, close:true}]}) -> centred dialog (348 px) */
  U.dialog = function (o) {
    var h = '<div class="dlg">' + (o.title ? '<h2 class="dlg__title">' + esc(o.title) + '</h2>' : '') + (o.text ? '<p class="dlg__text">' + esc(o.text) + '</p>' : '') + (o.html || '') +
      '<div class="dlg__actions">' + (o.actions || []).map(function (a) { return U.button({ label: a.label, cls: 'btn--block ' + (a.cls || 'btn--soft'), go: a.go, toast: a.toast, attrs: a.close === false ? '' : 'data-close' }); }).join('') + '</div></div>';
    return D.modal(h, o.opts);
  };
  /* auto-redirect timers: never scheduled when navigator.webdriver (audits, screenshots); dropped automatically when the route changes */
  var timers = [];
  U.after = function (ms, fn) {
    if (w.navigator && w.navigator.webdriver) return null;
    var cur = D.current(), rec = { owner: cur ? cur.path : null, id: 0 };
    rec.id = w.setTimeout(function () { timers = timers.filter(function (t) { return t !== rec; }); fn(); }, ms);
    timers.push(rec);
    return rec.id;
  };
  U.clearTimers = function () { timers.forEach(function (t) { w.clearTimeout(t.id); }); timers = []; };
  d.addEventListener('demo:route', function (e) {
    timers = timers.filter(function (t) { if (t.owner && t.owner !== e.detail.path) { w.clearTimeout(t.id); return false; } return true; });
  });
  /* UI.successModal({title, text, go:'home', ms:2500}) - badge + title + text + spinner; the card carries data-go (click = continue), then redirects by itself */
  U.successModal = function (o) {
    var dots = [[-14, -34, 12], [268, -22, 8], [-8, 120, 8], [286, 150, 14], [6, 300, 10], [272, 332, 6]];
    var h = '<div class="success"' + attr('data-go', o.go) + '>' + dots.map(function (p) { return '<i class="success__dot" style="left:' + p[0] + 'px;top:' + p[1] + 'px;width:' + p[2] + 'px;height:' + p[2] + 'px"></i>'; }).join('') +
      '<div class="success__badge">' + U.icon('verify', 80) + '</div><div><h2 class="success__title">' + esc(o.title) + '</h2><p class="success__text">' + esc(o.text) + '</p></div><div class="spinner" role="status" aria-label="Yuklanmoqda"></div></div>';
    var m = D.modal(h, { className: 'modal--success', dismiss: false });
    if (o.go) U.after(o.ms || 2500, function () { m.close(); D.go(o.go); });
    return m;
  };

  /* ---------- phone number field: UI.bindPhone(input, function (digits, complete) {}) ---------- */
  U.formatPhone = function (v) { var s = String(v).replace(/\D/g, '').slice(0, 9); return [s.slice(0, 2), s.slice(2, 5), s.slice(5, 7), s.slice(7, 9)].filter(Boolean).join(' '); };   /* "900000000" -> "90 000 00 00" */
  U.bindPhone = function (input, cb) {
    function run() { input.value = U.formatPhone(input.value); var dg = input.value.replace(/\D/g, ''); if (cb) cb(dg, dg.length === 9); }
    input.addEventListener('input', run);
    run();
  };

  /* ---------- delegated behaviours ---------- */
  d.addEventListener('click', function (e) {                                  /* capture phase: the heart must not trigger the card's data-go */
    var t = e.target.closest ? e.target.closest('[data-fav]') : null;
    if (!t) return;
    e.stopPropagation();
    var id = t.getAttribute('data-fav'), on = U.toggleFav(id);
    D.$$('[data-fav="' + id + '"]').forEach(function (b) {
      b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on);
      var row = b.classList.contains('prow__btn');
      b.innerHTML = U.icon(on || row ? 'heart-solid' : 'heart', b.classList.contains('icon-btn') ? 20 : 13);
    });
  }, true);
  d.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-select],.acc__head,.tabs__item,.switch') : null;
    if (!t) return;
    if (t.hasAttribute('data-select')) { openSelect(t); return; }
    if (t.classList.contains('acc__head')) { var a = t.parentNode; a.classList.toggle('is-open'); t.setAttribute('aria-expanded', a.classList.contains('is-open')); return; }
    if (t.classList.contains('tabs__item')) {
      var bar = t.parentNode;
      D.$$('.tabs__item', bar).forEach(function (x) { x.setAttribute('aria-selected', x === t); });
      bar.dispatchEvent(new CustomEvent('tabchange', { bubbles: true, detail: { key: t.getAttribute('data-tab'), name: bar.getAttribute('data-tabs') } }));
      return;
    }
    if (t.classList.contains('switch')) {
      var on = t.getAttribute('aria-checked') !== 'true';
      t.setAttribute('aria-checked', on);
      if (t.hasAttribute('data-theme-switch')) D.theme.set(on ? 'dark' : 'light'); else t.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  d.addEventListener('keydown', function (e) {                                /* role="link" cards open with Enter */
    if (e.key !== 'Enter' || !e.target.matches || !e.target.matches('[role="link"][data-go]')) return;
    e.preventDefault(); e.target.click();
  });
  d.addEventListener('demo:theme', function (e) { D.$$('[data-theme-switch]').forEach(function (b) { b.setAttribute('aria-checked', e.detail === 'dark'); }); });
})(window, document);
