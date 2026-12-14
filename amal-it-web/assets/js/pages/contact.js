/* contact.js - page script of contact.html (builder: package "company"). Runs after layout.js.
 * The page is the shared contact block: UI.mountContactBlock renders the panel and wires UI.initForm
 * (required + e-mail format validation, error text under the field, "Demo" confirmation after a valid submit; nothing is sent).
 * The 4 social icons are Demo-toast buttons, address / phone / e-mail are plain text (decision 5 in .work/PLAN.md). */
(function () {
  'use strict';
  UI.mountContactBlock('#contact', { id: 'cf' });
})();
