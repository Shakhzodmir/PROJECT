/* layout.js - renders the shared header and footer into #site-header / #site-footer on every page (foundation-owned, builders do not edit it).
 *  - the active menu item comes from body[data-page] (service-web -> Xizmatlarimiz, news-article -> Yangiliklar: DEMO.data.sectionOf)
 *  - every link to the page you are on gets aria-current="page" (logo on index, footer service links, the CTA on contact ...)
 *  - body[data-header="overlay"] -> the header floats over the first section (home hero: the hero paints its own background behind it)
 *  - below 1100 px the menu is a hamburger drop-down (button.nav-toggle: open / close, Esc, click outside, resize back to desktop)
 * Needs: routes.js, core.js, icons-data.js, data.js, ui.js (in this order). */
(function (w, d) {
  'use strict';
  var D = w.DEMO, UI = w.UI, data = D.data, esc = D.esc;
  if (D.theme && D.theme.init) D.theme.init();            /* single light theme: only keeps <html data-theme="light"> */

  var page = d.body.getAttribute('data-page') || '';
  var section = data.sectionOf[page] || page;
  var overlay = d.body.getAttribute('data-header') === 'overlay';

  function logo(light) {
    return '<a class="logo' + (light ? ' logo--light' : '') + '" href="index.html" aria-label="' + esc(data.company.name) + '">' +
      '<img class="logo__img" src="assets/img/common/logo-' + (light ? 'light' : 'navy') + '.png" width="48" height="48" alt="">' +
      '<span class="logo__text">' + esc(data.company.name) + '</span></a>';
  }

  function headerHtml() {
    var items = data.nav.map(function (n) {
      return '<li><a class="site-nav__link" href="' + esc(n.href) + '" data-section="' + esc(n.section) + '">' + esc(n.label) + '</a></li>';
    }).join('');
    return '<header class="site-header' + (overlay ? ' site-header--overlay' : '') + '">' +
      '<div class="site-header__inner container">' + logo(false) +
      '<button type="button" class="nav-toggle" aria-expanded="false" aria-controls="site-bar" aria-label="Menyu">' +
        D.icon('menu', { cls: 'icon-open' }) + D.icon('close', { cls: 'icon-close' }) + '</button>' +
      '<div class="site-header__bar" id="site-bar">' +
        '<nav class="site-nav" aria-label="Asosiy menyu"><ul class="site-nav__list">' + items + '</ul></nav>' +
        '<button type="button" class="lang" data-demo aria-label="Til"><span>' + esc(data.language.label) + '</span>' +
          '<img class="lang__flag" src="assets/img/common/flag-uz.png" width="32" height="32" alt=""></button>' +
        UI.button({ label: data.cta.label, href: data.cta.href }) +
      '</div></div></header>';
  }

  function footerHtml() {
    var f = data.footer, c = data.company;
    function links(list, href) {
      return '<ul class="site-footer__list">' + list.map(function (a) {
        return '<li><a class="site-footer__link" href="' + esc(href || a.href) + '">' + esc(a.label || a.title) + '</a></li>';
      }).join('') + '</ul>';
    }
    function col(title, body) { return '<section class="site-footer__col"><h2 class="site-footer__title">' + esc(title) + '</h2>' + body + '</section>'; }
    var contact = '<div class="site-footer__rows">' +
      '<div class="site-footer__row">' + D.icon('phone-in-talk') + '<span>' + esc(c.phone) + '</span></div>' +
      '<div class="site-footer__row">' + D.icon('language') + '<span>' + esc(c.website) + '</span></div>' +
      UI.socials({ variant: 'footer' }) + '</div>';
    return '<footer class="site-footer"><div class="site-footer__inner container">' +
      '<div class="site-footer__cols">' +
        col(f.titles.services, links(f.services)) +
        col(f.titles.advantages, links(data.advantages, f.advantagesHref)) +
        col(f.titles.contact, contact) +
      '</div>' +
      '<div class="site-footer__bottom">' + logo(true) + '<p class="site-footer__copy">' + esc(c.copyright) + '</p></div>' +
      '</div><p class="site-footer__demo">' + esc(c.demoNote) + '</p></footer>';
  }

  var headEl = d.getElementById('site-header'), footEl = d.getElementById('site-footer');
  if (headEl) headEl.innerHTML = headerHtml();
  if (footEl) footEl.innerHTML = footerHtml();

  /* ---- current page marks ---- */
  D.$$('.site-nav__link', headEl).forEach(function (a) { if (a.getAttribute('data-section') === section) a.setAttribute('aria-current', 'page'); });
  [headEl, footEl].forEach(function (root) {
    if (!root) return;
    D.$$('a[href]', root).forEach(function (a) {
      var h = a.getAttribute('href');
      if (h.indexOf('#') === -1 && h === page + '.html') a.setAttribute('aria-current', 'page');
    });
  });
  if (overlay && headEl) headEl.classList.add('is-overlay');

  /* ---- hamburger menu ---- */
  var header = headEl && headEl.querySelector('.site-header'), toggle = header && header.querySelector('.nav-toggle');
  if (toggle) {
    var setOpen = function (open) {
      header.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Menyuni yopish' : 'Menyu');
    };
    toggle.addEventListener('click', function () { setOpen(!header.classList.contains('is-open')); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && header.classList.contains('is-open')) { setOpen(false); toggle.focus(); } });
    d.addEventListener('click', function (e) { if (header.classList.contains('is-open') && !header.contains(e.target)) setOpen(false); });
    if (w.matchMedia) {
      var mq = w.matchMedia('(min-width: 1100px)');
      var onMq = function (e) { if (e.matches) setOpen(false); };
      if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
    }
  }
})(window, document);
