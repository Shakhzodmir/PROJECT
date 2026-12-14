/* signup package - routes: signup-phone, signup-sms, signup-profile.   Screen prefix: su-
 * Flow: onboarding -> signup-phone -> signup-sms -> signup-profile -> success modal (2.5 s or a tap) -> home.   Back arrows go one step back.
 * Store keys written here: "signup" {phone:'+998xxxxxxxxx'} (step 1), "user" {name, phone} (step 3: shown on the profile screen).
 * Demo rules: any 9-digit number is accepted; any 4-digit code passes except 0000 (red "Parol mos kelmaydi" state); any name + surname finish the sign-up.
 * Review / screenshot links (a state without typing):  #/signup-phone?phone=XXXXXXXXX   #/signup-sms?code=NNNN[&error=1][&phone=XXXXXXXXX]
 *                                                      #/signup-profile?name=..&surname=..[&modal=1]   (+ ?theme=dark on any of them). */
(function () {
  'use strict';
  var D = window.DEMO, U = window.UI, A = '’';
  var CTA = 'Ro' + A + 'yhatdan o' + A + 'tish';
  var WRONG_CODE = '0000';        /* the one code the demo rejects */
  var COUNTDOWN = 47;             /* seconds until "SMS qayta yuborish" becomes a button (design shows 0:47) */
  var hintShown = false;

  /* own icon: the filled "info-circle" of the error pill (source file: assets/icons/signup-info-bold.svg); currentColor -> coloured with --danger in the css */
  D.icons['signup-info-bold'] = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.99984 1.6665C5.40817 1.6665 1.6665 5.40817 1.6665 9.99984C1.6665 14.5915 5.40817 18.3332 9.99984 18.3332C14.5915 18.3332 18.3332 14.5915 18.3332 9.99984C18.3332 5.40817 14.5915 1.6665 9.99984 1.6665ZM9.37484 6.6665C9.37484 6.32484 9.65817 6.0415 9.99984 6.0415C10.3415 6.0415 10.6248 6.32484 10.6248 6.6665V10.8332C10.6248 11.1748 10.3415 11.4582 9.99984 11.4582C9.65817 11.4582 9.37484 11.1748 9.37484 10.8332V6.6665ZM10.7665 13.6498C10.7248 13.7582 10.6665 13.8415 10.5915 13.9248C10.5082 13.9998 10.4165 14.0582 10.3165 14.0998C10.2165 14.1415 10.1082 14.1665 9.99984 14.1665C9.8915 14.1665 9.78317 14.1415 9.68317 14.0998C9.58317 14.0582 9.4915 13.9998 9.40817 13.9248C9.33317 13.8415 9.27484 13.7582 9.23317 13.6498C9.1915 13.5498 9.1665 13.4415 9.1665 13.3332C9.1665 13.2248 9.1915 13.1165 9.23317 13.0165C9.27484 12.9165 9.33317 12.8248 9.40817 12.7415C9.4915 12.6665 9.58317 12.6082 9.68317 12.5665C9.88317 12.4832 10.1165 12.4832 10.3165 12.5665C10.4165 12.6082 10.5082 12.6665 10.5915 12.7415C10.6665 12.8248 10.7248 12.9165 10.7665 13.0165C10.8082 13.1165 10.8332 13.2248 10.8332 13.3332C10.8332 13.4415 10.8082 13.5498 10.7665 13.6498Z" fill="currentColor"/></svg>';

  /* ---- navigation helpers ----
   * The back arrows carry data-go="<previous step>" (so every link of the flow is visible to link checkers) but behave like a real back button:
   * when the previous screen really is the target the router goes back (slide-back, no history growth); after a deep link it goes to the target instead of the splash. */
  var nav = { cur: null, prev: null };
  document.addEventListener('demo:route', function (e) { nav.prev = nav.cur; nav.cur = e.detail.path; });
  function backTo(route) { if (nav.prev === route) D.back(); else D.go(route, { replace: true }); }
  function wireBack(el) { D.on(el, 'click', '.appbar [data-go]', function (e, t) { e.stopPropagation(); backTo(t.getAttribute('data-go')); }); }
  function focusLater(input) { if (!navigator.webdriver) input.focus({ preventScroll: true }); }   /* never steal focus under audits / screenshots */

  /* ---- phone number of step 1 (placeholder digits until the user typed one) ---- */
  function digits9(v) { return String(v || '').replace(/\D/g, '').slice(-9); }
  function savedDigits() { var s = D.store.get('signup', null); return s && s.phone ? digits9(s.phone) : ''; }
  function phoneLabel(query) {                                    /* "+998 90 000 00 00" typed on step 1, else the "+998 00 000 00 00" placeholder of data.js */
    var dg = digits9(query && query.phone) || savedDigits();
    return dg.length === 9 ? '+998 ' + U.formatPhone(dg) : D.data.user.phone;
  }

  /* ================= signup-phone: phone number -> CTA is disabled until 9 digits are typed, then goes to signup-sms ================= */
  D.register('signup-phone', {
    title: CTA,
    pkg: 'signup',
    layout: 'fixed',
    render: function () {
      return U.appbar({ back: 'onboarding' }) +
        '<div class="scroll"><div class="su-page">' +
          '<div class="su-head"><h1 class="h1">' + CTA + '</h1><p class="su-hint">Ro' + A + 'yhatdan o' + A + 'tish uchun telefon raqamingizni kiriting!</p></div>' +
          '<label class="input input--lg"><span class="input__prefix">+998</span><input type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="12" aria-label="Telefon raqam"></label>' +
          '<div class="su-cta">' + U.button({ label: CTA, cls: 'btn--lg btn--block', go: 'signup-sms', disabled: true }) + '</div>' +
        '</div></div>';
    },
    mount: function (el, params, query) {
      var input = el.querySelector('input'), cta = el.querySelector('.su-cta .btn');
      wireBack(el);
      if (query && query.phone) input.value = query.phone;                         /* #/signup-phone?phone=900000000 prefills the field (review links, screenshots) */
      else if (nav.cur === 'signup-sms') input.value = savedDigits();              /* back from step 2: the number typed there is still in the field */
      U.bindPhone(input, function (digits, complete) {
        cta.disabled = !complete;
        cta.classList.toggle('btn--primary', complete);
        if (complete) D.store.set('signup', { phone: '+998' + digits });
      });
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !cta.disabled) cta.click(); });
      focusLater(input);
    }
  });

  /* ================= signup-sms: 4-digit code.  One real <input> lies (transparent) over four display boxes: typing, deleting, pasting and the
   * SMS autofill of the phone all work like in one field.  States: empty / typed (CTA green, last box highlighted) / wrong code (0000: red boxes + pill). ================= */
  D.register('signup-sms', {
    title: 'SMS kod',
    pkg: 'signup',
    layout: 'fixed',
    render: function (params, query) {
      var boxes = '';
      for (var i = 0; i < 4; i++) boxes += '<span class="su-otp__box" aria-hidden="true"></span>';
      return U.appbar({ back: 'signup-phone' }) +
        '<div class="scroll"><div class="su-page">' +
          '<div class="su-head"><h1 class="h1">' + CTA + '</h1><p class="su-hint">' + D.esc(phoneLabel(query)) + ' raqamiga SMS kod yuborildi</p></div>' +
          '<div class="su-otp">' +
            '<div class="su-otp__row">' + boxes + '<input class="su-otp__input" type="text" inputmode="numeric" autocomplete="one-time-code" aria-label="SMS kod"></div>' +
            '<div class="su-otp__error" role="alert" hidden>' + U.icon('signup-info-bold', 20) + '<span>Parol mos kelmaydi</span></div>' +
          '</div>' +
          '<p class="su-resend">SMS qayta yuborish <span class="su-resend__time">0:47</span> dan keyin</p>' +
          '<div class="su-cta">' + U.button({ label: CTA, cls: 'btn--lg btn--block', go: 'signup-profile', disabled: true }) + '</div>' +
        '</div></div>';
    },
    mount: function (el, params, query) {
      var otp = el.querySelector('.su-otp'), row = el.querySelector('.su-otp__row'), input = el.querySelector('.su-otp__input'),
          boxes = D.$$('.su-otp__box', el), err = el.querySelector('.su-otp__error'), resend = el.querySelector('.su-resend'), cta = el.querySelector('.su-cta .btn');
      var left = COUNTDOWN;
      wireBack(el);

      /* boxes + CTA follow the input */
      function paint() {
        var v = input.value, n = v.length, bad = otp.classList.contains('is-error'), focused = document.activeElement === input;
        boxes.forEach(function (b, i) {
          b.textContent = v.charAt(i);
          b.classList.toggle('is-active', !bad && ((focused && i === Math.min(n, 3)) || (n === 4 && i === 3)));   /* the box that takes the next digit; the last one stays lit when the code is complete */
        });
        cta.disabled = n < 4;
        cta.classList.toggle('btn--primary', n === 4);
      }
      function setError(on) { otp.classList.toggle('is-error', on); err.hidden = !on; paint(); }
      function shake() { row.classList.remove('is-shake'); void row.offsetWidth; row.classList.add('is-shake'); }
      input.addEventListener('input', function () {
        input.value = input.value.replace(/\D/g, '').slice(0, 4);
        if (otp.classList.contains('is-error')) setError(false); else paint();   /* editing the code clears the red state */
      });
      input.addEventListener('focus', paint);
      input.addEventListener('blur', paint);
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !cta.disabled) cta.click(); });
      /* the CTA carries data-go="signup-profile" (core.js navigates); the wrong code stops that click and shows the error instead */
      D.on(el, 'click', '.su-cta .btn', function (e) {
        if (input.value === WRONG_CODE) { e.stopPropagation(); setError(true); shake(); }
      });

      /* review links: ?code=5211 fills the boxes, &error=1 shows the wrong-code state */
      if (query && query.code) input.value = String(query.code).replace(/\D/g, '').slice(0, 4);
      paint();
      if (query && query.error && input.value.length === 4) setError(true);

      /* resend countdown 0:47 -> 0:00, then a real "SMS qayta yuborish" button (Demo toast, restarts the countdown).
       * UI.after never schedules under webdriver (audits and shots see the static 0:47) and drops the chain when the route changes. */
      function timeText(s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
      function paintResend() { resend.innerHTML = 'SMS qayta yuborish <span class="su-resend__time">' + timeText(left) + '</span> dan keyin'; }
      function tick() {
        left -= 1;
        if (left > 0) { paintResend(); U.after(1000, tick); }
        else resend.innerHTML = '<button type="button" class="su-resend__btn">SMS qayta yuborish</button>';
      }
      function startCountdown() { left = COUNTDOWN; paintResend(); U.after(1000, tick); }
      D.on(el, 'click', '.su-resend__btn', function () { D.toast('Demo — SMS kod qayta yuborildi'); startCountdown(); });
      startCountdown();

      if (!navigator.webdriver && !hintShown) { hintShown = true; D.toast('Demo: istalgan 4 ta raqam o' + A + 'tadi, 0000 — xato kod', 3600); }
      focusLater(input);
    }
  });

  /* ================= signup-profile: name + surname -> CTA green -> success modal "Tabriklaymiz" -> home ================= */
  D.register('signup-profile', {
    title: "Profilingizni to'ldiring",
    pkg: 'signup',
    layout: 'fixed',
    render: function () {
      return U.appbar({ back: 'signup-sms' }) +
        '<div class="scroll"><div class="su-page su-page--profile">' +
          '<h1 class="h1 su-title">Profilingizni to\'ldiring</h1>' +
          '<div class="su-fields">' +
            U.field({ label: 'Ism', for: 'su-first', html: U.input({ id: 'su-first', placeholder: 'Ism', maxlength: 40 }) }) +
            U.field({ label: 'Familiya', for: 'su-last', html: U.input({ id: 'su-last', placeholder: 'Familiya', maxlength: 40 }) }) +
          '</div>' +
          /* data-go="home" is the final target of the flow (visible to link checkers); the click is taken over below: it opens the success modal first */
          '<div class="su-cta">' + U.button({ label: CTA, cls: 'btn--lg btn--block', go: 'home', disabled: true }) + '</div>' +
        '</div></div>';
    },
    mount: function (el, params, query) {
      var first = el.querySelector('#su-first'), last = el.querySelector('#su-last'), cta = el.querySelector('.su-cta .btn');
      wireBack(el);
      first.setAttribute('autocapitalize', 'words'); first.setAttribute('enterkeyhint', 'next');
      last.setAttribute('autocapitalize', 'words'); last.setAttribute('enterkeyhint', 'done');
      function valid() { return first.value.trim() !== '' && last.value.trim() !== ''; }
      function sync() { var ok = valid(); cta.disabled = !ok; cta.classList.toggle('btn--primary', ok); }
      function submit() {
        if (!valid()) return;
        D.store.set('user', { name: first.value.trim() + ' ' + last.value.trim(), phone: phoneLabel() });   /* both keys: U.user() replaces the whole default object */
        var m = U.successModal({ title: 'Tabriklaymiz', text: 'Sizning hisobingiz foydalanishga tayyor. Siz bir necha soniya ichida Bosh sahifaga yo\'naltirilasiz', go: 'home' });
        m.root.classList.add('su-modal');                          /* scope for the css overrides of this modal */
      }
      first.addEventListener('input', sync);
      last.addEventListener('input', sync);
      first.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); last.focus(); } });
      last.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); if (valid()) submit(); } });
      D.on(el, 'click', '.su-cta .btn', function (e) { e.stopPropagation(); submit(); });

      /* review links: ?name=..&surname=.. fills the fields, &modal=1 opens the success modal */
      if (query && query.name) first.value = String(query.name).slice(0, 40);
      if (query && query.surname) last.value = String(query.surname).slice(0, 40);
      sync();
      if (query && query.modal) submit();
      focusLater(first);
    }
  });
})();
