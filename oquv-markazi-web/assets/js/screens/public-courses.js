/* screens/public-courses.js - package "public-courses": Public course catalog, course page and checkout
 *   courses      - Bizning kurslarimiz          [frame 2:81359]
 *   course/:id   - Bizning kurslarimiz -> English [frame 2:82122]   (sample course/1; ?preview=1 opens the "1-modul" free-lesson modal, frame 2:82720)
 *   payment      - To’lov                       [frame 2:83128]
 * Pattern = screens/public-auth.js (login): a shared layout from ui.js + page body + mount() for the page-specific events.
 * Own files only: this file, screens/public-courses.css, assets/img/public-courses/. Class prefixes: .s-courses  .s-course  .s-pay */
(function (w, d) {
  'use strict';
  var D = w.DEMO, U = w.UI, DD = D.data, esc = D.esc;
  var IMG = 'assets/img/public-courses/';

  /* ============================== helpers used by several screens of this package ============================== */
  function route(r) { return ' href="#/' + esc(r) + '" data-go="' + esc(r) + '"'; }

  /* the route we came from (payment -> "Отмена" returns there); recorded once for the whole session */
  var lastPath = null, curPath = null;
  d.addEventListener('demo:route', function (e) {
    var p = e && e.detail && e.detail.path;
    if (p && p !== curPath) { lastPath = curPath; curPath = p; }
  });

  /* the catalog copy: the design writes "ingliz tili qiziquvchilari ..." on every card; the other languages follow the same sentence */
  var LANG_WORD = { 'English tili': 'ingliz tili', 'Rus tili': 'rus tili', 'Nemis tili': 'nemis tili', 'Arab tili': 'arab tili', 'Xitoy tili': 'xitoy tili' };
  function catalogDesc(c) { return (LANG_WORD[c.cat] || 'til') + ' qiziquvchilari uchun mo‘ljallangan maxsus onlayn kurs.'; }
  var STUDENTS = 120;   // the design shows 120 on the catalog cards and on the course page

  /* ============================== courses (public catalog) ============================== */
  /* design: tab order All | Rus tili | English tili | Nemis tili | Arab tili | Xitoy tili (DD.categories has English first) */
  var TAB_ORDER = ['All', 'Rus tili', 'English tili', 'Nemis tili', 'Arab tili', 'Xitoy tili'];

  function tabsHtml(active) {
    return '<div class="tabs" role="group" aria-label="Kategoriyalar">' + TAB_ORDER.map(function (cat) {
      var on = cat === (active || 'All');
      return '<button type="button" class="tab' + (on ? ' is-active" aria-current="true' : '') + '" data-ui="cat" data-cat="' + esc(cat) + '">' + esc(cat) + '</button>';
    }).join('') + '</div>';
  }

  D.register('courses', {
    title: 'Bizning kurslarimiz',
    pkg: 'public-courses',
    render: function () {
      var list = DD.catalog(28).map(function (c) { c.desc = catalogDesc(c); return c; });
      var cards = list.map(function (c) { return U.courseCard(c, { go: 'course/' + c.id, students: STUDENTS }); }).join('');
      var body = '<section class="s-courses"><div class="container"><div class="s-courses__in">' +
        '<h1 class="h-hero t-center">Bizning kurslarimiz</h1>' +
        '<div class="course-block">' + tabsHtml('All') +
        '<div class="course-grid">' + cards + '<p class="course-empty" hidden>Bu kategoriyada kurslar topilmadi</p></div></div>' +
        '</div></div></section>';
      return U.publicLayout(body, { active: 'kurslar' });
    }
    /* tabs (data-ui="cat") and cards (data-go) are wired by the shared layer: no mount code needed */
  });

  /* ============================== course/:id ============================== */
  var ABOUT = "UX/UI kursida siz figmada noldan ishlashni va turli xil murakkablikdagi dizayn sxemalarini yaratishni o'rganasiz. Loyiha oxirida mijozga ishni to’g’ri taqdim etish. To’g’ri portfelni shakllantirish.";
  var LEARN_TITLE = 'Mijozlarga loyihani taqdim etish';
  var OUTCOMES = [
    "Strategik muammolarni hal qilishni amalga oshiring: Double Diamond dizayn modeli yordamida foydalanuvchi muammolarini hal qiling.",
    "Biznes tafakkuringizni aniqlang: nuqtai nazaringizni o'zgartiring va strategik fikrlash muammolari bilan kattaroq maqsadlarni ko'ring.",
    "Intensiv foydalanuvchi tadqiqotlariga chuqur kirib boring: foydalanuvchilarning muhim tushunchalarini ochib beradigan foydalanuvchi tadqiqot strategiyasini qanday rejalashtirish va amalga oshirishni o'rganing.",
    "Aqlliroq va samaraliroq ish oqimlarini amalga oshiring: qaydlaringizni tartibga solish va g‘oyalarni tezda ishlab chiqish orqali o‘z tushunchalaringizdan maksimal darajada foydalaning.",
    "Yuqori darajadagi muloqot ko'nikmalarini shakllantiring: manfaatdor tomonlar bilan yaxshiroq muloqot qilish va hamkorlik qilish uchun foydalanuvchi intervyulari va tadqiqot usullaridan o'rgangan narsangizdan foydalaning.",
    "Qattiq ma'lumotlar hisobotini o'rnating: topilmalaringiz uchun mustahkam asos yaratish uchun hisobotlaringizga ramkalar, mijozlar sayohati xaritalari va boshqalarni kiriting."
  ];
  /* The four "Feedback" cards of the design (Untitled UI sample people + photos: listed in the report for the README "Content to review"). */
  var FEEDBACK = [
    ['Olivia Rhye', 'Former co-founder of Opendoor. Early staff at Spotify and Clearbit.', 'avatar-1.jpg'],
    ['Phoenix Baker', 'Lead engineering teams at Figma, Pitch, and Protocol Labs.', 'avatar-2.jpg'],
    ['Natali Craig', 'Founding design team at Figma. Former Pleo, Stripe, and Tile.', 'avatar-3.jpg'],
    ['Demi Wilkinson', 'Former frontend dev for Linear, Coinbase, and Postscript.', 'avatar-4.jpg']
  ];

  function metaHtml(c) {
    return '<div class="course-meta"><span>' + U.icon('user', 20) + STUDENTS + '</span><span>' + U.icon('star', 20) + esc(c.rating) + '</span><span>' + U.icon('level', 20) + esc(c.level) + '</span></div>';
  }
  function learnCard() {
    return '<div class="s-learn__card">' + U.icon('check-circle-green', 32) + '<div class="s-learn__text"><h3>' + LEARN_TITLE + '</h3><p>' + ABOUT + '</p></div></div>';
  }
  /* "9h 10m of total content" / "77 Lectures"; on phones the design shortens them to "9h 10m" / "77" (.s-long is hidden) */
  function planInfo() {
    return '<span class="s-plan__info"><span>' + U.icon('clock', 24) + '<span>9h 10m<span class="s-long"> of total content</span></span></span>' +
      '<span>' + U.icon('book-open', 24) + '<span>77<span class="s-long"> Lectures</span></span></span></span>';
  }
  function planRows() {
    return DD.modules.map(function (m, i) {
      return '<li><button type="button" class="s-plan__row" data-act="module" data-n="' + (i + 1) + '"><span class="s-plan__name">' + esc(m) + '</span>' + planInfo() + '</button></li>';
    }).join('');
  }
  function feedbackCard(f) {
    return '<article class="s-feedback__card"><img class="s-feedback__avatar" src="' + IMG + f[2] + '" alt="" width="80" height="80">' +
      '<h3 class="s-feedback__name">' + esc(f[0]) + '</h3><p class="s-feedback__text">' + esc(f[1]) + '</p></article>';
  }

  /* ---------- "1-modul" free-lesson modal (state of course/:id, frame 2:82720; opened by a module row, the poster or "Bepul sinov" = ?preview=1) ---------- */
  function lessonsHtml() {
    var out = '';
    for (var i = 0; i < 10; i++) {
      out += '<li><button type="button" class="s-lesson' + (i === 0 ? ' is-active' : '') + '"' + (i === 0 ? ' data-toast="Demo — video namunada ijro etilmaydi"' : ' data-toast="Demo — bu dars yopiq: davom etish uchun to’lov qiling"') + '>' +
        '<span class="s-lesson__name">' + (i === 0 ? U.icon('play-fill', 24) : U.icon('lock', 24)) + '<b>Mavzu nomi</b></span><time>14:04</time></button></li>';
    }
    return out;
  }
  function stripPreviewQuery(id) {
    /* D.go() ignores a target equal to the current hash: after the modal is closed, "Bepul sinov" (#/course/1?preview=1) must open it again -> drop the query (no hashchange) */
    try { if (/^#\/course\/[^?]+\?.*preview=/.test(w.location.hash)) w.history.replaceState(null, '', '#/course/' + encodeURIComponent(id)); } catch (e) { /* file:// quirks: ignore */ }
  }
  function openPreview(id, n) {
    var body = '<div class="s-prev__body"><ul class="s-prev__list">' + lessonsHtml() + '</ul>' +
      '<button type="button" class="s-poster s-prev__poster" data-toast="Demo — video namunada ijro etilmaydi" aria-label="Videoni ijro etish"><img src="' + IMG + 'poster-modal.jpg" alt="" width="802" height="600"></button></div>' +
      '<div class="s-prev__foot"><a class="btn btn--primary btn--sm s-prev__cta"' + route('payment') + '>Tugating va davom eting' + U.icon('chevron-right', 20, '#fff') + '</a></div>';
    return U.modal({ title: (n || 1) + '-modul', body: body, className: 's-preview', onClose: function () { stripPreviewQuery(id); } });
  }

  D.register('course/:id', {
    title: 'Bizning kurslarimiz -> English',
    pkg: 'public-courses',
    sample: 'course/1',
    render: function (params) {
      var c = DD.course(params.id);
      c.desc = catalogDesc(c);
      var teacher = DD.staff.teacher;
      var learn = '';
      for (var i = 0; i < 6; i++) learn += learnCard();
      var body = '<article class="s-course"><div class="s-course__col">' +
        '<section class="s-course__hero"><div class="s-course__head"><h1 class="s-course__title">' + esc(c.title) + '</h1><p class="s-course__sub">' + esc(c.desc) + '</p>' +
        '<div class="s-course__by"><div class="s-course__who"><span class="avatar">' + esc(teacher.initials) + '</span><b>' + esc(teacher.name) + '</b><span>Instruktor</span></div>' + metaHtml(c) + '</div></div>' +
        '<button type="button" class="s-poster" data-act="play" aria-label="Bepul sinov darsini ko‘rish"><img src="' + IMG + 'poster.jpg" alt="" width="960" height="480"></button></section>' +
        '<section class="s-learn"><h2 class="s-h">Siz nimami o’rganasiz</h2><div class="s-learn__grid">' + learn + '</div></section>' +
        '<section class="s-text"><h2 class="s-h">Kurs tavsifi:</h2><p>' + esc(ABOUT) + '</p></section>' +
        '<section class="s-text"><h2 class="s-h">Ushbu kurs oxirida siz quyidagilarni qila olasiz:</h2><p>' + esc(OUTCOMES.join(' ')) + '</p></section>' +
        '<section class="s-plan"><div class="s-plan__head"><h2 class="s-h">O\'quv dasturi</h2><div class="s-plan__meta"><span class="s-plan__count">' + U.icon('folder', 24) + '<span>15 Modules</span></span>' + planInfo() + '</div></div>' +
        '<ul class="s-plan__list">' + planRows() + '</ul></section>' +
        '</div></article>' +
        U.tariffSection({ title: 'Tariflarimiz' }) +
        '<section class="s-feedback"><h2 class="s-feedback__title">Feedback</h2><div class="s-feedback__row">' + FEEDBACK.map(feedbackCard).join('') + '</div></section>';
      return U.publicLayout(body, {});   // no `active`: the "Kurslar" item must stay a working link to the catalog
    },
    mount: function (el, params, query) {
      var id = params.id;
      D.on(el, 'click', '[data-act="module"]', function (e, t) { openPreview(id, t.getAttribute('data-n')); });
      D.on(el, 'click', '[data-act="play"]', function () { openPreview(id, 1); });
      if (query && query.preview) openPreview(id, 1);
    }
  });

})(window, document);
