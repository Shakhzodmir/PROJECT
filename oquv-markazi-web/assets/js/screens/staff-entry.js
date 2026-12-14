/* screens/staff-entry.js - package "staff-entry": Staff login + teacher panel (simplest staff-shell screens)
 *   staff-login                 Tizimga kirish (xodimlar)  [frame 2:83719]   one login for director / admin / teacher (demo rule below)
 *   teacher/live-chat           Jonli chat nazorati        [frame 2:68975]   pending requests; "Qabul qilish" -> link modal [2:69028] -> card moves to the history
 *   teacher/live-chat-history   Jonli chat tarixi          [frame 2:69123]   accepted requests (gray, inactive buttons)
 *
 * Shared pieces come from ui.js (authLayout, field, validate, staffLayout, modal, session): the sidebar, the user chip popover, the logout confirm and the
 * mobile menu of the teacher area are the foundation's and are NOT rebuilt here.
 * Mock data: placeholder people only (content policy) - the design repeats a real-looking person.
 * State: DEMO.store key "staffentry.chat" = { accepted: [ { id, link } ] } (newest first); absent = the design's seed (3 pending, 5 in the history),
 * "Reset demo data" on #/__screens clears it.
 * Own files only: this file, screens/staff-entry.css (class prefix .s-login / .s-chat / .s-link). */
(function (w, d) {
  'use strict';
  var D = w.DEMO, U = w.UI, esc = D.esc;
  var KEY = 'staffentry.chat';

  /* ============================== staff-login ============================== */
  /* Demo rule (PLAN note 4): the login text picks the role; ?role=director|admin|teacher prefills it; any other text -> director; any password works. */
  var ROLE_LOGIN = { director: 'direktor', admin: 'admin', teacher: 'oqituvchi' };
  var ROLE_LABEL = { director: 'Direktor', admin: 'Admin', teacher: 'O’qituvchi' };

  function roleOf(login) {
    var s = String(login || '').toLowerCase().replace(/[’'ʻʼ`‘]/g, '').trim();
    if (/^admin/.test(s)) return 'admin';
    if (/(oqituvchi|oqtuvchi|ustoz|teacher)/.test(s)) return 'teacher';
    return 'director';
  }

  /* Demo hint (outside the design area): under the card on desktop (the aside slot), inside the form above the pinned button on phones */
  function hintHtml() {
    return '<span>Demo: login — <b>direktor</b>, <b>admin</b> yoki <b>oqituvchi</b>; parol — istalgan</span>' +
      '<span class="s-login__roles">' + ['director', 'admin', 'teacher'].map(function (r) {
        return '<button type="button" class="chip" data-act="role" data-login="' + ROLE_LOGIN[r] + '">' + ROLE_LABEL[r] + '</button>';
      }).join('') + '</span>' +
      '<a class="link link--sm" href="#/login" data-go="login">Talabalar uchun (demo)</a>';
  }

  function loginForm(query) {
    var pre = query && ROLE_LOGIN[query.role] ? ROLE_LOGIN[query.role] : '';
    return '<form class="auth-form s-login__form" data-form="staff-login" novalidate>' +
      U.field({ label: 'Login', name: 'login', placeholder: 'Login', value: pre, autocomplete: 'username' }) +
      U.field({ label: 'Parol', name: 'password', type: 'password', placeholder: 'Parol', autocomplete: 'current-password' }) +
      '<div class="auth-aside s-login__hint-m">' + hintHtml() + '</div>' +
      '<div class="s-login__actions"><button type="submit" class="btn btn--primary btn--lg btn--block">Tizimga kirish</button></div></form>';
  }

  D.register('staff-login', {
    title: 'Tizimga kirish (xodimlar)',
    pkg: 'staff-entry',
    className: 'page-staff-login',
    render: function (params, query) {
      return U.authLayout({
        cls: 's-stafflogin',
        title: 'TOMU ga xush kelibsiz',          // the frame says "TUMU" (typo, kept as TOMU everywhere else)
        body: loginForm(query),
        aside: hintHtml()
      });
    },
    mount: function (el) {
      var form = D.$('form[data-form="staff-login"]', el);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!U.validate(form, { login: U.rules.required('Loginni kiriting'), password: U.rules.required('Parolni kiriting') })) return;
        var role = roleOf(U.formData(form).login);
        U.session.set(role);                      // demo flag only: labels + where logout goes (no route is guarded)
        D.toast('Demo — ' + ROLE_LABEL[role] + ' paneliga kirildi');
        D.go(D.data.roleRoot[role]);
      });
      D.on(el, 'click', '[data-act="role"]', function (e, t) {   // role chips under the card: fill the login field
        var input = form.elements.login;
        input.value = t.getAttribute('data-login');
        U.fieldError(input.closest('.field'), '');
        form.elements.password.focus();
      });
    }
  });

  /* ============================== teacher: live chat requests ============================== */
  /* placeholder people (the design repeats one name) */
  var REQUESTS = [
    { id: 1, name: 'Demo 1', tg: '@demo_student1', gender: 'Erkak', module: '5-modul', time: '15:00' },
    { id: 2, name: 'Demo 2', tg: '@demo_student2', gender: 'Ayol', module: '3-modul', time: '11:00' },
    { id: 3, name: 'Demo 3', tg: '@demo_student3', gender: 'Erkak', module: '8-modul', time: '19:00' }
  ];
  var HISTORY = [
    { id: 4, name: 'Demo 4', tg: '@demo_student4', gender: 'Erkak', module: '5-modul', time: '15:00' },
    { id: 5, name: 'Demo 5', tg: '@demo_student5', gender: 'Ayol', module: '2-modul', time: '16:00' },
    { id: 6, name: 'Demo 6', tg: '@demo_student6', gender: 'Erkak', module: '10-modul', time: '12:00' },
    { id: 7, name: 'Demo 7', tg: '@demo_student7', gender: 'Ayol', module: '4-modul', time: '17:00' },
    { id: 8, name: 'Demo 8', tg: '@demo_student8', gender: 'Erkak', module: '6-modul', time: '14:00' }
  ];

  function chatState() { var s = D.store.get(KEY, null); return s && s.accepted ? s : { accepted: [] }; }
  function requestById(id) { for (var i = 0; i < REQUESTS.length; i++) if (REQUESTS[i].id === id) return REQUESTS[i]; return null; }
  function pending() {
    var done = chatState().accepted.map(function (a) { return a.id; });
    return REQUESTS.filter(function (r) { return done.indexOf(r.id) < 0; });
  }
  function history() {
    var moved = chatState().accepted.map(function (a) { return requestById(a.id); }).filter(Boolean);
    return moved.concat(HISTORY);
  }

  /* one request card, written once for both pages: mode 'live' = blue "Qabul qilish", 'history' = the same button, gray and inactive */
  function card(r, mode) {
    var rows = [['Ism:', r.name], ['Telegram user:', r.tg], ['Jinsi:', r.gender], ['Tugallangan modul:', r.module], ['Chat vaqti:', r.time]];
    var info = rows.map(function (x) { return '<p class="s-chat-card__row"><span>' + x[0] + '</span> <b>' + esc(x[1]) + '</b></p>'; }).join('');
    var btn = mode === 'history'
      ? '<button type="button" class="btn s-chat-card__btn is-done" aria-disabled="true" data-toast="Bu chat allaqachon qabul qilingan">Qabul qilish</button>'
      : '<button type="button" class="btn btn--primary s-chat-card__btn" data-act="accept" data-id="' + r.id + '">Qabul qilish</button>';
    return '<article class="s-chat-card" data-id="' + r.id + '"><div class="s-chat-card__info">' + info + '</div>' + btn + '</article>';
  }
  function listHtml(mode) {
    var items = mode === 'history' ? history() : pending();
    if (!items.length) {
      return '<div class="s-chat__empty"><p>Hozircha yangi so’rovlar yo’q</p>' +
        '<button type="button" class="link link--sm" data-act="restore">Demo: so’rovlarni qayta tiklash</button></div>';
    }
    return items.map(function (r) { return card(r, mode); }).join('');
  }
  function body(mode) {
    return '<h1 class="s-chat__title">' + (mode === 'history' ? 'Jonli chat tarixi' : 'Jonli chat nazorati') + '</h1>' +
      '<div class="s-chat__list" data-list="' + mode + '">' + listHtml(mode) + '</div>';
  }

  /* modal "Jonli chat uchun link yuborish" (state of teacher/live-chat, frame 2:69028): no X in the design - backdrop click / Esc close it */
  function openLinkModal(id, onSaved) {
    var html = '<form class="s-link" novalidate>' + U.field({ label: 'Chat linkki', name: 'link', placeholder: 'Chat linkki' }) +
      '<button type="submit" class="btn btn--primary btn--lg btn--block">Saqlash</button></form>';
    var L = U.modal({ title: 'Jonli chat uchun link yuborish', body: html, x: false, className: 'ui-modal--link' });
    var form = D.$('form', L.el);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!U.validate(form, { link: U.rules.required('Chat linkini kiriting') })) return;
      var st = chatState();
      st.accepted.unshift({ id: id, link: U.formData(form).link.trim() });     // the link is kept as text only (never rendered as a clickable URL)
      D.store.set(KEY, st);
      L.close();
      onSaved();
      D.toast('Demo — link yuborildi, chat tarixga o’tkazildi');
    });
    var input = form.elements.link;
    setTimeout(function () { if (input && input.focus) input.focus(); }, 60);
    return L;
  }

  function teacherMount(mode) {
    return function (el, params, query) {
      if (!U.session.get()) U.session.set('teacher');            // deep link: show the teacher labels (demo flag, never a guard)
      /* the shell logo links to the role root: on the root page itself it is the "current page" link (same hash, nothing to do) */
      if (mode === 'live') D.$$('.staff-logo, .staff-logo-m', el).forEach(function (a) { if (a.getAttribute('data-go') === 'teacher/live-chat') a.setAttribute('aria-current', 'page'); });
      var list = D.$('.s-chat__list', el);
      function refresh() { list.innerHTML = listHtml(mode); }
      D.on(el, 'click', '[data-act="accept"]', function (e, t) { openLinkModal(parseInt(t.getAttribute('data-id'), 10), refresh); });
      D.on(el, 'click', '[data-act="restore"]', function () { D.store.del(KEY); refresh(); D.toast('Demo — so’rovlar qayta tiklandi'); });
      if (mode === 'live' && query && query.link) {              // ?link=1 opens the modal of the first request (state frame 2:69028)
        var first = pending()[0];
        if (first) openLinkModal(first.id, refresh);
      }
    };
  }

  D.register('teacher/live-chat', {
    title: 'Jonli chat nazorati',
    pkg: 'staff-entry',
    className: 'page-teacher',
    render: function () { return U.staffLayout('teacher', 'live-chat', body('live')); },
    mount: teacherMount('live')
  });
  D.register('teacher/live-chat-history', {
    title: 'Jonli chat tarixi',
    pkg: 'staff-entry',
    className: 'page-teacher',
    render: function () { return U.staffLayout('teacher', 'history', body('history')); },
    mount: teacherMount('history')
  });
})(window, document);
