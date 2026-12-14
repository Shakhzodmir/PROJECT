/* data.js - shared mock data of "Huquq maktabi" (entities used by more than one package).
 * Package-local data lives in the package's own screens/<pkg>.js, never here.
 * All people / phone numbers are placeholders ("+998 00 000 00 00"); the avatar and the news banner are stills from the design. */
(function (w) {
  'use strict';
  var D = (w.DEMO = w.DEMO || {});
  D.data = D.data || {};

  /* the signed-in user (Home header avatar, Profile). The Home header in the frame uses another stand-in photo: use this one everywhere for consistency */
  D.data.user = {
    id: 1,
    name: 'Mehmon Demo',
    first: 'Mehmon',
    last: 'Demo',
    phone: '+998 00 000 00 00',
    avatar: 'assets/img/shared/user-avatar.jpg'    /* neutral placeholder with initials */
  };

  /* news / notifications: Home "Yangilik" strip (short + excerpt + date), Xabarnoma list (title + excerpt + date + views),
   * Xabarnoma detail (image + date + title + body[]). Item 1 is the unread one (green bar) and the sample id of notification/:id.
   * kind: 'news' (tab "Yangiliklar") | 'marathon' (tab "Marafon", none in the design -> empty state). */
  var IMG = 'assets/img/shared/news-1.jpg';   /* banner of the design (a university admission poster): reused for every item */
  D.data.news = [
    {
      id: 1, kind: 'news', unread: true, date: '10 noy 2024', views: 1363, image: IMG,
      title: 'Yangi qonunchilik yangiliklari: So‘nggi o‘zgarishlarni bilib oling',
      short: 'So‘nggi o‘zgarishlarni bilib oling',
      excerpt: 'Foydalanuvchilarga qonunchilikdagi yangiliklardan xabardor bo‘lishlari uchun bildirishnoma. Bu ularga muhim huquqiy o‘zgarishlar yoki yangiliklar haqida ogohlantirish beradi',
      body: ['Yangi qonunchilikdagi o‘zgarishlar jamiyat hayotining barcha sohalariga ta’sir ko‘rsatadi. Shu sababli har bir fuqaro, ayniqsa, turli sohalarda faoliyat yuritayotgan mutaxassislar yangi qonunchilik yangiliklari bilan tanishib borishi muhimdir. So‘nggi yillarda mamlakatimizda ijtimoiy, iqtisodiy va huquqiy sohalarda qator muhim qonun va qarorlar qabul qilindi.']
    },
    {
      id: 2, kind: 'news', unread: false, date: '10 noy 2024', views: 1363, image: IMG,
      title: 'O‘zingizni qiziqtirgan savollarga javob oling',
      short: 'O‘zingizni qiziqtirgan savollarga javob oling',
      excerpt: 'Bu bildirishnoma foydalanuvchini huquqiy maslahat bo‘limiga yo‘naltiradi. Bu orqali ular o‘zlarining huquqiy savollari yoki muammolariga yordam olishlari mumkin.',
      body: ['Bu bildirishnoma foydalanuvchini huquqiy maslahat bo‘limiga yo‘naltiradi. Bu orqali ular o‘zlarining huquqiy savollari yoki muammolariga yordam olishlari mumkin.']
    },
    {
      id: 3, kind: 'news', unread: false, date: '10 noy 2024', views: 1363, image: IMG,
      title: 'Shaxsiy yo‘l xaritangizni kuzatib boring',
      short: 'Shaxsiy yo‘l xaritangizni kuzatib boring',
      excerpt: 'Foydalanuvchilarga o‘z o‘quv rejalarini kuzatib borishlarini eslatish uchun. Bu ularga shaxsiy rivojlanish jarayonini yo‘qotmaslikka yordam beradi.',
      body: ['Foydalanuvchilarga o‘z o‘quv rejalarini kuzatib borishlarini eslatish uchun. Bu ularga shaxsiy rivojlanish jarayonini yo‘qotmaslikka yordam beradi.']
    },
    {
      id: 4, kind: 'news', unread: false, date: '10 noy 2024', views: 1363, image: IMG,
      title: 'Bugungi huquqiy termin',
      short: 'Bugungi huquqiy termin',
      excerpt: 'Bu bildirishnoma foydalanuvchining huquqiy so‘z boyligini oshirish uchun. Har kuni bitta yangi huquqiy atama va uning ma\'nosi taqdim etiladi.',
      body: ['Bu bildirishnoma foydalanuvchining huquqiy so‘z boyligini oshirish uchun. Har kuni bitta yangi huquqiy atama va uning ma\'nosi taqdim etiladi.']
    },
    {
      id: 5, kind: 'news', unread: false, meta: false, date: '10 noy 2024', views: 1363, image: IMG,   /* meta:false = the frame draws this card without the date / views row (card height 140) */
      title: 'Eksklyuziv huquqiy kursda o‘rganishni boshlang',
      short: 'Eksklyuziv huquqiy kursda o‘rganishni boshlang',
      excerpt: 'Maxsus kurslar yoki yangi o‘quv modullari haqida ogohlantirish. Foydalanuvchilarni eksklyuziv kurslardan o‘z vaqtida foydalanishga undaydi.',
      body: ['Maxsus kurslar yoki yangi o‘quv modullari haqida ogohlantirish. Foydalanuvchilarni eksklyuziv kurslardan o‘z vaqtida foydalanishga undaydi.']
    }
  ];

  /* lookup helper: DEMO.data.byId(DEMO.data.news, '2') */
  D.data.byId = function (list, id) {
    for (var i = 0; i < list.length; i++) { if (String(list[i].id) === String(id)) return list[i]; }
    return null;
  };
})(window);
