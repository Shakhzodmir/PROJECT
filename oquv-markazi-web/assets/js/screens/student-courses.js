/* screens/student-courses.js - package "student-courses": Student course catalog and course page
 * Routes of this package (DEMO.register, contract at the top of router.js):
 *   student/courses        - Kurslar        [frame 2:66759]   catalogue: heading, category tabs, 28 course cards (4 columns)
 *   student/courses/:id    - English kursi  [frame 2:83737]   course page: side card + hero + "Siz nimami o'rganasiz" + texts + "O'quv dasturi" + tariffs + feedback
 * Both pages use the shared student layout (UI.studentLayout), the shared course card / grid (UI.courseCard / UI.courseGrid, tab filter = UI.actions.cat)
 * and the shared tariff section (UI.tariffSection). Own classes carry the prefix "stc-". Own files only: this file, screens/student-courses.css, assets/img/student-courses/. */
(function (w, d) {
  'use strict';
  var D = w.DEMO, U = w.UI, DD = D.data, esc = D.esc;
  var IMG = 'assets/img/student-courses/';

  /* ============================== mock data ============================== */
  /* The design draws 28 catalogue cards; the first 8 are visible in the frame (all "English", photos cat-01..08 = cut out of the frame).
   * The cards after them cycle through the categories of DEMO.data so that every tab of the category filter has courses. */
  var WORD = { 'English tili': 'ingliz tili', 'Rus tili': 'rus tili', 'Nemis tili': 'nemis tili', 'Arab tili': 'arab tili', 'Xitoy tili': 'xitoy tili' };
  function descOf(cat) { return (WORD[cat] || 'ingliz tili') + ' qiziquvchilari uchun mo‘ljallangan maxsus onlayn kurs.'; }
  var THUMBS = [];
  (function () {
    for (var i = 1; i <= 8; i++) THUMBS.push(IMG + 'cat-0' + i + '.jpg');
    DD.courses.forEach(function (c) { THUMBS.push(c.thumb); });
  })();
  /* courseAt(n): the n-th course of the catalogue (any positive n works) */
  function courseAt(id) {
    var n = parseInt(id, 10);
    if (!(n > 0)) n = 1;
    var base = DD.course(n), eng = n <= 8, cat = eng ? 'English tili' : base.cat;
    return { id: n, title: eng ? 'English' : base.title, cat: cat, students: 120, rating: base.rating, level: base.level, thumb: THUMBS[(n - 1) % THUMBS.length], desc: descOf(cat) };
  }
  function catalog() {
    var list = [];
    for (var n = 1; n <= 28; n++) list.push(courseAt(n));
    return list;
  }
  var INSTRUCTOR = 'Demo O’qituvchi';      // placeholder name

  /* ============================== catalogue: student/courses ============================== */
  var TAB_ORDER = ['All', 'Rus tili', 'English tili', 'Nemis tili', 'Arab tili', 'Xitoy tili'];   // order of the design (DD.categories has English first)
  /* same markup as UI.categoryTabs, so the shared filter UI.actions.cat (data-ui="cat") drives it */
  function catTabs(active) {
    return '<div class="tabs" role="group" aria-label="Kategoriyalar">' + TAB_ORDER.map(function (cat) {
      var on = cat === (active || 'All');
      return '<button type="button" class="tab' + (on ? ' is-active" aria-current="true' : '') + '" data-ui="cat" data-cat="' + esc(cat) + '">' + esc(cat) + '</button>';
    }).join('') + '</div>';
  }

  D.register('student/courses', {
    title: 'Kurslar',
    pkg: 'student-courses',
    className: 'stc-screen',
    render: function () {
      var grid = U.courseGrid(catalog(), { go: function (c) { return 'student/courses/' + c.id; }, students: 120 });
      grid = grid.replace('<div class="course-block">', '<div class="course-block">' + catTabs('All'));
      return U.studentLayout('<div class="stc-catalog"><h1 class="h-hero">Kurslar</h1>' + grid + '</div>', { active: 'courses' });
    }
  });

  /* ============================== course page: student/courses/:id ============================== */
  var SIDE = [['Umumiy koʻrinish', 'stc-overview'], ['O\'quv dasturi', 'stc-curriculum'], ['O\'quv dasturi', 'stc-curriculum'],
    ['O\'quv dasturi', 'stc-curriculum'], ['O\'quv dasturi', 'stc-curriculum'], ['O\'quv dasturi', 'stc-curriculum']];   // the design repeats "O'quv dasturi" 5 times: all jump to the programme
  var LEARN_TITLE = 'Mijozlarga loyihani taqdim etish';
  var LEARN_TEXT = 'UX/UI kursida siz figmada noldan ishlashni va turli xil murakkablikdagi dizayn sxemalarini yaratishni o\'rganasiz. Loyiha oxirida mijozga ishni to’g’ri taqdim etish. To’g’ri portfelni shakllantirish.';
  var ABOUT = LEARN_TEXT;
  var OUTCOMES = [
    'Strategik muammolarni hal qilishni amalga oshiring: Double Diamond dizayn modeli yordamida foydalanuvchi muammolarini hal qiling.',
    'Biznes tafakkuringizni aniqlang: nuqtai nazaringizni o\'zgartiring va strategik fikrlash muammolari bilan kattaroq maqsadlarni ko\'ring.',
    'Intensiv foydalanuvchi tadqiqotlariga chuqur kirib boring: foydalanuvchilarning muhim tushunchalarini ochib beradigan foydalanuvchi tadqiqot strategiyasini qanday rejalashtirish va amalga oshirishni o\'rganing.',
    'Aqlliroq va samaraliroq ish oqimlarini amalga oshiring: qaydlaringizni tartibga solish va g‘oyalarni tezda ishlab chiqish orqali o‘z tushunchalaringizdan maksimal darajada foydalaning.',
    'Yuqori darajadagi muloqot ko\'nikmalarini shakllantiring: manfaatdor tomonlar bilan yaxshiroq muloqot qilish va hamkorlik qilish uchun foydalanuvchi intervyulari va tadqiqot usullaridan o\'rgangan narsangizdan foydalaning.',
    'Qattiq ma\'lumotlar hisobotini o\'rnating: topilmalaringiz uchun mustahkam asos yaratish uchun hisobotlaringizga ramkalar, mijozlar sayohati xaritalari va boshqalarni kiriting.'
  ];
  var FEEDBACK = [
    ['Olivia Rhye', 'Former co-founder of Opendoor. Early staff at Spotify and Clearbit.', 'fb-olivia.png'],
    ['Phoenix Baker', 'Lead engineering teams at Figma, Pitch, and Protocol Labs.', 'fb-phoenix.png'],
    ['Natali Craig', 'Founding design team at Figma. Former Pleo, Stripe, and Tile.', 'fb-natali.png'],
    ['Demi Wilkinson', 'Former frontend dev for Linear, Coinbase, and Postscript.', 'fb-demi.png']
  ];
  var LESSONS = 10;   // lessons listed in an opened module (the design's "1-modul" frame lists 10 x "Mavzu nomi" 14:04)

  /* this page prices the plans the other way round than DEMO.data (frame 2:83737: 1 oylik 150 000, 6 oylik 100 000, 12 oylik 50 000 + "Eng mashhur!") */
  function plans() {
    var price = { 1: 150000, 6: 100000, 12: 50000 };
    return DD.tariffs.map(function (t) {
      var p = {};
      for (var k in t) p[k] = t[k];
      p.price = price[t.months] || t.price;
      return p;
    });
  }

  function meta(c) {
    return '<div class="course-meta"><span>' + U.icon('user', 20) + esc(c.students) + '</span><span>' + U.icon('star', 20) + esc(c.rating) + '</span><span>' + U.icon('level', 20) + esc(c.level) + '</span></div>';
  }

  /* left card (desktop only): title, "tab bar" that scrolls to the sections, buy button */
  function sideCard(c) {
    var tabs = SIDE.map(function (s) { return '<button type="button" class="stc-side__tab" data-scroll="' + s[1] + '">' + esc(s[0]) + '</button>'; }).join('');
    return '<aside class="stc-side hide-md" aria-label="Kurs bo‘limlari"><div class="stc-side__card">' +
      '<div class="stc-side__head"><h2 class="stc-side__title">' + esc(c.title) + '</h2><p class="stc-side__desc">' + esc(c.desc) + '</p></div>' +
      '<nav class="stc-side__tabs" aria-label="Kurs bo‘limlari">' + tabs + '</nav>' +
      '<a class="btn btn--primary btn--sm btn--block" href="#/payment" data-go="payment">Hoziroq sotib olish</a></div></aside>';
  }

  function hero(c) {
    return '<section class="stc-hero" id="stc-overview" aria-labelledby="stc-title">' +
      '<div class="stc-hero__head"><h1 class="stc-hero__title" id="stc-title">' + esc(c.title) + '</h1><p class="stc-hero__desc">' + esc(c.desc) + '</p>' +
      '<div class="stc-hero__row"><div class="stc-instr"><img class="stc-instr__avatar" src="' + IMG + 'instructor.png" alt="" width="44" height="44">' +
      '<span class="stc-instr__name">' + esc(INSTRUCTOR) + '</span><span class="stc-instr__role">Instruktor</span></div>' + meta(c) + '</div></div>' +
      '<div class="stc-poster"><img src="' + IMG + 'poster.jpg" alt="" width="960" height="480">' +
      '<button type="button" class="stc-play" data-toast="Demo — video namunada mavjud emas" aria-label="Videoni ijro etish">' + U.icon('play', 34) + '</button></div>' +
      '<div class="stc-buy only-md"><a class="btn btn--primary btn--lg btn--block" href="#/payment" data-go="payment">Hoziroq sotib olish</a></div>' +
      '</section>';
  }

  function learn() {
    var card = '<article class="stc-learn__card">' + U.icon('check-circle-green', 32) + '<div class="stc-learn__body"><h3 class="stc-learn__title">' + esc(LEARN_TITLE) + '</h3><p class="stc-learn__text">' + esc(LEARN_TEXT) + '</p></div></article>';
    return '<section class="stc-learn"><h2 class="stc-h">Siz nimami o’rganasiz</h2><div class="stc-learn__grid">' + card + card + card + card + card + card + '</div></section>';
  }

  function textBlocks() {
    return '<section class="stc-block"><h2 class="stc-h">Kurs tavsifi:</h2><p class="stc-block__text">' + esc(ABOUT) + '</p></section>' +
      '<section class="stc-block"><h2 class="stc-h">Ushbu kurs oxirida siz quyidagilarni qila olasiz:</h2><ul class="stc-block__text stc-list">' +
      OUTCOMES.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></section>';
  }

  function lessonRows() {
    var rows = '';
    for (var i = 0; i < LESSONS; i++) rows += '<li class="stc-lesson">' + U.icon('lock', 20) + '<span class="stc-lesson__t">Mavzu nomi</span><span class="stc-lesson__d">14:04</span></li>';
    return rows;
  }
  function moduleRow(n) {
    return '<div class="stc-mod" data-mod="' + n + '">' +
      '<button type="button" class="stc-mod__head" aria-expanded="false" aria-controls="stc-mod-' + n + '"><span class="stc-mod__title">' + n + '-modul</span>' +
      '<span class="stc-mod__info"><span class="stc-it">' + U.icon('clock', 24) + '<span>9h 10m<span class="stc-long"> of total content</span></span></span>' +
      '<span class="stc-it">' + U.icon('book-open', 24) + '<span>77<span class="stc-long"> Lectures</span></span></span></span></button>' +
      '<div class="stc-mod__panel" id="stc-mod-' + n + '" hidden><ul class="stc-lessons">' + lessonRows() + '</ul>' +
      '<a class="btn btn--soft btn--sm" href="#/payment" data-go="payment">Hoziroq sotib olish</a></div></div>';
  }
  function curriculum() {
    var rows = '';
    for (var n = 1; n <= 15; n++) rows += moduleRow(n);
    return '<section class="stc-curr" id="stc-curriculum" aria-labelledby="stc-curr-title"><div class="stc-curr__head"><h2 class="stc-h" id="stc-curr-title">O\'quv dasturi</h2>' +
      '<div class="stc-curr__meta"><span class="stc-it">' + U.icon('folder', 24) + '<span>15 Modules</span></span><span class="stc-curr__grp">' +
      '<span class="stc-it">' + U.icon('clock', 24) + '<span>9h 10m<span class="stc-long"> of total content</span></span></span>' +
      '<span class="stc-it">' + U.icon('book-open', 24) + '<span>77<span class="stc-long"> Lectures</span></span></span></span></div></div>' +
      '<div class="stc-curr__list">' + rows + '</div></section>';
  }

  function feedback() {
    return '<section class="stc-feedback" aria-labelledby="stc-fb-title"><h2 class="h-hero t-center" id="stc-fb-title">Feedback</h2><div class="stc-feedback__row">' +
      FEEDBACK.map(function (f) {
        return '<article class="stc-fb"><img class="stc-fb__avatar" src="' + IMG + f[2] + '" alt="" width="80" height="80"><div class="stc-fb__who"><h3 class="stc-fb__name">' + esc(f[0]) + '</h3><p class="stc-fb__text">' + esc(f[1]) + '</p></div></article>';
      }).join('') + '</div></section>';
  }

  function courseBody(c) {
    var tariffs = U.tariffSection({ title: 'Tariflarimiz', plans: plans() }).replace('Most popular!', 'Eng mashhur!');
    return '<div class="container page-main stc-course"><div class="stc-course__grid">' + sideCard(c) +
      '<div class="stc-main">' + hero(c) + learn() + textBlocks() + curriculum() + '</div></div></div>' + tariffs + feedback();
  }

  D.register('student/courses/:id', {
    title: 'English kursi',
    pkg: 'student-courses',
    sample: 'student/courses/1',
    className: 'stc-screen',
    render: function (params) {
      return U.studentLayout(courseBody(courseAt(params.id)), { active: 'courses', main: false });
    },
    mount: function (el) {
      /* programme: a module row opens its lesson list (locked until the course is bought) */
      D.on(el, 'click', '.stc-mod__head', function (e, t) {
        var open = t.getAttribute('aria-expanded') !== 'true';
        var panel = d.getElementById(t.getAttribute('aria-controls'));
        t.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (panel) panel.hidden = !open;
        t.parentNode.classList.toggle('is-open', open);
      });
      /* side "tab bar": the shared data-scroll handler scrolls, this marks the tab that was used */
      D.on(el, 'click', '.stc-side__tab', function (e, t) {
        D.$$('.stc-side__tab', el).forEach(function (b) { if (b === t) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      });
    }
  });
})(window, document);
