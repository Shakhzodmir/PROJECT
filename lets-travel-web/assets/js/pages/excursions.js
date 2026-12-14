/* excursions.js - package "excursions" (Figma 2:52918 landing, 2:53033 Feedback modal).
   The first half is SHARED with the excursion details page (excursion.html loads this file too):
   window.EXC = reviews data, review card, carousel, photo lightbox ("Feedback" modal).
   The landing page itself is only rendered when body[data-page="excursions"]. */
(function () {
  var D = window.DEMO, UI = window.UI, esc = D.esc;
  var IMG = 'assets/img/excursions/';
  var EXC = window.EXC = window.EXC || {};

  var ARROW = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>';
  EXC.ARROW = ARROW;

  /* ---------- photos of the lightbox (order = counter 1/6 ... 6/6) ---------- */
  var PHOTOS = EXC.photos = [
    { src: 'photo-1.jpg', th: 'th-1.jpg', alt: 'Фото из отзыва: зелёное поле' },
    { src: 'photo-2.jpg', th: 'th-2.jpg', alt: 'Фото из отзыва: дорога' },
    { src: 'photo-3.jpg', th: 'th-3.jpg', alt: 'Фото из отзыва: мост' },
    { src: 'gallery-1.jpg', th: 'th-4.jpg', alt: 'Фото из отзыва: здание отеля' },
    { src: 'photo-mountains.jpg', th: 'th-5.jpg', alt: 'Фото из отзыва: горы' },
    { src: 'country-uzbekistan.jpg', th: 'th-6.jpg', alt: 'Фото из отзыва: Узбекистан' }
  ];

  /* ---------- reviews (texts copied from Figma; the last three are extra mock reviews so the arrows have something to show) ---------- */
  var LONG = 'Всем здравствуйте!\nХотелось бы поделиться впечатлениями об экскурсии по Ташкенту с Let’s trip.\n' +
    'Мы с подругой были в Узбекистане первый раз, в первой половине октября 2024 года. Приобрели индивидуальный тур по Ташкенту у Let’s trip  и не прогадали!!!\n' +
    'Мы узнали историю появления мавзолеев и мечетей, на базаре Чорсу купили подарочки своим родным, попробовали настоящий узбекский плов, самсу, ташкентский чай, проехали в метро и прогулялись пешком по Ташкенту. Это было очень интересно и познавательно! Мы были в восторге!\n' +
    'Выражаем свою благодарность нашему гиду- Ксении за профессионализм, внимание, такт и доброжелательное отношение!\n' +
    'Еще, хотелось бы отметить водителя, очень добросовестный и вежливый!\n' +
    'Ну и конечно же, благодарим Let’s trip, а именно Нигину, за организацию нашей замечательной экскурсии!\n' +
    'Let’s trip желаем процветания и успехов!\nНу а мы, еще обязательно вернемся в Узбекистан!';
  var DIMA = 'Хочу выразить огромную благодарность нашему гиду Юрию. Его профессионализм сделал эту экскурсию незабываемой. Он рассказал много интересных фактов которые мы бы не когда сами не узнали. Все было очень хорошо организовано.\nЭто было действительно уникальное и запоминающееся путешествие. Рекомендую!';
  var TITLE = 'Экскурсия в древнюю Бухару';
  var REVIEWS = EXC.reviews = [
    { id: 'r1', name: 'Оля', av: 'avatar-1.png', when: '4 дня назад', title: TITLE, text: LONG, thumbs: [0, 1, 2], start: 0 },
    { id: 'r2', name: 'Дима', av: 'avatar-2.png', when: '4 дня назад', title: TITLE, text: LONG, full: DIMA, thumbs: [0, 1, 2, 3], more: 5, start: 4 },
    { id: 'r3', name: 'Sanjar', av: 'avatar-3.png', when: '4 дня назад', title: TITLE, text: LONG, thumbs: [0], start: 1 },
    { id: 'r4', name: 'Алина', av: 'avatar-1.png', when: '1 неделю назад', title: 'Прогулка по Самарканду', text: 'Очень понравилась экскурсия! Гид интересно рассказывал про Регистан и мавзолей Гур-Эмир, показал места, куда туристы обычно не заходят.\nОтдельное спасибо за комфортный автомобиль и пунктуальность. Обязательно вернёмся.', thumbs: [2, 3], start: 2 },
    { id: 'r5', name: 'Тимур', av: 'avatar-3.png', when: '2 недели назад', title: 'Ташкент за один день', text: 'За один день успели посмотреть старый город, Чорсу и метро. Маршрут продуман, много свободного времени для фотографий.\nРекомендую всем, кто впервые в городе.', thumbs: [1], start: 3 },
    { id: 'r6', name: 'Мария', av: 'avatar-2.png', when: 'месяц назад', title: TITLE, text: 'Прекрасная поездка в Бухару: Ляби-Хауз, торговые купола, медресе. Группа небольшая, гид отвечал на все вопросы.\nОрганизация на высоте, трансфер был вовремя.', thumbs: [], start: 5 }
  ];
  function reviewById(id) { for (var i = 0; i < REVIEWS.length; i++) if (REVIEWS[i].id === id) return REVIEWS[i]; return REVIEWS[0]; }

  /* ---------- review card (Figma 464x346: avatar + name + stars, date, title, 5-line text + "еще", 70px thumbs) ---------- */
  EXC.reviewCard = function (r) {
    var th = '';
    (r.thumbs || []).forEach(function (pi, k) {
      var last = r.more && k === r.thumbs.length - 1;
      th += '<button type="button" class="exc-rv__thumb' + (last ? ' has-more' : '') + '" data-lb-open="' + r.id + '" data-lb-photo="' + pi + '" aria-label="' + (last ? 'Ещё ' + r.more + ' фото' : 'Открыть фото ' + (pi + 1)) + '">' +
        '<img src="' + IMG + 'rv-' + (last ? 3 : pi + 1 > 3 ? 1 : pi + 1) + '.jpg" alt="" width="70" height="70">' + (last ? '<span>+' + r.more + '</span>' : '') + '</button>';
    });
    return '<article class="exc-rv" data-review="' + r.id + '">' +
      '<div class="exc-rv__top"><div class="exc-rv__who"><img class="exc-rv__ava" src="' + IMG + r.av + '" alt="" width="48" height="48">' +
      '<span class="exc-rv__name">' + esc(r.name) + '</span>' + UI.stars(5, { size: 20 }) + '</div><span class="exc-rv__when">' + esc(r.when) + '</span></div>' +
      '<h3 class="exc-rv__title">' + esc(r.title) + '</h3>' +
      '<div class="exc-rv__body"><p class="exc-rv__text">' + esc(r.text) + '</p><button type="button" class="exc-rv__more" data-review-more="' + r.id + '">еще</button></div>' +
      (th ? '<div class="exc-rv__thumbs">' + th + '</div>' : '') + '</article>';
  };

  /* ---------- reviews section with carousel: EXC.reviewsSection({align:'center'|'left'}) ---------- */
  EXC.reviewsSection = function (o) {
    o = o || {};
    return '<section class="exc-wrap exc-reviews" aria-labelledby="exc-rv-title"><h2 class="exc-h2' + (o.align === 'left' ? '' : ' exc-h2--center') + '" id="exc-rv-title">Отзывы путешественников</h2>' +
      '<div class="exc-carousel"><button type="button" class="round-btn exc-nav exc-nav--prev" data-rv-dir="-1" aria-label="Предыдущие отзывы">' + ARROW + '</button>' +
      '<div class="exc-track" tabindex="0">' + REVIEWS.map(EXC.reviewCard).join('') + '</div>' +
      '<button type="button" class="round-btn exc-nav exc-nav--next" data-rv-dir="1" aria-label="Следующие отзывы">' + ARROW + '</button></div></section>';
  };

  /* ---------- lightbox ("Feedback" modal, Figma 2:53033 / tablet 2:51654 / mobile 2:51875) ---------- */
  var lbKey = null;
  EXC.openLightbox = function (reviewId, idx) {
    D.closeLayers();
    var r = reviewById(reviewId), n = PHOTOS.length, cur = (idx == null ? r.start : idx);
    var thumbs = PHOTOS.map(function (p, i) {
      return '<button type="button" class="exc-lb__th" data-lb-go="' + i + '" aria-label="Фото ' + (i + 1) + '"><img src="' + IMG + p.th + '" alt="" width="114" height="114"></button>';
    }).join('');
    var html = '<div class="exc-lb__stage" data-lb-stage>' +
        '<button type="button" class="round-btn exc-lb__nav exc-lb__nav--prev" data-lb-dir="-1" aria-label="Предыдущее фото">' + ARROW + '</button>' +
        '<img class="exc-lb__photo" src="" alt="" data-lb-img>' +
        '<button type="button" class="round-btn exc-lb__nav exc-lb__nav--next" data-lb-dir="1" aria-label="Следующее фото">' + ARROW + '</button></div>' +
      '<div class="exc-lb__side"><div class="exc-lb__head"><h2 class="exc-lb__title"><span>Фото</span><i aria-hidden="true"></i><span data-lb-count></span></h2>' +
        '<button type="button" class="icon-btn" data-close aria-label="Закрыть">' + D.icon('close', { size: 24 }) + '</button></div>' +
        '<hr class="exc-lb__line">' +
        '<div class="exc-lb__who"><img src="' + IMG + r.av + '" alt="" width="48" height="48"><b>' + esc(r.name) + '</b></div>' +
        '<div class="exc-lb__meta">' + UI.stars(5, { size: 20 }) + '<span>' + esc(r.when) + '</span></div>' +
        '<p class="exc-lb__text">' + esc(r.full || r.text) + '</p>' +
        '<div class="exc-lb__thumbs">' + thumbs + '</div></div>';
    var m = D.modal(html, { className: 'exc-lb', onClose: function () { document.removeEventListener('keydown', lbKey); lbKey = null; } });
    var img = m.el.querySelector('[data-lb-img]'), count = m.el.querySelector('[data-lb-count]'), ths = m.el.querySelectorAll('.exc-lb__th');
    function show(i) {
      cur = (i + n) % n;
      img.src = IMG + PHOTOS[cur].src; img.alt = PHOTOS[cur].alt;
      count.textContent = (cur + 1) + '/' + n;
      Array.prototype.forEach.call(ths, function (t, k) { if (k === cur) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
    }
    show(cur);
    m.el.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-lb-dir],[data-lb-go]') : null;
      if (t) { show(t.hasAttribute('data-lb-go') ? +t.getAttribute('data-lb-go') : cur + (+t.getAttribute('data-lb-dir'))); return; }
      if (e.target.hasAttribute && e.target.hasAttribute('data-lb-stage')) m.close();
    });
    lbKey = function (e) { if (e.key === 'ArrowLeft') show(cur - 1); else if (e.key === 'ArrowRight') show(cur + 1); };
    document.addEventListener('keydown', lbKey);
    return m;
  };

  /* ---------- one delegated handler: carousel arrows, "еще", review thumbnails ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-rv-dir],[data-review-more],[data-lb-open]') : null;
    if (!t) return;
    if (t.hasAttribute('data-rv-dir')) {
      var track = t.parentNode.querySelector('.exc-track'), dir = +t.getAttribute('data-rv-dir');
      var card = track.querySelector('.exc-rv'), step = card ? card.offsetWidth + 24 : 300;
      var atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4, atStart = track.scrollLeft <= 4;
      if (dir > 0 && atEnd) track.scrollTo({ left: 0, behavior: 'smooth' });
      else if (dir < 0 && atStart) track.scrollTo({ left: track.scrollWidth, behavior: 'smooth' });
      else track.scrollBy({ left: dir * step, behavior: 'smooth' });
    } else if (t.hasAttribute('data-review-more')) {
      EXC.openLightbox(t.getAttribute('data-review-more'));
    } else {
      EXC.openLightbox(t.getAttribute('data-lb-open'), +t.getAttribute('data-lb-photo'));
    }
  });

  /* auto-open for screenshots / links: excursions.html?lightbox (Feedback modal, review 2, photo 5/6) */
  EXC.autoOpen = function () { if (/[?&]lightbox(=|&|$)/.test(location.search)) EXC.openLightbox('r2', 4); };

  /* ================= landing page (only on excursions.html) ================= */
  if (document.body.getAttribute('data-page') !== 'excursions') return;

  var COUNTRIES = [
    { id: 'uz', name: 'Uzbekistan', img: 'country-uzbekistan.jpg' },
    { id: 'ae', name: 'United Arab Emirates', img: 'country-uae.jpg' },
    { id: 'vn', name: 'Vietnam', img: 'country-vietnam.jpg' },
    { id: 'tr', name: 'Turkiye', img: 'country-turkiye.jpg' },
    { id: 'eg', name: 'Egypt', img: 'country-egypt.jpg' }
  ];
  var cards = COUNTRIES.map(function (c) {
    return '<a class="exc-country exc-country--' + c.id + '" href="excursion-list.html"><img src="' + IMG + c.img + '" alt="" loading="lazy">' +
      '<span class="exc-country__name">' + esc(c.name) + '</span><span class="exc-country__count">150 экскурсии</span></a>';
  }).join('');

  D.$('#main').innerHTML =
    UI.stepper(1, { steps: [['Поиск', 'index.html'], ['Выбор номера', 'excursions.html'], ['Гости', null], ['Оплата', null]] }) +
    '<section class="exc-hero"><img class="exc-hero__img" src="' + IMG + 'hero.jpg" alt="" width="1200" height="289"><div class="exc-hero__in">' +
      '<h1 class="exc-hero__title">Экскурсия — путешествие, знания и жизнь в лучшем сочетании!</h1>' +
      '<p class="exc-hero__sub">С Let’sTrip отправляйтесь в экскурсии по знаменитым местам многих городов мира!</p></div></section>' +
    '<section class="exc-wrap exc-countries" aria-labelledby="exc-c-title"><h2 class="exc-h2 exc-h2--center" id="exc-c-title">С какой страны мы начнем экскурсию?</h2>' +
      '<div class="exc-countries__grid">' + cards + '</div></section>' +
    EXC.reviewsSection({ align: 'center' });

  EXC.autoOpen();
})();
