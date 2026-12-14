/* data.js - mock data shared by several packages (DEMO.data). Everything is fake ("Demo"): names, phones and the zoom link are placeholders.
 * Package-specific lists (students, teachers, workers, payments, live-chat requests) live in the package's own screens file.
 *
 * DEMO.store keys used by the shared layer (the prefix is added by DEMO.store; keep these names, add your own with a package prefix):
 *   auth     {role:'student'|'director'|'admin'|'teacher'}   set by login / staff-login, cleared by "Tizimdan chiqish"; only changes labels + where logout goes
 *   chat     {status:'none'|'paid'}                          student live chat: 'paid' after "Ha men roziman" -> the popover shows "Mening jonli chatlarim"
 *   profile  {first, last, phone}                            edited in the student profile modal; the user chip follows it
 */
window.DEMO = window.DEMO || {};
(function (D) {
  'use strict';

  var LANGS = ['English tili', 'Rus tili', 'Nemis tili', 'Arab tili', 'Xitoy tili'];   // category tabs (after "All")
  function desc(lang) { return lang + ' qiziquvchilari uchun mo‘ljallangan maxsus onlayn kurs.'; }

  /* id -> thumbnail assets/img/shared/course-NN.jpg. ids 1-3 are the thumbnails of the student cabinet (English, Rus tili, Nemis tili);
   * the order 6,7,8,4,9,5,10,11 is the order of the cards on the home page (see homeCourses). */
  var rows = [
    // id, title,       category,       students, studentsMine
    [1,  'English',    'English tili', 430, 120],
    [2,  'Rus tili',   'Rus tili',     246, 120],
    [3,  'Nemis tili', 'Nemis tili',   456, 120],
    [4,  'Arab tili',  'Arab tili',    312, 120],
    [5,  'Xitoy tili', 'Xitoy tili',   198, 120],
    [6,  'English',    'English tili', 430, 120],
    [7,  'Rus tili',   'Rus tili',     246, 120],
    [8,  'Nemis tili', 'Nemis tili',   456, 120],
    [9,  'Nemis tili', 'Nemis tili',   456, 120],
    [10, 'Rus tili',   'Rus tili',     246, 120],
    [11, 'English',    'English tili', 430, 120]
  ];
  var courses = rows.map(function (r) {
    return {
      id: r[0], title: r[1], cat: r[2], students: r[3], studentsMine: r[4], rating: 4.9, level: 'O’rta',
      thumb: 'assets/img/shared/course-' + (r[0] < 10 ? '0' : '') + r[0] + '.jpg',
      desc: desc(r[2]),
      descStudent: 'ingliz tili qiziquvchilari uchun mo‘ljallangan maxsus onlayn kurs.'   // the student cabinet repeats this copy on all three cards
    };
  });

  function pad(n) { return n < 10 ? '0' + n : String(n); }
  var modules = [];
  for (var m = 1; m <= 15; m++) modules.push(m + '-modul');

  D.data = {
    /* ---------- people (placeholders, content policy) ---------- */
    user: { role: 'student', name: 'Demo Student', first: 'Demo', last: 'Student', initials: 'DS', phone: '+998 00 000 00 00', telegram: '@username', label: 'Talaba' },
    staff: {
      director: { role: 'director', name: 'Demo Direktor', initials: 'DD', phone: '+998 00 000 00 00', label: 'Direktor' },   // the design chip says "Derestor", the menus "Direktor"
      admin:    { role: 'admin',    name: 'Demo Admin',    initials: 'DA', phone: '+998 00 000 00 00', label: 'Admin' },
      teacher:  { role: 'teacher',  name: 'Demo O’qituvchi', initials: 'DO', phone: '+998 00 000 00 00', label: 'O’qituvchi' }
    },
    roleRoot: { student: 'student/my-courses', director: 'director/courses', admin: 'admin/courses', teacher: 'teacher/live-chat' },
    roleLogin: { student: 'login', director: 'staff-login', admin: 'staff-login', teacher: 'staff-login' },

    /* ---------- courses ---------- */
    categories: ['All'].concat(LANGS),
    courses: courses,
    homeCourses: [6, 7, 8, 4, 9, 5, 10, 11],          // ids in the order of the home page grid
    myCourses: [1, 2, 3],                              // student cabinet
    recentCourses: [1, 2, 3],                          // director/admin "Yaqinda qo'shilgan kurslar"
    /* course(id): any positive id works (28-card catalogs cycle through the 11 thumbnails): data.course(17).title */
    course: function (id) {
      var n = parseInt(id, 10); if (!(n > 0)) n = 1;
      var base = courses[(n - 1) % courses.length];
      var c = {}; for (var k in base) c[k] = base[k];
      c.id = n;
      return c;
    },
    /* catalog(n): n course objects with ids 1..n (default 28 = the public / student catalog) */
    catalog: function (n) {
      var out = [];
      for (var i = 1; i <= (n || 28); i++) out.push(D.data.course(i));
      return out;
    },
    byCategory: function (list, cat) { return !cat || cat === 'All' ? list : list.filter(function (c) { return c.cat === cat; }); },

    /* ---------- tariffs (public / student course pages: price rises left to right; the staff tariff pages draw the same plans in the
     * opposite price order 150 000 / 100 000 / 50 000 - a design inconsistency, the staff builder may re-sort) ---------- */
    tariffs: [
      { id: 1, months: 1,  name: '1 oylik tarif',  price: 50000,  features: ['Advanced custom fields', 'Audit log and data history', 'Unlimited individual users', 'Unlimited individual data', 'Personalised+priotity service'] },
      { id: 2, months: 6,  name: '6 oylik tarif',  price: 100000, features: ['200+ integrations', 'Advanced reporting and analytics', 'Up to 20 individual users', '40GB individual data each user', 'Priority chat and email support'] },
      { id: 3, months: 12, name: '12 oylik tarif', price: 150000, popular: true, features: ['Access to all basic features', 'Basic reporting and analytics', 'Up to 10 individual users', '20GB individual data each user', 'Basic chat and email support'] }
    ],
    /* 50000 -> "50 000 so’m/oy" */
    price: function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' so’m/oy'; },

    /* ---------- live chat (student side) ---------- */
    zoomLink: 'https://us00web.zoom.us/j/00000000000',     // placeholder, shown as text only (external links are not clickable in the demo)
    genders: ['Erkak', 'Ayol'],
    modules: modules,
    chatTimes: ['09:00 - 11:00', '11:00 - 13:00', '14:00 - 16:00', '16:00 - 18:00', '19:00 - 21:00'],

    pad: pad
  };
})(window.DEMO);
