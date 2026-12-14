/* services.js - REFERENCE SCREEN (foundation). Pattern for every page script: data from DEMO.data, markup from UI.*, mounted into a placeholder of the html.
 * Only "Veb saytlar" is a link (service-web.html); the other 3 cards are Demo-toast buttons (decision 2 in .work/PLAN.md). */
(function () {
  'use strict';
  UI.mount('#service-grid', UI.serviceCards(DEMO.data.services));
})();
