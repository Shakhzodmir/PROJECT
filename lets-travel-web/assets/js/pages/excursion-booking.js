/* excursion-booking.js - "Выберите количество билетов" (package "booking"; Figma 2:53253, state 2:53415 = map tab + cash, tablet 2:51146, mobile 2:52415).
   Stepper "Поиск > Выбор номера > [Гости] > Оплата", then [card: date + pick-up place + note | card: tickets | card: tour summary] | [Контактные данные, Способ оплаты + стоимость].
   Mock only: "Оплатить" validates the form (date, pick-up place, e-mail, phone, first consent) and opens a Demo confirmation (the payment step is not designed).
   The tour card, prices and tax line are fixed mock data (per person: 7 562,5 USD ticket, 1 177,5 USD discount, so 4 tickets = 30 250 - 4 710 = 25 540 USD). */
(function (w, d) {
  'use strict';
  var D = w.DEMO, UI = w.UI, esc = D.esc, main = d.getElementById('main'), NB = ' ';

  /* ---------- mock order (texts exactly as in the Figma frame) ---------- */
  var S = { n: 4, tab: 'addr', pay: 'card', pin: { x: 418 / 902, y: 129 / 234 } };   // pin = tip of the marker, share of the map box (Figma: pin at 402,101 of the 904x236 map)
  var UNIT = 7562.5, DISC = 1177.5, OLD = 7580, TAX = 540;                           // per person; x4 = 30 250 / 4 710 / 30 320
  var MON = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  var INFO = { card: 'При оплате банковской картой денежные средства будут мгновенно списаны с вашего счета.', cash: 'Оплата наличными производится до начала поездки' };
  var PAYNAME = { card: 'Банковская карта', cash: 'Наличные' };
  var STREETS = ['Mustaqillik ko’chasi', 'Navoiy ko’chasi', 'Bahouddin Naqshband ko’chasi', 'Ibn Sino ko’chasi', 'Xo’ja Nurobod ko’chasi'];
  function ic(name, size, cls) { return D.icon(name, { size: size, cls: cls }); }
  function calc(n) { var t = Math.round(UNIT * n), dsc = Math.round(DISC * n); return { ticket: t, disc: dsc, total: t - dsc, old: OLD * n }; }
  function pax(n) { return n + NB + UI.plural(n, ['взрослый', 'взрослых', 'взрослых']); }
  function people(n) { return 'за ' + n + ' ' + UI.plural(n, ['человека', 'человека', 'человек']); }

  /* ---------- markup ---------- */
  function field(o) {
    return '<div class="bk-field">' + (o.label ? '<label class="bk-label" for="' + o.id + '">' + esc(o.label) + '</label>' : '') +
      '<input class="bk-input" id="' + o.id + '" name="' + o.id + '" type="' + (o.type || 'text') + '" placeholder="' + esc(o.ph) + '" autocomplete="' + (o.auto || 'off') + '"' +
      (o.mode ? ' inputmode="' + o.mode + '"' : '') + (o.aria ? ' aria-label="' + esc(o.aria) + '"' : '') + (o.ro ? ' readonly' : '') + ' data-rule="' + o.rule + '"></div>';
  }
  function tab(id, label, on) { return '<button type="button" class="s-eb-tab' + (on ? ' is-on' : '') + '" role="tab" id="eb-tab-' + id + '" data-tab="' + id + '" aria-selected="' + on + '" aria-controls="eb-panel-' + id + '" tabindex="' + (on ? 0 : -1) + '"><span>' + esc(label) + '</span></button>'; }
  function pickCard() {
    return '<section class="card" aria-label="Дата и место встречи"><h1 class="card__title">Выберите количество билетов</h1>' +
      '<div class="bk-field"><label class="bk-label" for="eb-date">Дата начала путешествия</label>' +
        '<div class="s-eb-date" data-date-box><input class="s-eb-date__input" id="eb-date" name="date" type="text" inputmode="numeric" maxlength="10" placeholder="dd/mm/yyyy" autocomplete="off" data-rule="date">' +
        '<button type="button" class="s-eb-date__btn" data-cal aria-label="Открыть календарь" aria-haspopup="dialog">' + ic('calendar-outline', 24) + '</button></div></div>' +
      '<div class="s-eb-where"><div class="bk-label" id="eb-where-l">Sizni qayerdan olib ketishimiz kerak?</div>' +
        '<div class="s-eb-tabs" role="tablist" aria-labelledby="eb-where-l">' + tab('addr', 'Manzilni kiritish', true) + tab('map', 'Xaritadan tanlash', false) + '</div>' +
        '<div id="eb-panel-addr" role="tabpanel" aria-labelledby="eb-tab-addr">' + field({ id: 'eb-addr', ph: 'Manzil nomini kiriting', rule: 'addr', aria: 'Manzil nomi' }) + '</div>' +
        '<div id="eb-panel-map" role="tabpanel" aria-labelledby="eb-tab-map" class="s-eb-mappanel" hidden>' +
          '<div class="s-eb-map" data-map tabindex="0" role="application" aria-label="Карта: нажмите, чтобы поставить отметку, или двигайте её стрелками"><img src="assets/img/excursion-booking/map.jpg" alt="" width="902" height="234"><span class="s-eb-pin" data-pin>' + ic('location', 32) + '</span></div>' +
          field({ id: 'eb-pin', ph: 'Manzil nomi keladi bu yerga ping icon o’zgarganda olib beradi joyni nomini', rule: 'pin', aria: 'Manzil nomi (tanlangan nuqta)', ro: true }) + '</div></div>' +
      '<div class="bk-field"><label class="bk-label" for="eb-note">Qo’shimcha izohlar bo’lsa kiriting</label><textarea class="bk-input s-eb-ta" id="eb-note" name="note" rows="3" placeholder="Yozish ihtiyoriy"></textarea></div></section>';
  }
  function ticketCard() {
    var c = calc(S.n);
    return '<section class="card" aria-label="Билеты"><h2 class="card__title">Выберите количество билетов</h2>' +
      '<div class="s-eb-tickets"><div class="s-eb-tickets__price"><span>Стандартный билет:</span><b data-ticket>' + UI.price(c.ticket) + '</b></div>' + UI.counter({ key: 'tickets', value: S.n, min: 1, max: 12 }) + '</div>' +
      '<hr class="divider">' +
      '<div class="s-eb-disc"><div class="s-eb-disc__text"><b>Скидка</b><span>Для более чем 6 человек</span></div><b data-disc>' + UI.price(c.disc) + '</b></div>' +
      '<hr class="divider">' +
      '<div class="s-eb-total"><span class="s-eb-total__l">Стоимость:</span><span class="s-eb-total__r"><b data-total>' + UI.price(c.total) + '</b> <span data-people>' + people(S.n) + '</span></span></div></section>';
  }
  function li(icon, text, cls) { return '<li class="' + (cls || '') + '">' + ic(icon, 24) + '<span>' + esc(text) + '</span></li>'; }
  function tourCard() {
    return '<section class="card" aria-label="Экскурсия"><div class="s-eb-meta"><span class="s-eb-meta__n">1 отзыв</span><i class="s-eb-dot" aria-hidden="true"></i><span class="s-eb-rate"><span>4.9</span>' + UI.stars(5, { size: 20 }) + '</span></div>' +
      '<div class="s-eb-tour"><div class="s-eb-tour__text"><h2 class="s-eb-tour__title">Экскурсия в древнюю Бухару</h2><div class="s-eb-lists">' +
        '<ul class="s-eb-list s-eb-list--yes">' + li('reply', 'Бесплатная отмена до 26 дек 16:59', 'is-cancel') + li('check', 'Транспорт') + li('check', 'Услуги гида') + li('check', 'Входные билеты') + li('check', 'Комплексный обед (в зависимости от выбранной опции)') + '</ul>' +
        '<ul class="s-eb-list s-eb-list--no">' + li('close', 'Напитки за обедом') + li('close', 'Массаж (при желании)') + '</ul></div></div>' +
      '<button type="button" class="bk-photo s-eb-photo" data-gallery aria-label="Фото экскурсии, 4 фото"><img src="assets/img/excursion-booking/tour.jpg" alt="" width="213" height="163"><span class="bk-photo__count">4 фото</span></button></div></section>';
  }
  function contactCard() {
    return '<section class="card" aria-label="Контактные данные"><h2 class="card__title">Контактные данные</h2><div class="bk-contact__fields">' +
      field({ id: 'email', label: 'Ваш адрес электронной почты', ph: 'Введите адрес электронной почты', type: 'email', rule: 'email', auto: 'email', mode: 'email' }) +
      field({ id: 'phone', label: 'Ваш номер телефона', ph: 'Введите номер телефона', type: 'tel', rule: 'phone', auto: 'tel', mode: 'tel' }) + '</div></section>';
  }
  function opt(id, icon, on) {
    return '<label class="s-eb-opt"><input type="radio" name="pay" value="' + id + '"' + (on ? ' checked' : '') + '><span class="s-eb-opt__card"><span class="s-eb-opt__top">' + ic(icon, 32) + '<span class="s-eb-opt__tick">' + ic('check-single', 24) + '</span></span><span class="s-eb-opt__name">' + PAYNAME[id] + '</span></span></label>';
  }
  function consent(n, tail, required, nb) {
    return '<label class="check bk-consent"><input type="checkbox" name="consent' + n + '"' + (required ? ' data-rule="consent"' : '') + '><span class="check__box"></span>' +
      '<span class="bk-consent__text">Даю' + (nb ? NB : ' ') + '<button type="button" class="bk-link" data-consent="' + n + '">согласие</button>' + (nb ? NB : ' ') + tail + '</span></label>';
  }
  function payCard() {
    var c = calc(S.n);
    return '<section class="card bk-price" data-price aria-label="Оплата и стоимость"><h2 class="card__title">Способ оплаты</h2>' +
      '<div class="s-eb-pay" role="radiogroup" aria-label="Способ оплаты">' + opt('card', 'credit-card', true) + opt('cash', 'wallet', false) + '</div>' +
      '<div class="s-eb-info">' + ic('info-circle', 24) + '<p data-info>' + INFO.card + '</p></div>' +
      '<hr class="divider">' +
      '<div class="bk-price__head"><div class="bk-price__sum"><div class="bk-price__old" data-old>' + UI.price(c.old) + '</div><div class="bk-price__now is-teal" data-now>' + UI.price(c.total) + '</div><div class="bk-price__sub" data-pax>' + pax(S.n) + '</div></div>' +
        '<button type="button" class="bk-toggle" data-price-toggle aria-expanded="true" aria-label="Подробности стоимости">' + ic('arrow-down', 24) + '</button></div>' +
      '<hr class="divider">' +
      '<div class="bk-fold"><div class="bk-tax"><div class="bk-tax__title">Оплата при заселении (не включена в стоимость):</div><div class="bk-tax__row"><span>Городской налог</span><span>' + UI.price(TAX) + '</span></div></div><hr class="divider"></div>' +
      consent(1, 'на обработку персональных данных', true) +
      consent(2, 'на' + NB + 'получение информации об' + NB + 'интересных местах, рекламы и' + NB + 'выгодных предложений', false, true) +
      '<button type="submit" class="btn bk-pay" data-pay>Оплатить</button></section>';
  }

  main.innerHTML = UI.stepper(2, { steps: [['Поиск', 'excursion-list.html'], ['Выбор номера', 'excursion.html'], ['Гости', 'excursion-booking.html'], ['Оплата', null]] }) +
    '<form class="bk s-eb" data-form novalidate><div class="bk__main">' + pickCard() + ticketCard() + tourCard() + '</div><div class="bk__side">' + contactCard() + payCard() + '</div></form>';

  var form = D.$('[data-form]', main), dateBox = D.$('[data-date-box]', main), dateIn = D.$('#eb-date', main);

  /* ---------- tickets, payment method, price fold ---------- */
  function sync() {
    var c = calc(S.n);
    D.$('[data-ticket]', main).textContent = UI.price(c.ticket); D.$('[data-disc]', main).textContent = UI.price(c.disc);
    D.$('[data-total]', main).textContent = UI.price(c.total); D.$('[data-people]', main).textContent = people(S.n);
    D.$('[data-old]', main).textContent = UI.price(c.old); D.$('[data-now]', main).textContent = UI.price(c.total); D.$('[data-pax]', main).textContent = pax(S.n);
  }
  UI.bindCounters(main, function (key, v) { S.n = v; sync(); });
  D.on(main, 'change', 'input[name=pay]', function (e, el) { S.pay = el.value; D.$('[data-info]', main).textContent = INFO[S.pay]; });
  D.on(main, 'click', '[data-price-toggle]', function (e, b) {
    var collapsed = D.$('[data-price]', main).classList.toggle('is-collapsed');
    b.setAttribute('aria-expanded', String(!collapsed));
  });

  /* ---------- pick-up place: tabs (address | map) ---------- */
  function setTab(id, focus) {
    S.tab = id;
    D.$$('[data-tab]', main).forEach(function (t) { var on = t.getAttribute('data-tab') === id; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    D.$('#eb-panel-addr', main).hidden = id !== 'addr'; D.$('#eb-panel-map', main).hidden = id !== 'map';
    D.$$('[data-rule=addr], [data-rule=pin]', main).forEach(function (el) { if (el.closest('[hidden]')) mark(el, ''); });
  }
  D.on(main, 'click', '[data-tab]', function (e, t) { setTab(t.getAttribute('data-tab')); });
  D.on(main, 'keydown', '[data-tab]', function (e, t) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault(); setTab(t.getAttribute('data-tab') === 'addr' ? 'map' : 'addr', true);
  });

  /* ---------- map: a click / arrow keys move the marker and fill in a mock address ---------- */
  var map = D.$('[data-map]', main), pin = D.$('[data-pin]', main), pinIn = D.$('#eb-pin', main);
  function placePin() { pin.style.left = 'calc(' + (S.pin.x * 100).toFixed(2) + '% - 16px)'; pin.style.top = 'calc(' + (S.pin.y * 100).toFixed(2) + '% - 28px)'; }
  function pinAddress() { return 'Buxoro shahri, ' + STREETS[Math.min(STREETS.length - 1, Math.floor(S.pin.x * STREETS.length))] + ', ' + (1 + Math.floor(S.pin.y * 60)) + '-uy'; }
  function choose() { pinIn.value = pinAddress(); mark(pinIn, ''); }
  map.addEventListener('click', function (e) {
    var r = map.getBoundingClientRect(), x = e.clientX - r.left - 1, y = e.clientY - r.top - 1;
    S.pin = { x: Math.max(0.02, Math.min(0.98, x / (r.width - 2))), y: Math.max(0.1, Math.min(1, y / (r.height - 2))) };
    placePin(); choose();
  });
  map.addEventListener('keydown', function (e) {
    var k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (k) { e.preventDefault(); S.pin = { x: Math.max(0.02, Math.min(0.98, S.pin.x + k[0] * 0.03)), y: Math.max(0.1, Math.min(1, S.pin.y + k[1] * 0.06)) }; placePin(); choose(); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); }
  });
  placePin();

  /* ---------- date: mask dd/mm/yyyy + one-month calendar ---------- */
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(t) { return two(t.getDate()) + '/' + two(t.getMonth() + 1) + '/' + t.getFullYear(); }
  function parseDate(v) {
    var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v); if (!m) return null;
    var y = +m[3], mo = +m[2] - 1, da = +m[1], t = new Date(y, mo, da);
    return t.getFullYear() === y && t.getMonth() === mo && t.getDate() === da ? t : null;
  }
  function today() { var t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); }
  function maskDate(v) { var s = v.replace(/\D/g, '').slice(0, 8), o = s.slice(0, 2); if (s.length > 2) o += '/' + s.slice(2, 4); if (s.length > 4) o += '/' + s.slice(4); return o; }
  D.on(main, 'input', '#eb-date', function (e, el) { el.value = maskDate(el.value); });
  D.on(main, 'click', '[data-cal]', function (e, btn) {
    if (UI.isOpenFor(dateBox)) { UI.closePopover(); return; }
    var now = today(), sel = parseDate(dateIn.value), base = sel && sel >= now ? sel : now, view = new Date(base.getFullYear(), base.getMonth(), 1);
    var c = UI.popover(dateBox, '', { cls: 'pop--wide' });
    function draw() {
      var y = view.getFullYear(), m = view.getMonth(), start = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate(), canPrev = view > new Date(now.getFullYear(), now.getMonth(), 1);
      var h = '<div class="cal__month"><div class="cal__head">' + (canPrev ? '<button type="button" class="cal__nav" data-nav="-1" aria-label="Предыдущий месяц">' + ic('chevron-right', 20).replace('<svg', '<svg style="transform:rotate(180deg)"') + '</button>' : '<span class="cal__nav is-hidden"></span>') +
        '<span>' + MON[m] + ' ' + y + '</span><button type="button" class="cal__nav" data-nav="1" aria-label="Следующий месяц">' + ic('chevron-right', 20) + '</button></div><div class="cal__grid">';
      ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].forEach(function (x) { h += '<div class="cal__dow">' + x + '</div>'; });
      for (var i = 0; i < start; i++) h += '<div></div>';
      for (var day = 1; day <= days; day++) {
        var t = new Date(y, m, day), cls = 'cal__day' + (t < now ? ' is-past' : '') + (sel && +t === +sel ? ' is-start' : '');
        h += '<button type="button" class="' + cls + '" data-day="' + fmt(t) + '">' + day + '</button>';
      }
      c.el.innerHTML = h + '</div></div><div class="cal__foot"><span>Выберите дату начала путешествия</span></div>'; c.place();
    }
    draw();
    D.on(c.el, 'click', '[data-nav]', function (ev, b) { view = new Date(view.getFullYear(), view.getMonth() + (+b.getAttribute('data-nav')), 1); draw(); });
    D.on(c.el, 'click', '[data-day]', function (ev, b) { dateIn.value = b.getAttribute('data-day'); mark(dateIn, ''); UI.closePopover(); dateIn.focus(); });
  });

  /* ---------- gallery + consent text ---------- */
  D.on(main, 'click', '[data-gallery]', function () {
    var ph = ['excursion-booking/tour', 'excursions/photo-1', 'excursions/photo-2', 'excursions/photo-3'];
    D.modal('<div class="modal-pad"><div class="bk-modal-head"><h2 class="card__title">Фото экскурсии</h2><button type="button" class="icon-btn" data-close aria-label="Закрыть">' + ic('close', 24) + '</button></div>' +
      '<div class="bk-gal__grid">' + ph.map(function (p, i) { return '<img src="assets/img/' + p + '.jpg" alt="Фото ' + (i + 1) + ' из 4" width="684" height="570">'; }).join('') + '</div></div>', { className: 'wide' });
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
  var EMPTY = { date: 'Введите дату начала путешествия', addr: 'Введите адрес, откуда вас забрать', pin: 'Поставьте отметку на карте', email: 'Введите адрес электронной почты', phone: 'Введите номер телефона' };
  function check(el) {
    var r = el.getAttribute('data-rule'), v = (el.value || '').trim();
    if (r === 'consent') return el.checked ? '' : 'Нужно согласие на обработку персональных данных';
    if (!v) return EMPTY[r];
    if (r === 'date') { var t = parseDate(v); return !t ? 'Введите дату в формате дд/мм/гггг' : t < today() ? 'Дата не может быть в прошлом' : ''; }
    if (r === 'addr' && v.length < 3) return 'Слишком короткий адрес';
    if (r === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Проверьте адрес электронной почты';
    if (r === 'phone' && v.replace(/\D/g, '').length < 9) return 'Проверьте номер телефона';
    return '';
  }
  function mark(el, msg) {
    var box = el.type === 'checkbox', host = box ? el.closest('.bk-consent') : el.closest('.bk-field');
    var err = box ? host.nextElementSibling : host.querySelector('.bk-err'), wrap = el.closest('[data-date-box]');
    if (err && !err.classList.contains('bk-err')) err = null;
    el.classList.toggle('is-invalid', !!msg); if (wrap) wrap.classList.toggle('is-invalid', !!msg);
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    if (msg) {
      if (!err) { err = d.createElement('div'); err.className = 'bk-err'; err.setAttribute('role', 'alert'); if (box) host.insertAdjacentElement('afterend', err); else host.appendChild(err); }
      err.textContent = msg;
    } else if (err) err.parentNode.removeChild(err);
  }
  D.on(form, 'input', '[data-rule=phone]', function (e, el) { el.value = el.value.replace(/[^\d+\-\s()]/g, ''); });
  function recheck(e) { var el = e.target; if (el.hasAttribute && el.hasAttribute('data-rule') && el.classList.contains('is-invalid') && !check(el)) mark(el, ''); }
  form.addEventListener('input', recheck); form.addEventListener('change', recheck);
  D.on(form, 'focusout', 'input[type=text], input[type=email], input[type=tel]', function (e, el) { if (el.hasAttribute('data-rule') && !el.readOnly && el.value.trim()) mark(el, check(el)); });

  function done() {
    var c = calc(S.n), where = S.tab === 'addr' ? D.$('#eb-addr', main).value.trim() : pinIn.value.trim();
    var rows = [['Экскурсия', 'Экскурсия в древнюю Бухару'], ['Дата', dateIn.value], ['Билеты', S.n + ' ' + UI.plural(S.n, ['взрослый', 'взрослых', 'взрослых'])], ['Место встречи', where], ['Оплата', PAYNAME[S.pay]], ['К оплате', UI.price(c.total)]];
    D.modal('<div class="modal-pad bk-done"><div class="bk-done__icon">' + ic('check', 32) + '</div><h2>Заказ оформлен</h2>' +
      '<p>Demo — оплата не проводилась, данные формы никуда не отправлялись.</p>' +
      '<div class="bk-done__list">' + rows.map(function (r) { return '<div><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') + '</div>' +
      '<a class="btn btn--block" href="index.html">На главную</a><button type="button" class="btn btn--soft btn--block" data-close>Закрыть</button></div>');
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = null;
    D.$$('[data-rule]', form).forEach(function (el) { if (el.closest('[hidden]')) return; var m = check(el); mark(el, m); if (m && !bad) bad = el; });
    if (bad) { D.toast('Проверьте выделенные поля'); bad.scrollIntoView({ block: 'center' }); if (bad.focus) bad.focus({ preventScroll: true }); return; }
    done();
  });
})(window, document);
