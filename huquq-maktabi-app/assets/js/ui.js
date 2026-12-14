/* ui.js - shared UI helpers of "Huquq maktabi": window.UI. Every function RETURNS AN HTML STRING (classic script, no modules).
 * Markup + classes are styled by assets/css/components.css; behaviours (password eye, OTP, counters, accordion, options) are attached
 * by ONE call in a screen's mount():  UI.wire(el)   (delegated, idempotent).   Full reference: .work/BUILD_NOTES.md
 * Needs core.js (DEMO.esc / DEMO.icon / DEMO.modal / DEMO.sheet) and icons-data.js. */
(function (w, d) {
  'use strict';
  var D = w.DEMO;
  var esc = D.esc;
  var UI = (w.UI = w.UI || {});
  var uid = 0;

  /* ---------------- tiny helpers ---------------- */
  function attr(name, v) { return v === undefined || v === null || v === false || v === '' ? '' : ' ' + name + '="' + esc(v) + '"'; }
  function icon(name, size, color, cls) { return D.icon(name, { size: size, color: color, cls: cls }); }
  /* navigation attributes for an <a>: href (so the static link check sees the edge) + data-go (the click handler of core.js) */
  function go(route) { return route ? ' href="#/' + esc(route) + '" data-go="' + esc(route) + '"' : ''; }
  UI.icon = icon;
  UI.go = go;

  /* ---------------- tab bar ---------------- */
  var TABS = [
    { key: 'home', go: 'home', icon: 'tab-home', label: 'Bosh sahifa' },
    { key: 'courses', go: 'courses', icon: 'tab-courses', label: 'Kurslar' },
    { key: 'saved', go: 'saved-lessons', icon: 'tab-saved', label: 'Saqlangan darslar' },
    { key: 'leaderboard', go: 'leaderboard', icon: 'tab-leaderboard', label: 'Peshqadamlar' },
    { key: 'profile', go: 'profile', icon: 'tab-profile', label: 'Profil' }
  ];
  /* which tab is lit on which route (PLAN shared contract); every other route draws NO bar */
  UI.tabFor = function (route) {
    var r = String(route || '').replace(/^#?\/?/, '').replace(/\?.*$/, '');
    if (/^(home|notifications|surveys|exams|glossary)$/.test(r) || /^(notification|term)\/[^/]+$/.test(r)) return 'home';
    if (r === 'leaderboard') return 'leaderboard';
    if (r === 'saved-lessons') return 'saved';
    if (r === 'certificates' || r === 'profile') return 'profile';
    if (r === 'courses' || /^course\/[^/]+$/.test(r)) return 'courses';
    return null;
  };
  /* UI.tabbar('home') | UI.tabbar('course/12') -> the shared 5-tab bar with the right tab lit */
  UI.tabbar = function (active) {
    var key = TABS.some(function (t) { return t.key === active; }) ? active : UI.tabFor(active);
    var h = '<nav class="tabbar" aria-label="Asosiy menyu">';
    TABS.forEach(function (t) {
      h += '<a class="tabbar__tab"' + go(t.go) + ' aria-label="' + esc(t.label) + '"' + (t.key === key ? ' aria-current="page"' : '') + '>' + icon(t.icon, 24) + '</a>';
    });
    return h + '</nav>';
  };

  /* ---------------- headers ---------------- */
  /* UI.appbar({title, back:'home', left:html, right:html, home:false}) -> purple header with decorative image.
   * back = parent route (data-go, never data-back); left = custom left html (Home avatar) instead of the back arrow. */
  UI.appbar = function (o) {
    o = o || {};
    var h = '<header class="appbar' + (o.home ? ' appbar--home' : '') + (o.cls ? ' ' + o.cls : '') + '"><div class="appbar__row">';
    if (o.back) h += '<a class="appbar__back"' + go(o.back) + ' aria-label="Orqaga">' + icon('back', 24) + '</a>';
    else if (o.left) h += '<div class="appbar__left">' + o.left + '</div>';
    if (o.title) h += '<h1 class="appbar__title">' + esc(o.title) + '</h1>';
    if (o.right) h += '<div class="appbar__right">' + o.right + '</div>';
    return h + '</div></header>';
  };
  /* white nav bar of the auth screens (dark chevron only): UI.navbar({back:'login'}) */
  UI.navbar = function (o) {
    o = o || {};
    return '<header class="navbar">' + (o.back ? '<a class="navbar__back"' + go(o.back) + ' aria-label="Orqaga">' + icon('chevron-left', 24) + '</a>' : '') + '</header>';
  };
  /* whole page of a layout:'fixed' screen: UI.shell({appbar:{...}, body:html, tab:'home'|route|null, fab:true, sheetCls:''})
   * -> appbar + <div class="scroll sheet">body</div> + tab bar + bot button */
  UI.shell = function (o) {
    o = o || {};
    var h = '';
    if (o.appbar) h += UI.appbar(o.appbar);
    h += '<div class="scroll sheet' + (o.sheetCls ? ' ' + o.sheetCls : '') + '">' + (o.body || '') + '</div>';
    if (o.tab) h += UI.tabbar(o.tab);
    if (o.fab) h += UI.botFab({ low: !o.tab });
    return h;
  };
  /* floating bot button (Demo toast). low:true when the screen has no tab bar */
  UI.botFab = function (o) {
    o = o || {};
    return '<button type="button" class="bot-fab' + (o.low ? ' bot-fab--low' : '') + '" data-demo aria-label="Savol bering"></button>';
  };

  /* ---------------- pill tabs ---------------- */
  /* UI.pillTabs({items:[{id,label}], active:'all', size:'sm'|'', name:'notif'}) ; react with UI.onTabs(el, '[data-tabs=notif]', fn) */
  UI.pillTabs = function (o) {
    o = o || {};
    var h = '<div class="pilltabs' + (o.size === 'sm' ? ' pilltabs--sm' : '') + (o.auto ? ' pilltabs--auto' : '') + '" role="tablist"' + attr('data-tabs', o.name) + '>';
    (o.items || []).forEach(function (it) {
      h += '<button type="button" class="pilltab" role="tab" data-tab="' + esc(it.id) + '" aria-selected="' + (it.id === o.active ? 'true' : 'false') + '">' + esc(it.label) + '</button>';
    });
    return h + '</div>';
  };
  /* UI.onTabs(root, selector, fn): visual switch + fn(id, button) */
  UI.onTabs = function (root, sel, fn) {
    var box = typeof sel === 'string' ? root.querySelector(sel) : sel;
    if (!box) return;
    box.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.pilltab');
      if (!b || !box.contains(b)) return;
      Array.prototype.forEach.call(box.querySelectorAll('.pilltab'), function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      if (fn) fn(b.getAttribute('data-tab'), b);
    });
  };

  /* ---------------- buttons ---------------- */
  /* UI.button({label, kind:'primary|text|outline|soft|danger', size:'sm|lg', block, go:'route', toast:true|'text', close, disabled, icon, iconRight, id, cls, attrs}) */
  UI.button = function (o) {
    o = o || {};
    var cls = 'btn btn--' + (o.kind || 'primary') + (o.size ? ' btn--' + o.size : '') + (o.block ? ' btn--block' : '') + (o.square ? ' btn--square' : '') + (o.cls ? ' ' + o.cls : '');
    var inner = (o.icon ? icon(o.icon, 20) : '') + '<span>' + esc(o.label) + '</span>' + (o.iconRight ? icon(o.iconRight, 20) : '');
    var extra = attr('id', o.id) + (o.toast ? ' data-demo="' + (o.toast === true ? '' : esc(o.toast)) + '"' : '') + (o.close ? ' data-close' : '') + (o.attrs ? ' ' + o.attrs : '');
    if (o.go && !o.disabled) return '<a class="' + cls + '"' + go(o.go) + extra + '>' + inner + '</a>';
    return '<button type="' + (o.type || 'button') + '" class="' + cls + (o.disabled ? ' is-disabled' : '') + '"' + extra + (o.disabled ? ' disabled' : '') + '>' + inner + '</button>';
  };

  /* ---------------- form fields ---------------- */
  /* UI.field({id,name,label,required,type,placeholder,value,hint,error,icon,suffix,inputmode,autocomplete,maxlength,ui,attrs})
   * error:true = red outline only (hint stays);  error:'text' = red outline + the text replaces the hint in red */
  UI.field = function (o) {
    o = o || {};
    var id = o.id || ('f' + (++uid));
    var msg = typeof o.error === 'string' ? o.error : '';
    var h = '<div class="field' + (msg ? ' field--error' : '') + (o.fieldCls ? ' ' + o.fieldCls : '') + '">';
    if (o.label) h += '<label class="field__label" for="' + esc(id) + '">' + esc(o.label) + (o.required ? '<span class="req">*</span>' : '') + '</label>';
    h += '<div class="input' + (o.icon ? ' input--icon' : '') + (o.error ? ' input--error' : '') + (o.cls ? ' ' + o.cls : '') + '">';
    if (o.icon) h += '<span class="input__icon">' + icon(o.icon, 24) + '</span>';
    h += '<input class="input__el' + (o.ui ? ' input__el--ui' : '') + '" id="' + esc(id) + '" type="' + esc(o.type || 'text') + '"' + attr('name', o.name || id) + attr('placeholder', o.placeholder) + attr('value', o.value) + attr('inputmode', o.inputmode) + attr('autocomplete', o.autocomplete || 'off') + attr('maxlength', o.maxlength) + (o.readonly ? ' readonly' : '') + (o.required ? ' required' : '') + (o.attrs ? ' ' + o.attrs : '') + '>';
    if (o.suffix) h += o.suffix;
    h += '</div>';
    if (msg || o.hint) h += '<p class="field__hint">' + esc(msg || o.hint) + '</p>';
    return h + (o.after || '') + '</div>';
  };
  /* password field with a show/hide eye (wired by UI.wire) */
  UI.passwordField = function (o) {
    o = o || {};
    o.type = 'password';
    o.autocomplete = o.autocomplete || 'current-password';
    o.suffix = '<button type="button" class="input__suffix" data-pw-toggle aria-label="Parolni ko‘rsatish">' + icon('eye-slash', 24) + '</button>';
    return UI.field(o);
  };
  /* Uzbekistan flag, 20x12 (hand-drawn simplification of the 126-vector Figma flag) */
  UI.flagUz = function () {
    var stars = '';
    [[6.3, .85], [7.3, .85], [8.3, .85], [5.8, 1.85], [6.8, 1.85], [7.8, 1.85], [8.8, 1.85], [5.3, 2.85], [6.3, 2.85], [7.3, 2.85], [8.3, 2.85], [9.3, 2.85]].forEach(function (p) { stars += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r=".28" fill="#fff"/>'; });
    return '<svg class="flag" viewBox="0 0 20 12" width="20" height="12" aria-hidden="true"><rect width="20" height="12" fill="#1eb53a"/><rect width="20" height="4.3" fill="#0099b5"/><rect y="4.3" width="20" height=".6" fill="#ce1126"/><rect y="4.9" width="20" height="2.3" fill="#fff"/><rect y="7.2" width="20" height=".6" fill="#ce1126"/><circle cx="3.3" cy="2.15" r="1.3" fill="#fff"/><circle cx="3.85" cy="2.15" r="1.08" fill="#0099b5"/>' + stars + '</svg>';
  };
  /* phone field: [flag +998 v] [input]   UI.phoneField({id,name,label,required,placeholder,value,hint,error}) */
  UI.phoneField = function (o) {
    o = o || {};
    var id = o.id || ('f' + (++uid));
    var msg = typeof o.error === 'string' ? o.error : '';
    var h = '<div class="field' + (msg ? ' field--error' : '') + '">';
    if (o.label) h += '<label class="field__label" for="' + esc(id) + '">' + esc(o.label) + (o.required ? '<span class="req">*</span>' : '') + '</label>';
    h += '<div class="input phone' + (o.error ? ' input--error' : '') + '"><span class="phone__cc">' + UI.flagUz() + '<span class="phone__code">+998</span>' + icon('chevron-down-sm', 16) + '</span>';
    h += '<input class="input__el" id="' + esc(id) + '" type="tel" inputmode="numeric"' + attr('name', o.name || id) + attr('placeholder', o.placeholder || '00 000 00 00') + attr('value', o.value) + ' autocomplete="tel-national" maxlength="12"' + (o.required ? ' required' : '') + '></div>';
    if (msg || o.hint) h += '<p class="field__hint">' + esc(msg || o.hint) + '</p>';
    return h + '</div>';
  };
  /* select: UI.select({id,name,label,required,placeholder:'Tanlang',options:['A',{v:'b',l:'B'}],value,hint,error}) - native <select> */
  UI.select = function (o) {
    o = o || {};
    var id = o.id || ('f' + (++uid));
    var h = '<div class="field' + (typeof o.error === 'string' ? ' field--error' : '') + '">';
    if (o.label) h += '<label class="field__label" for="' + esc(id) + '">' + esc(o.label) + (o.required ? '<span class="req">*</span>' : '') + '</label>';
    h += '<div class="input select' + (o.error ? ' input--error' : '') + '"><select class="input__el' + (o.value ? '' : ' is-placeholder') + '" id="' + esc(id) + '"' + attr('name', o.name || id) + (o.required ? ' required' : '') + '>';
    h += '<option value=""' + (o.value ? '' : ' selected') + ' disabled hidden>' + esc(o.placeholder || 'Tanlang') + '</option>';
    (o.options || []).forEach(function (op) {
      var v = typeof op === 'object' ? op.v : op, l = typeof op === 'object' ? op.l : op;
      h += '<option value="' + esc(v) + '"' + (String(v) === String(o.value) ? ' selected' : '') + '>' + esc(l) + '</option>';
    });
    h += '</select><span class="select__chev">' + icon('chevron-down', 24) + '</span></div>';
    var msg = typeof o.error === 'string' ? o.error : '';
    if (msg || o.hint) h += '<p class="field__hint">' + esc(msg || o.hint) + '</p>';
    return h + '</div>';
  };
  /* textarea with "0 / 100" counter: UI.textarea({id,name,label,required,placeholder,max:100,value,rows}) */
  UI.textarea = function (o) {
    o = o || {};
    var id = o.id || ('f' + (++uid));
    var max = o.max || 100;
    var h = '<div class="field">';
    if (o.label) h += '<label class="field__label" for="' + esc(id) + '">' + esc(o.label) + (o.required ? '<span class="req">*</span>' : '') + '</label>';
    h += '<div class="textarea"><textarea class="textarea__el" id="' + esc(id) + '"' + attr('name', o.name || id) + attr('placeholder', o.placeholder) + ' maxlength="' + max + '" data-max="' + max + '"' + (o.required ? ' required' : '') + '>' + esc(o.value || '') + '</textarea><span class="textarea__count">' + String((o.value || '').length) + ' / ' + max + '</span></div>';
    return h + '</div>';
  };
  /* OTP boxes (48px circles). Frame geometry = 4 boxes: UI.otp({n:4,name:'code'}); read with UI.otpValue(el); event 'ui:otp' {value,complete} */
  UI.otp = function (o) {
    o = o || {};
    var n = o.n || 4, h = '<div class="otp" role="group" aria-label="Tasdiqlash kodi" data-n="' + n + '">';
    for (var i = 0; i < n; i++) h += '<input class="otp__box" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="1" autocomplete="' + (i === 0 ? 'one-time-code' : 'off') + '" aria-label="' + (i + 1) + '-raqam"' + (o.value && o.value[i] ? ' value="' + esc(o.value[i]) + '"' : '') + '>';
    return h + '</div>';
  };
  UI.otpValue = function (root) {
    return Array.prototype.map.call((root || d).querySelectorAll('.otp__box'), function (x) { return x.value; }).join('');
  };
  /* switch 42x24: UI.toggle({id,checked,label}) - a real checkbox: input.checked */
  UI.toggle = function (o) {
    o = o || {};
    return '<label class="switch"><input type="checkbox" role="switch"' + attr('id', o.id) + attr('aria-label', o.label) + (o.checked ? ' checked' : '') + '><span class="switch__track"></span></label>';
  };
  /* checkbox / radio rows: UI.check({id,name,value,checked,label}) / UI.radio({...}) (label may contain html via labelHtml) */
  UI.check = function (o) { return choice('check', 'checkbox', 'check__box', o); };
  UI.radio = function (o) { return choice('radio', 'radio', 'radio__dot', o); };
  function choice(cls, type, box, o) {
    o = o || {};
    return '<label class="' + cls + '"><input type="' + type + '"' + attr('id', o.id) + attr('name', o.name) + attr('value', o.value) + (o.checked ? ' checked' : '') + '><span class="' + box + '"></span><span class="' + cls + '__text">' + (o.labelHtml || esc(o.label)) + '</span></label>';
  }
  /* option row (purpose list, filter sheets): UI.option({label, selected, group, value}); multi-select unless group is set (then one per group) */
  UI.option = function (o) {
    o = o || {};
    return '<button type="button" class="option" data-opt' + attr('data-group', o.group) + attr('data-value', o.value) + ' aria-pressed="' + (o.selected ? 'true' : 'false') + '"><span class="option__mark">' + icon(o.selected ? 'check-circle' : 'radio-off', 20) + '</span><span class="option__text">' + esc(o.label) + '</span></button>';
  };
  /* file dropzone: UI.dropzone({id, name, hint}) */
  UI.dropzone = function (o) {
    o = o || {};
    return '<label class="drop"><input type="file" hidden' + attr('id', o.id) + attr('name', o.name) + '><span class="drop__icon">' + icon('upload-cloud', 40) + '</span><span class="drop__title"><b>Click to upload</b> or drag and drop</span><span class="drop__hint">' + esc(o.hint || 'SVG, PNG, JPG or GIF (max. 800x400px)') + '</span></label>';
  };
  UI.progress = function (pct) { return '<div class="progress" style="--p:' + Math.max(0, Math.min(100, pct)) + '%"><i></i></div>'; };

  /* ---------------- rows, cards ---------------- */
  /* UI.listRow({icon, title, sub, go:'faq', toast:true, right:'chevron'|html|'' , id}) ; wrap rows with UI.list(rowsHtml) */
  UI.listRow = function (o) {
    o = o || {};
    var right = o.right === undefined ? (o.go || o.toast ? 'chevron' : '') : o.right;
    var inner = (o.icon ? '<span class="list-row__icon">' + icon(o.icon, 24) + '</span>' : '') + '<span class="list-row__text">' + esc(o.title) + (o.sub ? '<span class="list-row__sub">' + esc(o.sub) + '</span>' : '') + '</span>' + (right === 'chevron' ? '<span class="list-row__chev">' + icon('chevron-right', 24) + '</span>' : right);
    if (o.go) return '<a class="list-row"' + go(o.go) + attr('id', o.id) + '>' + inner + '</a>';
    return '<' + (o.toast ? 'button type="button"' : 'div') + ' class="list-row"' + attr('id', o.id) + (o.toast ? ' data-demo="' + (o.toast === true ? '' : esc(o.toast)) + '"' : '') + '>' + inner + '</' + (o.toast ? 'button' : 'div') + '>';
  };
  UI.list = function (rowsHtml) { return '<div class="list">' + rowsHtml + '</div>'; };
  /* accordion (FAQ): UI.accordion([{q,a}], {open:0}) ; UI.wire handles the toggling (one open at a time) */
  UI.accordion = function (items, o) {
    o = o || {};
    var h = '<div class="accordion" data-acc-single>';
    (items || []).forEach(function (it, i) {
      h += '<div class="acc' + (o.open === i ? ' is-open' : '') + '"><button type="button" class="acc__head" aria-expanded="' + (o.open === i ? 'true' : 'false') + '"><span>' + esc(it.q) + '</span><i class="acc__plus"></i></button><div class="acc__body">' + (it.aHtml || esc(it.a)) + '</div></div>';
    });
    return h + '</div>';
  };
  /* Home news strip card (item of DEMO.data.news) */
  UI.newsCard = function (n) {
    return '<a class="newscard"' + go('notification/' + n.id) + '><b class="clamp-2">' + esc(n.short || n.title) + '</b><p>' + esc(n.excerpt) + '</p><small>' + esc(n.date) + '</small></a>';
  };
  /* Xabarnoma list card (item of DEMO.data.news); item.meta === false hides the date / views row (the 5th card of the frame has none) */
  UI.notifCard = function (n) {
    return '<a class="ncard' + (n.unread ? ' ncard--unread' : '') + '"' + go('notification/' + n.id) + '><h3 class="ncard__title">' + esc(n.title) + '</h3><p class="ncard__text">' + esc(n.excerpt) + '</p>' + (n.meta === false ? '' : '<div class="ncard__meta"><span>' + icon('clock', 16) + esc(n.date) + '</span><span>' + icon('eye-sm', 16) + esc(n.views) + '</span></div>') + '</a>';
  };
  /* course card: UI.courseCard({id,title,text,img}) */
  UI.courseCard = function (c) {
    return '<a class="ccard"' + go('course/' + c.id) + '>' + (c.img ? '<img class="ccard__img" src="' + esc(c.img) + '" alt="">' : '<span class="ccard__img"></span>') + '<div class="ccard__body"><h3 class="ccard__title">' + esc(c.title) + '</h3><p class="ccard__text clamp-3">' + esc(c.text) + '</p></div></a>';
  };
  /* book card: UI.bookCard({id,title,author,img}) */
  UI.bookCard = function (b) {
    return '<a class="bcard"' + go('book/' + b.id) + '>' + (b.img ? '<img class="bcard__img" src="' + esc(b.img) + '" alt="">' : '<span class="bcard__img"></span>') + '<b class="bcard__title clamp-2">' + esc(b.title) + '</b><span class="bcard__author">' + esc(b.author) + '</span></a>';
  };
  UI.avatar = function (src, size, ring) {
    var img = '<img class="avatar" style="--s:' + (size || 40) + 'px" src="' + esc(src) + '" alt="">';
    return ring ? '<span class="avatar avatar--ring" style="--s:' + (size || 56) + 'px"><img src="' + esc(src) + '" alt=""></span>' : img;
  };
  UI.badge = function (text, kind) { return '<span class="badge' + (kind ? ' badge--' + kind : '') + '">' + esc(text) + '</span>'; };
  UI.chip = function (label, pressed) { return '<button type="button" class="chip" aria-pressed="' + (pressed ? 'true' : 'false') + '">' + esc(label) + '</button>'; };
  /* empty state: UI.empty({art:html, title, text, action:{label, go|toast}}) */
  UI.empty = function (o) {
    o = o || {};
    return '<div class="empty">' + (o.art ? '<div class="empty__art">' + o.art + '</div>' : '') + '<h2 class="empty__title">' + esc(o.title) + '</h2>' + (o.text ? '<p class="empty__text">' + esc(o.text) + '</p>' : '') + (o.action ? UI.button({ label: o.action.label, go: o.action.go, toast: o.action.toast, kind: o.action.kind }) : '') + '</div>';
  };

  /* ---------------- dialogs and sheets ---------------- */
  /* popover dialog html: UI.dialog({title, text, actions:[{label, kind:'primary|text|outline', go, close}]}) -> UI.openDialog(html) */
  UI.dialog = function (o) {
    o = o || {};
    var acts = (o.actions || []).map(function (a) { return UI.button({ label: a.label, kind: a.kind || 'primary', block: true, go: a.go, close: a.close !== false, toast: a.toast }); }).join('');
    return '<div class="dlg"><div class="dlg__head"><h2 class="dlg__title">' + esc(o.title) + '</h2>' + (o.text ? '<p class="dlg__text">' + esc(o.text) + '</p>' : '') + '</div><div class="dlg__actions">' + acts + '</div></div>';
  };
  /* alert dialog html (Home alerts): UI.alertDialog({icon:'alert-circle', img:'assets/img/..', title, text, ok:'OK', go}) -> UI.openDialog(html,'alert') */
  UI.alertDialog = function (o) {
    o = o || {};
    return '<div class="alert">' + (o.img ? '<img class="alert__img" src="' + esc(o.img) + '" alt="">' : '') + '<div class="alert__body">' + (o.icon ? '<div class="alert__icon">' + icon(o.icon, 64, o.iconColor || '#ff8f1f') + '</div>' : '') + '<h2 class="alert__title">' + esc(o.title) + '</h2>' + (o.text ? '<p class="alert__text">' + esc(o.text) + '</p>' : '') + '</div><div class="alert__foot"><button type="button" class="alert__ok" data-close' + (o.go ? ' data-go="' + esc(o.go) + '"' : '') + '>' + esc(o.ok || 'OK') + '</button></div></div>';
  };
  /* open a dialog layer: UI.openDialog(html, 'alert'|undefined) -> {el, root, close} */
  UI.openDialog = function (html, kind) { return D.modal(html, { className: 'dlg-layer' + (kind === 'alert' ? ' dlg-layer--alert' : '') }); };
  /* bottom sheet: UI.openSheet('<div class="sheetx">..</div>', {onClose}) -> {el, root, close} */
  UI.openSheet = function (html, o) { o = o || {}; return D.sheet(html, { className: 'sheet-layer' + (o.cls ? ' ' + o.cls : ''), onClose: o.onClose, dismiss: o.dismiss }); };

  /* ---------------- behaviours: ONE call in mount(): UI.wire(el) ---------------- */
  UI.wire = function (root) {
    if (!root || root.__uiWired) return root;
    root.__uiWired = true;

    root.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target : null;
      if (!t) return;
      /* password eye */
      var eye = t.closest('[data-pw-toggle]');
      if (eye && root.contains(eye)) {
        var inp = eye.parentNode.querySelector('input');
        if (inp) {
          var show = inp.type === 'password';
          inp.type = show ? 'text' : 'password';
          eye.innerHTML = icon(show ? 'eye' : 'eye-slash', 24);
          eye.setAttribute('aria-label', show ? 'Parolni yashirish' : 'Parolni ko‘rsatish');
        }
        return;
      }
      /* accordion */
      var head = t.closest('.acc__head');
      if (head && root.contains(head)) {
        var acc = head.parentNode, wrap = acc.parentNode, open = !acc.classList.contains('is-open');
        if (wrap && wrap.hasAttribute('data-acc-single')) Array.prototype.forEach.call(wrap.querySelectorAll('.acc.is-open'), function (x) { x.classList.remove('is-open'); x.querySelector('.acc__head').setAttribute('aria-expanded', 'false'); });
        acc.classList.toggle('is-open', open);
        head.setAttribute('aria-expanded', open ? 'true' : 'false');
        return;
      }
      /* option rows */
      var op = t.closest('.option[data-opt]');
      if (op && root.contains(op)) {
        var group = op.getAttribute('data-group');
        var on = op.getAttribute('aria-pressed') !== 'true';
        if (group) {
          Array.prototype.forEach.call(root.querySelectorAll('.option[data-group="' + group + '"]'), function (x) { setOpt(x, x === op); });
        } else setOpt(op, on);
      }
    });
    function setOpt(el, on) {
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
      var m = el.querySelector('.option__mark');
      if (m) m.innerHTML = icon(on ? 'check-circle' : 'radio-off', 20);
    }

    root.addEventListener('input', function (e) {
      var t = e.target;
      if (t.classList && t.classList.contains('textarea__el')) {
        var c = t.parentNode.querySelector('.textarea__count');
        if (c) c.textContent = t.value.length + ' / ' + (t.getAttribute('data-max') || t.maxLength);
      } else if (t.classList && t.classList.contains('otp__box')) {
        t.value = t.value.replace(/\D/g, '').slice(-1);
        var boxes = otpBoxes(t);
        var i = boxes.indexOf(t);
        if (t.value && i < boxes.length - 1) boxes[i + 1].focus();
        otpEmit(t);
      }
    });
    root.addEventListener('keydown', function (e) {
      var t = e.target;
      if (!(t.classList && t.classList.contains('otp__box'))) return;
      var boxes = otpBoxes(t), i = boxes.indexOf(t);
      if (e.key === 'Backspace' && !t.value && i > 0) { boxes[i - 1].value = ''; boxes[i - 1].focus(); otpEmit(t); e.preventDefault(); }
      else if (e.key === 'ArrowLeft' && i > 0) boxes[i - 1].focus();
      else if (e.key === 'ArrowRight' && i < boxes.length - 1) boxes[i + 1].focus();
    });
    root.addEventListener('paste', function (e) {
      var t = e.target;
      if (!(t.classList && t.classList.contains('otp__box'))) return;
      var txt = ((e.clipboardData || w.clipboardData).getData('text') || '').replace(/\D/g, '');
      if (!txt) return;
      e.preventDefault();
      var boxes = otpBoxes(t), i = boxes.indexOf(t);
      for (var k = 0; k < txt.length && i + k < boxes.length; k++) boxes[i + k].value = txt[k];
      boxes[Math.min(i + txt.length, boxes.length - 1)].focus();
      otpEmit(t);
    });
    root.addEventListener('change', function (e) {
      var t = e.target;
      if (t.tagName === 'SELECT') t.classList.toggle('is-placeholder', !t.value);
    });
    return root;
  };
  function otpBoxes(t) { return Array.prototype.slice.call(t.parentNode.querySelectorAll('.otp__box')); }
  function otpEmit(t) {
    var box = t.parentNode, boxes = otpBoxes(t);
    var v = boxes.map(function (x) { return x.value; }).join('');
    box.dispatchEvent(new CustomEvent('ui:otp', { bubbles: true, detail: { value: v, complete: v.length === boxes.length } }));
  }
})(window, document);
