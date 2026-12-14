/* index.js - page script of index.html (builder: package "home"). Runs after layout.js.
 * Same pattern as services.js: data (own mock data + DEMO.data) -> markup from UI.* -> UI.mount into the placeholders of index.html.
 * Navigation (PLAN.md edges of `index`): hero button -> contact, portfolio cards + "Barcha Portfoliolarni ko'rish" -> portfolio,
 * service card "Veb saytlar" -> service-web (the other 3 = Demo toast), news cards -> news-article. Header / footer links come from layout.js.
 * States: technologies accordion (Frontend open) and FAQ accordion (first question open), one open at a time; contact form validation + Demo confirmation. */
(function () {
  'use strict';
  var D = window.DEMO, UI = window.UI, data = D.data, esc = UI.esc;

  /* ---------------- 3. portfolio: the design repeats one caption under 6 different covers ---------------- */
  var PORT_TEXT = 'Amal IT Group biznig jamoa veb-sayt, telegram-bot va brand uchun logotiplar yaratish bilan gibrit usulda shug’ulanadi. Jamoamizda 10 dan ortiq malakali va o’z ishining ustalari faoliyat yuritib borishadi. Mangosteen Group biznig jamoa veb-sayt, telegram-bot va brand uchun logotiplar yaratish bilan gibrit usulda shug’ulanadi. Jamoamizda 10 dan ortiq malakali va o’z ishining ustalari faoliyat yuritib borishadi.';
  var portfolio = [1, 2, 3, 4, 5, 6].map(function (n) {
    return { title: 'Amal IT', text: PORT_TEXT, img: 'assets/img/home/portfolio-' + n + '.jpg', alt: 'Amal IT loyihasi ' + n, href: 'portfolio.html' };
  });
  function portfolioCard(p) {
    return '<a class="s-pcard" href="' + esc(p.href) + '">' +
      '<img class="s-pcard__img" src="' + esc(p.img) + '" alt="' + esc(p.alt) + '" width="920" height="750" decoding="async">' +
      '<div class="s-pcard__body"><h3 class="s-pcard__title">' + esc(p.title) + '</h3><p class="s-pcard__text">' + esc(p.text) + '</p></div></a>';
  }
  UI.mount('#port-grid', portfolio.map(portfolioCard).join(''));

  /* ---------------- 4. services (4 shared cards; only "Veb saytlar" has a detail page) ---------------- */
  UI.mount('#service-grid', UI.serviceCards(data.services));

  /* ---------------- 5. technologies: Frontend is designed (text + 6 logos), the other rows get short mock text in the same style ---------------- */
  var logos = '<div class="accordion__logos" role="img" aria-label="CSS, HTML, Sass, JavaScript, React, Vue">' + data.techLogos.map(function (n) { return D.icon(n); }).join('') + '</div>';
  UI.mount('#tech-acc', UI.accordion([
    { title: 'Frontend', open: true, html: '<p>Veb-ilovalar MVP yaratishning eng yaxshi usuli hisoblanadi. Va bu uni qurish uchun bizning stekimiz!</p>' + logos },
    { title: 'Backend', html: '<p>Server qismi tez, xavfsiz va o\'sishga tayyor bo\'lishi uchun Node.js, Python va PostgreSQL bilan ishlaymiz. API va ma\'lumotlar bazasi loyihangiz bilan birga kengayadi.</p>' },
    { title: 'Devops', html: '<p>Docker va avtomatik joylashtirish (CI/CD) yordamida yangilanishlar tez va xatosiz chiqariladi, tizim esa kechayu kunduz nazoratda turadi.</p>' },
    { title: 'UX/UI', html: '<p>Foydalanuvchi yo\'li, prototip va zamonaviy interfeys dizaynini Figma\'da tayyorlaymiz. Har bir ekran qulay va tushunarli bo\'lishi uchun sinovdan o\'tkaziladi.</p>' },
    { title: 'Mobile', html: '<p>iOS va Android uchun ilovalarni React Native va Flutter yordamida yaratamiz: bitta kod bazasi, tez ishlab chiqish va ikkala platformada bir xil sifat.</p>' }
  ], { variant: 'tech' }));

  /* ---------------- 6. advantages (6 shared cards, section id="afzaliklar") ---------------- */
  UI.mount('#adv-grid', UI.advantageCards(data.advantages, 3));

  /* ---------------- 7. FAQ: only the first answer is designed, the others are short mock answers ---------------- */
  UI.mount('#faq-acc', UI.accordion([
    { title: 'Ilova yaratish qancha turadi?', open: true, html: '<p>"Barcha ilovalar bir xil tarzda yaratilgan emas", deyiladi "Texnik bog\'liqlik deklaratsiyasi". Veb va mobil ilovaning turi yechimning murakkabligini va uni ishlab chiqish jarayoni uchun zarur bo\'lgan soatlar sonini aniqlaydi. IT sohasida odamlarga to\'lash bo\'yicha sanoat standarti soatlik tariflarda o\'lchanadi, ularning narxi har qanday joyda 20 dan 200 dollar / soatgacha o\'zgaradi.</p>' },
    { title: 'MVP nima?', html: '<p>MVP (Minimum Viable Product) - mahsulotning eng sodda ishlaydigan varianti. U g\'oyani tezroq sinab ko\'rish, foydalanuvchilar fikrini olish va keyingi qadamlar uchun to\'g\'ri qaror qabul qilish imkonini beradi.</p>' },
    { title: 'Veb-sayt va veb-ilova o\'rtasidagi asosiy farq nima?', html: '<p>Veb-sayt asosan ma\'lumot beradi: kompaniya, xizmatlar va aloqa haqida. Veb-ilova esa foydalanuvchi bilan ishlaydi: hisob ochish, buyurtma berish va to\'lov kabi amallarni bajarishga imkon beradi.</p>' },
    { title: 'Ilova yaratishning asosiy bosqichlari qanday?', html: '<p>Avval talablar yig\'iladi, so\'ng dizayn va prototip tayyorlanadi. Keyin ishlab chiqish, sinov va ishga tushirish keladi. Yakunda loyiha texnik jihatdan qo\'llab-quvvatlanadi.</p>' },
    { title: 'Kodga to\'liq egalik qilamanmi?', html: '<p>Ha. Loyiha topshirilgandan so\'ng barcha manba kodi va hujjatlar sizga o\'tadi. Kelishuvga muvofiq kodni istalgan jamoa bilan rivojlantirishingiz mumkin.</p>' }
  ], { variant: 'faq' }));
  UI.initAccordions();                                  /* one delegated listener for both accordions (each one keeps a single row open) */

  /* ---------------- 8. news: 3 shared cards, the design repeats one article under 3 covers ---------------- */
  UI.mount('#news-grid', [1, 2, 3].map(function (n) {
    return UI.newsCard(Object.assign(data.newsItem(n - 1), { img: 'assets/img/home/news-' + n + '.jpg', alt: '' }), 3);
  }).join(''));

  /* the page has ~20 small images (< 700 KB in total): load them all at once, so a full-page screenshot or audit never meets a half-loaded page */
  D.$$('img[loading="lazy"]').forEach(function (img) { img.loading = 'eager'; });

  /* ---------------- 9. clients: 6 distinct placeholder logos, used in the design order (1 2 3 4 2 / 4 5 6 3 5) ---------------- */
  UI.mount('#clients-grid', [1, 2, 3, 4, 2, 4, 5, 6, 3, 5].map(function (n) {
    return '<li><img src="assets/img/home/client-' + n + '.png" alt="Logoipsum" width="376" height="160" decoding="async"></li>';
  }).join(''));

  /* ---------------- 10. contact block (shared): validation + Demo confirmation come from UI.initForm ---------------- */
  UI.mountContactBlock('#contact-block', { id: 'cf' });

  /* ---------------- 2. stats: count up once when the card scrolls into view (the final numbers stay in the markup; skipped for reduced motion) ---------------- */
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!calm) {
    D.$$('.s-stat__num[data-count]').forEach(function (el) {
      var to = parseInt(el.getAttribute('data-count'), 10), suffix = el.getAttribute('data-suffix') || '';
      el.textContent = '0';
      UI.countUp(el, to, 1200, suffix);
    });
  }
})();
