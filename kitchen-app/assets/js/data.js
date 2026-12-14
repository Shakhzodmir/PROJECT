/* data.js - shared mock data + state helpers of "Kitchen". Everything here is invented / placeholder (no real people).
 *   DEMO.data      entities: products, categories, tabs, sets, orders seed, profile seed, languages, fmt helpers
 *   DEMO.cart      cart (DEMO.store key "cart": [{id, qty}]) - add / remove / setQty / change / clear / count / total ...
 *   DEMO.orders    orders (store key "orders")      DEMO.profile  profile (store key "profile")
 *   DEMO.wallet    balance + bonus (store keys "balance", "bonus", cosmetic)      DEMO.lang  app language (store key "lang")
 * Cart, orders and profile fire document events "demo:cart" / "demo:orders" / "demo:profile" after every change.
 * Uzbek texts keep the typographic apostrophes (U+2019, U+2018) and the designer's typos (Buyutma, movjud, bildirshnoma).
 * Documented with examples in .work/BUILD_NOTES.md. Load order: after icons-data.js, before ui.js. */
(function (w, d) {
  'use strict';
  var D = (w.DEMO = w.DEMO || {});
  var NB = ' ';   /* no-break space: thousands separator and the gap before "So’m" / "Kcal" */

  /* ---------------- formatting ---------------- */
  var fmt = {
    /* 25000 -> "25 000" (no-break spaces) */
    num: function (n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, NB); },
    /* 25000 -> "25 000 So’m" */
    price: function (n) { return fmt.num(n) + NB + 'So’m'; },
    /* 700 -> "700 Kcal" */
    kcal: function (n) { return fmt.num(n) + NB + 'Kcal'; },
    /* any text -> digits only */
    digits: function (s) { return String(s === undefined || s === null ? '' : s).replace(/\D/g, ''); },
    /* "901234567" / "+998 90 12" -> "+998 90 123 45 67" (as far as the digits go; the +998 prefix is always kept) */
    phone: function (s) {
      var g = fmt.digits(s);
      if (g.indexOf('998') === 0) g = g.slice(3);
      g = g.slice(0, 9);
      var parts = [g.slice(0, 2), g.slice(2, 5), g.slice(5, 7), g.slice(7, 9)].filter(function (x) { return x; });
      return '+998' + (parts.length ? ' ' + parts.join(' ') : '');
    },
    /* "0000111122223333" -> "0000 1111 2222 3333" (placeholders only!) */
    card: function (s) { return fmt.digits(s).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '); },
    /* "0000000000000000" -> "0000 •••• •••• 0000" */
    maskCard: function (s) { var g = fmt.card(s).split(' '); return [g[0] || '0000', '••••', '••••', g[3] || '0000'].join(' '); }
  };

  /* ---------------- entities ---------------- */
  var LOREM = 'Seafood salad is a combination of crab meat, celery, red onion, and dill, all tossed in a salad dressing that\'s made with mayonnaise and Old Bay seasoning. While mayo and seafood might sound like an odd pairing, it\'s actually a lot like a classic tuna salad.';

  /* products: kcal/price = the numbers on grid + cart cards (design: 700 Kcal, 25 000 So’m);
   * page = the numbers on the detail page (design: 200/70/40/450 Kcal and 30 000 So’m; the bread page bar says 70 Kcal = design slip, kept in page.barKcal).
   * Every card of the design is the placeholder copy "Seafood Salad": name is kept, label says what the frame is called in Figma. */
  var products = {
    salad:  { id: 'salad',  name: 'Seafood Salad', label: 'Salatlar',       kcal: 700, price: 25000, desc: LOREM, page: { kcal: 200, price: 30000 } },
    drink:  { id: 'drink',  name: 'Seafood Salad', label: 'Ichimliklar',    kcal: 700, price: 25000, desc: LOREM, page: { kcal: 70,  price: 30000 } },
    bread:  { id: 'bread',  name: 'Seafood Salad', label: 'non',            kcal: 700, price: 25000, desc: LOREM, page: { kcal: 40,  price: 30000, barKcal: 70 } },
    meal:   { id: 'meal',   name: 'Seafood Salad', label: 'Tayyor taomlar', kcal: 700, price: 25000, desc: LOREM, page: { kcal: 450, price: 30000 } },
    set:    { id: 'set',    name: 'Donar kebab',   label: 'Tayyor set',     kcal: 700, price: 25000, desc: LOREM, page: { kcal: 700, price: 30000 } },
    custom: { id: 'custom', name: 'O’zingiz tanlang', label: 'O’zingiz tanlang', kcal: 700, price: 34000, desc: LOREM, page: { kcal: 300, price: 34000 } }
  };

  var data = {
    fmt: fmt,
    products: products,
    /* DEMO.data.product('salad') -> product (unknown id -> salad, so a bad deep link still renders) */
    product: function (id) { return products[id] || products.salad; },
    /* ids that have a #/product/:id page, in the order of the design frames */
    productIds: ['salad', 'drink', 'bread', 'meal'],
    /* cart recommendations "Yana nimadir kerakmi?" */
    recommend: ['drink', 'bread', 'salad'],
    /* home category tabs (first = "build your own") */
    categories: [
      { key: 'build', label: 'O’zingiz tanlang' },
      { key: 'meal',  label: 'Tayyor taomlar' },
      { key: 'salad', label: 'Salatlar' }
    ],
    /* demo sets for the "Random" button on #/set */
    sets: [
      { name: 'Donar kebab',       kcal: 700, price: 25000 },
      { name: 'Cho’zma lag’mon', kcal: 650, price: 27000 },
      { name: 'Osh to’plam',  kcal: 820, price: 30000 }
    ],
    /* tab bar: route, label, icon name (assets/icons) */
    tabs: [
      { key: 'home',     route: 'home',     label: 'Bosh sahifa',   icon: 'home-logo' },
      { key: 'cart',     route: 'cart',     label: 'Savat',         icon: 'bag' },
      { key: 'payments', route: 'payments', label: 'To’lov',   icon: 'card' },
      { key: 'settings', route: 'settings', label: 'Kabinet',       icon: 'user' }
    ],
    /* app languages of the "Ilova tili" sheet (flags are drawn by the cabinet package) */
    languages: [
      { code: 'ru', label: 'Русский' },
      { code: 'uz', label: 'O’zbecha' },
      { code: 'en', label: 'English' }
    ],
    /* checkout time slots + dining places */
    times: ['12:00', '12:20', '12:40', '13:00', '13:20', '13:40'],
    places: ['Oshxonaga tushish', 'Qavatga olib chiqish'],
    /* order seed: 3 orders, the first in preparation (design frame 2:34664; ids / prices of 2 and 3 are plausible placeholders) */
    ordersSeed: [
      { id: '0062', status: 'Buyutma tayyorlanmoqda', done: false, price: 48000, kassa: '6-kassa', time: '13:20', place: '1-stol 1b' },
      { id: '0061', status: 'BuyutmaTopshirilgan',    done: true,  price: 36000, kassa: '3-kassa', time: '12:40', place: '2-stol 2a' },
      { id: '0060', status: 'BuyutmaTopshirilgan',    done: true,  price: 52000, kassa: '6-kassa', time: '12:00', place: '1-stol 1b' }
    ],
    /* profile seed: placeholders only (RULES section 8) */
    profileSeed: { ism: 'Mehmon', familiya: 'Demo', phone: '+998 00 000 00 00', username: '@username', workplace: 'Demo kompaniya', floor: '1-qavat' },
    workplaces: ['Demo kompaniya', 'Boshqa kompaniya', 'Boshqa'],
    floors: ['1-qavat', '2-qavat', '3-qavat', '4-qavat'],
    toast: 'Demo — bu funksiya namunada'
  };
  D.data = data;

  /* ---------------- tiny store helpers ---------------- */
  function clone(v) { return JSON.parse(JSON.stringify(v)); }
  function fire(name, detail) { try { d.dispatchEvent(new CustomEvent(name, { detail: detail })); } catch (e) { /* old browser */ } }
  function price(id) { return data.product(id).price; }

  /* ---------------- cart: [{id, qty}], badge = number of LINES ---------------- */
  function cartRead() {
    var v = D.store.get('cart', null);
    if (!Array.isArray(v)) v = [1, 2, 3, 4].map(function () { return { id: 'salad', qty: 1 }; });   /* design: 4 cart cards */
    return v;
  }
  function cartWrite(v) { D.store.set('cart', v); fire('demo:cart', { count: v.length }); return v; }
  D.cart = {
    /* [{id, qty, i, product}] - i = line index (use it for remove / setQty / change) */
    lines: function () { return cartRead().map(function (l, i) { return { id: l.id, qty: l.qty, i: i, product: data.product(l.id) }; }); },
    /* append a NEW line (the badge counts lines); returns the new number of lines */
    add: function (id, qty) { var v = cartRead().slice(); v.push({ id: id, qty: Math.max(1, qty || 1) }); cartWrite(v); return v.length; },
    remove: function (i) { var v = cartRead().slice(); if (i >= 0 && i < v.length) v.splice(i, 1); cartWrite(v); return v.length; },
    /* qty < 1 removes the line */
    setQty: function (i, qty) { var v = cartRead().map(function (l) { return { id: l.id, qty: l.qty }; }); if (!v[i]) return v.length; if (qty < 1) v.splice(i, 1); else v[i].qty = Math.min(99, qty); cartWrite(v); return v.length; },
    /* stepper: change(i, +1) / change(i, -1) */
    change: function (i, delta) { var v = cartRead(); return v[i] ? D.cart.setQty(i, v[i].qty + delta) : v.length; },
    clear: function () { cartWrite([]); },
    /* number of lines = tab-bar badge */
    count: function () { return cartRead().length; },
    /* sum of quantities */
    qty: function () { return cartRead().reduce(function (s, l) { return s + l.qty; }, 0); },
    /* real total in so’m (the design shows a mock 34 000: keep the designed text for the first render, recompute after a change) */
    total: function () { return cartRead().reduce(function (s, l) { return s + price(l.id) * l.qty; }, 0); },
    kcal: function () { return cartRead().reduce(function (s, l) { return s + data.product(l.id).kcal * l.qty; }, 0); },
    lineTotal: function (i) { var l = cartRead()[i]; return l ? price(l.id) * l.qty : 0; }
  };

  /* ---------------- orders ---------------- */
  function ordersRead() { var v = D.store.get('orders', null); return Array.isArray(v) ? v : clone(data.ordersSeed); }
  D.orders = {
    list: function () { return ordersRead(); },
    /* add({price, kassa, time, place}) -> the new order, put FIRST in the list, status "Buyutma tayyorlanmoqda" */
    add: function (o) {
      var v = ordersRead(), n = v.reduce(function (m, x) { return Math.max(m, parseInt(x.id, 10) || 0); }, 0) + 1;
      var item = { id: ('0000' + n).slice(-4), status: 'Buyutma tayyorlanmoqda', done: false, price: 0, kassa: '6-kassa', time: '13:20', place: '1-stol 1b' };
      Object.keys(o || {}).forEach(function (k) { item[k] = o[k]; });
      v.unshift(item); D.store.set('orders', v); fire('demo:orders', { count: v.length }); return item;
    },
    clear: function () { D.store.set('orders', []); fire('demo:orders', { count: 0 }); }
  };

  /* ---------------- profile ---------------- */
  D.profile = {
    get: function () { var p = D.store.get('profile', null), s = clone(data.profileSeed); if (p) Object.keys(p).forEach(function (k) { s[k] = p[k]; }); return s; },
    set: function (patch) { var p = D.profile.get(); Object.keys(patch || {}).forEach(function (k) { p[k] = patch[k]; }); D.store.set('profile', p); fire('demo:profile', p); return p; },
    /* "Mehmon Demo" */
    name: function () { var p = D.profile.get(); return (p.ism + ' ' + p.familiya).replace(/\s+/g, ' ').trim(); },
    first: function () { return D.profile.get().ism || 'Mehmon'; }
  };

  /* ---------------- wallet (cosmetic) + language (cosmetic) ---------------- */
  D.wallet = {
    balance: function () { return D.store.get('balance', 80000); },
    bonus: function () { return D.store.get('bonus', 50000); },
    setBalance: function (n) { D.store.set('balance', n); return n; },
    setBonus: function (n) { D.store.set('bonus', n); return n; }
  };
  D.lang = {
    get: function () { return D.store.get('lang', 'ru'); },
    set: function (code) { D.store.set('lang', code); fire('demo:lang', code); return code; }
  };
})(window, document);
