/* screens/account.js - package "account": Favourites, my products, profile, help center
 * Routes: favourites, my-products, profile, help-center   (css prefix ac-, see assets/css/screens/account.css)
 *   favourites    tab-bar root (Istaklar). Rows = UI.productRow(kind "fav"); the heart removes its row, "Istaklarni tozalash" clears the
 *                 list and shows the empty state. Row -> product/:id.
 *   my-products   back arrow -> profile, tab bar Profil. Rows with the three-dot button: popup "O'chirish" (deletes the row, the last one
 *                 shows the empty state) / "O'zgartirish" (-> edit-listing?id=<id>, the contract of screens/product.js).
 *   profile       tab-bar root (Profil). Name dialog, language sheet, logout sheet; the "dark mode" row is the app theme switch (DEMO.theme).
 *   help-center   back arrow -> profile, tab bar Profil. Tabs FAQ / Biz bog'lanish; FAQ = accordion (one item open at a time), contact
 *                 rows = demo toast (no external links).
 * State links (review links, screenshots, audits; the same states open by tapping, see the report):
 *   #/favourites?empty=1   #/my-products?open=menu   #/my-products?empty=1   #/profile?open=name|lang|logout   #/help-center?tab=contact
 * Contract: see the top of router.js and .work/BUILD_NOTES.md. */
(function () {
  'use strict';
  var D = window.DEMO, U = window.UI, S = D.store, esc = D.esc, A = '’';

  /* own icon: the 16 px trash can of the row popup (the shared "trash" is a 24 px glyph with a 1 px stroke = too thin at 16 px) */
  D.icons['ac-trash'] = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.5"><rect x="4.5" y="5.1" width="15" height="18" rx="1"/><rect x="2.25" y="2.1" width="19.5" height="3" rx="0.5" stroke-linejoin="round"/><path d="M9 0.9H15M12 9V19.5M15.75 9V19.5M8.25 9V19.5" stroke-linecap="round"/></svg>';

  /* ---------- helpers ---------- */
  function flag(query, key) { return !!(query && query[key] !== undefined && query[key] !== '0' && query[key] !== 'false'); }
  /* listeners on document are removed again in unmount */
  function track(el, target, type, fn, capture) {
    target.addEventListener(type, fn, !!capture);
    (el.__acOff = el.__acOff || []).push(function () { target.removeEventListener(type, fn, !!capture); });
  }
  function untrack(el) { (el.__acOff || []).forEach(function (off) { off(); }); el.__acOff = []; }
  /* "Ism Familiya" -> {first, last} */
  function names() {
    var n = String((U.user() || {}).name || '').trim(), i = n.indexOf(' ');
    return i < 0 ? { first: n, last: '' } : { first: n.slice(0, i), last: n.slice(i + 1).trim() };
  }
  /* .list-row of a .group: round icon + bold label + chevron  (o: icon, label, go | toast | act, danger) */
  function listRow(o) {
    var at = (o.go ? ' data-go="' + esc(o.go) + '"' : '') + (o.toast !== undefined ? ' data-toast="' + esc(o.toast) + '"' : '') + (o.act ? ' data-act="' + o.act + '"' : '');
    return '<button type="button" class="list-row' + (o.danger ? ' list-row--danger' : '') + '"' + at + '><span class="list-row__main"><span class="list-row__icon">' + U.icon(o.icon, 16) + '</span>' +
      '<span class="list-row__label">' + esc(o.label) + '</span></span><span class="list-row__chev">' + U.icon('chevron-right', '8x13') + '</span></button>';
  }

  /* =====================================================================================================================
   *  favourites
   * ===================================================================================================================== */
  function favListHtml() {
    return '<div class="ac-fav"><div class="ac-list">' + U.favourites().map(function (p) { return U.productRow(p, { kind: 'fav' }); }).join('') + '</div>' +
      '<div class="ac-fav__cta">' + U.button({ label: 'Istaklarni tozalash', cls: 'btn--lg btn--soft btn--block ac-clear', attrs: 'data-act="clear"' }) + '</div></div>';
  }
  function favEmptyHtml() {
    return '<div class="ac-fav ac-fav--empty"><div class="ac-nofav">' +
      U.empty({ html: '<span class="ac-nofav__ic">' + U.icon('heart-tab', 44) + '</span>', title: 'Istaklar ro' + A + 'yxati bo' + A + 'sh', text: 'Yoqqan mahsulotlarni yurakcha belgisi bilan saqlab qo' + A + 'ying.' }) +
      U.button({ label: 'Bosh sahifaga o' + A + 'tish', cls: 'btn--primary', go: 'home' }) + '</div></div>';
  }

  D.register('favourites', {
    title: 'Istaklar',
    pkg: 'account',
    root: true,
    layout: 'fixed',
    render: function (params, query) {
      var empty = flag(query, 'empty') || !U.favourites().length;
      return U.appbar({ title: 'Istaklar', root: true }) + '<div class="scroll">' + (empty ? favEmptyHtml() : favListHtml()) + '</div>' + U.tabbar('favourites');
    },
    mount: function (el) {
      var box = el.querySelector('.scroll');
      function refresh() { box.innerHTML = U.favourites().length ? favListHtml() : favEmptyHtml(); }
      /* the heart of a row was switched off (UI.favBtn already updated the store): the row goes, the last one leaves the empty state */
      track(el, document, 'demo:fav', function (e) {
        if (e.detail.on) return;
        var row = el.querySelector('.prow[data-id="' + e.detail.id + '"]');
        if (row) row.remove();
        if (!U.favourites().length) refresh();
      });
      D.on(el, 'click', '[data-act="clear"]', function () {
        S.set('favourites', []);
        refresh();
        D.toast('Istaklar tozalandi');
      });
    },
    unmount: untrack
  });

  /* =====================================================================================================================
   *  my-products
   * ===================================================================================================================== */
  /* one popup for all rows, a sibling of the rows (a tap inside a row would open the product); the edit link is in the DOM from the start */
  function popHtml() {
    return '<div class="ac-pop" role="menu" hidden>' +
      '<button type="button" class="ac-pop__item" role="menuitem" data-act="delete">' + U.icon('ac-trash', 16) + '<span>O' + A + 'chirish</span></button>' +
      '<button type="button" class="ac-pop__item ac-pop__item--edit" role="menuitem" data-act="edit" data-go="edit-listing">' + U.icon('edit', 16) + '<span>O' + A + 'zgartirish</span></button></div>';
  }
  function mineHtml() {
    return '<div class="ac-mine"><div class="ac-list ac-list--tight">' + U.mine().map(function (p) { return U.productRow(p, { kind: 'menu' }); }).join('') + '</div>' + popHtml() + '</div>';
  }
  function mineEmptyHtml() {
    return '<div class="ac-none"><img class="ac-none__art" src="assets/img/account/empty.png" alt="" width="393" height="314">' +
      '<div class="ac-none__text"><h2 class="ac-none__title">Mahsulot mavjud emas</h2>' +
      '<p class="ac-none__lead">Kechirasiz, siz kiritgan mahsulot mavjud emas, iltimos mahsulot qo' + A + 'shishimgizni maslahat beramiz</p></div></div>';
  }

  D.register('my-products', {
    title: 'Mahsulotlar',
    pkg: 'account',
    layout: 'fixed',
    render: function (params, query) {
      var empty = flag(query, 'empty') || !U.mine().length;
      return U.appbar({ back: 'profile', title: 'Mahsulotlar' }) + '<div class="scroll">' + (empty ? mineEmptyHtml() : mineHtml()) + '</div>' + U.tabbar('profile');
    },
    mount: function (el, params, query) {
      var box = el.querySelector('.scroll');
      function pop() { return el.querySelector('.ac-pop'); }
      function closePop() { var p = pop(); if (p) { p.hidden = true; p.removeAttribute('data-for'); } }
      function openPop(row, id) {
        var p = pop();
        if (!p || !row) return;
        p.style.left = Math.max(0, row.offsetLeft + row.offsetWidth - 150) + 'px';     /* design: 195 px from the row's left edge = 30 px from its right edge */
        p.style.top = (row.offsetTop - 9) + 'px';
        p.setAttribute('data-for', id);
        p.querySelector('[data-act="edit"]').setAttribute('data-go', 'edit-listing?id=' + id);
        p.hidden = false;
      }
      /* a tap outside of the open popup only closes it (capture phase: the tap does not reach the row below it) */
      track(el, document, 'click', function (e) {
        var p = pop();
        if (!p || p.hidden || !e.target.closest || e.target.closest('.ac-pop')) return;
        var btn = e.target.closest('[data-menu]');
        var same = btn && btn.getAttribute('data-menu') === p.getAttribute('data-for');
        closePop();
        if (!btn || same) { e.stopPropagation(); e.preventDefault(); }
      }, true);
      track(el, document, 'keydown', function (e) { if (e.key === 'Escape') closePop(); });
      el.addEventListener('click', function (e) {
        var m = e.target.closest('[data-menu]');
        if (m) { e.stopPropagation(); openPop(m.closest('.prow'), m.getAttribute('data-menu')); return; }      /* the row itself opens the product */
        var del = e.target.closest('[data-act="delete"]');
        if (!del) return;
        var p = pop(), id = p.getAttribute('data-for'), row = el.querySelector('.prow[data-id="' + id + '"]');
        closePop();
        U.removeMine(id);
        if (row) row.remove();
        D.toast('Mahsulot o' + A + 'chirildi');
        if (!U.mine().length) box.innerHTML = mineEmptyHtml();
      });
      if (query && query.open === 'menu') { var first = el.querySelector('.prow'); if (first) openPop(first, first.getAttribute('data-id')); }
    },
    unmount: untrack
  });

  /* =====================================================================================================================
   *  profile
   * ===================================================================================================================== */
  function logoutHtml() {
    return '<div class="ac-out"><h2 class="ac-out__title">Chiqish</h2><p class="ac-out__text">Tizimdan chiqishni xohlayotganingizga<br>aminmisiz?</p>' +
      '<div class="ac-out__btns">' + U.button({ label: 'Orqaga', cls: 'btn--soft btn--20', attrs: 'data-close' }) +
      U.button({ label: 'Ha, chiqish', cls: 'btn--danger btn--20', go: 'signup-phone', attrs: 'data-act="logout"' }) + '</div></div>';
  }
  function langHtml(sel) {
    var rows = D.data.languages.map(function (l, i) {
      var on = l.key === sel;
      return (i ? '<div class="ac-lang__div"></div>' : '') +
        '<button type="button" class="ac-lang__row" role="radio" aria-checked="' + on + '"' + (on ? ' aria-current="true"' : '') + ' data-lang="' + esc(l.key) + '">' +
        '<span class="ac-lang__main"><span class="ac-lang__radio">' + U.icon(on ? 'radio-on' : 'radio-off', 20) + '</span><span>' + esc(l.label) + '</span></span>' +
        '<img class="ac-lang__flag" src="' + esc(l.flag) + '" alt="" width="50" height="33"></button>';
    }).join('');
    return '<div class="ac-lang"><h2 class="sheet__title">Tilni tanlang</h2><div class="ac-lang__list" role="radiogroup" aria-label="Tilni tanlang">' + rows + '</div>' +
      U.button({ label: 'Davom etish', cls: 'btn--primary btn--block btn--20', attrs: 'data-act="lang-ok"' }) + '</div>';
  }

  function openName(el) {
    var n = names();
    function fld(key, label, val) {
      return '<div class="field"><label class="field__label" for="ac-' + key + '">' + label + '</label>' +
        '<input class="input ac-input" id="ac-' + key + '" name="' + key + '" autocomplete="off" value="' + esc(val) + '"><div class="field__error" hidden>Maydonni to' + A + 'ldiring</div></div>';
    }
    var m = D.modal('<form class="ac-dlg" novalidate><h2 class="ac-dlg__title">Ismni o\'zgartirish</h2>' +
      '<div class="ac-dlg__fields">' + fld('first', 'Ism', n.first) + fld('last', 'Familiya', n.last) + '</div>' +
      '<button type="submit" class="btn btn--primary btn--block btn--20">Saqlash</button></form>', { className: 'ac-layer' });
    var form = m.el.querySelector('form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, v = {};
      ['first', 'last'].forEach(function (k) {
        var inp = form.elements[k], bad = !inp.value.trim();
        v[k] = inp.value.trim();
        inp.classList.toggle('is-error', bad);
        inp.parentNode.querySelector('.field__error').hidden = !bad;
        if (bad) ok = false;
      });
      if (!ok) return;
      var u = U.user(), full = v.first + ' ' + v.last;
      S.set('user', { name: full, phone: u.phone });
      var nm = el.querySelector('.ac-card__name');
      if (nm) nm.textContent = full;
      m.close();
      D.toast('Ism saqlandi');
    });
    return m;
  }
  function openLang() {
    var s = U.sheet(langHtml(S.get('lang', D.data.defaults.lang)), { className: 'ac-layer' });
    s.el.addEventListener('click', function (e) {
      var row = e.target.closest('[data-lang]');
      if (row) {                                                                   /* radio list: one language is selected */
        D.$$('[data-lang]', s.el).forEach(function (r) {
          var on = r === row;
          r.setAttribute('aria-checked', on);
          if (on) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current');
          r.querySelector('.ac-lang__radio').innerHTML = U.icon(on ? 'radio-on' : 'radio-off', 20);
        });
        return;
      }
      if (e.target.closest('[data-act="lang-ok"]')) {
        var sel = s.el.querySelector('[aria-checked="true"]').getAttribute('data-lang');
        s.close();
        if (sel === 'uz') S.set('lang', 'uz'); else D.toast('Demo — bu til hali tayyor emas');      /* only the Latin Uzbek UI is built */
      }
    });
    return s;
  }
  function openLogout() {
    var s = U.sheet(logoutHtml(), { className: 'ac-layer' });
    s.el.addEventListener('click', function (e) {
      if (e.target.closest('[data-act="logout"]')) { S.del('user'); S.del('signup'); }      /* the button's data-go then opens the sign-up */
    });
    return s;
  }

  D.register('profile', {
    title: 'Profil sozlamalari',
    pkg: 'account',
    root: true,
    layout: 'fixed',
    render: function () {
      var u = U.user();
      return U.appbar({ title: 'Profil sozlamalari', root: true }) +
        '<div class="scroll"><div class="ac-prof">' +
          '<section class="ac-card"><div class="avatar"><img src="assets/img/shared/avatar.jpg" alt="">' +
            '<button type="button" class="avatar__badge" data-demo aria-label="Rasmni almashtirish">' + U.icon('camera', '16x13') + '</button></div>' +
            '<div class="ac-card__info"><div class="ac-card__name">' + esc(u.name) + '</div><button type="button" class="ac-card__link" data-act="name">Ismni o\'zgartirish</button></div></section>' +
          '<div class="group ac-g1">' +
            listRow({ icon: 'calendar-tick', label: 'Mahsulotlar', go: 'my-products' }) +
            listRow({ icon: 'info-circle', label: 'Yordam markazi', go: 'help-center' }) + '</div>' +
          '<div class="group ac-g2">' +
            listRow({ icon: 'globe', label: 'Ilova tili', act: 'lang' }) +
            '<div class="list-row list-row--tall" data-act="theme-row"><span class="list-row__main"><span class="list-row__icon">' + U.icon('moon', 16) + '</span><span class="list-row__label">dark mode</span></span>' +
              U.switchBtn({ theme: true, label: 'dark mode' }) + '</div>' +
            listRow({ icon: 'logout', label: 'Chiqish', act: 'logout-open', danger: true }) + '</div>' +
        '</div></div>' + U.tabbar('profile') +
        '<div class="ac-src" hidden>' + logoutHtml() + '</div>';       /* the logout sheet markup, kept (hidden) in the screen: it holds the designer-less edge profile -> signup-phone */
    },
    mount: function (el, params, query) {
      D.on(el, 'click', '[data-act="name"]', function () { openName(el); });
      D.on(el, 'click', '[data-act="lang"]', function () { openLang(); });
      D.on(el, 'click', '[data-act="logout-open"]', function () { openLogout(); });
      D.on(el, 'click', '[data-act="theme-row"]', function (e) { if (!e.target.closest('.switch')) D.theme.toggle(); });     /* the designer's click hint: the whole row flips the colour set */
      var open = query && query.open;
      if (open === 'name') openName(el); else if (open === 'lang') openLang(); else if (open === 'logout') openLogout();
    }
  });

  /* =====================================================================================================================
   *  help-center
   * ===================================================================================================================== */
  function faqHtml() {
    return D.data.faq.map(function (f, i) { return U.acc({ title: f.q, body: f.a, open: i === 0 }); }).join('');
  }
  function contactHtml() {
    return '<div class="group">' +
      listRow({ icon: 'telegram', label: 'Telegram bot', toast: 'Demo — Telegram bot: ' + D.data.contact.telegram }) +
      listRow({ icon: 'call-calling', label: 'Telefon', toast: 'Demo — Telefon: ' + D.data.contact.phone }) + '</div>';
  }

  D.register('help-center', {
    title: 'Yordam markazi',
    pkg: 'account',
    layout: 'fixed',
    render: function (params, query) {
      var contact = query && query.tab === 'contact';
      return U.appbar({ back: 'profile', title: 'Yordam markazi' }) +
        '<div class="scroll"><div class="ac-help">' +
          U.tabs([{ key: 'faq', label: 'FAQ' }, { key: 'contact', label: 'Biz bilan bog' + A + 'lanish' }], contact ? 'contact' : 'faq', 'help') +
          '<div class="ac-faq" data-pane="faq"' + (contact ? ' hidden' : '') + '>' + faqHtml() + '</div>' +
          '<div class="ac-contact" data-pane="contact"' + (contact ? '' : ' hidden') + '>' + contactHtml() + '</div>' +
        '</div></div>' + U.tabbar('profile');
    },
    mount: function (el) {
      var tabs = D.$$('.tabs__item', el);
      function mark(key) {                                                    /* the selected tab is "current": a tap on it is no dead click */
        tabs.forEach(function (t) { if (t.getAttribute('data-tab') === key) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
      }
      mark(el.querySelector('.tabs__item[aria-selected="true"]').getAttribute('data-tab'));
      el.addEventListener('tabchange', function (e) {
        mark(e.detail.key);
        D.$$('[data-pane]', el).forEach(function (p) { p.hidden = p.getAttribute('data-pane') !== e.detail.key; });
      });
      /* one FAQ item open at a time: capture phase = before the shared handler toggles the tapped item */
      el.addEventListener('click', function (e) {
        var head = e.target.closest ? e.target.closest('.acc__head') : null;
        if (!head) return;
        D.$$('.acc.is-open', el).forEach(function (a) {
          if (a === head.parentNode) return;
          a.classList.remove('is-open');
          a.querySelector('.acc__head').setAttribute('aria-expanded', 'false');
        });
      }, true);
    }
  });
})();
