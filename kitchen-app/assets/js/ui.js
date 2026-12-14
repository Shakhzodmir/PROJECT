/* ui.js - shared UI builders of "Kitchen": functions that RETURN HTML STRINGS (window.UI). Documented in .work/BUILD_NOTES.md.
 * Text parameters are escaped; parameters named html / body / right / left / actions / end / trailing are RAW HTML.
 * Action options are the same everywhere:  go:'route'  (data-go)   back:true (data-back)   toast:true|'text' (data-toast)
 *                                          act:'name'  (data-act, for your own mount() handlers)   id:'x'   cls:'extra'   attrs:'raw attrs'
 * Needs core.js, router.js, icons-data.js and data.js first. */
(function (w, d) {
  'use strict';
  var D = w.DEMO;
  var UI = (w.UI = w.UI || {});
  var esc = D.esc;
  var fmt = function () { return D.data.fmt; };
  var uid = 0;

  /* ---------------- helpers ---------------- */
  /* attribute string for the common action options */
  function acts(o) {
    o = o || {};
    var a = '';
    if (o.id) a += ' id="' + esc(o.id) + '"';
    if (o.go) a += ' data-go="' + esc(o.go) + '"';
    if (o.back) a += ' data-back';
    if (o.toast) a += ' data-toast="' + (o.toast === true ? '' : esc(o.toast)) + '"';
    if (o.act) a += ' data-act="' + esc(o.act) + '"';
    if (o.label) a += ' aria-label="' + esc(o.label) + '"';
    if (o.attrs) a += ' ' + o.attrs;
    return a;
  }
  function cls(base, extra) { return base + (extra ? ' ' + extra : ''); }

  UI.esc = esc;
  UI.go = function (route, opts) { return D.go(route, opts); };
  UI.toast = function (msg, ms) { return D.toast(msg, ms); };
  UI.acts = acts;

  /* ---------------- icons ---------------- */
  /* UI.ico('chevron-left', 24, 'extra-class') -> <svg class="ico extra-class" width=24 height=24>  (size optional) */
  UI.ico = function (name, size, extra) { return D.icon(name, { size: size, cls: cls('ico', extra) }); };
  /* UI.iconBtn('heart', {toast:true, label:'Sevimlilar'}) -> 24px icon button; tag becomes <a> when go is given */
  UI.iconBtn = function (name, o) {
    o = o || {};
    var inner = UI.ico(name, o.size || 24, o.iconCls);
    if (o.go) return '<a class="' + cls('icon-btn', o.cls) + '" href="#/' + esc(o.go) + '"' + acts(o) + '>' + inner + '</a>';
    return '<button type="button" class="' + cls('icon-btn', o.cls) + '"' + acts(o) + '>' + inner + '</button>';
  };

  /* ---------------- app bar ---------------- */
  /* UI.appbar({title:'Savat', back:'home', right:UI.iconBtn('trash',{toast:true,label:'Tozalash'}), variant:'b'})
   *   back: 'route' -> <a data-go> (pushed screens: ALWAYS the parent route) | true -> data-back | falsy -> empty spacer
   *   right: raw html (24px) or nothing;  variant 'b' = type B (y=70, 32px arrow box, Nort-style bold title) */
  UI.appbar = function (o) {
    o = o || {};
    var sz = o.variant === 'b' ? 32 : 24;
    var left;
    if (typeof o.back === 'string' && o.back) left = '<a class="appbar__btn" href="#/' + esc(o.back) + '" data-go="' + esc(o.back) + '" aria-label="Orqaga">' + UI.ico('chevron-left', 24) + '</a>';
    else if (o.back) left = '<button type="button" class="appbar__btn" data-back aria-label="Orqaga">' + UI.ico('chevron-left', 24) + '</button>';
    else left = '<span class="appbar__spacer"></span>';
    var right = o.right ? o.right : '<span class="appbar__spacer"></span>';
    var title = o.title ? '<h1 class="appbar__title">' + esc(o.title) + '</h1>' : '';
    return '<header class="' + cls('appbar' + (o.variant === 'b' ? ' appbar--b' : ''), o.cls) + '" data-sz="' + sz + '">' + left + title + right + '</header>';
  };

  /* ---------------- tab bar ---------------- */
  /* UI.tabbar('home' | 'cart' | 'payments' | 'settings') -> <nav class="tabbar">; the active tab gets aria-current="page";
   * the cart tab carries a [data-cart-badge] (number of cart LINES) that stays in sync with the "demo:cart" event. */
  UI.tabbar = function (active) {
    var n = D.cart.count();
    var items = D.data.tabs.map(function (t) {
      var logo = t.icon === 'home-logo';
      var icon = D.icon(t.icon, { size: logo ? null : 24, cls: 'ico' + (logo ? ' ico-logo' : '') });
      var badge = t.key === 'cart' ? '<span class="badge" data-cart-badge' + (n ? '' : ' hidden') + '>' + n + '</span>' : '';
      return '<a class="tab" href="#/' + t.route + '" data-go="' + t.route + '"' + (t.key === active ? ' aria-current="page"' : '') + '><span class="tab__icon">' + icon + badge + '</span><span class="tab__label">' + esc(t.label) + '</span></a>';
    }).join('');
    return '<nav class="tabbar" aria-label="Asosiy menyu">' + items + '</nav>';
  };
  function syncBadges() {
    var n = D.cart.count();
    D.$$('[data-cart-badge]').forEach(function (b) { b.textContent = n; b.hidden = !n; });
  }
  d.addEventListener('demo:cart', syncBadges);

  /* ---------------- buttons ---------------- */
  /* UI.btn('Davom etish', {variant:'primary|secondary|outline|text', icon:'bag', go:'cart', toast:true, act:'save', sm:true, auto:true, wide:true, disabled:true, type:'submit'}) */
  UI.btn = function (label, o) {
    o = o || {};
    var c = 'btn' + (o.variant && o.variant !== 'primary' ? ' btn-' + o.variant : '') + (o.sm ? ' btn-sm' : '') + (o.auto ? ' btn-auto' : '') + (o.wide ? ' btn-wide' : '');
    var inner = (o.icon ? UI.ico(o.icon, 24) : '') + (label !== undefined && label !== null ? '<span>' + esc(label) + '</span>' : '');
    return '<button type="' + (o.type || 'button') + '" class="' + cls(c, o.cls) + '"' + acts(o) + (o.disabled ? ' disabled' : '') + '>' + inner + '</button>';
  };
  /* UI.roundBtn({go:'code', label:'Davom etish'}) -> 56px round arrow button (phone / code / register) */
  UI.roundBtn = function (o) {
    o = o || {};
    return '<button type="button" class="' + cls('btn btn-round', o.cls) + '"' + acts({ id: o.id, go: o.go, act: o.act, toast: o.toast, attrs: o.attrs, label: o.label || 'Davom etish' }) + (o.disabled ? ' disabled' : '') + '>' + UI.ico(o.icon || 'arrow-right', 32) + '</button>';
  };
  /* UI.plus({act:'add', attrs:'data-add="salad"', lg:true, icon:'plus', label:'Savatga'}) -> round brand + button (24px, lg 32px) */
  UI.plus = function (o) {
    o = o || {};
    return '<button type="button" class="' + cls('plus-btn' + (o.lg ? ' plus-btn--lg' : ''), o.cls) + '"' + acts({ id: o.id, go: o.go, act: o.act, toast: o.toast, attrs: o.attrs, label: o.label || 'Qo’shish' }) + '>' + UI.ico(o.icon || 'plus', o.lg ? 20 : 16) + '</button>';
  };

  /* ---------------- small display pieces ---------------- */
  /* UI.kcal(700) / UI.kcal(200,'xl') / UI.kcal(700,'m') -> flame + "700 Kcal"  (size: s default | m (24px flame, bars) | xl (36px, product hero)) */
  UI.kcal = function (n, size, o) {
    o = o || {};
    return '<span class="' + cls('kcal' + (size && size !== 's' ? ' kcal--' + size : ''), o.cls) + '"' + (o.attrs ? ' ' + o.attrs : '') + '>' + UI.ico('flame', null, 'ico-flame') + '<span>' + fmt().kcal(n) + '</span></span>';
  };
  /* UI.price(25000) / UI.price(30000, 'm brand') -> "25 000 So’m" */
  UI.price = function (n, mod, o) {
    o = o || {};
    var m = (mod || '').split(' ').filter(Boolean).map(function (x) { return ' price--' + x; }).join('');
    return '<span class="' + cls('price' + m, o.cls) + '"' + (o.attrs ? ' ' + o.attrs : '') + '>' + fmt().price(n) + '</span>';
  };
  /* UI.badge(2) -> red 12px counter */
  UI.badge = function (n, o) { o = o || {}; return '<span class="' + cls('badge', o.cls) + '"' + (o.attrs ? ' ' + o.attrs : '') + '>' + esc(n) + '</span>'; };
  /* UI.pager(3, 0) -> 3 pager bars, the second argument is the active index */
  UI.pager = function (n, active, o) {
    o = o || {};
    var dots = '';
    for (var i = 0; i < n; i++) dots += '<span class="pager__dot' + (i === active ? ' is-on' : '') + '"></span>';
    return '<div class="' + cls('pager', o.cls) + '" role="presentation"' + (o.attrs ? ' ' + o.attrs : '') + '>' + dots + '</div>';
  };
  /* UI.note('Buyutmangiz 13:00 da tayyor bo’adi...', {icon:'info' | false}) -> yellow info note (icon false keeps the empty 24px slot of the design) */
  UI.note = function (text, o) {
    o = o || {};
    var icon = o.icon === false ? '<span class="ico"></span>' : UI.ico(o.icon || 'info', 24);
    return '<div class="' + cls('note', o.cls) + '"' + (o.attrs ? ' ' + o.attrs : '') + '>' + icon + '<span>' + esc(text) + '</span></div>';
  };
  /* UI.empty('Hozircha to’lovlar movjud emas') -> centred grey text */
  UI.empty = function (text, o) { o = o || {}; return '<div class="' + cls('empty', o.cls) + '">' + esc(text) + '</div>'; };
  /* UI.imgPh('110px','110px','my-class') -> pale brand placeholder box (where the design has no / a missing image); no radius of its own: round it in your screen css */
  UI.imgPh = function (w, h, extra) { return '<div class="' + cls('img-ph', extra) + '" style="width:' + (w || '100%') + ';height:' + (h || '100%') + '"></div>'; };
  /* UI.avatar({cam:true}) -> 120px neutral avatar (no photo of a person), optional camera badge (toast) */
  UI.avatar = function (o) {
    o = o || {};
    var cam = o.cam ? '<button type="button" class="avatar__cam" data-toast aria-label="Rasm">' + UI.ico('camera', 20) + '</button>' : '';
    return '<div class="' + cls('avatar', o.cls) + '">' + (o.initials ? esc(o.initials) : UI.ico('user', 56)) + cam + '</div>';
  };
  /* UI.tile('green', 'receipt') -> coloured icon tile 32px (green|orange|red|blue|purple|grey|telegram|instagram; extra: 'lg round app') */
  UI.tile = function (color, icon, extra) {
    return '<span class="' + cls('tile tile--' + (color || 'grey'), extra ? extra.split(' ').map(function (x) { return 'tile--' + x; }).join(' ') : '') + '">' + (icon ? UI.ico(icon, extra && extra.indexOf('lg') >= 0 ? 32 : 20) : '') + '</span>';
  };

  /* ---------------- list rows ---------------- */
  /* UI.srow({tile:'green', icon:'receipt', label:'Mening buyurtmalarim', go:'orders'})   settings row with a chevron
   * UI.srow({tile:'grey', icon:'moon', label:'dark mode', trailing: '<span class="srow__value">Off</span>' + UI.switch({id:'dark'}), tag:'div'})
   *   value: grey text before the chevron; trailing: raw html | false (none) | default chevron-right; tag: 'a'|'button'|'div'|'label' (default: a when go, else button) */
  UI.srow = function (o) {
    o = o || {};
    var tile = o.icon ? UI.tile(o.tile || 'grey', o.icon) : '';
    var value = o.value !== undefined && o.value !== null ? '<span class="' + cls('srow__value', o.valueCls) + '">' + esc(o.value) + '</span>' : '';
    var trailing = o.trailing === undefined ? UI.ico('chevron-right', 24, 'ico-chev') : (o.trailing === false ? '' : o.trailing);
    var tag = o.tag || (o.go ? 'a' : 'button');
    var inner = tile + '<span class="srow__label">' + esc(o.label) + '</span>' + value + trailing;
    if (tag === 'a') return '<a class="' + cls('srow', o.cls) + '" href="#/' + esc(o.go) + '"' + acts(o) + '>' + inner + '</a>';
    if (tag === 'button') return '<button type="button" class="' + cls('srow', o.cls) + '"' + acts(o) + '>' + inner + '</button>';
    return '<' + tag + ' class="' + cls('srow', o.cls) + '"' + acts(o) + '>' + inner + '</' + tag + '>';
  };
  /* UI.kv('Holati:', 'Buyutma tayyorlanmoqda') -> label left (grey), value right (bold) - order cards */
  UI.kv = function (k, v, o) { o = o || {}; return '<div class="' + cls('kv', o.cls) + '"><span class="kv__k">' + esc(k) + '</span><span class="kv__v' + (o.vCls ? ' ' + o.vCls : '') + '">' + esc(v) + '</span></div>'; };

  /* ---------------- form controls ---------------- */
  function fid(o) { return o.id || (o.name ? 'f-' + o.name : 'f-' + (++uid)); }
  function inputAttrs(o) {
    return (o.name ? ' name="' + esc(o.name) + '"' : '') + (o.type ? ' type="' + esc(o.type) + '"' : ' type="text"') + (o.inputmode ? ' inputmode="' + esc(o.inputmode) + '"' : '') +
      (o.placeholder ? ' placeholder="' + esc(o.placeholder) + '"' : '') + (o.value !== undefined && o.value !== null ? ' value="' + esc(o.value) + '"' : '') +
      (o.maxlength ? ' maxlength="' + o.maxlength + '"' : '') + (o.required ? ' required' : '') + (o.autocomplete ? ' autocomplete="' + esc(o.autocomplete) + '"' : ' autocomplete="off"') + (o.attrs ? ' ' + o.attrs : '');
  }
  /* UI.field({label:'Ism', required:true, name:'ism', value:'', placeholder:'', type:'text', inputmode:'tel', hint:'...', error:'...', lg:true})
   *   -> label (14/600, "*" appended when required) above a 40px input; lg = 50px phone-style input (no label needed) */
  UI.field = function (o) {
    o = o || {};
    var id = fid(o);
    var lab = o.label ? '<label class="field__label" for="' + id + '">' + esc(o.label) + (o.required ? '*' : '') + '</label>' : '';
    var aria = !o.label && o.ariaLabel ? ' aria-label="' + esc(o.ariaLabel) + '"' : '';
    return '<div class="' + cls('field' + (o.error ? ' is-invalid' : ''), o.cls) + '">' + lab +
      '<input class="input' + (o.lg ? ' input--lg' : '') + '" id="' + id + '"' + inputAttrs(o) + aria + '>' +
      (o.hint ? '<span class="field__hint">' + esc(o.hint) + '</span>' : '') + (o.error ? '<span class="field__error">' + esc(o.error) + '</span>' : '') + '</div>';
  };
  /* UI.select({label:'Ish joyi', required:true, name:'work', options:['A','B'] | [{value,label}], value:'A', placeholder:'Ish joyi'}) */
  UI.select = function (o) {
    o = o || {};
    var id = fid(o);
    var opts = (o.placeholder ? '<option value=""' + (o.value ? '' : ' selected') + ' disabled hidden>' + esc(o.placeholder) + '</option>' : '') +
      (o.options || []).map(function (x) {
        var v = typeof x === 'object' ? x.value : x, l = typeof x === 'object' ? x.label : x;
        return '<option value="' + esc(v) + '"' + (String(v) === String(o.value) ? ' selected' : '') + '>' + esc(l) + '</option>';
      }).join('');
    var lab = o.label ? '<label class="field__label" for="' + id + '">' + esc(o.label) + (o.required ? '*' : '') + '</label>' : '';
    return '<div class="' + cls('field' + (o.error ? ' is-invalid' : ''), o.cls) + '">' + lab + '<div class="select"><select class="input" id="' + id + '"' + (o.name ? ' name="' + esc(o.name) + '"' : '') + (o.required ? ' required' : '') + '>' + opts + '</select><span class="select__chev">' + UI.ico('chevron-down', 24) + '</span></div>' +
      (o.error ? '<span class="field__error">' + esc(o.error) + '</span>' : '') + '</div>';
  };
  /* UI.floatField({label:'Karta raqami', name:'num', inputmode:'numeric', right: UI.iconBtn('scan',{toast:true,label:'Skanerlash'})}) -> outlined input, label sits on the border */
  UI.floatField = function (o) {
    o = o || {};
    var id = fid(o);
    return '<div class="' + cls('float', o.cls) + '"><label class="float__label" for="' + id + '">' + esc(o.label) + '</label><input class="input" id="' + id + '"' + inputAttrs(o) + (o.right ? ' style="padding-right:40px"' : '') + '>' + (o.right ? '<span class="float__right">' + o.right + '</span>' : '') + '</div>';
  };
  /* UI.check({label:'Asosiy karta', name:'main', checked:true}) */
  UI.check = function (o) {
    o = o || {};
    return '<label class="' + cls('check', o.cls) + '"><input type="checkbox"' + (o.name ? ' name="' + esc(o.name) + '"' : '') + (o.id ? ' id="' + esc(o.id) + '"' : '') + (o.checked ? ' checked' : '') + (o.attrs ? ' ' + o.attrs : '') + '><span>' + esc(o.label) + '</span></label>';
  };
  /* UI.radio({label:'Russkiy', name:'lang', value:'ru', checked:true, end: flagHtml}) */
  UI.radio = function (o) {
    o = o || {};
    return '<label class="' + cls('radio', o.cls) + '"><input type="radio" name="' + esc(o.name) + '" value="' + esc(o.value) + '"' + (o.checked ? ' checked' : '') + (o.attrs ? ' ' + o.attrs : '') + '><span>' + esc(o.label) + '</span>' + (o.end ? '<span class="radio__end">' + o.end + '</span>' : '') + '</label>';
  };
  /* UI.switch({id:'dark-switch', checked:false, label:'dark mode'}) -> 51x31 switch (off: knob left, on: brand track + knob right) */
  UI.switch = function (o) {
    o = o || {};
    return '<label class="' + cls('switch', o.cls) + '"><input type="checkbox" role="switch"' + (o.id ? ' id="' + esc(o.id) + '"' : '') + (o.name ? ' name="' + esc(o.name) + '"' : '') + (o.checked ? ' checked' : '') + ' aria-label="' + esc(o.label || 'Almashtirish') + '"><span class="switch__track"></span></label>';
  };
  /* UI.chip('12:00', {active:true, value:'12:00'}) -> time chip (aria-pressed); put chips into <div class="chip-grid"> */
  UI.chip = function (label, o) {
    o = o || {};
    return '<button type="button" class="' + cls('chip', o.cls) + '" aria-pressed="' + (o.active ? 'true' : 'false') + '"' + (o.value !== undefined ? ' data-value="' + esc(o.value) + '"' : '') + (o.attrs ? ' ' + o.attrs : '') + '>' + esc(label) + '</button>';
  };
  /* UI.catTabs(D.data.categories, 'meal') -> horizontal category tabs (role=tablist, buttons carry data-key) */
  UI.catTabs = function (list, active, o) {
    o = o || {};
    return '<div class="' + cls('cat-tabs', o.cls) + '" role="tablist">' + list.map(function (c) {
      return '<button type="button" class="cat-tab" role="tab" aria-selected="' + (c.key === active ? 'true' : 'false') + '" data-key="' + esc(c.key) + '">' + esc(c.label) + '</button>';
    }).join('') + '</div>';
  };

  /* ---------------- cards ---------------- */
  /* UI.stepper(2, 0) -> "-  2  +" pill; buttons carry data-step="-1|1" and data-line="<line index>" for your delegated handler */
  UI.stepper = function (qty, line) {
    var l = line !== undefined ? ' data-line="' + line + '"' : '';
    return '<div class="stepper"><button type="button" data-step="-1"' + l + ' aria-label="Kamaytirish">-</button><span class="stepper__n">' + qty + '</span><button type="button" data-step="1"' + l + ' aria-label="Ko’paytirish">+</button></div>';
  };
  /* UI.pcard(DEMO.data.product('salad'), {action:'plus'|'arrow'|false, href:'product/salad', img:'assets/img/menu/salad.jpg', fav:false})
   *   product card 165x214: heart (toast; fav:false hides it), body = link to the product page (href:'' = no link), price + round brand button.
   *   action 'plus' -> button with data-add="<id>" (wire it with UI.bindAdd(el)); 'arrow' -> button with data-go (go:'build'). */
  UI.pcard = function (p, o) {
    o = o || {};
    var href = o.href === undefined ? 'product/' + p.id : o.href;
    var img = '<div class="pcard__img"' + (o.img ? ' style="background-image:url(\'' + esc(o.img) + '\')"' : '') + '></div>';
    var body = img + '<h3 class="pcard__name">' + esc(p.name) + '</h3><span class="pcard__meta">' + UI.kcal(p.kcal) + '</span>';
    var link = href ? '<a class="pcard__link" href="#/' + esc(href) + '" data-go="' + esc(href) + '">' + body + '</a>' : '<div class="pcard__link">' + body + '</div>';
    var act = '';
    if (o.action === 'plus') act = UI.plus({ attrs: 'data-add="' + esc(p.id) + '"', label: 'Savatga qo’shish' });
    else if (o.action === 'arrow') act = UI.plus({ go: o.go || 'build', icon: 'arrow-right', label: 'O’zingiz tanlang' });
    var fav = o.fav === false ? '' : '<button type="button" class="pcard__fav icon-btn" data-toast aria-label="Sevimlilar">' + UI.ico('heart', 24) + '</button>';
    return '<article class="' + cls('pcard', o.cls) + '" data-id="' + esc(p.id) + '">' + fav + link + '<div class="pcard__foot">' + UI.price(p.price) + act + '</div></article>';
  };
  /* UI.bindAdd(el) - wire every [data-add="<id>"] button inside a screen: adds a cart line, toast, badge updates by itself.
   * Call it from mount(el). The click does not bubble to a parent data-go. */
  UI.bindAdd = function (el, text) {
    D.on(el, 'click', '[data-add]', function (e, b) {
      e.stopPropagation();
      D.cart.add(b.getAttribute('data-add'), 1);
      D.toast(text || 'Savatga qo’shildi', 1400);
    });
  };

  /* ---------------- bottom CTA bar ---------------- */
  /* UI.ctaBar({kcal:200, price:30000, label:'Savatga', icon:'bag', go:'home', act:'add', surface:false, wide:false, left:'<raw html>'})
   *   left column = flame + kcal over the price (data-cta-kcal / data-cta-price hooks), right = 48px brand button.
   *   surface:true -> grey #f4f4f4 bar (cart, checkout);  wide:true -> 172px button ("Buyutma berish");  left replaces the info column. */
  UI.ctaBar = function (o) {
    o = o || {};
    var left = o.left !== undefined ? o.left : ((o.kcal !== undefined || o.price !== undefined) ?
      '<div class="cta-bar__info">' + (o.kcal !== undefined ? UI.kcal(o.kcal, 'm', { attrs: 'data-cta-kcal' }) : '') + (o.price !== undefined ? UI.price(o.price, '', { attrs: 'data-cta-price' }) : '') + '</div>' : '<span></span>');
    var btn = UI.btn(o.label, { icon: o.icon, go: o.go, toast: o.toast, act: o.act, id: o.id, attrs: o.attrs, wide: o.wide, auto: true, variant: o.variant, cls: o.btnCls });
    return '<footer class="' + cls('cta-bar' + (o.surface ? ' cta-bar--surface' : ''), o.cls) + '">' + left + btn + '</footer>';
  };

  /* ---------------- layers: sheet + dialog ---------------- */
  /* UI.sheet({title:'Tilni tanlang', body:'<raw html>', actions: UI.btn('Davom etish', {act:'ok'}), center:true, grab:true, onMount: function (panelEl, handle) {}})
   *   bottom sheet (10px top corners, scrim .25, closes on backdrop / Esc / any [data-close]); returns {el, root, close}. */
  UI.sheet = function (o) {
    o = o || {};
    var html = '<div class="sheet">' + (o.grab ? '<div class="sheet__grab"></div>' : '') +
      (o.title ? '<h2 class="sheet__title' + (o.center ? ' sheet__title--center' : '') + '">' + esc(o.title) + '</h2>' : '') +
      (o.body || '') + (o.actions ? '<div class="sheet__actions">' + o.actions + '</div>' : '') + '</div>';
    var h = D.sheet(html, { className: o.cls, onClose: o.onClose });
    if (o.onMount) o.onMount(h.el, h);
    return h;
  };
  /* UI.dialog({text:'Siz rostdan ham ...?', ok:'OK', cancel:'Bekor qilish', onOk: function () {}}) -> centred dialog 345px, "OK" brand text button */
  UI.dialog = function (o) {
    o = o || {};
    var html = '<div class="dialog"><p class="dialog__text">' + esc(o.text) + '</p><div class="dialog__actions">' +
      (o.cancel ? '<button type="button" class="btn btn-text" data-close style="color:var(--text-2);margin-right:24px">' + esc(o.cancel) + '</button>' : '') +
      '<button type="button" class="btn btn-text" data-dlg-ok>' + esc(o.ok || 'OK') + '</button></div></div>';
    var h = D.modal(html, { className: o.cls });
    D.on(h.el, 'click', '[data-dlg-ok]', function () { h.close(); if (o.onOk) o.onOk(); });
    return h;
  };
})(window, document);
