/* hotel-booking.js - "Гости" (package "booking"; Figma 2:42803, tablet 2:40923, mobile 2:42300, dark twins 2:46495 / 2:44537 / 2:45975).
   Stepper "Поиск > Выбор номера > [Гости] > Оплата", then [hotel + room card, Гость 1, Гость 2] | [Контактные данные, Информация о стоимости].
   Mock only: "Оплатить" validates the form (guest names, e-mail, phone, first consent) and opens a Demo confirmation (the payment step is not designed).
   Optional ?id=<hotel id> (DEMO.data.hotels) picks the photo / name; without it the designed hotel is shown. */
(function (w, d) {
  'use strict';
  var D = w.DEMO, UI = w.UI, esc = D.esc, data = D.data, main = d.getElementById('main'), NB = '\u00A0';

  /* ---------- mock booking (texts exactly as in the Figma frame) ---------- */
  var q = new URLSearchParams(w.location.search);
  var hotel = data.hotels.filter(function (h) { return h.id === q.get('id'); })[0] || data.hotels[0];
  var B = {
    nights: 3, guests: 2, total: 25540, tax: 540,
    address: hotel.designed ? 'Московская область, Одинцовский район, с. Немчиновка, ул. 2-я Запрудная, д. 36' : hotel.area,
    room: 'Standard Double room with city view (twin beds) (Child bed is not included, extra bed not included)',
    cin: ['11 фев, вт', 'с' + NB + '14:00'], cout: ['14 фев, пт', 'до' + NB + '12:00'],
    cancel: 'Бесплатная отмена до 26 дек 16:59', meal: 'Питание не включено'
  };
  var NOT_MAP = 'Demo — карта недоступна в демо-версии';
  function ic(name, size, cls) { return D.icon(name, { size: size, cls: cls }); }
  function photos(n) { var all = ['hotel-1', 'hotel-2', 'hotel-3', 'hotel-4', 'hotel-5'], i = Math.max(0, all.indexOf(hotel.photo)), out = []; for (var k = 0; k < n; k++) out.push(all[(i + k) % all.length]); return out; }

  /* ---------- markup ---------- */
  function field(o) {
    return '<div class="bk-field">' + (o.label ? '<label class="bk-label" for="' + o.id + '">' + esc(o.label) + '</label>' : '') +
      '<input class="bk-input" id="' + o.id + '" name="' + o.id + '" type="' + (o.type || 'text') + '" placeholder="' + esc(o.ph) + '" autocomplete="' + (o.auto || 'off') + '"' + (o.mode ? ' inputmode="' + o.mode + '"' : '') + ' data-rule="' + o.rule + '"></div>';
  }
  function dateCol(x) { return '<div class="s-hb-date"><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>'; }
  function hotelCard() {
    var rooms = '1' + NB + 'номер для ' + B.guests + NB + UI.plural(B.guests, ['взрослого', 'взрослых', 'взрослых']) + ' на' + NB + B.nights + NB + UI.plural(B.nights, ['ночь', 'ночи', 'ночей']);
    var chips = ['Площадь 22 м²', 'Две односпальные кровати', 'Вид на город', 'Кондиционер', 'Wi-Fi', 'Душ', 'Телевизор', 'Фен'].map(function (t) { return UI.chip(t, 'check-single'); }).join('');
    return '<section class="card" aria-label="Отель и номер">' +
      '<div class="bk-kind">' + (hotel.stars ? UI.stars(hotel.stars) : '') + '<span>' + esc(hotel.kind) + '</span></div>' +
      '<div class="s-hb-top"><div class="s-hb-top__text"><h1 class="s-hb-title">' + esc(hotel.name) + '</h1>' +
        '<button type="button" class="s-hb-addr" data-demo="' + NOT_MAP + '">' + esc(B.address) + '</button></div>' +
        '<button type="button" class="bk-photo" data-gallery aria-label="Фото отеля, 4 фото"><img src="assets/img/home/' + esc(hotel.photo) + '.jpg" alt="" width="213" height="163"><span class="bk-photo__count">4 фото</span></button></div>' +
      '<hr class="divider">' +
      '<div class="s-hb-room">' + ic('bed-box', 48, 's-hb-room__ico') + '<div class="s-hb-room__name">' + esc(B.room) + '</div></div>' +
      '<div class="s-hb-stay"><div class="s-hb-stay__col"><div class="s-hb-dates">' + dateCol(B.cin) + dateCol(B.cout) + '</div><p>' + rooms + '</p></div>' +
        '<div class="s-hb-stay__col"><div class="s-hb-line is-ok">' + ic('reply', 24) + '<span>' + esc(B.cancel) + '</span></div>' +
        '<div class="s-hb-line is-off">' + ic('food', 24) + '<span>' + esc(B.meal) + '</span></div></div></div>' +
      '<button type="button" class="s-hb-more" data-more aria-expanded="false">Подробнее о' + NB + 'номере</button>' +
      '<div class="s-hb-details" data-details hidden><div class="s-hb-details__chips">' + chips + '</div>' +
        '<p>Номер для двоих с двумя раздельными кроватями и видом на город. Детская кроватка и дополнительное место не предусмотрены. Заезд с 14:00, выезд до 12:00.</p></div>' +
      '</section>';
  }
  function guestCard(n) {
    return '<section class="card" aria-label="Гость ' + n + '"><div class="s-hb-guest__head"><h2 class="card__title">Гость ' + n + '</h2><p class="s-hb-guest__sub">Взрослый, старше 18 лет</p></div>' +
      '<div class="s-hb-guest__row">' + field({ id: 'g' + n + '-last', ph: 'Фамилия', rule: 'last', auto: 'family-name' }) + field({ id: 'g' + n + '-first', ph: 'Имя', rule: 'first', auto: 'given-name' }) + '</div></section>';
  }
  function contactCard() {
    return '<section class="card" aria-label="Контактные данные"><h2 class="card__title">Контактные данные</h2><div class="bk-contact__fields">' +
      field({ id: 'email', label: 'Ваш адрес электронной почты', ph: 'Введите адрес электронной почты', type: 'email', rule: 'email', auto: 'email', mode: 'email' }) +
      field({ id: 'phone', label: 'Ваш номер телефона', ph: 'Введите номер телефона', type: 'tel', rule: 'phone', auto: 'tel', mode: 'tel' }) + '</div></section>';
  }
  function consent(n, tail, required, nb) {
    return '<label class="check bk-consent"><input type="checkbox" name="consent' + n + '"' + (required ? ' data-rule="consent"' : '') + '><span class="check__box"></span>' +
      '<span class="bk-consent__text">Даю' + (nb ? NB : ' ') + '<button type="button" class="bk-link" data-consent="' + n + '">согласие</button>' + (nb ? NB : ' ') + tail + '</span></label>';
  }
  function priceCard() {
    var sub = B.guests + NB + UI.plural(B.guests, ['гость', 'гостя', 'гостей']) + ',' + NB + B.nights + NB + UI.plural(B.nights, ['ночь', 'ночи', 'ночей']);
    return '<section class="card bk-price" data-price aria-label="Информация о стоимости"><h2 class="card__title">Информация о стоимости</h2>' +
      '<div class="bk-price__head"><div class="bk-price__sum"><div class="bk-price__now">' + UI.price(B.total) + '</div><div class="bk-price__sub">' + sub + '</div></div>' +
        '<button type="button" class="bk-toggle" data-price-toggle aria-expanded="true" aria-label="Подробности стоимости">' + ic('arrow-down', 24) + '</button></div>' +
      '<hr class="divider">' +
      '<div class="bk-fold"><div class="bk-tax"><div class="bk-tax__title">Оплата при заселении (не включена в стоимость):</div><div class="bk-tax__row"><span>Городской налог</span><span>' + UI.price(B.tax) + '</span></div></div><hr class="divider"></div>' +
      consent(1, 'на обработку персональных данных', true) +
      consent(2, 'на' + NB + 'получение информации об' + NB + 'интересных местах, рекламы и' + NB + 'выгодных предложений', false, true) +
      '<button type="submit" class="btn bk-pay" data-pay>Оплатить</button></section>';
  }

  main.innerHTML = UI.stepper(2, { steps: [['Поиск', 'hotels.html'], ['Выбор номера', 'hotel.html?id=' + encodeURIComponent(hotel.id)], ['Гости', 'hotel-booking.html'], ['Оплата', null]] }) +
    '<form class="bk" data-form novalidate><div class="bk__main">' + hotelCard() + '<div class="s-hb-guests">' + guestCard(1) + guestCard(2) + '</div></div>' +
    '<div class="bk__side">' + contactCard() + priceCard() + '</div></form>';

  /* ---------- behaviour: expander, price fold, gallery, consent text ---------- */
  D.on(main, 'click', '[data-more]', function (e, b) {
    var p = D.$('[data-details]', main), open = p.hidden;
    p.hidden = !open; b.setAttribute('aria-expanded', String(open)); b.textContent = open ? 'Скрыть подробности' : 'Подробнее о' + NB + 'номере';
  });
  D.on(main, 'click', '[data-price-toggle]', function (e, b) {
    var collapsed = D.$('[data-price]', main).classList.toggle('is-collapsed');
    b.setAttribute('aria-expanded', String(!collapsed));
  });
  D.on(main, 'click', '[data-gallery]', function () {
    D.modal('<div class="modal-pad"><div class="bk-modal-head"><h2 class="card__title">Фото отеля</h2><button type="button" class="icon-btn" data-close aria-label="Закрыть">' + ic('close', 24) + '</button></div>' +
      '<div class="bk-gal__grid">' + photos(4).map(function (p, i) { return '<img src="assets/img/home/' + p + '.jpg" alt="Фото ' + (i + 1) + ' из 4" width="684" height="570">'; }).join('') + '</div></div>', { className: 'wide' });
  });
  var CONSENT = {
    1: ['Согласие на обработку персональных данных', 'Демонстрационный текст. В этой версии согласие не оформляется: данные формы никуда не отправляются и нигде не сохраняются.'],
    2: ['Согласие на получение информации', 'Демонстрационный текст. Рассылка в этой версии не подключена: адрес и телефон никуда не передаются.']
  };
  D.on(main, 'click', '[data-consent]', function (e, b) {
    var c = CONSENT[b.getAttribute('data-consent')];
    D.modal('<div class="modal-pad"><div class="bk-modal-head"><h2 class="card__title">' + esc(c[0]) + '</h2><button type="button" class="icon-btn" data-close aria-label="Закрыть">' + ic('close', 24) + '</button></div><p>' + esc(c[1]) + '</p><button type="button" class="btn btn--sm" data-close>Понятно</button></div>');
  });

  /* ---------- validation ---------- */
  var form = D.$('[data-form]', main);
  var EMPTY = { last: 'Введите фамилию', first: 'Введите имя', email: 'Введите адрес электронной почты', phone: 'Введите номер телефона' };
  function check(el) {
    var r = el.getAttribute('data-rule'), v = (el.value || '').trim();
    if (r === 'consent') return el.checked ? '' : 'Нужно согласие на обработку персональных данных';
    if (!v) return EMPTY[r];
    if ((r === 'last' || r === 'first') && v.length < 2) return 'Слишком короткое значение';
    if (r === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Проверьте адрес электронной почты';
    if (r === 'phone' && v.replace(/\D/g, '').length < 9) return 'Проверьте номер телефона';
    return '';
  }
  function mark(el, msg) {
    var box = el.type === 'checkbox', host = box ? el.closest('.bk-consent') : el.closest('.bk-field');
    var err = box ? host.nextElementSibling : host.querySelector('.bk-err');
    if (err && !err.classList.contains('bk-err')) err = null;
    el.classList.toggle('is-invalid', !!msg);
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    if (msg) {
      if (!err) { err = d.createElement('div'); err.className = 'bk-err'; err.setAttribute('role', 'alert'); if (box) host.insertAdjacentElement('afterend', err); else host.appendChild(err); }
      err.textContent = msg;
    } else if (err) err.parentNode.removeChild(err);
  }
  D.on(form, 'input', '[data-rule=phone]', function (e, el) { el.value = el.value.replace(/[^\d+\-\s()]/g, ''); });
  function recheck(e) { var el = e.target; if (el.hasAttribute && el.hasAttribute('data-rule') && el.classList.contains('is-invalid') && !check(el)) mark(el, ''); }
  form.addEventListener('input', recheck); form.addEventListener('change', recheck);
  D.on(form, 'focusout', 'input[type=text], input[type=email], input[type=tel]', function (e, el) { if (el.value.trim()) mark(el, check(el)); });

  function done() {
    var rows = [['Отель', hotel.name], ['Даты', B.cin[0] + ' – ' + B.cout[0]], ['Гости', B.guests + ' ' + UI.plural(B.guests, ['гость', 'гостя', 'гостей']) + ', ' + B.nights + ' ' + UI.plural(B.nights, ['ночь', 'ночи', 'ночей'])], ['К оплате', UI.price(B.total)]];
    D.modal('<div class="modal-pad bk-done"><div class="bk-done__icon">' + ic('check', 32) + '</div><h2>Бронирование оформлено</h2>' +
      '<p>Demo — оплата не проводилась, данные формы никуда не отправлялись.</p>' +
      '<div class="bk-done__list">' + rows.map(function (r) { return '<div><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') + '</div>' +
      '<a class="btn btn--block" href="index.html">На главную</a><button type="button" class="btn btn--soft btn--block" data-close>Закрыть</button></div>');
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = null;
    D.$$('[data-rule]', form).forEach(function (el) { var m = check(el); mark(el, m); if (m && !bad) bad = el; });
    if (bad) { D.toast('Проверьте выделенные поля'); bad.scrollIntoView({ block: 'center' }); if (bad.focus) bad.focus({ preventScroll: true }); return; }
    done();
  });
})(window, document);
