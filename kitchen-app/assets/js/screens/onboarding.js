/* screens/onboarding.js - package "onboarding" (builder-owned).
 * Routes of this package: splash, intro, phone, code, register.
 * REFERENCE SCREEN (written by the foundation): `intro` below - copy its structure for the other screens of every package:
 *   render() returns the markup built with UI.* helpers, mount() wires events, screen CSS lives in assets/css/screens/onboarding.css,
 *   texts are copied from the design (typographic apostrophes as ’ / ‘), no hard-coded colours (tokens only).
 * Open slides directly: #/intro, #/intro?s=2, #/intro?s=3.   Helpers: UI (ui.js), DEMO.data / DEMO.cart (data.js), DEMO.icon (icons-data.js). Notes: .work/BUILD_NOTES.md */
(function () {
  'use strict';
  var D = window.DEMO, UI = window.UI;

  /* ---------------- intro: ONE route, 3 slides (designer frames 2:33978 / 2:33991 / 2:34002) ---------------- */
  var SLIDES = [
    { text: 'Ovqatni onlayn buyurtma qiling tez, oson va qulay!', cta: 'Davom etish' },
    { text: 'Restoranga borishdan qutulib, vaqtni tejang!', cta: 'Davom etish' },
    { text: 'Ovqat qachon kelishini real vaqtda ko‘ring!', cta: 'Boshlash' }   /* design label is "Boshlash " with a trailing space */
  ];

  D.register('intro', {
    title: 'Ovqatni onlayn buyurtma qiling',
    pkg: 'onboarding',
    render: function (params, query) {
      var i = Math.min(SLIDES.length, Math.max(1, parseInt(query && query.s, 10) || 1)) - 1;
      var s = SLIDES[i];
      return '<div class="intro" data-slide="' + i + '">' +
        '<div class="intro__art img-ph" aria-hidden="true"></div>' +
        '<h1 class="intro__text" aria-live="polite">' + UI.esc(s.text) + '</h1>' +
        UI.pager(SLIDES.length, i, { cls: 'intro__pager' }) +
        UI.btn(s.cta, { act: 'next', cls: 'intro__cta' }) +
        '</div>';
    },
    mount: function (el) {
      var root = el.querySelector('.intro');
      var text = el.querySelector('.intro__text');
      var label = el.querySelector('.intro__cta span');
      var dots = D.$$('.pager__dot', el);
      var i = parseInt(root.getAttribute('data-slide'), 10) || 0;
      function paint(animate) {
        var s = SLIDES[i];
        text.textContent = s.text;
        label.textContent = s.cta;
        dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); });
        root.setAttribute('data-slide', i);
        if (animate) { text.classList.remove('is-swap'); void text.offsetWidth; text.classList.add('is-swap'); }
      }
      D.on(el, 'click', '[data-act="next"]', function () {
        if (i < SLIDES.length - 1) { i++; paint(true); return; }
        /* slide 3 "Boshlash" is a BRANCH, not a guard: registered -> home (designer's link), first run -> registration */
        D.go(D.store.get('registered', false) ? 'home' : 'phone');
      });
    }
  });

  /* ---------------- shared bits of the registration chain (phone -> code -> register) ---------------- */
  var NO_PHONE = '+998 00 000 00 00';                       /* placeholder shown on the code screen when nothing was typed (RULES section 8) */
  var WORDMARK = '<svg class="splash__svg" width="127" height="24" viewBox="0 0 127 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g fill="currentColor"><path d="M2.98073 22.859H0V0.442026H2.98073V11.1769L12.8425 0.442026H16.5526L7.92748 9.78771L17.0599 22.859H13.4767L5.80292 11.7137L2.98073 14.4606V22.859Z"/><path d="M22.8304 22.859H19.8497V0.442026H22.8304V22.859Z"/><path d="M36.2031 22.859H33.2224V3.15733H26.4998V0.442026H42.9256V3.15733H36.2031V22.859Z"/><path d="M63.2992 5.99892L60.6356 7.23028C59.3672 4.1782 57.3906 2.65215 54.7058 2.65215C53.67 2.65215 52.7398 2.86264 51.9154 3.28362C51.0909 3.7046 50.3827 4.30449 49.7908 5.0833C49.22 5.8621 48.7761 6.8093 48.459 7.92489C48.163 9.04048 48.015 10.2929 48.015 11.6821C48.015 13.0503 48.163 14.2922 48.459 15.4078C48.7761 16.5023 49.22 17.439 49.7908 18.2178C50.3616 18.9966 51.0486 19.5965 51.8519 20.0175C52.6553 20.4384 53.5643 20.6489 54.579 20.6489C55.932 20.6489 57.1264 20.249 58.1622 19.4491C59.1981 18.6282 60.0331 17.4284 60.6673 15.8498L63.3627 17.0811C62.4748 19.1229 61.2909 20.67 59.8111 21.7224C58.3313 22.7748 56.5979 23.3011 54.6107 23.3011C53.1732 23.3011 51.8625 23.0274 50.6787 22.4802C49.4948 21.9329 48.4801 21.1541 47.6345 20.1437C46.8101 19.1334 46.1653 17.9231 45.7002 16.5128C45.2563 15.0815 45.0343 13.4923 45.0343 11.7453C45.0343 9.97715 45.2668 8.36692 45.7319 6.91455C46.197 5.46218 46.8523 4.23082 47.6979 3.22047C48.5647 2.18908 49.6005 1.39975 50.8055 0.852478C52.0105 0.284159 53.3529 0 54.8327 0C58.7647 0 61.5869 1.99964 63.2992 5.99892Z"/><path d="M70.6431 22.859H67.6623V0.442026H70.6431V9.78771H81.7415V0.442026H84.7223V22.859H81.7415V12.4399H70.6431V22.859Z"/><path d="M104.067 20.2069V22.859H90.0513V0.442026H103.56V3.09418H93.032V9.97715H102.608V12.5662H93.032V20.2069H104.067Z"/><path d="M111.487 22.859H108.569V0.442026H111.931L123.6 17.7442H123.663V0.442026H126.581V22.859H123.663L111.55 4.86228H111.487V22.859Z"/></g></svg>';

  function digitsOf(s) { return String(s || '').replace(/\D/g, ''); }
  /* "900000000" -> "90 000 00 00" (XX XXX XX XX) */
  function fmtRest(d) { return [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(' '); }
  function focusSoon(inp) { setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 60); }

  /* ---------------- splash (2:33947): logo + wordmark, auto-advance to the intro after 1000 ms ---------------- */
  D.register('splash', {
    title: 'Kitchen',
    pkg: 'onboarding',
    render: function () {
      return '<a class="splash" href="#/intro" data-go="intro" aria-label="Kitchen">' +
        '<span class="splash__logo">' + D.icon('logo', { size: null }) + '</span>' +
        '<span class="splash__word">' + WORDMARK + '</span>' +
        '</a>';
    },
    mount: function (el, params, query) {
      /* ?hold=1 keeps the splash on screen (pixel compare, audit); otherwise AFTER_TIMEOUT 1000 ms -> intro */
      if (query && query.hold) return;
      el._splashTimer = setTimeout(function () { el._splashTimer = null; D.go('intro', { replace: true }); }, 1000);
    },
    unmount: function (el) { if (el._splashTimer) { clearTimeout(el._splashTimer); el._splashTimer = null; } }
  });

  /* ---------------- phone (2:36008 empty, 2:36017 number typed) ---------------- */
  D.register('phone', {
    title: 'Telefon raqamingizni kiriting',
    pkg: 'onboarding',
    render: function (params, query) {
      var rest = query && query.demo ? '90 123 45 67' : '';
      return UI.appbar({ back: 'intro' }) +
        '<div class="phone">' +
        '<h1 class="phone__title t-l center">Telefon raqamingizni kiriting</h1>' +
        '<label class="phone__box" for="phone-num"><span class="phone__prefix">+998</span>' +
        '<input class="phone__input" id="phone-num" type="tel" inputmode="numeric" autocomplete="off" maxlength="12" aria-label="Telefon raqam" value="' + UI.esc(rest) + '"></label>' +
        '<p class="phone__hint t-body c-2 center">Shu raqamga ulangan telegramga<br>IT_PARK_KITCHEN bot borqali yuboriladi</p>' +
        '</div>' +
        UI.roundBtn({ act: 'next', cls: 'reg-next', label: 'Davom etish', attrs: 'hidden' });
    },
    mount: function (el) {
      var inp = D.$('#phone-num', el), btn = D.$('.reg-next', el), shown = false;
      function digits() {
        var d = digitsOf(inp.value);
        if (d.length > 9 && d.slice(0, 3) === '998') d = d.slice(3);      /* pasted "+998 ..." */
        return d.slice(0, 9);
      }
      function sync(fromInput) {
        var d = digits();
        if (fromInput) inp.value = fmtRest(d);
        var ok = d.length === 9;
        btn.hidden = !ok;
        if (ok && !shown) D.toast('Demo — istalgan raqam qabul qilinadi', 1800);
        shown = ok;
      }
      function next() {
        var d = digits();
        if (d.length !== 9) { D.toast('Telefon raqamini to’liq kiriting', 1500); return; }
        D.store.set('regPhone', '+998 ' + fmtRest(d));
        D.go('code');
      }
      inp.addEventListener('input', function () { sync(true); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); next(); } });
      D.on(el, 'click', '[data-act="next"]', next);
      sync(true);
      focusSoon(inp);
    }
  });

  /* ---------------- code (2:36033 empty, 2:36054 code typed) ---------------- */
  D.register('code', {
    title: 'SMS kodni kiriting',
    pkg: 'onboarding',
    render: function (params, query) {
      var phone = D.store.get('regPhone', NO_PHONE);
      var dots = '';
      for (var i = 0; i < 5; i++) dots += '<span class="code__cell"><i class="code__dot"></i></span>';
      return UI.appbar({ back: 'phone' }) +
        '<div class="code">' +
        /* the design repeats the heading of the phone screen (copy-paste slip): kept as designed */
        '<h1 class="code__title t-l center">Telefon raqamingizni kiriting</h1>' +
        '<div class="code__cells" role="presentation">' + dots +
        '<input class="code__input" id="code-num" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="5" aria-label="SMS kod" value="' + (query && query.demo ? '82547' : '') + '"></div>' +
        '<div class="code__info ff-nort">' +
        '<p class="code__sent"><b>' + UI.esc(phone) + '</b> ulangan telegramga IT_PARK_KITCHEN bot borqali yuboriladi</p>' +
        '<button type="button" class="code__resend" data-act="resend">SMS qayta yuborish <b data-timer>0:47</b> dan keyin</button>' +
        '</div></div>' +
        UI.roundBtn({ act: 'next', cls: 'reg-next', label: 'Davom etish', attrs: 'hidden' });
    },
    mount: function (el, params, query) {
      var inp = D.$('#code-num', el), cells = D.$$('.code__cell', el), btn = D.$('.reg-next', el);
      var resend = D.$('.code__resend', el), timerEl = D.$('[data-timer]', el);
      var left = 47, tick = null, shown = false;
      function paint() {
        var d = digitsOf(inp.value).slice(0, 5);
        if (inp.value !== d) inp.value = d;
        cells.forEach(function (c, i) { c.innerHTML = d[i] ? '<span class="code__digit">' + d[i] + '</span>' : '<i class="code__dot"></i>'; });
        var ok = d.length === 5;
        btn.hidden = !ok;
        if (ok && !shown) D.toast('Demo — istalgan kod qabul qilinadi', 1800);
        shown = ok;
      }
      function label() { resend.innerHTML = left > 0 ? 'SMS qayta yuborish <b data-timer>0:' + (left < 10 ? '0' : '') + left + '</b> dan keyin' : 'SMS qayta yuborish'; timerEl = D.$('[data-timer]', el); }
      function start() {
        left = 47; label();
        if (tick) clearInterval(tick);
        if (query && query.hold) return;                              /* ?hold=1 freezes the countdown (pixel compare) */
        tick = setInterval(function () { if (left > 0) left--; label(); if (left <= 0) { clearInterval(tick); tick = null; } }, 1000);
      }
      function next() {
        if (digitsOf(inp.value).length !== 5) { D.toast('5 xonali kodni kiriting', 1500); return; }
        D.go('register');
      }
      el._codeStop = function () { if (tick) { clearInterval(tick); tick = null; } };
      inp.addEventListener('input', paint);
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); next(); } });
      D.on(el, 'click', '[data-act="next"]', next);
      D.on(el, 'click', '.code__cells, .code__info p', function () { inp.focus({ preventScroll: true }); });
      D.on(el, 'click', '[data-act="resend"]', function () {
        if (left > 0) { D.toast('Demo — kod 0:' + (left < 10 ? '0' : '') + left + ' dan keyin qayta yuboriladi', 1800); return; }
        D.toast('Demo — kod qayta yuborildi', 1600);
        start();
      });
      start(); paint(); focusSoon(inp);
    },
    unmount: function (el) { if (el._codeStop) el._codeStop(); }
  });

  /* ---------------- register (2:36078): profile form, 393x1062 frame, scrolls ---------------- */
  D.register('register', {
    title: 'Ro’yxatdan o’tish',
    pkg: 'onboarding',
    render: function () {
      var p = D.profile.get();
      return UI.appbar({ back: 'code' }) +
        '<form class="reg" novalidate>' +
        UI.field({ label: 'Ism', required: true, name: 'ism', id: 'reg-ism', value: p.ism === 'Mehmon' ? 'Mehmon' : p.ism, autocomplete: 'off' }) +
        UI.field({ label: 'Familiya', name: 'familiya', id: 'reg-familiya', value: p.familiya }) +
        '<div class="reg__work">' +
        UI.select({ label: 'Ish joyi', required: true, name: 'work', id: 'reg-work', options: D.data.workplaces, placeholder: 'Ish joyi' }) +
        '<ul class="reg__bullets">' +
        '<li>ish joyingizda ovqatlanish vaqt va kuchingizni tejaydi.</li>' +
        '<li>Ish joyidagi ko\'plab taomlarni o\'z ichiga olgan sog\'lom menyu mahsulotlarini taklif qiladi.</li>' +
        '<li>Tushlik tanaffusidan ishdagi vazifalarni bajarish, uchrashuvlarda qatnashish yoki hamkasblar bilan hamkorlik qilish uchun foydalanishingiz mumkin, bu esa ish kuni davomida vaqtingizdan unumli foydalanish imkonini beradi.</li>' +
        '</ul></div>' +
        UI.select({ label: 'Ish joyi joylashgan qavat', required: true, name: 'floor', id: 'reg-floor', options: D.data.floors, value: '1-qavat' }) +
        '<button type="submit" class="btn btn-round reg__next" aria-label="Ro’yxatdan o’tish">' + UI.ico('arrow-right', 32) + '</button>' +
        '</form>';
    },
    mount: function (el) {
      var form = D.$('.reg', el);
      function setErr(input, msg) {
        var f = input.closest('.field'), old = D.$('.field__error', f);
        if (old) old.remove();
        f.classList.toggle('is-invalid', !!msg);
        if (msg) { var s = document.createElement('span'); s.className = 'field__error'; s.textContent = msg; f.appendChild(s); }
      }
      function check() {
        var ism = D.$('#reg-ism', el), work = D.$('#reg-work', el), floor = D.$('#reg-floor', el), bad = null;
        [[ism, !ism.value.trim(), 'Ismingizni kiriting'], [work, !work.value, 'Ish joyini tanlang'], [floor, !floor.value, 'Qavatni tanlang']].forEach(function (c) {
          setErr(c[0], c[1] ? c[2] : '');
          if (c[1] && !bad) bad = c[0];
        });
        return bad;
      }
      D.on(el, 'input', '.reg .input', function (e, inp) { if (inp.closest('.field').classList.contains('is-invalid')) setErr(inp, ''); });
      D.on(el, 'change', '.reg select', function (e, sel) { setErr(sel, ''); });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var bad = check();
        if (bad) { try { bad.focus({ preventScroll: false }); } catch (x) { /* ignore */ } D.toast('Majburiy maydonlarni to’ldiring', 1600); return; }
        D.profile.set({
          ism: D.$('#reg-ism', el).value.trim(), familiya: D.$('#reg-familiya', el).value.trim(),
          workplace: D.$('#reg-work', el).value, floor: D.$('#reg-floor', el).value, phone: D.store.get('regPhone', NO_PHONE)
        });
        D.store.set('registered', true);
        D.toast('Demo — ro’yxatdan o’tdingiz', 1600);
        D.go('home');
      });
      focusSoon(D.$('#reg-ism', el));
    }
  });
})();
