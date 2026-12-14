/* data.js - shared mock data (DEMO.data). Texts are the design copy (Uzbek Latin), typos kept as designed.
 * Everything here is DEMO data: the phone / e-mail are placeholders, nothing is ever sent anywhere.
 * Package-local data (portfolio items + categories, gallery, FAQ / technology answers, developer cards ...) belongs to the package builders.
 * Images are NOT referenced here (each package exports its own into assets/img/<package>/). */
window.DEMO = window.DEMO || {};
DEMO.data = {
  /* company facts shown in the footer, on the contact page and in the home contact block */
  company: {
    name: 'Amal IT',
    phone: '+998 00 000 00 00',                          /* placeholder for the number in the design */
    email: 'name@example.com',                           /* placeholder for the e-mail in the design */
    website: 'amalit.uz',                                /* plain text row, not a link */
    address: 'Tashkent, Mirzo-Ulugbekskiy tumani, mahalla Shaxriobod',
    copyright: '© 2023 Amal IT. Barcha huquqlar himoyalangan',
    demoNote: 'Demo — namunaviy maʼlumotlar, hech narsa yuborilmaydi'
  },

  /* header menu (4 items) in design order. `section` = value of body[data-page] that makes the item current */
  nav: [
    { label: 'Biz haqimizda', href: 'about.html', section: 'about' },
    { label: 'Xizmatlarimiz', href: 'services.html', section: 'services' },
    { label: 'Yangiliklar', href: 'news.html', section: 'news' },
    { label: 'Portfolio', href: 'portfolio.html', section: 'portfolio' }
  ],
  /* page -> menu section (pages that are not in the menu belong to a section) */
  sectionOf: { 'service-web': 'services', 'news-article': 'news' },
  cta: { label: 'Bog‘lanish', href: 'contact.html' },
  language: { label: 'O’zbek tili' },

  /* the 4 services. `href` = detail page (only Veb saytlar has one); null -> Demo toast. `icon` = assets/icons name */
  services: [
    { key: 'web', title: 'Veb saytlar', href: 'service-web.html', icon: 'language',
      text: 'Korporativ veb saytlardan tortib veb ilovalargacha boʻlgan murakkablikdagi internet saytlarni sifat kafolati bilan ishlab chiqamiz' },
    { key: 'mobile', title: 'Mobil ilovalar', href: null, icon: 'language',
      text: 'Istalgan qiyinchilikdagi mobil ilovalarni ishlab chiqish va ularni texnik qoʻllab-quvvatlash' },
    { key: 'design', title: 'UI&UX dizayn', href: null, icon: 'language',
      text: 'Loyiha MindMapʼini ishlab chiqish va ushbu arxitektura asosida optimal yechimga ega dizaynlarni chizish' },
    { key: 'ai', title: 'Sun\'iy intellekt', href: null, icon: 'language',
      text: 'Inson aql-zakovati imkoniyatlariga ega intellektual kompyuter tizimlarini ishlab chiqish' }
  ],

  /* the 6 advantages ("Bizning afzaliklarimiz"): footer list, index section, service-web section */
  advantages: [
    { title: 'Tajribali jamoa a’zolari', icon: 'play-circle',
      text: 'Biznimg jamoamiz azolari o’z ishlarining mutaxasislari bo’lib o’z sohalari bo’yicha 1,5 yildan ortiq tajribaga ega va ma’sulyatlidirlar' },
    { title: 'Texnik qo’llab quvatlash', icon: 'play-circle',
      text: 'Loyiha yakunlagandan so’ng 1 yil davomida hodimlarimiz tamonidin nazorat qilinib turiladi' },
    { title: 'Qulay narx va sifat', icon: 'play-circle',
      text: 'Mangosteen Group o’z mijozlariga qulay narxlar bilan birgalikda a’lo darajadagi sifatni ham ulashadi' },
    { title: 'Kafolatlangan xizmat', icon: 'play-circle',
      text: 'Biz xizmatimiz kelishilinganidek bo’lishiga 100% kafolat beramiz va belgilangan mudatda kelishilingan xolda topshiramiz' },
    { title: 'Profisional dizayn', icon: 'play-circle',
      text: 'Biz dizaynga profisional tarzda yondashamiz dizayn yagona boladi xechqanday nusxa emas' },
    { title: 'Kreativ g\'oyalar', icon: 'play-circle',
      text: 'Bizning jamoa hamkorlik jarayonida yangi g\'oyalar va takliflar bilan bo\'lishadi' }
  ],

  /* footer link columns (links per decisions 6-8 of PLAN.md) */
  footer: {
    services: [
      { label: 'Veb saytlar', href: 'service-web.html' },
      { label: 'Mobil ilovalar', href: 'services.html' },
      { label: 'UI&UX dizayn', href: 'services.html' },
      { label: 'Sun\'iy intellekt', href: 'services.html' }
    ],
    advantagesHref: 'index.html#afzaliklar',            /* every advantage item links to the home section id="afzaliklar" */
    titles: { services: 'Xizmatlar', advantages: 'Bizning afzaliklarimiz', contact: 'Bog‘lanish' }
  },

  /* social buttons (all = Demo toast). `icon` = assets/icons name */
  socials: [
    { key: 'telegram', label: 'Telegram', icon: 'telegram' },
    { key: 'instagram', label: 'Instagram', icon: 'instagram' },
    { key: 'youtube', label: 'YouTube', icon: 'youtube' },
    { key: 'facebook', label: 'Facebook', icon: 'facebook' }
  ],

  /* contact form texts. The design left component defaults ("Label" / "Placeholder"): these are the agreed replacements.
   * The e-mail label keeps the designer's typo "Elekrton" on purpose. */
  contactForm: {
    title: 'Biz bilan bo’glanish',
    name: { label: 'Ismingiz', placeholder: 'Ism', required: true },
    email: { label: 'Elekrton pochtangiz', placeholder: 'name@example.com', required: true },
    message: { label: 'Xabaringiz', placeholder: 'Xabar', required: true },
    submit: 'Yuborish',
    errors: {
      required: 'Bu maydon to‘ldirilishi shart',
      email: 'Elektron pochta manzilini to‘g‘ri kiriting'
    },
    success: 'Rahmat! Xabaringiz qabul qilindi (Demo: hech narsa yuborilmadi).'
  },

  /* news text: the design repeats ONE article for every card. Covers are exported by the package builders (home: 3, news: 12).
   * Use DEMO.data.newsItem(i) to get a copy and add { img, href } yourself. */
  newsText: {
    date: '2023 yil 8 fevral',
    title: 'Web 3.0 nima?',
    excerpt: 'Web 3.0 (shuningdek, "Semantik veb" yoki "Intellektual Internet" nomi bilan ham tanilgan) World Wide Web evolyutsiyasining navbatdagi bosqichidir. Bu Internetning hozirgi holatidan tashqari rivojlanishini nazarda tutadi, bu erda ma\'lumotlar shunchaki statik formatda taqdim etiladi, mashinalar veb-sahifalar mazmunini tushunish va sharhlash imkoniyatiga ega bo\'lgan yanada dinamik va aqlli vebga o\'tadi foydalanuvchilarga tegishli ma\'lumotlar.'
  },
  newsItem: function (i) {
    var t = DEMO.data.newsText;
    return { id: 'web-3-0-' + (i + 1), date: t.date, title: t.title, excerpt: t.excerpt, href: 'news-article.html', img: null };
  },

  /* technology logos (assets/icons logo-*.svg): tech accordion + service-web tiles */
  techLogos: ['logo-css', 'logo-html', 'logo-sass', 'logo-javascript', 'logo-react', 'logo-vue']
};
