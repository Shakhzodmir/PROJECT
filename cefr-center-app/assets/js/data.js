/* data.js - mock data of "CEFR center" (DEMO.data).  Classic script, no network.  Every screen reads its texts and numbers from here
 * so the whole demo tells one story: one demo user, one test (3 parts), one history list.  Texts are copied from the Figma frames. */
(function (w) {
  'use strict';
  var D = w.DEMO = w.DEMO || {};
  var S = D.store;

  /* ---------------- the demo user (ONE store key "user" + accessors; never read the key directly) ---------------- */
  var DEFAULT_USER = { firstName: 'Mehmon', lastName: 'Demo', dob: '', degree: 'B2', phone: '' };
  function getUser() {
    var u = S.get('user', null) || {};
    var out = {};
    Object.keys(DEFAULT_USER).forEach(function (k) { out[k] = (u[k] !== undefined && u[k] !== null && u[k] !== '') ? u[k] : DEFAULT_USER[k]; });
    out.dob = u.dob || '';                      /* the design shows the empty "DD-MM-YYYY" placeholder */
    return out;
  }
  function setUser(patch) {
    var u = S.get('user', null) || {};
    Object.keys(patch || {}).forEach(function (k) { u[k] = patch[k]; });
    S.set('user', u);
    return getUser();
  }
  function trimTxt(s) { return String(s || '').replace(/^\s+|\s+$/g, ''); }

  /* ---------------- sign-up: phone digits (9, without +998) ---------------- */
  function formatPhone(digits) {            /* "901234567" -> "90 123 45 67" */
    var d = String(digits || '').replace(/\D/g, '').slice(0, 9);
    var parts = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)];
    return parts.filter(Boolean).join(' ');
  }

  /* ---------------- circle flags for the language list (simple inline SVG, no image files) ---------------- */
  var flags = {
    uz: '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><defs><clipPath id="fl-uz"><circle cx="16" cy="16" r="16"/></clipPath></defs><g clip-path="url(#fl-uz)"><rect width="32" height="32" fill="#fff"/><rect width="32" height="10" fill="#1eb4dc"/><rect y="22" width="32" height="10" fill="#1eb53a"/><rect y="10" width="32" height="1.6" fill="#ce1126"/><rect y="20.4" width="32" height="1.6" fill="#ce1126"/><path d="M9.4 2.6a4.6 4.6 0 1 0 2.6 7.2 3.8 3.8 0 1 1-2.6-7.2z" fill="#fff"/><g fill="#fff"><circle cx="15" cy="3.4" r=".7"/><circle cx="18" cy="3.4" r=".7"/><circle cx="21" cy="3.4" r=".7"/><circle cx="16.5" cy="6.2" r=".7"/><circle cx="19.5" cy="6.2" r=".7"/><circle cx="18" cy="9" r=".7"/></g></g></svg>',
    en: '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><defs><clipPath id="fl-en"><circle cx="16" cy="16" r="16"/></clipPath></defs><g clip-path="url(#fl-en)"><rect width="32" height="32" fill="#012169"/><path d="M0 0L32 32M32 0L0 32" stroke="#fff" stroke-width="6"/><path d="M0 0L32 32M32 0L0 32" stroke="#c8102e" stroke-width="2.4"/><path d="M16 0V32M0 16H32" stroke="#fff" stroke-width="10"/><path d="M16 0V32M0 16H32" stroke="#c8102e" stroke-width="6"/></g></svg>',
    ru: '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><defs><clipPath id="fl-ru"><circle cx="16" cy="16" r="16"/></clipPath></defs><g clip-path="url(#fl-ru)"><rect width="32" height="32" fill="#fff"/><rect y="10.67" width="32" height="10.67" fill="#0039a6"/><rect y="21.33" width="32" height="10.67" fill="#d52b1e"/></g></svg>'
  };

  /* ---------------- rules (home shows the first 4, "rules" lists all 8; a tap opens a sheet with the bullets) ---------------- */
  /* Rule 1 bullets are copied from the design (frame "Test qoidalari" + sheet); rules 2-8 have placeholder bullets (design shows no text). */
  var rules = [
    { id: 'time', title: 'Vaqt chegarasi', bullets: [
      'Foydalanuvchilarning nutq qobiliyatini baholash.',
      'Nutqning turli jihatlarini (talaffuz, grammatika, so‘zlashuv qobiliyati, mantiqiy tuzilma) tekshirish.',
      'Foydalanuvchilarga o‘z darajalarini aniqlash va rivojlantirish imkoniyatini berish.'] },
    { id: 'answer', title: 'Javob berish tartibi', bullets: [
      'Savol ekranda ko‘ringach, tayyorgarlik uchun 3 soniya beriladi.',
      'Mikrofon yoqilgach, javobingizni to‘liq va aniq ayting.',
      'Javob vaqti tugagach, keyingi savolga avtomatik o‘tiladi.'] },
    { id: 'analysis', title: 'Tahlil va baholash', bullets: [
      'Javoblaringiz avtomatik tahlil qilinadi.',
      'Talaffuz, grammatika va lug‘at boyligi alohida baholanadi.',
      'Har bir mezon bo‘yicha qisqa izoh beriladi.'] },
    { id: 'retry', title: 'Qayta imkoniyat', bullets: [
      'Testni istalgan vaqtda qayta topshirish mumkin.',
      'Har bir urinish natijalar tarixida alohida saqlanadi.',
      'Eng yaxshi natijangiz profilingizda ko‘rsatiladi.'] },
    { id: 'start', title: 'Testni boshlash tartibi', bullets: [
      'Tinch joyda o‘tirib, mikrofon ishlayotganini tekshiring.',
      'Test 1-qismdan boshlanadi, qismlar ketma-ket keladi.',
      'Test davomida ilovadan chiqmaslikka harakat qiling.'] },
    { id: 'criteria', title: 'Baholash mezonlari', bullets: [
      'Talaffuz va ravonlik.',
      'Grammatik aniqlik va so‘z boyligi.',
      'Javobning mantiqiy tuzilmasi va to‘liqligi.'] },
    { id: 'grammar', title: 'Grammatika', bullets: [
      'Zamonlarning to‘g‘ri qo‘llanishi tekshiriladi.',
      'Gap tuzilishi va bog‘lovchilardan foydalanish baholanadi.',
      'Xatolar natijalar sahifasida ko‘rsatiladi.'] },
    { id: 'report', title: 'Natijalar va hisobot', bullets: [
      'Natija foizlarda va CEFR darajasi bo‘yicha beriladi.',
      'Batafsil hisobotni natijalar bo‘limidan ko‘rishingiz mumkin.',
      'Sertifikatni yuklab olish yoki ulashish mumkin.'] }
  ];

  /* ---------------- the test: 3 parts, 4 data-driven routes ---------------- */
  var parts = [
    { n: 1, label: 'Part 1', tone: 'green', route: 'part/1',
      /* "part/1" preview card, text exactly as designed (the design lists "Do you enjoy cooking?" twice; the test itself asks "Have you ever traveled to another country" as Q3) */
      preview: ['How do you usually relax after a busy day?', 'Do you enjoy cooking?', 'Do you enjoy cooking?'],
      steps: [
        { id: '1.1', route: 'test-part-1-1', title: 'Part 1.1', questions: ['How do you usually relax after a busy day?', 'Do you enjoy cooking?', 'Have you ever traveled to another country'] },
        { id: '1.2', route: 'test-part-1-2', title: 'Part 1.2', questions: ['What can you see in these pictures?', 'Which do you think is better for productivity, and why?', 'What are the advantages and disadvantages of working from home compared to working in an office?'] }
      ] },
    { n: 2, label: 'Part 2', tone: 'purple', route: 'part/2', test: 'test-part-2',
      rubric: ['Describe a time when you made an important decision', 'What were the challenges or difficulties you faced when making this decision?', 'How did this decision affect your future or the people around you'] },
    { n: 3, label: 'Part 3', tone: 'pink', route: 'part/3', test: 'test-part-3',
      /* For / Against table, row-major pairs (the design text has \r\n; stripped here) */
      forAgainst: {
        title: 'For',
        against: 'Against',
        rows: [
          ['Makes learning more accessible and convenient.', 'Can cause distractions for students.'],
          ['Encourages interactive and engaging teaching methods.', 'Not everyone has access to the necessary devices or internet.'],
          ['Prepares students for a tech-driven world.', 'May reduce face-to-face communication skills']
        ]
      } }
  ];
  var flow = ['test-part-1-1', 'test-part-1-2', 'test-part-2', 'test-part-3', 'results'];   /* order of the test routes; the last one leads to the results */

  /* ---------------- results ---------------- */
  var stats = { tests: 48, average: 87 };                       /* profile cards: "Bajarilgan testlar soni" / "O’rtacha ball" */
  var history = [                                              /* "Oldingi test natijalari": date, level, percent, ring colour */
    { date: '30.01.2025', level: 'A1', score: 90, color: '#22a06b' },
    { date: '30.01.2025', level: 'A2', score: 90, color: '#22a06b' },
    { date: '30.01.2025', level: 'B1', score: 90, color: '#e34935' },
    { date: '30.01.2025', level: 'B1', score: 90, color: '#d97008' }
  ];

  /* ---------------- misc lists ---------------- */
  var languages = [
    { code: 'uz', label: 'O’zbecha', flag: flags.uz },
    { code: 'en', label: 'English', flag: flags.en },
    { code: 'ru', label: 'Русский', flag: flags.ru }
  ];
  var degrees = ['A1', 'A2', 'B1', 'B2', 'C1'];
  var tabs = [
    { id: 'home', route: 'home', label: 'Home', icon: 'tab-home' },
    { id: 'results', route: 'results', label: 'My results', icon: 'tab-results' },
    { id: 'profile', route: 'profile', label: 'Profile', icon: 'tab-profile' }
  ];

  D.data = {
    user: DEFAULT_USER,
    getUser: getUser,
    setUser: setUser,
    fullName: function () { var u = getUser(); return trimTxt(u.firstName + ' ' + u.lastName); },
    firstName: function () { return trimTxt(getUser().firstName); },
    initials: function () {
      var u = getUser();
      var a = trimTxt(u.firstName).charAt(0), b = trimTxt(u.lastName).charAt(0);
      return (a + b).toUpperCase() || 'ES';
    },
    greeting: 'Good morning!',
    isLoggedIn: function () { return !!S.get('loggedIn', false); },
    setLoggedIn: function (v) { S.set('loggedIn', v !== false); },
    getPhone: function () { return S.get('signupPhone', ''); },                 /* 9 digits, without +998 */
    setPhone: function (digits) { S.set('signupPhone', String(digits || '').replace(/\D/g, '').slice(0, 9)); setUser({ phone: String(digits || '').replace(/\D/g, '').slice(0, 9) }); },
    formatPhone: formatPhone,
    phoneEnding: function () { var p = String(S.get('signupPhone', '') || ''); return p.length >= 4 ? p.slice(-4) : '3700'; },
    /* app settings shared between packages (exact store keys; defaults live HERE so every reader agrees) */
    settings: {
      quizTimer: function () { return S.get('quizTimer', true); },
      soundEffects: function () { return S.get('soundEffects', false); },
      appLang: function () { return S.get('appLang', 'uz'); }
    },
    rules: rules,
    parts: parts,
    flow: flow,
    stats: stats,
    history: history,
    languages: languages,
    flags: flags,
    degrees: degrees,
    tabs: tabs
  };
})(window);
