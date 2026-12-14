/* screens/start.js - package "start" (auth forms)
 * routes: login, verification, forgot-verification, sign-up, forgot-password
 *
 * REFERENCE SCREEN = login (built by the foundation; the other four routes of this package are added below it by the package builder).
 * Pattern to copy for every screen:
 *   - ONE class prefix per screen: .s-login (css in assets/css/screens/start.css); shared look comes from UI.* helpers + components.css classes
 *   - render(params, query) returns an HTML STRING built from UI.* helpers (never put a user value into HTML without D.esc)
 *   - mount(el) wires the behaviour (UI.wire(el) once, then screen-specific handlers); unmount(el) clears timers
 *   - navigation = data-go links (UI.go / UI.button({go})) so the static link check sees every edge; the click handler lives in core.js
 *   - icons come from DEMO.icon / UI.icon(name, size, color); images from assets/img/...; shared data from DEMO.data
 */
(function (w, d) {
  'use strict';
  var D = w.DEMO;
  var UI = w.UI;

  /* ---------------- login ---------------- */
  function renderLogin(params, query) {
    /* "?error=1" shows the validation-error look of the Figma frame (red 2px outline on the phone field);
     * the same state appears after "Log in" with an empty phone. Any non-empty phone is accepted. */
    var err = !!(query && query.error);
    var phone = UI.field({
      id: 's-login-phone', name: 'phone', type: 'tel', icon: 'circle', placeholder: 'Telefon raqam', ui: true,
      inputmode: 'tel', autocomplete: 'tel', error: err, cls: 's-login__phone',
      hint: 'Bu raqamga tasdiqlash uchun SMS-xabar yuboriladi.'
    });
    var pass = UI.field({                       /* the frame draws no eye icon; UI.passwordField() adds one when a design needs it */
      id: 's-login-pass', name: 'password', type: 'password', autocomplete: 'current-password', placeholder: 'Parol',
      hint: 'Parolda kamida bitta katta harf, bitta raqam, bitta belgi bo‘lishi kerak.',
      after: '<a class="field__link"' + UI.go('forgot-password') + '>Forgot password?</a>'
    });
    return '<div class="s-login">' +
      '<div class="s-login__head"><h1 class="s-login__title">Hush Kelibsiz!</h1><p class="s-login__sub">Telefon raqamingizni kiriting!</p></div>' +
      '<form class="s-login__form" id="s-login-form" novalidate>' +
        '<div class="s-login__group">' + phone + '</div>' +
        '<div class="s-login__group">' + pass + '</div>' +
      '</form>' +
      '<div class="s-login__cta">' +
        UI.button({ label: 'Log in', block: true, go: 'verification', id: 's-login-submit' }) +
        UI.button({ label: 'OneID orqali kirish', kind: 'text', block: true, toast: true }) +
        '<p class="s-login__demo">Demo: istalgan telefon raqam qabul qilinadi</p>' +
      '</div>' +
    '</div>';
  }

  function mountLogin(el) {
    UI.wire(el);
    var phone = el.querySelector('#s-login-phone');
    var box = phone.parentNode;
    var submit = el.querySelector('#s-login-submit');
    function setError(on) { box.classList.toggle('input--error', on); }
    phone.addEventListener('input', function () { if (phone.value.trim()) setError(false); });
    /* empty phone -> error look and stay; otherwise core.js follows data-go="verification" */
    submit.addEventListener('click', function (e) {
      if (!phone.value.trim()) { e.preventDefault(); e.stopPropagation(); setError(true); phone.focus(); }
    });
    el.querySelector('#s-login-form').addEventListener('submit', function (e) { e.preventDefault(); submit.click(); });
  }

  D.register('login', { title: 'Hush Kelibsiz!', pkg: 'start', render: renderLogin, mount: mountLogin });
})(window, document);
