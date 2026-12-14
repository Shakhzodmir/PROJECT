/* ui.js - shared UI of "Online o'quv markazi" (TOMU). window.UI = plain functions (classic script, no modules).
 *
 *  render helpers (return HTML strings)   UI.publicLayout / publicHeader / publicFooter, UI.studentLayout / studentHeader,
 *                                         UI.staffLayout(role, activeKey, body) , UI.authLayout, UI.courseCard / courseGrid, UI.tariffSection / tariffCards,
 *                                         UI.field / table / pageHead / searchField / icon / userChip
 *  overlay helpers (open layers)          UI.modal, UI.confirm, UI.notice, UI.popover, UI.openMenu, UI.openChat, UI.openApplication, UI.openPayment,
 *                                         UI.openUserMenu, UI.openCredentials, UI.confirmLogout
 *  form helpers                           UI.validate(form, rules), UI.rules.*, UI.fieldError, UI.formData, UI.session
 *
 * The layout overlays are wired by ONE global click handler (below) from data attributes, so a screen needs no mount code for them:
 *   data-ui="menu" data-menu="public|student|director|admin|teacher"   hamburger (mobile menu layer)
 *   data-ui="chat"                                                     student "Jonliy chat" button (popover flow)
 *   data-ui="user" data-role="student|director|admin|teacher"          user chip (popover -> profile / credentials / logout)
 *   data-ui="cat" data-cat="English tili"                              category tab of a course grid (filters the cards of the same .course-block)
 *   data-scroll="id" [data-scroll-page="route"]                        smooth scroll to #id (goes to the page first when the id is not on this page)
 * Add your own action:  UI.actions['my-action'] = function (el, event) {...}   then   <button data-ui="my-action">
 * Full reference: .work/BUILD_NOTES.md */
(function (w, d) {
  'use strict';
  var D = w.DEMO, DD = D.data, esc = D.esc;
  var U = w.UI = { actions: {} };
  var IMG = 'assets/img/shared/';

  /* ============================== basics ============================== */
  /* monochrome icons are recoloured through `color`; these are the colours the design gives them (white / black ones inherit the text colour) */
  var IC = { star: '#ffa500', user: '#465670', phone: '#465670', folder: '#465670', clock: '#465670', 'book-open': '#465670', lock: '#465670', 'credit-card': '#465670',
    'chevron-down': '#465670', pencil: '#22a06b', trash: '#e34935', 'check-circle-green': '#22a06b', check: '#0056c9', 'play-fill': '#1d7afc', 'hand-arrow': '#1d7afc',
    upload: '#32475c', 'editor-bold': '#32475c', 'editor-italic': '#32475c', 'editor-underline': '#32475c', 'editor-text': '#32475c' };
  /* UI.icon('star', 20) | UI.icon('check', 24, '#fff') -> inline svg with class "ic" */
  U.icon = function (name, size, color) { return D.icon(name, { size: size, cls: 'ic', color: color || IC[name] }); };
  U.esc = esc;
  var uidN = 0;
  U.uid = function (p) { return (p || 'u') + (++uidN); };
  U.isMobile = function () { return w.innerWidth <= 900; };
  function route(r) { return ' href="#/' + esc(r) + '" data-go="' + esc(r) + '"'; }
  function initials(name) { return String(name || '').split(/\s+/).filter(Boolean).slice(0, 2).map(function (s) { return s.charAt(0); }).join('').toUpperCase(); }
  U.initials = initials;

  /* copy that is shared between layouts (design typos are listed in BUILD_NOTES; change them here in one place) */
  U.COPY = {
    tagline: 'TOMU: Til o’rganishning masofaviy uslubi',
    copyright: '© 2077 Untitled UI. All rights reserved.',
    phones: ['+998 00 000 00 00', '+998 00 000 00 01'],
    next: 'Kiyingisi'                          // design typo of "Keyingisi" (staff credentials modal, step 1)
  };

  /* ---------- session (demo flag only: labels + where logout goes; no route is ever guarded) ---------- */
  U.session = {
    get: function () { return D.store.get('auth', null); },
    role: function (fallback) { var s = U.session.get(); return (s && s.role) || fallback || 'student'; },
    set: function (role) { D.store.set('auth', { role: role }); },
    clear: function () { D.store.del('auth'); }
  };
  /* user(role) -> {name, first, last, initials, phone, label, role}; the student follows the edited profile */
  U.user = function (role) {
    role = role || 'student';
    var base = role === 'student' ? DD.user : (DD.staff[role] || DD.staff.director), u = {}, k;
    for (k in base) u[k] = base[k];
    if (role === 'student') {
      var p = D.store.get('profile', null);
      if (p) {
        u.first = p.first || u.first; u.last = p.last || u.last; u.phone = p.phone || u.phone;
        u.name = (u.first + ' ' + u.last).trim(); u.initials = initials(u.name) || u.initials;
      }
    }
    return u;
  };
  U.logout = function (role) { U.session.clear(); D.go(DD.roleLogin[role || 'student']); };
  function chatState() { return D.store.get('chat', { status: 'none' }); }

  /* ============================== scroll targets ============================== */
  var pendingScroll = null;
  function doScroll(el) {
    var top = el.getBoundingClientRect().top + (w.pageYOffset || 0) - 16;
    w.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    el.classList.add('is-flash');
    setTimeout(function () { el.classList.remove('is-flash'); }, 1300);
  }
  /* UI.scrollTo('aloqa') / UI.scrollTo('afzalliklar', 'index'): when the element is not on this page, go to `page` first */
  U.scrollTo = function (id, page) {
    var el = d.getElementById(id);
    if (el) { doScroll(el); return; }
    var cur = D.current();
    if (page && !(cur && cur.pattern === page)) { pendingScroll = id; D.go(page); return; }
    D.toast();
  };
  d.addEventListener('demo:route', function () {
    if (!pendingScroll) return;
    var id = pendingScroll; pendingScroll = null;
    setTimeout(function () { var el = d.getElementById(id); if (el) doScroll(el); }, 80);
  });

  /* ============================== public layout ============================== */
  var PUBLIC_NAV = [
    { key: 'afzalliklar', label: 'Afzalliklarimiz', scroll: 'afzalliklar', page: 'index' },
    { key: 'kimlar', label: 'Kimlar uchun', scroll: 'kimlar-uchun', page: 'index' },
    { key: 'kurslar', label: 'Kurslar', go: 'courses' },
    { key: 'tarif', label: 'Tarif', scroll: 'tariflar', page: 'course/1', inner: true },     // design: not in the Home header, "Karif" (typo) on inner pages, "Tarif" in footer + mobile menu
    { key: 'aloqa', label: 'Aloqa', scroll: 'aloqa' },
    { key: 'sinov', label: 'Bepul sinov', go: 'course/1?preview=1' }
  ];
  function navItem(it, cls, active) {
    var cur = active === it.key ? ' aria-current="page"' : '';
    if (it.go) return '<a class="' + cls + '"' + route(it.go) + cur + '>' + it.label + '</a>';
    return '<button type="button" class="' + cls + '" data-scroll="' + it.scroll + '"' + (it.page ? ' data-scroll-page="' + it.page + '"' : '') + cur + '>' + it.label + '</button>';
  }
  /* publicHeader({active:'kurslar', home:true}) - home:true = the Home variant (no "Tarif" item) */
  U.publicHeader = function (o) {
    o = o || {};
    var items = PUBLIC_NAV.filter(function (it) { return !(o.home && it.inner); }).map(function (it) { return navItem(it, 'nav-link', o.active); }).join('');
    return '<header class="site-header">' +
      '<a class="site-logo"' + route('index') + ' aria-label="TOMU"><img src="' + IMG + 'logo.png" alt="TOMU" width="97" height="64"></a>' +
      '<nav class="site-nav" aria-label="Asosiy menyu">' + items + '<a class="btn btn--primary btn--sm"' + route('login') + (o.active === 'login' ? ' aria-current="page"' : '') + '>Kirish</a></nav>' +
      '<button type="button" class="menu-btn" data-ui="menu" data-menu="public" aria-label="Menyu">' + U.icon('menu', 24) + '</button>' +
      '</header>';
  };
  /* publicFooter({demo:false}) - the Demo strip (links to staff-login) is under the footer, outside the design area */
  U.publicFooter = function (o) {
    o = o || {};
    var nav = PUBLIC_NAV.map(function (it) { return navItem(it, 'nav-link', o.active); }).join('');
    var phones = U.COPY.phones.map(function (p) { return '<span>' + U.icon('phone', 20) + esc(p) + '</span>'; }).join('');
    var demo = o.demo === false ? '' : '<div class="demo-strip"><span>Demo · xodimlar paneli:</span>' +
      ['director:Direktor', 'admin:Admin', 'teacher:O’qituvchi'].map(function (s) { var p = s.split(':'); return '<a' + route('staff-login?role=' + p[0]) + '>' + p[1] + '</a>'; }).join('') + '<span>· mock data</span></div>';
    return '<footer class="site-footer" id="aloqa"><div class="footer-inner">' +
      '<div class="footer-top"><div class="footer-brand"><img src="' + IMG + 'logo.png" alt="TOMU" width="97" height="64"><p class="footer-tag">' + esc(U.COPY.tagline) + '</p></div>' +
      '<nav class="footer-nav" aria-label="Footer">' + nav + '</nav></div>' +
      '<div class="footer-bottom"><p class="footer-copy">' + esc(U.COPY.copyright) + '</p><div class="footer-phones">' + phones + '</div></div>' +
      '</div></footer>' + demo;
  };
  /* publicLayout(bodyHtml, {active, home, footer:false}) -> header + <main> + footer. body is NOT wrapped in .container (use it for full-bleed sections). */
  U.publicLayout = function (body, o) {
    o = o || {};
    return '<div class="page-public">' + U.publicHeader(o) + '<main>' + (body || '') + '</main>' + (o.footer === false ? '' : U.publicFooter(o)) + '</div>';
  };

  /* ============================== student layout ============================== */
  U.userChip = function (role, o) {
    var u = U.user(role);
    return '<button type="button" class="user-chip" data-ui="user" data-role="' + role + '" aria-label="Profil: ' + esc(u.name) + '">' +
      '<span class="avatar">' + esc(u.initials) + '</span><span class="user-chip__text"><span class="user-chip__name">' + esc(u.name) +
      '</span><span class="user-chip__sub">' + esc(role === 'student' ? u.phone : u.label) + '</span></span></button>';
  };
  /* studentHeader({active:'my-courses'|'courses'|'home', home:true}) - home:true = the course-page variant "Asosiy | Kurslar | Mening kurslarim" */
  U.studentHeader = function (o) {
    o = o || {};
    var items = o.home ? [['home', 'Asosiy', 'index'], ['courses', 'Kurslar', 'student/courses'], ['my-courses', 'Mening kurslarim', 'student/my-courses']]
      : [['my-courses', 'Mening kurslarim', 'student/my-courses'], ['courses', 'Kurslar', 'student/courses']];
    var nav = items.map(function (it) { return '<a class="nav-link"' + route(it[2]) + (o.active === it[0] ? ' aria-current="page"' : '') + '>' + it[1] + '</a>'; }).join('');
    return '<header class="student-header">' +
      '<a class="site-logo"' + route('index') + ' aria-label="TOMU"><img src="' + IMG + 'logo.png" alt="TOMU" width="97" height="64"></a>' +
      '<nav class="site-nav" aria-label="Talaba menyusi">' + nav + '</nav>' +
      '<div class="header-right"><button type="button" class="chat-btn" data-ui="chat"><img src="' + IMG + 'live-chat.png" alt="">Jonliy chat</button>' + U.userChip('student') + '</div>' +
      '<button type="button" class="menu-btn" data-ui="menu" data-menu="student" aria-label="Menyu">' + U.icon('menu', 24) + '</button>' +
      '</header>';
  };
  /* studentLayout(bodyHtml, {active, home, main:false}) - body goes into <main class="container page-main"> unless main:false */
  U.studentLayout = function (body, o) {
    o = o || {};
    return '<div class="page-student">' + U.studentHeader(o) + (o.main === false ? '<main>' + body + '</main>' : '<main class="container page-main">' + (body || '') + '</main>') + '</div>';
  };

  /* ============================== staff layout ============================== */
  var STAFF_MENU = {
    director: [['courses', 'Kurslar ro’yhati', 'director/courses'], ['tariffs', 'Tariflar bo’limi', 'director/tariffs'], ['analytics', 'Sotuv analitikasi', 'director/analytics'], ['staff', 'Ishchilar ro’yhati', 'director/staff']],
    admin: [['courses', 'Kurslar ro’yhati', 'admin/courses'], ['tariffs', 'Tariflar bo’limi', 'admin/tariffs'], ['live-chats', 'Jonli chat nazorati', 'admin/live-chats'],
      ['students', 'O’quvchilar ro’yhati', 'admin/students'], ['teachers', 'O’qtuvchilar ro’yhati', 'admin/teachers'], ['payments', 'To’lovlar', 'admin/payments']],
    teacher: [['live-chat', 'Jonli chat', 'teacher/live-chat'], ['history', 'Jonli chat tarixi', 'teacher/live-chat-history']]
  };
  U.staffMenu = STAFF_MENU;
  function staffItems(role, active, cls) {
    return STAFF_MENU[role].map(function (it) {
      return '<a' + route(it[2]) + (active === it[0] ? ' aria-current="page"' : '') + '>' + U.icon('grid', 20) + '<span>' + it[1] + '</span></a>';
    }).join('');
  }
  /* staffLayout('director', 'courses', bodyHtml) - active keys: director courses|tariffs|analytics|staff, admin courses|tariffs|live-chats|students|teachers|payments, teacher live-chat|history */
  U.staffLayout = function (role, active, body, o) {
    o = o || {};
    if (!STAFF_MENU[role]) role = 'director';
    var root = DD.roleRoot[role];
    return '<div class="staff page-staff" data-role="' + role + '">' +
      '<aside class="staff-sidebar"><a class="staff-logo"' + route(root) + ' aria-label="TOMU"><img src="' + IMG + 'logo.png" alt="TOMU" width="97" height="64"></a>' +
      '<nav class="staff-nav" aria-label="Bo’limlar">' + staffItems(role, active) + '</nav></aside>' +
      '<div class="staff-body"><header class="staff-top"><a class="staff-logo-m"' + route(root) + ' aria-label="TOMU"><img src="' + IMG + 'logo.png" alt="TOMU" width="48" height="32"></a>' +
      U.userChip(role) + '<button type="button" class="menu-btn" data-ui="menu" data-menu="' + role + '" aria-label="Menyu">' + U.icon('menu', 24) + '</button></header>' +
      '<main class="staff-main' + (o.cls ? ' ' + o.cls : '') + '">' + (body || '') + '</main></div></div>';
  };
  /* pageHead('O’quvchilar ro’yhati', actionsHtml, {top:true}) - heading row (24/32 semi-bold) + right-hand actions; top:true = heading aligned to the top of a 40 px toolbar */
  U.pageHead = function (title, actionsHtml, o) { return '<div class="page-head' + (o && o.top ? ' page-head--top' : '') + '"><h1>' + esc(title) + '</h1>' + (actionsHtml || '') + '</div>'; };
  U.searchField = function (o) {
    o = o || {};
    return '<label class="search-field">' + U.icon('search', 20) + '<input class="input" type="search" name="' + esc(o.name || 'q') + '" placeholder="' + esc(o.placeholder || 'Search') + '" autocomplete="off"></label>';
  };

  /* ============================== auth layout (login / register / staff-login) ============================== */
  /* authLayout({title, body, aside}) - body = the form html (card content under the title), aside = small html under the card */
  U.authLayout = function (o) {
    return '<div class="auth' + (o.cls ? ' ' + o.cls : '') + '"><div class="auth-photo"><img src="' + IMG + 'auth-photo.jpg" alt=""></div>' +
      '<div class="auth-side"><a class="auth-logo"' + route('index') + ' aria-label="TOMU"><img src="' + IMG + 'logo.png" alt="TOMU" width="97" height="64"></a>' +
      '<div class="auth-stack"><div class="auth-card"><h1 class="auth-title">' + esc(o.title) + '</h1>' + (o.body || '') + '</div>' +
      (o.aside ? '<div class="auth-aside">' + o.aside + '</div>' : '') + '</div></div></div>';
  };

  /* ============================== course cards ============================== */
  /* courseCard(course, {go:'course/1' | function(c){return route}, size:'lg', students:120, desc:'text'}) -> <a>/<article class="course-card" data-cat> */
  U.courseCard = function (c, o) {
    o = o || {};
    var to = typeof o.go === 'function' ? o.go(c) : o.go;
    var count = o.students != null ? o.students : c.students;
    var tag = to ? 'a' : 'article';
    return '<' + tag + ' class="course-card' + (o.size === 'lg' ? ' course-card--lg' : '') + '"' + (to ? route(to) : '') + ' data-cat="' + esc(c.cat) + '" data-id="' + c.id + '">' +
      '<div class="course-card__thumb"><img src="' + esc(c.thumb) + '" alt=""></div>' +
      '<div class="course-card__body"><h3 class="course-card__title">' + esc(c.title) + '</h3>' +
      '<div class="course-meta"><span>' + U.icon('user', 20) + esc(count) + '</span><span>' + U.icon('star', 20) + esc(c.rating) + '</span><span>' + U.icon('level', 20) + esc(c.level) + '</span></div>' +
      '<p class="course-card__desc">' + esc(o.desc || c.desc) + '</p></div></' + tag + '>';
  };
  U.categoryTabs = function (active) {
    return '<div class="tabs" role="group" aria-label="Kategoriyalar">' + DD.categories.map(function (cat) {
      var on = cat === (active || 'All');
      return '<button type="button" class="tab' + (on ? ' is-active" aria-current="true' : '') + '" data-ui="cat" data-cat="' + esc(cat) + '">' + esc(cat) + '</button>';
    }).join('') + '</div>';
  };
  /* courseGrid(list, {tabs:true, go, cols:3|4, size:'lg', students, active:'All'}) -> .course-block (tabs + grid); tabs filter the cards by data-cat, no re-render */
  U.courseGrid = function (list, o) {
    o = o || {};
    var cards = list.map(function (c) { return U.courseCard(c, o); }).join('');
    return '<div class="course-block">' + (o.tabs ? U.categoryTabs(o.active) : '') +
      '<div class="course-grid' + (o.cols === 3 ? ' course-grid--3' : '') + '">' + cards + '<p class="course-empty" hidden>Bu kategoriyada kurslar topilmadi</p></div></div>';
  };
  U.actions.cat = function (t) {
    var block = t.closest('.course-block'); if (!block) return;
    var cat = t.getAttribute('data-cat'), n = 0;
    D.$$('.tab', block).forEach(function (b) {
      var on = b === t; b.classList.toggle('is-active', on);
      if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    D.$$('.course-card', block).forEach(function (c) { var show = cat === 'All' || c.getAttribute('data-cat') === cat; c.hidden = !show; if (show) n++; });
    var empty = D.$('.course-empty', block); if (empty) empty.hidden = n > 0;
  };

  /* ============================== tariffs ============================== */
  /* tariffCards({plans, go:'payment', cta:'Get started', compact:true, actions:[{act:'edit', label:'Tarifga o’zgartirish kiritish'}, {act:'delete', label:'O’chirish', cls:'btn--danger'}]})
   * 3 cards in a grid (410 px each in the 1290 column, 349 px in the staff column). `actions` replaces the single call-to-action by stacked buttons
   * <button data-act="edit" data-plan="1"> (staff tariff pages); `cta:false` draws no button. */
  U.tariffCards = function (o) {
    o = o || {};
    var plans = o.plans || DD.tariffs, go = o.go === undefined ? 'payment' : o.go;
    return '<div class="tariff-grid' + (o.compact ? ' tariff-grid--compact' : '') + '">' + plans.map(function (p) {
      var feats = p.features.map(function (f) { return '<li>' + U.icon('check-circle-soft', 24) + '<span>' + esc(f) + '</span></li>'; }).join('');
      var foot = '';
      if (o.actions) {
        foot = '<div class="tariff-actions">' + o.actions.map(function (a) {
          return '<button type="button" class="btn btn--ui btn--block ' + (a.cls || 'btn--primary') + '" data-act="' + esc(a.act) + '" data-plan="' + p.id + '">' + esc(a.label) + '</button>';
        }).join('') + '</div>';
      } else if (o.cta !== false) {
        foot = (go ? '<a class="btn btn--primary btn--ui btn--block"' + route(go) + '>' : '<button type="button" class="btn btn--primary btn--ui btn--block" data-demo>') + esc(o.cta || 'Get started') + (go ? '</a>' : '</button>');
      }
      return '<article class="tariff-card" data-plan="' + p.id + '">' +
        (p.popular && !o.compact ? '<div class="tariff-popular" aria-hidden="true">' + U.icon('hand-arrow', 69) + '<span>Most popular!</span></div>' : '') +
        '<div class="tariff-price">' + esc(DD.price(p.price)) + '</div><h3 class="tariff-name">' + esc(p.name) + '</h3><ul class="tariff-features">' + feats + '</ul>' + foot + '</article>';
    }).join('') + '</div>';
  };
  /* tariffSection({title:'Tariflarimiz'}) - the gray full-bleed band with the heading and the cards; id="tariflar" is the scroll target of the "Tarif" menu item */
  U.tariffSection = function (o) {
    o = o || {};
    return '<section class="tariff-section" id="tariflar"><div class="container"><h2 class="tariff-section__title">' + esc(o.title || 'Tariflarimiz') + '</h2>' + U.tariffCards(o) + '</div></section>';
  };

  /* ============================== forms ============================== */
  /* field({label, name, type:'text|tel|password|select|textarea', placeholder, value, options:['a',{value,label}], phone:true, cls, id}) */
  U.field = function (o) {
    var id = o.id || U.uid('f'), type = o.type || 'text', ctl;
    if (type === 'select') {
      ctl = '<select class="input' + (o.cls ? ' ' + o.cls : '') + '" id="' + id + '" name="' + esc(o.name) + '" data-noop required><option value="" disabled selected hidden>' + esc(o.placeholder || 'Tanlang') + '</option>' +
        (o.options || []).map(function (op) {
          var v = typeof op === 'object' ? op.value : op, l = typeof op === 'object' ? op.label : op;
          return '<option value="' + esc(v) + '"' + (o.value != null && String(o.value) === String(v) ? ' selected' : '') + '>' + esc(l) + '</option>';
        }).join('') + '</select>';
    } else if (type === 'textarea') {
      ctl = '<textarea class="input' + (o.cls ? ' ' + o.cls : '') + '" id="' + id + '" name="' + esc(o.name) + '" placeholder="' + esc(o.placeholder || '') + '" rows="' + (o.rows || 4) + '">' + esc(o.value || '') + '</textarea>';
    } else {
      ctl = '<input class="input' + (type === 'password' ? ' input--pass' : '') + (o.cls ? ' ' + o.cls : '') + '" id="' + id + '" name="' + esc(o.name) + '" type="' + type + '" placeholder="' + esc(o.placeholder || '') + '"' +
        (o.value != null ? ' value="' + esc(o.value) + '"' : '') + (o.autocomplete ? ' autocomplete="' + o.autocomplete + '"' : ' autocomplete="off"') + (o.phone ? ' data-phone inputmode="tel"' : '') + '>';
    }
    return '<div class="field" data-field="' + esc(o.name) + '"><label class="field__label" for="' + id + '">' + esc(o.label) + '</label>' + ctl + '<div class="field__error" role="alert"></div></div>';
  };
  U.fieldError = function (f, msg) {
    if (!f) return;
    var e = f.querySelector('.field__error');
    f.classList.toggle('has-error', !!msg);
    if (e) e.textContent = msg || '';
  };
  U.formData = function (form) {
    var out = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name) return;
      if (el.type === 'checkbox') out[el.name] = el.checked;
      else if (el.type === 'radio') { if (el.checked) out[el.name] = el.value; }
      else if (el.type === 'file') out[el.name] = el.files && el.files[0] ? el.files[0].name : '';
      else out[el.name] = el.value;
    });
    return out;
  };
  /* validate(form, {phone: UI.rules.phone(), password: UI.rules.password()}) -> true when all rules pass; shows the errors and focuses the first bad field */
  U.validate = function (form, rules) {
    var ok = true, first = null, data = U.formData(form);
    Object.keys(rules).forEach(function (name) {
      var raw = data[name], msg = rules[name](raw == null ? '' : String(raw).trim(), data);
      var el = form.elements[name], f = el && el.closest ? el.closest('.field') : null;
      U.fieldError(f, msg);
      if (msg) { ok = false; if (!first) first = el; }
    });
    if (first && first.focus) first.focus();
    return ok;
  };
  U.rules = {
    required: function (msg) { return function (v) { return v ? '' : (msg || 'Maydonni to’ldiring'); }; },
    phone: function (msg) { return function (v) { return v.replace(/\D/g, '').length >= 12 ? '' : (msg || 'Telefon raqamini to’liq kiriting'); }; },
    password: function (msg) { return function (v) { return v.length >= 6 ? '' : (msg || 'Parol kamida 6 ta belgidan iborat bo’lishi kerak'); }; },
    same: function (other, msg) { return function (v, data) { return v && v === data[other] ? '' : (msg || 'Parollar bir xil emas'); }; }
  };
  function fmtPhone(input) {
    var digits = input.value.replace(/\D/g, '');
    if (digits.indexOf('998') === 0) digits = digits.slice(3);
    digits = digits.slice(0, 9);
    var p = '+998 ';
    if (digits.length) {
      p += digits.slice(0, 2);
      if (digits.length > 2) p += ' ' + digits.slice(2, 5);
      if (digits.length > 5) p += ' ' + digits.slice(5, 7);
      if (digits.length > 7) p += ' ' + digits.slice(7, 9);
    }
    input.value = p;
  }
  d.addEventListener('input', function (e) {
    var t = e.target;
    if (t.matches && t.matches('[data-phone]')) fmtPhone(t);
    var f = t.closest ? t.closest('.field.has-error') : null;
    if (f) U.fieldError(f, '');
  });
  d.addEventListener('change', function (e) {
    var f = e.target.closest ? e.target.closest('.field.has-error') : null;
    if (f) U.fieldError(f, '');
    if (e.target.matches && e.target.matches('input[type=file]')) {
      var label = e.target.closest('.upload'), span = label && label.querySelector('[data-file]');
      if (span) { span.textContent = e.target.files && e.target.files[0] ? e.target.files[0].name : span.getAttribute('data-empty'); label.classList.toggle('has-file', !!(e.target.files && e.target.files[0])); }
    }
  });

  /* ============================== data table ============================== */
  /* table({cols:[{key,label,strong,muted,render:function(row){return html}}], rows:[...], actions:[{act:'edit',icon:'pencil',label:'Tahrirlash'},{act:'delete',icon:'trash',label:'O’chirish'}], actionsLabel:'', rowKey:'id', empty:'text'})
   * action buttons: <button data-act="edit" data-id="..."> inside the row -> attach with DEMO.on(el, 'click', '[data-act="edit"]', fn) */
  U.table = function (o) {
    var cols = o.cols, rows = o.rows || [], acts = o.actions, key = o.rowKey || 'id';
    var head = cols.map(function (c) { return '<th>' + esc(c.label) + '</th>'; }).join('') + (acts ? '<th>' + esc(o.actionsLabel == null ? '' : o.actionsLabel) + '</th>' : '');
    var body = rows.map(function (r) {
      var tds = cols.map(function (c) {
        var v = c.render ? c.render(r) : esc(r[c.key]);
        return '<td' + (c.strong ? ' class="is-strong"' : c.muted ? ' class="is-muted"' : '') + '>' + v + '</td>';
      }).join('');
      var ac = acts ? '<td><span class="row-actions">' + acts.map(function (a) {
        return '<button type="button" data-act="' + a.act + '" data-id="' + esc(r[key]) + '" aria-label="' + esc(a.label || a.act) + '">' + U.icon(a.icon, 24) + '</button>';
      }).join('') + '</span></td>' : '';
      return '<tr data-id="' + esc(r[key]) + '">' + tds + ac + '</tr>';
    }).join('');
    if (!rows.length) body = '<tr><td colspan="' + (cols.length + (acts ? 1 : 0)) + '" class="table-empty">' + esc(o.empty || 'Ma’lumot topilmadi') + '</td></tr>';
    return '<div class="table-wrap"><table class="data-table"><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>';
  };

  /* ============================== overlays ============================== */
  /* modal({title, body, size:'sm'(560)|'xs'(480)|undefined(640), x:false, className, onClose}) -> {el, close()}; data-close inside closes it; titleSr:true keeps the title for screen readers only */
  U.modal = function (o) {
    var cls = 'ui-modal' + (o.size ? ' ui-modal--' + o.size : '') + (o.className ? ' ' + o.className : '');
    var html = (o.x === false ? '' : '<button type="button" class="ui-x" data-close aria-label="Yopish">' + U.icon('close', 24) + '</button>') +
      (o.title ? '<h2 class="ui-modal-title' + (o.titleUi ? ' ui-modal-title--ui' : '') + (o.titleSr ? ' sr-only' : '') + '">' + esc(o.title) + '</h2>' : '') + (o.body || '');
    return D.modal(html, { className: cls, onClose: o.onClose });
  };
  /* confirm({title, text, art:'assets/img/shared/art-logout.png', yes:'Ha', no:'Orqaga', danger:true, onYes, onNo}) */
  U.confirm = function (o) {
    var body = '<div class="ui-confirm">' + (o.art ? '<img class="ui-confirm__art" src="' + esc(o.art) + '" alt="">' : '') + (o.text ? '<p class="ui-confirm__text">' + esc(o.text) + '</p>' : '') + '</div>' +
      '<div class="ui-modal-actions ui-modal-actions--row"><button type="button" class="btn btn--gray" data-act="no">' + esc(o.no || 'Orqaga') + '</button>' +
      '<button type="button" class="btn ' + (o.danger === false ? 'btn--primary' : 'btn--danger') + '" data-act="yes">' + esc(o.yes || 'Ha') + '</button></div>';
    var L = U.modal({ title: o.title, body: body, x: U.isMobile(), titleSr: U.isMobile(), className: 'ui-modal--confirm' });   // the 412 px design frame has only the X (no visible title), the desktop one has the title and no X
    D.on(L.el, 'click', '[data-act]', function (e, t) {
      var yes = t.getAttribute('data-act') === 'yes';
      L.close();
      if (yes && o.onYes) o.onYes(); else if (!yes && o.onNo) o.onNo();
    });
    return L;
  };
  /* notice({art, title, text, button:'OK', onOk}) - illustration + text + one primary button (payment modal) */
  U.notice = function (o) {
    var body = '<div class="ui-notice">' + (o.art ? '<img class="ui-notice__art" src="' + esc(o.art) + '" alt="">' : '') + (o.title ? '<h3 class="ui-notice__title">' + esc(o.title) + '</h3>' : '') +
      (o.text ? '<p class="ui-notice__text">' + esc(o.text) + '</p>' : '') + '</div><div class="ui-modal-actions"><button type="button" class="btn btn--primary btn--lg btn--block" data-act="ok">' + esc(o.button || 'OK') + '</button></div>';
    var L = U.modal({ body: body, size: 'sm' });
    D.on(L.el, 'click', '[data-act="ok"]', function () { L.close(); if (o.onOk) o.onOk(); });
    return L;
  };
  /* popover(html, anchorEl, {width:400, dx, dy, className}) - positioned under the anchor, right edges aligned; a centred card on small screens or without an anchor */
  U.popover = function (html, anchor, o) {
    o = o || {};
    var L = D.modal(html, { className: 'ui-pop' + (o.className ? ' ' + o.className : ''), onClose: function () { if (anchor) anchor.classList.remove('is-open'); } });
    if (U.isMobile() || !anchor) { L.root.classList.add('ui-pop--center'); return L; }
    var r = anchor.getBoundingClientRect(), width = o.width || 400, p = L.el;
    p.style.width = width + 'px';
    var right = Math.min(r.right + (o.dx || 0), w.innerWidth - 8);
    p.style.left = Math.max(8, right - width) + 'px';
    p.style.top = Math.round(r.bottom + (o.dy == null ? 6 : o.dy)) + 'px';
    anchor.classList.add('is-open');
    return L;
  };

  /* ---------- logout ---------- */
  U.confirmLogout = function (role) {
    return U.confirm({ title: 'Tizimdan chiqish', art: IMG + 'art-logout.png', text: 'Rostan ham Tizimdan chiqishmoqchimisiz?', yes: 'Ha', no: 'Orqaga',
      onYes: function () { U.logout(role); } });
  };

  /* ---------- user chip popover ---------- */
  U.openUserMenu = function (anchor, role) {
    role = role || 'student';
    var u = U.user(role), student = role === 'student';
    var who = '<span class="avatar">' + esc(u.initials) + '</span><span class="user-chip__text"><span class="user-chip__name">' + esc(u.name) + '</span><span class="user-chip__sub">' + esc(student ? u.phone : u.label) + '</span></span>';
    var html = '<div class="pop-user">' +
      (student ? '<button type="button" class="pop-profile" data-act="creds">' + who + U.icon('chevron-right', 24) + '</button>' : '<div class="pop-profile">' + who + '</div>') +
      '<div class="pop-items"><button type="button" class="pop-item" data-act="creds">' + U.icon('lock', 20) + 'Login va parolni o’zgartirish</button>' +
      '<button type="button" class="pop-item" data-act="logout">' + U.icon('logout', 20) + 'Tizimdan chiqish</button></div></div>';
    var L = U.popover(html, anchor, { width: 400, dx: 8, dy: student ? 14 : 16, className: 'pop-wrap' });
    D.on(L.el, 'click', '[data-act]', function (e, t) {
      var a = t.getAttribute('data-act'); L.close();
      if (a === 'creds') U.openCredentials(role); else U.confirmLogout(role);
    });
    return L;
  };

  /* ---------- credentials / profile modals ---------- */
  U.openCredentials = function (role) { return role === 'student' ? U.openProfile() : openStaffCredentials(role); };
  U.openProfile = function () {
    var u = U.user('student');
    var body = '<form class="form" novalidate>' + U.field({ label: 'Ismingiz', name: 'first', value: u.first, placeholder: 'Ismingiz' }) +
      U.field({ label: 'Familiyangiz', name: 'last', value: u.last, placeholder: 'Familiyangiz' }) +
      U.field({ label: 'Phone number', name: 'phone', type: 'tel', value: u.phone, phone: true }) +
      U.field({ label: 'Parol', name: 'password', type: 'password', placeholder: 'Parol' }) +
      '<div class="field"><span class="field__label">Profil uchun rasm</span><label class="upload">' + U.icon('upload', 24) + '<span data-file data-empty="Rasm tanlang">Rasm tanlang</span><input type="file" name="photo" accept="image/*" hidden></label></div>' +
      '<button type="submit" class="btn btn--primary btn--lg btn--block">Saqlash</button></form>';
    var L = U.modal({ title: 'Profil', body: body, size: 'sm' });
    var form = D.$('form', L.el);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!U.validate(form, { first: U.rules.required(), last: U.rules.required(), phone: U.rules.phone() })) return;
      var v = U.formData(form);
      D.store.set('profile', { first: v.first.trim(), last: v.last.trim(), phone: v.phone });
      var nu = U.user('student');
      D.$$('.user-chip[data-role="student"]').forEach(function (c) {
        D.$('.avatar', c).textContent = nu.initials; D.$('.user-chip__name', c).textContent = nu.name; D.$('.user-chip__sub', c).textContent = nu.phone;
      });
      L.close(); D.toast('Demo — profil saqlandi');
    });
    return L;
  };
  function openStaffCredentials(role) {
    function step1() {
      var body = '<form class="form" novalidate>' + U.field({ label: 'Login', name: 'login', placeholder: 'Login' }) + U.field({ label: 'Parol', name: 'password', type: 'password', placeholder: 'Parol' }) +
        '<button type="submit" class="btn btn--primary btn--lg btn--block">' + esc(U.COPY.next) + '</button></form>';
      var L = U.modal({ title: 'Login va parolni o’zgartirish', body: body });
      var form = D.$('form', L.el);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!U.validate(form, { login: U.rules.required(), password: U.rules.required() })) return;
        L.close(); step2();
      });
    }
    function step2() {
      var body = '<form class="form" novalidate>' + U.field({ label: 'Yangi Login', name: 'login', placeholder: 'Login' }) + U.field({ label: 'Yangi Parol', name: 'password', type: 'password', placeholder: 'Parol' }) +
        U.field({ label: 'Yangi Parolni tastiqlash', name: 'again', type: 'password', placeholder: 'Parol' }) + '<button type="submit" class="btn btn--primary btn--lg btn--block">Saqlash</button></form>';
      var L = U.modal({ title: 'Yangi login va parol o’rnatish', body: body });
      var form = D.$('form', L.el);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!U.validate(form, { login: U.rules.required(), password: U.rules.password(), again: U.rules.same('password') })) return;
        L.close(); D.toast('Demo — login va parol yangilandi (namunaviy)');
      });
    }
    return step1();
  }

  /* ---------- full-screen page layer (<= 900 px): the design draws the live chat + the application as pages under the normal mobile header ---------- */
  /* page({title, body, role, onClose}) -> {el, root, close()}; body = html placed under the title; use .fp-center (centred block) and .fp-actions (button pinned to the bottom) */
  U.page = function (o) {
    var head = '<div class="menu-head"><a class="site-logo"' + route('index') + ' aria-label="TOMU"><img src="' + IMG + 'logo.png" alt="TOMU" width="48" height="32"></a>' +
      '<button type="button" class="menu-close" data-ui="menu" data-menu="' + (o.role || 'student') + '" aria-label="Menyu">' + U.icon('menu', 24) + '</button></div>';
    return D.modal(head + '<div class="fp-body"><h2 class="fp-title">' + esc(o.title) + '</h2>' + (o.body || '') + '</div>', { className: 'ui-menu ui-fullpage', onClose: o.onClose });
  };

  /* ---------- student live chat flow: popover (empty) -> application modal -> payment modal -> popover "Mening jonli chatlarim"  (<= 900 px: pages) ---------- */
  U.openChat = function (anchor) {
    if (chatState().status === 'paid') return chatList(anchor);
    var inner = '<img class="pop-chat__art" src="' + IMG + 'art-chat-empty.png" alt=""><p class="pop-chat__text">Jonli chat uchun so’rovnoma topilmadi</p>';
    var btn = '<button type="button" class="btn btn--primary btn--lg btn--block" data-act="apply">Jonli chat uchun so’rovnoma yuborish</button>';
    var L = U.isMobile() ? U.page({ title: 'Jonli chat', body: '<div class="fp-center">' + inner + '</div><div class="fp-actions">' + btn + '</div>' })
      : U.popover('<div class="pop-chat"><h3 class="pop-title">Jonli chat</h3><div class="pop-chat__body">' + inner + '</div>' + btn + '</div>', anchor, { width: 400, className: 'pop-wrap' });
    D.on(L.el, 'click', '[data-act="apply"]', function () { L.close(); U.openApplication(anchor); });
    return L;
  };
  function chatList(anchor) {
    var box = '<div class="zoom-box"><button type="button" class="zoom-link" data-demo>' + esc(DD.zoomLink) + '</button>' +
      '<p class="zoom-card">Zoom Video (' + esc(DD.zoomLink) + ')<br>Join our Cloud HD Video Meeting</p></div>';
    if (U.isMobile()) return U.page({ title: 'Mening jonli chatlarim', body: box });
    return U.popover('<div class="pop-chat pop-chat--list"><h3 class="pop-title">Mening jonli chatlarim</h3>' + box + '</div>', anchor, { width: 400, className: 'pop-wrap' });
  }
  U.openApplication = function (anchor) {
    var u = U.user('student');
    var body = '<form class="form form--page" novalidate>' + U.field({ label: 'Ismingiz', name: 'name', placeholder: 'Ismingiz', value: u.first }) +
      U.field({ label: 'Telegram user', name: 'telegram', placeholder: '@username' }) +
      U.field({ label: 'Jinsingiz', name: 'gender', type: 'select', options: DD.genders }) +
      U.field({ label: 'Tugallangan modul', name: 'module', type: 'select', options: DD.modules }) +
      U.field({ label: 'Chat vaqti', name: 'time', type: 'select', options: DD.chatTimes }) +
      '<button type="submit" class="btn btn--primary btn--lg btn--block">Arizani yuborish</button></form>';
    var L = U.isMobile() ? U.page({ title: 'Jonli chat uchun ariza qoldirish', body: body }) : U.modal({ title: 'Jonli chat uchun ariza qoldirish', body: body });
    var form = D.$('form', L.el);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!U.validate(form, { name: U.rules.required(), telegram: U.rules.required(), gender: U.rules.required('Tanlang'), module: U.rules.required('Tanlang'), time: U.rules.required('Tanlang') })) return;
      L.close(); U.openPayment(anchor);
    });
    return L;
  };
  U.openPayment = function (anchor) {
    return U.notice({ art: IMG + 'art-payment.png', title: 'Jonli chat uchun to’lov',
      text: 'Bu foydalanuvchilarga tez va samarali yordam ko\'rsatish uchun yaratilgan pulli xizmatdir. Mijozlar o\'z savollariga javob olishlari yoki muammolarini hal qilishlari uchun jonli operator bilan to\'g\'ridan-to\'g\'ri suhbatlashish imkoniyatiga ega. Bu xizmatning afzalligi shundaki, foydalanuvchilar kerakli ma\'lumotni kutmasdan oladilar va shaxsiy ehtiyojlariga mos yechim topadilar.',
      button: 'Ha men roziman',
      onOk: function () { D.store.set('chat', { status: 'paid' }); D.toast('Demo — to’lov qabul qilindi'); var a = D.$('.chat-btn'); setTimeout(function () { chatList(a && a.offsetParent ? a : null); }, 250); } });
  };

  /* ---------- mobile menus (full-screen layer, <= 900px; geometry of the 412 px design frames, see components.css) ---------- */
  function whoHtml(u, sub) {
    return '<span class="avatar">' + esc(u.initials) + '</span><span class="user-chip__text"><span class="user-chip__name">' + esc(u.name) + '</span><span class="user-chip__sub">' + esc(sub) + '</span></span>';
  }
  U.openMenu = function (kind) {
    var head = '<div class="menu-head"><a class="site-logo"' + route('index') + ' aria-label="TOMU"><img src="' + IMG + 'logo.png" alt="TOMU" width="48" height="32"></a>' +
      '<button type="button" class="menu-close" data-close aria-label="Yopish">' + U.icon('menu', 24) + '</button></div>';   // the design keeps the hamburger icon in the open menu
    var list = '', cls = 'menu-list';
    if (kind === 'public') {
      list = PUBLIC_NAV.map(function (it) { return navItem(it, 'menu-link', ''); }).join('') +
        '<div class="menu-actions"><a class="btn btn--primary"' + route('login') + '>Kirish</a></div>';
    } else if (kind === 'student') {
      var u = U.user('student');
      cls += ' menu-list--student';
      list = '<button type="button" class="menu-profile" data-act="creds">' + whoHtml(u, u.phone) + '</button>' +
        '<div class="menu-rules"><a class="menu-link"' + route('student/my-courses') + '>Mening kurslarim</a><a class="menu-link"' + route('student/courses') + '>Kurslar</a></div>' +
        '<div class="menu-rows"><button type="button" class="menu-row" data-act="chat"><img src="' + IMG + 'live-chat.png" alt="">Jonliy chat</button>' +
        '<a class="menu-row"' + route('student/my-courses/1?job=1') + '><img src="' + IMG + 'live-chat.png" alt="">Ishga kirish uchun Jonli chat</a></div>' +
        '<div class="menu-actions"><button type="button" class="btn btn--gray" data-act="logout">' + U.icon('logout', 20) + 'Tizimdan chiqish</button></div>';
    } else if (STAFF_MENU[kind]) {
      var s = U.user(kind), cur = D.current(), activeRoute = cur ? cur.path : '';
      cls += ' menu-list--staff';
      list = '<nav class="menu-staff-nav">' + STAFF_MENU[kind].map(function (it) {
        var on = activeRoute === it[2] || (activeRoute.indexOf(it[2] + '/') === 0) || (it[0] === 'courses' && /\/courses\//.test(activeRoute));
        return '<a' + route(it[2]) + (on ? ' aria-current="page"' : '') + '>' + U.icon('grid', 20) + '<span>' + it[1] + '</span></a>';
      }).join('') + '</nav>' +
        '<div class="menu-actions"><div class="menu-profile">' + whoHtml(s, s.label) + '</div>' +
        '<button type="button" class="btn btn--outline" data-act="creds">' + U.icon('lock', 20) + 'Login va parolni o’zgartirish</button>' +
        '<button type="button" class="btn btn--gray" data-act="logout">' + U.icon('logout', 20) + 'Tizimdan chiqish</button></div>';
    }
    var L = D.modal(head + '<div class="' + cls + '">' + list + '</div>', { className: 'ui-menu' });
    var role = kind === 'public' ? 'student' : kind;
    D.on(L.el, 'click', '[data-go],[data-scroll]', function () { L.close(); });
    D.on(L.el, 'click', '[data-act]', function (e, t) {
      var a = t.getAttribute('data-act');
      if (a === 'logout') { U.confirmLogout(role); return; }   // the design keeps the menu open under the confirm ("Orqaga" returns to it)
      L.close();
      if (a === 'chat') U.openChat(null); else if (a === 'creds') U.openCredentials(role);
    });
    return L;
  };

  /* ============================== ONE global click handler for data-ui / data-scroll ============================== */
  U.actions.menu = function (t) { U.openMenu(t.getAttribute('data-menu') || 'public'); };
  U.actions.chat = function (t) { U.openChat(t); };
  U.actions.user = function (t) { U.openUserMenu(t, t.getAttribute('data-role') || 'student'); };
  d.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-ui],[data-scroll]') : null;
    if (!t) return;
    if (t.hasAttribute('data-scroll')) { e.preventDefault(); U.scrollTo(t.getAttribute('data-scroll'), t.getAttribute('data-scroll-page')); return; }
    var fn = U.actions[t.getAttribute('data-ui')];
    if (fn) { e.preventDefault(); fn(t, e); }
  });
})(window, document);
