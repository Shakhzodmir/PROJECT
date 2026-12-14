/* screens/intro.js - package "intro": Splash + onboarding carousel
 * Routes: splash, onboarding.   Screen prefix: in-   (css: assets/css/screens/intro.css)
 *  - splash: logo + loading ring on the page colour; goes to onboarding by itself after 2.5 s (UI.after: never under webdriver, dropped on route change),
 *    a tap skips the wait. It leaves with a "replace" so that the browser Back button never lands on the splash again.
 *  - onboarding: ONE route, a 3-slide carousel. Slides = states (art + title + body); the pager dots and the CTA stay in place.
 *    Move it by: the CTA (slides 1-2: next slide; slide 3: sign-up), a tap on a dot, a swipe / mouse drag, the arrow keys.
 *    Deep links for review / screenshots: #/onboarding?slide=2 (or 3); #/...?theme=dark is handled by ui.js.
 * Contract: see the top of router.js and .work/BUILD_NOTES.md. */
(function () {
  'use strict';
  var D = window.DEMO, U = window.UI, A = '’';
  var IMG = 'assets/img/intro/';

  /* ================= splash ================= */
  D.register('splash', {
    title: '',                                   /* document title = "Daladan" */
    pkg: 'intro',
    render: function () {
      return '<div class="in-splash" role="link" tabindex="0" data-go="onboarding" aria-label="Daladan - davom etish">' +
        '<img class="in-logo" src="' + IMG + 'logo.png" width="300" height="77" alt="Daladan - Dasturxongacha" draggable="false">' +
        '<span class="in-spinner" role="status" aria-label="Yuklanmoqda"></span>' +
        '</div>';
    },
    mount: function (el) {
      function leave() { D.go('onboarding', { replace: true }); }
      D.on(el, 'click', '.in-splash', function (e) { e.stopPropagation(); leave(); });     /* a tap skips the wait (stopPropagation: core.js would push a second history entry) */
      U.after(2500, leave);
    }
  });

  /* ================= onboarding ================= */
  var SLIDES = [
    { img: 'slide-1.png', title: 'Hosil yig' + A + 'ish haqida' },
    { img: 'slide-2.png', title: 'Bozorga sotish minuslari' },
    { img: 'slide-3.png', title: 'Biz bilan soting' }
  ];
  var BODY = 'Poliz ekinlari - oziq-ovqat, yem-xashak va texnika maqsadlarida ekiladigan,';   /* the designer's placeholder sentence, identical on all slides */
  var LABEL = 'Splash Screens';                  /* the CTA label of the design (placeholder left by the designer), kept as drawn */
  var resume = false;                            /* true after the CTA of the last slide led to the sign-up: its back arrow then shows the last slide again */
  var first = 0;                                 /* slide shown at mount (render -> mount of the same screen) */
  /* the flag only survives the hop to the sign-up: any other route (home, "all screens" ...) clears it, so a later visit starts on slide 1 */
  document.addEventListener('demo:route', function (e) { if (e.detail.path !== 'signup-phone') resume = false; });

  function startIndex(query) {
    var q = query ? parseInt(query.slide, 10) : NaN;
    if (q >= 1 && q <= SLIDES.length) { resume = false; return q - 1; }
    if (resume) { resume = false; return SLIDES.length - 1; }
    return 0;
  }
  function slideHtml(s, k) {
    return '<div class="in-slide" role="group" aria-roledescription="slide" aria-label="' + (k + 1) + ' / ' + SLIDES.length + '"' + (k === first ? '' : ' aria-hidden="true"') + '>' +
      '<img class="in-art" src="' + IMG + s.img + '" width="345" height="345" alt="" draggable="false">' +
      '<div class="in-text"><h2 class="in-title">' + D.esc(s.title) + '</h2><p class="in-body">' + D.esc(BODY) + '</p></div></div>';
  }
  function dotHtml(s, k) {
    return '<button type="button" class="in-dot" data-i="' + k + '" aria-label="' + (k + 1) + '-slayd"' + (k === first ? ' aria-current="true"' : '') + '></button>';
  }

  D.register('onboarding', {
    title: 'Onboarding',
    pkg: 'intro',
    render: function (params, query) {
      first = startIndex(query);
      var last = first === SLIDES.length - 1;
      return '<div class="in-onb"><div class="in-page">' +
        '<div class="in-viewport" aria-roledescription="carousel" aria-label="Daladan bilan tanishuv">' +
          '<div class="in-track" style="transform:translateX(' + (-100 * first) + '%)">' + SLIDES.map(slideHtml).join('') + '</div>' +
        '</div>' +
        '<div class="in-bottom">' +
          '<div class="in-dots" role="group" aria-label="Slaydlar">' + SLIDES.map(dotHtml).join('') + '</div>' +
          /* two CTAs with the same label: "next" on slides 1-2, the link to the sign-up on slide 3 (the data-go is in the DOM from the start) */
          U.button({ label: LABEL, cls: 'btn--lg btn--primary btn--block in-next', attrs: last ? 'hidden' : '' }) +
          U.button({ label: LABEL, cls: 'btn--lg btn--primary btn--block in-go', go: 'signup-phone', attrs: last ? '' : 'hidden' }) +
        '</div></div></div>';
    },
    mount: function (el) {
      var vp = el.querySelector('.in-viewport'), track = el.querySelector('.in-track');
      var slides = D.$$('.in-slide', el), dots = D.$$('.in-dot', el);
      var next = el.querySelector('.in-next'), go = el.querySelector('.in-go');
      var n = SLIDES.length, i = first, dx = 0, drag = false, moved = false, sx = 0, sy = 0;

      function set(k) {
        i = Math.max(0, Math.min(n - 1, k));
        track.style.transform = 'translateX(' + (-100 * i) + '%)';
        slides.forEach(function (s, j) { if (j === i) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true'); });
        dots.forEach(function (d, j) { if (j === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
        var last = i === n - 1, had = document.activeElement === next || document.activeElement === go;
        next.hidden = last;
        go.hidden = !last;
        if (had) (last ? go : next).focus({ preventScroll: true });
      }

      D.on(el, 'click', '.in-dot', function (e, t) { set(parseInt(t.getAttribute('data-i'), 10)); });
      next.addEventListener('click', function () { set(i + 1); });
      go.addEventListener('click', function () { resume = true; });              /* core.js then follows data-go="signup-phone" */

      /* arrow keys */
      function onKey(e) {
        if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === 'ArrowRight') set(i + 1); else if (e.key === 'ArrowLeft') set(i - 1);
      }
      document.addEventListener('keydown', onKey);
      el.__inKey = onKey;

      /* swipe / mouse drag (pointer events; touch-action: pan-y keeps the vertical scroll of the page) */
      vp.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        drag = true; moved = false; dx = 0; sx = e.clientX; sy = e.clientY;
      });
      vp.addEventListener('pointermove', function (e) {
        if (!drag) return;
        var mx = e.clientX - sx, my = e.clientY - sy;
        if (!moved) {
          if (Math.abs(mx) < 8) { if (Math.abs(my) > 8) drag = false; return; }
          if (Math.abs(my) > Math.abs(mx)) { drag = false; return; }
          moved = true;
          track.classList.add('is-drag');
          try { vp.setPointerCapture(e.pointerId); } catch (err) { /* not capturable: the drag still works inside the viewport */ }
        }
        dx = ((i === 0 && mx > 0) || (i === n - 1 && mx < 0)) ? mx * 0.25 : mx;      /* rubber band at both ends */
        track.style.transform = 'translateX(calc(' + (-100 * i) + '% + ' + dx + 'px))';
      });
      function endDrag() {
        if (!drag) return;
        drag = false;
        if (!moved) return;
        moved = false;
        track.classList.remove('is-drag');
        var th = Math.min(70, vp.clientWidth * 0.18);
        set(dx < -th ? i + 1 : dx > th ? i - 1 : i);
      }
      vp.addEventListener('pointerup', endDrag);
      vp.addEventListener('pointercancel', endDrag);
    },
    unmount: function (el) {
      if (el.__inKey) document.removeEventListener('keydown', el.__inKey);
    }
  });
})();
