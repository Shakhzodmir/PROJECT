/* screens/start.js - package "start": Launch and sign-up: iPhone home screen, splash, phone / code / profile steps
 * Routes: device-home, splash, signup, signup-code, signup-profile
 * Owner: the "start" builder (see .work/BUILD_NOTES.md). Register every screen with DEMO.register(route, {...}) - contract at the top of router.js.
 * Shared helpers: window.UI (assets/js/ui.js), shared mock data: DEMO.data (assets/js/data.js), icons: DEMO.icon('name').
 *
 * `signup` below is the FOUNDATION REFERENCE SCREEN: it shows the intended pattern (layout:'fixed' + title block + field + CTA pinned above the
 * in-page numpad, aria-disabled CTA, numpad controller destroyed in unmount).  Keep it as the first screen in this file; add the others after it.
 */
(function () {
  'use strict';
  var D = window.DEMO, UI = window.UI;

  /* ---------- signup (1:26514): step 1/3, phone number ---------- */
  var suPad = null;
  function suCta(ok) {                                   /* the CTA is grey + aria-disabled until 9 digits are typed; a click on it explains why */
    return UI.btn({ label: 'Send me the code', id: 'su-cta', disabled: !ok, go: ok ? 'signup-code' : undefined, toast: ok ? undefined : 'Enter your 9-digit phone number' });
  }
  D.register('signup', {
    title: 'Sign up - phone',
    pkg: 'start',
    layout: 'fixed',
    render: function () {
      var digits = D.data.getPhone();
      return '<div class="scroll su-main">' +
          UI.titleBlock({ title: 'Enter you phone\nnumber ☎️', sub: 'We will send an OTP verification to you.' }) +
          '<div class="su-field">' + UI.phoneInput({ id: 'su-phone', value: digits, placeholder: 'Phone number' }) + '</div>' +
        '</div>' +
        '<div class="su-cta">' + suCta(digits.length === 9) + '</div>' +
        UI.numpad();
    },
    mount: function (el) {
      var field = el.querySelector('#su-phone');
      var cta = el.querySelector('#su-cta');
      function onChange(val) {
        UI.phoneSet(field, val);
        D.data.setPhone(val);
        if (val.length === 9) {
          cta.removeAttribute('aria-disabled'); cta.removeAttribute('data-toast'); cta.setAttribute('data-go', 'signup-code');
        } else {
          cta.setAttribute('aria-disabled', 'true'); cta.removeAttribute('data-go'); cta.setAttribute('data-toast', 'Enter your 9-digit phone number');
        }
      }
      suPad = UI.numpadMount(el, { max: 9, value: D.data.getPhone(), onChange: onChange });
    },
    unmount: function () { if (suPad) { suPad.destroy(); suPad = null; } }
  });
})();
