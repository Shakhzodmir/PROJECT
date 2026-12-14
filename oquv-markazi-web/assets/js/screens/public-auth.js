/* screens/public-auth.js - package "public-auth": index (Home Page), login, register.
 * Routes of this package (register each with DEMO.register, contract at the top of router.js):
 *   index     - Home Page            [frame 2:66096]   <- TODO builder
 *   login     - Tizimga kirish       [frame 2:83626]   <- DONE: the REFERENCE SCREEN of the whole project (below)
 *   register  - Ro’yhatdan o’tish    [frame 2:83592]   <- TODO builder
 *
 * login shows the pattern every screen follows:
 *   render()  returns HTML built with a shared layout (UI.authLayout / UI.publicLayout / UI.studentLayout / UI.staffLayout) + UI.field() controls
 *   mount()   wires the page-specific events once (form submit, buttons that open modals); the layout overlays (menus, chat popover, user chip) need nothing
 *   forms     UI.validate(form, {name: UI.rules.xxx()}) shows the error state under the field; success -> DEMO.go(route) / DEMO.toast(...)
 * Own files only: this file, screens/public-auth.css, assets/img/public-auth/. */
(function (w, d) {
  'use strict';
  var D = w.DEMO, U = w.UI;

  /* ---------------- login (reference screen) ---------------- */
  function loginForm() {
    return '<form class="auth-form" data-form="login" novalidate>' +
      U.field({ label: 'Phone number', name: 'phone', type: 'tel', value: '+998 ', phone: true, autocomplete: 'tel' }) +
      U.field({ label: 'Parol', name: 'password', type: 'password', placeholder: '********', autocomplete: 'current-password' }) +
      '<button type="button" class="link link--start" data-act="reset">Parolni tiklash</button>' +
      '<div class="auth-actions"><button type="submit" class="btn btn--primary btn--lg btn--block">Tizimga kirish</button>' +
      '<a class="link link--sm" href="#/register" data-go="register">Ro’yhatdan o’tish</a></div></form>';
  }

  /* modal "Parolni tiklash" (state of login, frame 2:83646): phone + new password twice */
  function openReset() {
    var body = '<form class="auth-form" data-form="reset" novalidate>' +
      U.field({ label: 'Phone number', name: 'phone', type: 'tel', value: '+998 ', phone: true, autocomplete: 'tel' }) +
      U.field({ label: 'Parol', name: 'password', type: 'password', placeholder: 'Yangi parolni kiriting', autocomplete: 'new-password' }) +
      U.field({ label: 'Takroriy parol', name: 'again', type: 'password', placeholder: 'Yangi parolni kiriting takrorlang', autocomplete: 'new-password' }) +
      '<button type="submit" class="btn btn--primary btn--lg btn--block">Parolni tiklash</button></form>';
    var L = U.modal({ title: 'Parolni tiklash', body: body, className: 'ui-modal--auth' });
    var form = D.$('form', L.el);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!U.validate(form, { phone: U.rules.phone(), password: U.rules.password(), again: U.rules.same('password') })) return;
      L.close();
      D.toast('Demo — parol tiklandi (namunaviy)');
    });
    return L;
  }

  D.register('login', {
    title: 'Tizimga kirish',
    pkg: 'public-auth',
    className: 'page-auth',
    render: function () {
      return U.authLayout({
        title: 'TOMU ga xush kelibsiz',
        body: loginForm(),
        aside: '<span>Demo: istalgan raqam va kamida 6 belgili parol bilan kirish mumkin</span><a class="link link--sm" href="#/staff-login" data-go="staff-login">Xodimlar uchun (demo)</a>'
      });
    },
    mount: function (el) {
      var form = D.$('form[data-form="login"]', el);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!U.validate(form, { phone: U.rules.phone(), password: U.rules.password() })) return;
        U.session.set('student');                 // demo flag only (labels + where logout goes)
        D.go('student/my-courses');
      });
      D.on(el, 'click', '[data-act="reset"]', openReset);
    }
  });

  /* ---------------- shared bits of the two new screens ---------------- */
  var DD = D.data, esc = D.esc, IMGP = 'assets/img/public-auth/';

  /* ================= register (frame 2:83592) =================
   * Same split layout as login. The design card is a fixed 747 px box while its content is 834 px, so the submit button hangs out of the card:
   * that is a design slip, here the card hugs its content. The "Tizimga kirish" link is inferred (the frame has no way back to login). */
  function registerForm() {
    return '<form class="auth-form" data-form="register" novalidate>' +
      U.field({ label: 'Ismingiz', name: 'first', placeholder: 'Ismingiz', autocomplete: 'given-name' }) +
      U.field({ label: 'Familiyangiz', name: 'last', placeholder: 'Familiyangiz', autocomplete: 'family-name' }) +
      U.field({ label: 'Jinsi', name: 'gender', type: 'select', placeholder: 'Jinsi', options: DD.genders }) +
      U.field({ label: 'Phone number', name: 'phone', type: 'tel', value: '+998 ', phone: true, autocomplete: 'tel' }) +
      U.field({ label: 'Parol', name: 'password', type: 'password', placeholder: '********', autocomplete: 'new-password' }) +
      U.field({ label: 'Takroriy parol', name: 'again', type: 'password', placeholder: '********', autocomplete: 'new-password' }) +
      '<div class="auth-actions"><button type="submit" class="btn btn--primary btn--lg btn--block">Ro’yhatdan o’tish</button>' +
      '<a class="link link--sm" href="#/login" data-go="login">Tizimga kirish</a></div></form>';
  }

  D.register('register', {
    title: 'Ro’yhatdan o’tish',
    pkg: 'public-auth',
    className: 'page-auth',
    render: function () {
      return U.authLayout({
        cls: 'auth--register',
        title: 'TOMU ga xush kelibsiz',
        body: registerForm(),
        aside: '<span>Demo: istalgan ma’lumot bilan ro’yhatdan o’tish mumkin (parol kamida 6 belgi)</span>'
      });
    },
    mount: function (el) {
      var form = D.$('form[data-form="register"]', el);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!U.validate(form, { first: U.rules.required(), last: U.rules.required(), gender: U.rules.required('Tanlang'), phone: U.rules.phone(), password: U.rules.password(), again: U.rules.same('password') })) return;
        var v = U.formData(form);
        D.store.set('profile', { first: v.first.trim(), last: v.last.trim(), phone: v.phone });   // the student header chip shows the name that was typed (demo data only)
        U.session.set('student');
        D.toast('Demo — ro’yhatdan o’tildi (namunaviy)');
        D.go('student/my-courses');
      });
    }
  });

  /* ================= index (Home Page, frame 2:66096) =================
   * Sections (design y): hero 128 | Afzalliklarimiz 1009 | kimlar uchun 1881 | Bizning kurslarimiz 2425 | video 3509 | Feedback 4318 | footer 4797 (shared).
   * Header + footer come from UI.publicLayout({home:true}); the Demo strip under the footer links to staff-login.
   * The texts keep the apostrophes of the design (the Figma file mixes ’ ‘ and '). */
  var COPY = {
    heroTitle: "TOMU: Til o'rganishning masofaviy uslubi",
    heroLead: "O'quvchi o'zi uchun qulay vaqtda o'qishi mumkin, bu esa ish yoki boshqa majburiyatlari bilan o'rganishni moslashtirish imkonini beradi.",
    audience: "Bu platforma, asosan, chet tillarini o'qituvchisiz, mustaqil o'rganmoqchi bo'lganlar uchun mo'ljallangan. Video darsliklar orqali tilni gramatikasiz, tabiiy yo'l bilan o'rganish imkoniyati mavjud. Til o'rganishda faqat nazariyaga tayanishni istamagan, balki o'rganayotgan tilini ona tilidek erkin gapirmoqchi bo'lganlar uchun ayniqsa foydali. Platforma til o'rganish jarayonini interaktiv mashqlar, real hayotga oid topshiriqlar, va amaliyotga yo'naltirilgan uslublar bilan boyitadi, bu esa foydalanuvchilarga tilni jonli va samarali tarzda o'zlashtirishga yordam beradi.",
    allCourses: 'Hamma kursni ko’rish',            // the design label is cut off ("Hamma kursni ko’ris"); one place to change
    feedback: "Video darslar, audio materiallar, interaktiv mashqlar, va suhbat platformalari orqali o'qish jarayoni rang-barang va qiziqarli bo'ladi."
  };
  /* "Native speakerlar bilan tinglash    mashqlari" keeps its 4 spaces (white-space: pre-wrap): the design wraps there on desktop and shows one line on the phone */
  var FEATURES = [
    { t: 'Video asosida o’qitish', p: 'Bizning darslarimiz videolar orqali o’tkaziladi, bu esa murakkab mavzularni oson va tushunarli tarzda o’zlashtirishga yordam beradi. Siz istalgan vaqtda darslarni qayta ko’rib chiqish imkoniyatiga ega bo’lasiz, bu esa bilimlarni mustahkamlash va tezroq o\'rganishga katta yordam beradi' },
    { t: "Grammatikasiz o'rganish", p: "Tilni tabiiy ravishda o'rganing! Bizning usulimiz grammatika qoidalariga tayanmasdan, real suhbatlar va kundalik iboralar orqali tez va samarali tarzda gapirish ko'nikmasini rivojlantirishga qaratilgan." },
    { t: 'Native speakerlar bilan tinglash    mashqlari', hug: true, p: "Til o'rganish jarayonida native speakerlarning nutqini tinglash orqali talaffuz va tushunishni yaxshilang. Bu mashqlar sizga haqiqiy suhbat ohanglari va tezligini o'rganish, shuningdek, aniqroq gapirishga yordam beradi." },
    { t: "Yaxshi o'qigan o'quvchilarni ishga qabul qilish", p: "Bizning kurslarimizni muvaffaqiyatli tamomlagan eng yaxshi o'quvchilar uchun ishga qabul qilish imkoniyati mavjud. Siz o'rgangan bilim va ko'nikmalaringizni amaliyotda qo'llash orqali kelajagingizni yanada muvaffaqiyatli qurishingiz mumkin bo'ladi." },
    { t: 'Bilimingizni qulay tarzda sinovdan o‘tkazish', p: 'Bizning platformamizda bilimlaringizni test va mashqlar orqali qulay tarzda sinab ko‘rishingiz mumkin. Ushbu sinovlar sizga o‘rganganlaringizni mustahkamlash va darajangizni baholash imkonini beradi.' },
    { t: 'Tez-tez yangilanish', p: 'Platformamiz doimiy ravishda yangilanib turadi, bu esa sizga eng so‘nggi o‘quv materiallari, yangi darslar va zamonaviy uslublardan foydalanish imkoniyatini beradi. Biz bilan o‘qitish jarayoni har doim dolzarb va interaktiv bo‘ladi..' }
  ];
  /* the 8 cards of the Home grid in design order (ids = DEMO.data.homeCourses: thumbnail + link); the design shows its own student counts and descriptions
   * ("Nemis tilii" of card 5 is a typo of the design and written correctly here; card 8 keeps the lower-case "ingliz" of the design) */
  var HOME_CARDS = [
    [430, 'English tili qiziquvchilari uchun mo‘ljallangan maxsus onlayn kurs.'],
    [246, 'Rus tili qiziquvchilari uchun mo‘ljallangan maxsus onlayn kurs.'],
    [456, 'Nemis tili qiziquvchilari uchun mo‘ljallangan maxsus onlayn kurs.'],
    [136, 'Arab tili qiziquvchilari uchun mo‘ljallangan maxsus onlayn kurs.'],
    [125, 'Nemis tili qiziquvchilari uchun mo‘ljallangan maxsus onlayn kurs.'],
    [578, 'Xitoy tili qiziquvchilari uchun mo‘ljallangan maxsus onlayn kurs.'],
    [543, 'Rus tili qiziquvchilari uchun mo‘ljallangan maxsus onlayn kurs.'],
    [653, 'ingliz tili qiziquvchilari uchun mo‘ljallangan maxsus onlayn kurs.']
  ];
  var HOME_TABS = ['All', 'Rus tili', 'English tili', 'Nemis tili', 'Arab tili', 'Xitoy tili'];   // design order (DEMO.data.categories lists English first)
  var FEEDBACK = ['Olivia Rhye', 'Phoenix Baker', 'Natali Craig', 'Demi Wilkinson'];              // names of the design (template placeholders), avatar files feedback-1..4.png

  function homeHero() {
    var arches = ['globe', 'books', 'library', 'mosque'].map(function (n, i) {
      return '<img class="ix-arch ix-arch--' + (i + 1) + '" src="' + IMGP + 'hero-' + n + '.jpg" alt="" width="300" height="420">';
    }).join('');
    return '<section class="ix-hero"><div class="container"><div class="ix-hero__text"><h1 class="ix-hero__title">' + esc(COPY.heroTitle) + '</h1>' +
      '<p class="ix-hero__lead">' + esc(COPY.heroLead) + '</p></div><div class="ix-arches">' + arches + '</div></div></section>';
  }
  function homeFeatures() {
    var cards = FEATURES.map(function (f) {
      return '<article class="ix-card' + (f.hug ? ' ix-card--hug' : '') + '"><span class="ix-card__icon">' + U.icon('check', 32) + '</span>' +
        '<h3 class="ix-card__title">' + esc(f.t) + '</h3><p class="ix-card__text">' + esc(f.p) + '</p></article>';
    }).join('');
    return '<section class="ix-feat" id="afzalliklar"><div class="container"><h2 class="h-hero t-center">Afzalliklarimiz</h2><div class="ix-feat__grid">' + cards + '</div></div></section>';
  }
  function homeAudience() {
    return '<section class="ix-aud" id="kimlar-uchun"><div class="container"><div class="ix-aud__row">' +
      '<img class="ix-aud__img" src="' + IMGP + 'audience.jpg" alt="" width="630" height="400">' +
      '<div class="ix-aud__text"><h2 class="ix-aud__h">Bu platforma kimlar uchun?</h2><p class="ix-aud__p">' + esc(COPY.audience) + '</p></div></div></div></section>';
  }
  function homeCourses() {
    var tabs = '<div class="tabs ix-tabs" role="group" aria-label="Kategoriyalar">' + HOME_TABS.map(function (cat, i) {
      return '<button type="button" class="tab' + (i === 0 ? ' is-active" aria-current="true' : '') + '" data-ui="cat" data-cat="' + esc(cat) + '">' + esc(cat) + '</button>';
    }).join('') + '</div>';
    var cards = DD.homeCourses.map(function (id, i) {
      var x = HOME_CARDS[i];
      return U.courseCard(DD.course(id), { go: 'course/' + id, students: x[0], desc: x[1] });   // card -> course/:id; the tabs filter them by data-cat (UI.actions.cat)
    }).join('');
    return '<section class="ix-courses"><div class="container"><h2 class="h-hero t-center">Bizning kurslarimiz</h2>' +
      '<div class="course-block">' + tabs + '<div class="course-grid">' + cards + '<p class="course-empty" hidden>Bu kategoriyada kurslar topilmadi</p></div></div>' +
      '<div class="ix-courses__cta"><a class="btn btn--primary ix-cta" href="#/courses" data-go="courses">' + esc(COPY.allCourses) + U.icon('arrow-right', 20) + '</a></div></div></section>';
  }
  function homeVideo() {
    return '<section class="ix-video"><div class="container"><h2 class="h-hero t-center">Platformadan foydalanish qo‘lamasi</h2>' +
      '<div class="ix-poster"><img src="' + IMGP + 'video-poster.jpg" alt="" width="1287" height="625">' +
      '<button type="button" class="ix-play" data-demo aria-label="Videoni ko‘rish">' + U.icon('play', 33, '#fff') + '</button></div></div></section>';
  }
  function homeFeedback() {
    var cards = FEEDBACK.map(function (name, i) {
      return '<article class="ix-fb__card"><img class="ix-fb__avatar" src="' + IMGP + 'feedback-' + (i + 1) + '.png" alt="" width="80" height="80">' +
        '<div class="ix-fb__who"><h3 class="ix-fb__name">' + esc(name) + '</h3><p class="ix-fb__text">' + esc(COPY.feedback) + '</p></div></article>';
    }).join('');
    return '<section class="ix-fb"><div class="container"><h2 class="h-hero t-center">Feedback</h2><div class="ix-fb__row">' + cards + '</div></div></section>';
  }

  D.register('index', {
    title: 'Home Page',
    pkg: 'public-auth',
    className: 's-index',
    render: function () {
      return U.publicLayout(homeHero() + homeFeatures() + homeAudience() + homeCourses() + homeVideo() + homeFeedback(), { home: true });
    }
    /* no mount code: header / footer / scroll links / course tabs are wired by ui.js (data-ui, data-scroll), cards + button by data-go, play by data-demo */
  });
})(window, document);
