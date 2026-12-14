/* service-web.js - page script of service-web.html (builder: package "services"). Runs after layout.js.
 * Mounts the shared pieces (CTA button, 6 advantage cards from DEMO.data) and renders the 4 developer cards from the list below.
 * Everything else on the page (list, photo, technology tiles) is static html. */
(function () {
  'use strict';

  /* DEMO data - team cards with placeholder names and roles. */
  var DEVS = [
    { name: 'Ism Familiya', role: 'UI/UX dizayner', img: 'assets/img/services/dev-1.jpg' },
    { name: 'Ism Familiya', role: 'Frontend dasturchi', img: 'assets/img/services/dev-2.jpg' },
    { name: 'Ism Familiya', role: 'Backend dasturchi', img: 'assets/img/services/dev-3.jpg' },
    { name: 'Ism Familiya', role: 'Mobil dasturchi', img: 'assets/img/services/dev-4.jpg' }
  ];

  function devCard(p) {
    return '<figure class="sw-dev">' +
      '<img class="sw-dev__img" src="' + UI.esc(p.img) + '" width="293" height="360" alt="">' +
      '<figcaption class="sw-dev__info"><span class="sw-dev__name">' + UI.esc(p.name) + '</span><span class="sw-dev__role">' + UI.esc(p.role) + '</span></figcaption>' +
      '</figure>';
  }

  /* "Buyutma bering" (typo as designed) -> contact page */
  UI.mount('#sw-cta', UI.button({ label: 'Buyutma bering', href: 'contact.html', size: 'lg' }));
  UI.mount('#sw-advantages', UI.advantageCards(DEMO.data.advantages, 3));
  UI.mount('#sw-devs', DEVS.map(devCard).join(''));
})();
