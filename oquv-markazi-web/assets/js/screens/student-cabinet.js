/* screens/student-cabinet.js - package "student-cabinet": the student's own courses.
 *   student/my-courses                   Mening kurslarim            [frame 2:79293]  3 course cards
 *   student/my-courses/:id               course hub (4 cards)        [frames 2:66458 start, 2:80642 loaded, 2:66550 notice, 2:66649 application]
 *   student/my-courses/:id/:part         lesson player               [frames 2:81006 alifbo, 2:81127 module-1, 2:81238 homework]
 *                                        :part = alifbo | homework | module-1 .. module-15
 * Own files only: this file, screens/student-cabinet.css, assets/img/student-cabinet/.
 *
 * State (DEMO.store, keys prefixed "cabinet."): loaded {id:{card:1}} (cards started with "Hozir boshlash"), finished {id:1} (course finished ->
 * "Ishga kirish uchun" opens the application instead of the notice), progress {"id/part": n} (unlocked lessons), grammarDel {id:[topic ids]}.
 * Hooks: hub ?state=loaded draws all four cards loaded, ?job=1 opens "Ishga kirish uchun" at once (mobile menu item "Ishga kirish uchun Jonli chat"). */
(function (w, d) {
  'use strict';
  var D = w.DEMO, U = w.UI, DD = D.data, esc = D.esc;
  var IMG = 'assets/img/student-cabinet/';
  var ROOT = 'student/my-courses';

  /* the one icon the shared set does not have (video pause) */
  if (!D.icons.pause) D.icons.pause = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M7 5H10.5V19H7V5ZM13.5 5H17V19H13.5V5Z" fill="currentColor"/></svg>';

  /* ---------------- mock data ---------------- */
  var HW_ROWS = ['1-modul. 36-40 dars vazifalari', '1-modul. 31-35 dars vazifalari', '1-modul. 26-30 dars vazifalari', '1-modul. 21-25 dars vazifalari',
    '1-modul. 16-20 dars vazifalari', '1-modul. 11-15 dars vazifalari', '1-modul. 2-dars vazifasi', '1-modul. 1-dars vazifasi'];
  var GRAMMAR = [[1, 'Alphabet va Talaffuz'], [2, 'Parts of Speech'], [3, 'Articles'], [4, 'Simple Tenses (Oddiy zamonlar)'], [5, 'Subject-Verb Agreement'], [6, 'Plural and Singular Nouns']];
  var LESSONS = ['Alphabet va Talaffuz', 'Parts of Speech', 'Articles', 'Simple Tenses (Oddiy zamonlar)', 'Subject-Verb Agreement', 'Plural and Singular Nouns',
    'Pronouns Types', 'Continuous Tenses', 'Countable and Uncountable Nouns', 'Possessive Forms'];
  var LESSON_TIME = '14:04', LESSON_SEC = 14 * 60 + 4, SIM_SEC = 8;       // the simulated playback of one lesson lasts 8 s
  var CARDS = [['alifbo', 'Alifbo', 'hub-alifbo.png'], ['video', 'Video darslar', 'hub-video.png'], ['homework', 'Uyga vazifa', 'hub-homework.png'], ['grammar', 'Gramatika', 'hub-grammar.png']];

  /* ---------------- helpers ---------------- */
  function route(r) { return ' href="#/' + esc(r) + '" data-go="' + esc(r) + '"'; }
  function sget(k, def) { return D.store.get('cabinet.' + k, def); }
  function sset(k, v) { return D.store.set('cabinet.' + k, v); }
  function isFinished(id) { return !!(sget('finished', {})[id]); }
  function setFinished(id) { var m = sget('finished', {}); m[id] = 1; sset('finished', m); }
  function isLoaded(id, key) { return !!((sget('loaded', {})[id] || {})[key]); }
  function setLoaded(id, key) { var m = sget('loaded', {}); (m[id] = m[id] || {})[key] = 1; sset('loaded', m); }
  function courseOf(id) { return DD.course(id); }
  function demoNote(text) { return '<p class="s-demo">' + esc(text) + '</p>'; }

  /* course title block (hub + player): title, description, meta; the hub adds the "Ishga kirish uchun" button */
  function head(c, o) {
    o = o || {};
    var title = o.link ? '<a class="s-head__link"' + route(ROOT + '/' + c.id) + '>' + esc(c.title) + '</a>' : esc(c.title);
    return '<section class="s-head"><h1 class="s-head__title">' + title + '</h1><p class="s-head__desc">' + esc(c.descStudent) + '</p>' +
      '<div class="course-meta"><span>' + U.icon('user', 20) + esc(c.studentsMine) + '</span><span>' + U.icon('star', 20) + esc(c.rating) + '</span>' +
      (o.level === false ? '' : '<span>' + U.icon('level', 20) + esc(c.level) + '</span>') + '</div>' +
      (o.job ? '<button type="button" class="btn btn--primary s-head__job" data-act="job">Ishga kirish uchun</button>' : '') + '</section>';
  }

  /* ============================== 1. student/my-courses ============================== */
  D.register(ROOT, {
    title: 'Mening kurslarim',
    pkg: 'student-cabinet',
    className: 's-screen',
    render: function () {
      var list = DD.myCourses.map(function (id) { return courseOf(id); });
      return U.studentLayout('<h1 class="h-page">Mening kurslarim</h1>' +
        U.courseGrid(list, { cols: 3, size: 'lg', students: DD.courses[0].studentsMine, desc: DD.courses[0].descStudent, go: function (c) { return ROOT + '/' + c.id; } }) +
        demoNote('Demo · namunaviy ma’lumotlar'), { active: 'my-courses' });
    }
  });

  /* ============================== 2. course hub ============================== */
  function startHtml(key, art, title) {
    return '<div class="s-start"><img class="s-start__art" src="' + IMG + art + '" alt="" width="120" height="120">' +
      '<button type="button" class="btn btn--primary s-start__btn" data-act="start" data-card="' + key + '" aria-label="' + esc(title) + ': Hozir boshlash">' + U.icon('plus', 24) + 'Hozir boshlash</button></div>';
  }
  function linkList(id, part, cls) {
    return '<ul class="s-list ' + cls + '">' + HW_ROWS.map(function (t) {
      return '<li><a class="s-row"' + route(ROOT + '/' + id + '/' + part) + '><span class="s-dot">' + U.icon('play-fill', 24, '#fff') + '</span><span class="s-row__t">' + esc(t) + '</span></a></li>';
    }).join('') + '</ul>';
  }
  function moduleList(id) {
    return '<div class="s-modules" role="list" aria-label="Modullar">' + DD.modules.map(function (m, i) {
      var n = i + 1;
      return '<a class="s-mod" role="listitem"' + route(ROOT + '/' + id + '/module-' + n) + '><span class="s-mod__t">' + esc(m) + '</span><span class="s-mod__meta">' +
        '<span>' + U.icon('clock', 24) + '9h 10m of total content</span>' + (n >= 6 ? '<span>' + U.icon('book-open', 24) + '77 Lectures</span>' : '') + '</span></a>';
    }).join('') + '</div>';
  }
  function grammarList(id) {
    var del = sget('grammarDel', {})[id] || [];
    var rows = GRAMMAR.filter(function (g) { return del.indexOf(g[0]) < 0; });
    if (!rows.length) return '<div class="s-empty"><p>Barcha mavzular o’chirildi</p><button type="button" class="btn btn--outline" data-act="grammar-restore">Qayta tiklash</button></div>';
    return '<ul class="s-list s-list--grammar">' + rows.map(function (g) {
      return '<li class="s-grow" data-gid="' + g[0] + '"><button type="button" class="s-grow__main" data-act="topic" data-title="' + esc(g[1]) + '"><span class="s-dot s-dot--file">' + U.icon('file', 16, '#fff') + '</span><span class="s-row__t">' + esc(g[1]) + '</span></button>' +
        '<span class="s-grow__acts"><button type="button" data-act="topic-edit" aria-label="Tahrirlash: ' + esc(g[1]) + '">' + U.icon('pencil', 24) + '</button>' +
        '<button type="button" data-act="topic-del" aria-label="O’chirish: ' + esc(g[1]) + '">' + U.icon('trash', 24) + '</button></span></li>';
    }).join('') + '</ul>';
  }
  function cardBody(id, key, loaded) {
    var def = CARDS.filter(function (c) { return c[0] === key; })[0];
    if (!loaded) return startHtml(key, def[2], def[1]);
    if (key === 'alifbo') return linkList(id, 'alifbo', 's-list--alifbo');
    if (key === 'homework') return linkList(id, 'homework', 's-list--homework');
    if (key === 'video') return moduleList(id);
    return grammarList(id);
  }
  function hubCard(id, def, loaded) {
    return '<section class="s-card' + (loaded ? ' is-loaded' : '') + '" data-card="' + def[0] + '"><h2 class="s-card__title">' + esc(def[1]) + '</h2><div class="s-card__body">' + cardBody(id, def[0], loaded) + '</div></section>';
  }

  /* modal "Siz hali kursni tugatmagansiz" (frame 2:66550) - desktop modal / mobile card of the same content; the pill under the card is the demo shortcut */
  function openNotice(id) {
    var body = '<div class="s-notice__in"><img class="s-notice__art" src="' + IMG + 'art-unfinished.png" alt="" width="500" height="375"><h2 class="s-notice__title">Siz hali kursni tugatmagansiz</h2></div>' +
      '<div class="ui-modal-actions"><button type="button" class="btn btn--primary btn--lg btn--block" data-act="ok">Tushunarli</button></div>';
    var L = U.modal({ body: body, x: false, className: 's-notice' });
    L.el.setAttribute('aria-label', 'Siz hali kursni tugatmagansiz');
    L.root.insertAdjacentHTML('beforeend', '<button type="button" class="s-demo-pill" data-act="finish-demo">Demo: kursni tugatilgan deb belgilash</button>');
    D.on(L.root, 'click', '[data-act="ok"]', function () { L.close(); });
    D.on(L.root, 'click', '[data-act="finish-demo"]', function () { setFinished(id); L.close(); D.toast('Demo — kurs tugatilgan deb belgilandi'); openApply(id); });
    return L;
  }

  /* modal "Jonli chat uchun ariza qoldirish" (frame 2:66649); <= 900 px: full page (frame 2:85413) with the button "Arizani yuborish" */
  function openApply(id) {
    var mobile = U.isMobile();
    var body = '<form class="form s-apply' + (mobile ? ' form--page' : '') + '" novalidate>' +
      U.field({ label: 'Tugallangan modul', name: 'module', type: 'select', options: DD.modules }) +
      U.field({ label: 'Chat vaqti', name: 'time', type: 'select', options: DD.chatTimes }) +
      '<button type="submit" class="btn btn--primary btn--lg btn--block">' + (mobile ? 'Arizani yuborish' : 'Yuborish') + '</button></form>';
    var L = mobile ? U.page({ title: 'Jonli chat uchun ariza qoldirish', body: body }) : U.modal({ title: 'Jonli chat uchun ariza qoldirish', body: body, x: false, className: 's-apply-modal' });
    var form = D.$('form', L.el);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!U.validate(form, { module: U.rules.required('Tanlang'), time: U.rules.required('Tanlang') })) return;
      L.close(); D.toast('Demo — ariza yuborildi'); openZoom(id);
    });
    return L;
  }

  /* answer to the application: the zoom link (placeholder text) - modal on desktop, page "Jonli chat" (frame 2:85444) on mobile */
  function openZoom(id) {
    var box = '<div class="zoom-box"><button type="button" class="zoom-link" data-demo>' + esc(DD.zoomLink) + '</button>' +
      '<p class="zoom-card">Zoom Video (' + esc(DD.zoomLink) + ')<br>Join our Cloud HD Video Meeting</p></div>';
    if (U.isMobile()) {
      var P = U.page({ title: 'Jonli chat', body: box + '<div class="fp-actions"><button type="button" class="btn btn--primary btn--lg btn--block" data-act="again">Jonli chat uchun so’rovnoma yuborish</button></div>' });
      D.on(P.el, 'click', '[data-act="again"]', function () { P.close(); openApply(id); });
      return P;
    }
    return U.modal({ title: 'Jonli chat', size: 'sm', body: '<p class="s-zoom-note">Arizangiz qabul qilindi. Jonli chat havolasi:</p>' + box + '<div class="ui-modal-actions"><button type="button" class="btn btn--primary btn--lg btn--block" data-close>Yopish</button></div>' });
  }

  function jobFlow(id) { if (isFinished(id)) openApply(id); else openNotice(id); }

  D.register(ROOT + '/:id', {
    title: 'English tili kursi',
    pkg: 'student-cabinet',
    className: 's-screen',
    sample: ROOT + '/1',
    render: function (params, query) {
      var c = courseOf(params.id), all = query && query.state === 'loaded';
      var cards = CARDS.map(function (def) { return hubCard(c.id, def, all || isLoaded(c.id, def[0])); }).join('');
      return U.studentLayout(head(c, { job: true }) + '<div class="s-hub">' + cards + '</div>' + demoNote('Demo · namunaviy ma’lumotlar'), { active: 'my-courses', home: true });
    },
    mount: function (el, params, query) {
      var id = courseOf(params.id).id;
      function fill(key) {
        var c = D.$('.s-card[data-card="' + key + '"]', el);
        if (!c) return;
        D.$('.s-card__body', c).innerHTML = cardBody(id, key, true);
        c.classList.add('is-loaded');
      }
      D.on(el, 'click', '[data-act="job"]', function () { jobFlow(id); });
      D.on(el, 'click', '[data-act="start"]', function (e, t) {
        var key = t.getAttribute('data-card');
        setLoaded(id, key); fill(key);
      });
      D.on(el, 'click', '[data-act="topic"]', function (e, t) { D.toast('Demo — “' + t.getAttribute('data-title') + '” mavzusi namunaviy'); });
      D.on(el, 'click', '[data-act="topic-edit"]', function () { D.toast('Demo — mavzuni tahrirlash namunaviy'); });
      D.on(el, 'click', '[data-act="topic-del"]', function (e, t) {
        var li = t.closest('.s-grow'), gid = +li.getAttribute('data-gid');
        var m = sget('grammarDel', {}); (m[id] = m[id] || []).push(gid); sset('grammarDel', m);
        fill('grammar'); D.toast('Demo — mavzu o’chirildi');
      });
      D.on(el, 'click', '[data-act="grammar-restore"]', function () {
        var m = sget('grammarDel', {}); delete m[id]; sset('grammarDel', m);
        fill('grammar'); D.toast('Demo — mavzular qayta tiklandi');
      });
      if (query && query.job) setTimeout(function () { jobFlow(id); }, 0);
    }
  });

  /* ============================== 3. lesson player ============================== */
  function parsePart(part) {
    var m = /^module-(\d{1,2})$/.exec(part || '');
    if (part === 'homework') return { kind: 'homework', key: 'homework', title: 'Uyga vazifa' };
    if (m && +m[1] >= 1 && +m[1] <= DD.modules.length) return { kind: 'module', n: +m[1], key: 'module-' + m[1], title: m[1] + '-modul' };
    return { kind: 'alifbo', key: 'alifbo', title: 'Alifbo' };
  }
  function nextOf(P) {
    if (P.kind === 'module' && P.n >= DD.modules.length) return { finish: true, label: 'Kursni tugatish' };
    var n = P.kind === 'module' ? P.n + 1 : 2;
    return { to: 'module-' + n, label: n + '-modulga o’tish' };
  }
  function fmt(sec) { sec = Math.round(sec); var m = Math.floor(sec / 60), s = sec % 60; return m + ':' + (s < 10 ? '0' : '') + s; }
  function lessonRows(S) {
    return LESSONS.map(function (name, i) {
      var sel = i === S.sel, lock = i >= S.unlocked, done = i < S.unlocked - 1;
      var st = sel ? 'sel' : lock ? 'lock' : done ? 'done' : 'cur';
      var icon = lock ? U.icon('lock', 24) : (done && !sel) ? U.icon('check-circle-green', 24) : U.icon('play-fill', 24);
      return '<li><button type="button" class="s-lesson is-' + st + '" data-i="' + i + '"' + (sel ? ' aria-current="true"' : '') + '>' + icon +
        '<span class="s-lesson__t">' + esc(name) + '</span><span class="s-lesson__time">' + LESSON_TIME + '</span></button></li>';
    }).join('');
  }
  function unlockedOf(key) { return Math.max(1, Math.min(LESSONS.length, sget('progress', {})[key] || 1)); }

  D.register(ROOT + '/:id/:part', {
    title: 'Alifbo',
    pkg: 'student-cabinet',
    className: 's-screen',
    sample: ROOT + '/1/alifbo',
    render: function (params) {
      var c = courseOf(params.id), P = parsePart(params.part), nx = nextOf(P), mod = P.kind === 'module';
      var unlocked = unlockedOf(c.id + '/' + P.key), S = { sel: unlocked - 1, unlocked: unlocked };
      var body = head(c, { link: true, level: !mod }) +
        '<div class="s-player' + (mod ? ' s-player--module' : '') + '">' + (mod ? '<h2 class="s-player__h">Darslar</h2>' : '') +
        '<div class="s-player__row"><aside class="s-lessons"><h2 class="s-lessons__title">' + esc(P.title) + '</h2><ul class="s-lessons__list">' + lessonRows(S) + '</ul></aside>' +
        '<div class="s-video"><img class="s-video__img" src="' + IMG + 'poster.jpg" alt="">' +
        '<button type="button" class="s-video__play" data-act="toggle" aria-label="Videoni ishga tushirish">' + U.icon('play-fill', 32, '#fff') + '</button>' +
        '<div class="s-video__bar" hidden><span class="s-video__time">0:00</span><span class="s-video__track"><i class="s-video__fill"></i></span><span class="s-video__dur">' + LESSON_TIME + '</span><span class="s-video__demo">Demo</span></div></div></div>' +
        '<div class="s-player__next"><button type="button" class="btn btn--primary s-next" data-act="next">' + esc(nx.label) + U.icon('chevron-right', 20) + '</button></div>' +
        demoNote('Demo · namunaviy video va ma’lumotlar') + '</div>';
      return U.studentLayout(body, { active: 'my-courses', home: true });
    },
    mount: function (el, params) {
      var c = courseOf(params.id), P = parsePart(params.part), nx = nextOf(P), key = c.id + '/' + P.key;
      var S = { unlocked: unlockedOf(key), pos: 0, playing: false, started: false };
      S.sel = S.unlocked - 1;
      var timer = null;
      var list = D.$('.s-lessons__list', el), btn = D.$('.s-video__play', el), bar = D.$('.s-video__bar', el);
      var fill = D.$('.s-video__fill', el), tm = D.$('.s-video__time', el);

      function stop() { if (timer) { clearInterval(timer); timer = null; } }
      el.__stop = stop;
      function paintRows() { list.innerHTML = lessonRows(S); }
      function paintVideo() {
        btn.innerHTML = U.icon(S.playing ? 'pause' : 'play-fill', 32, '#fff');
        btn.setAttribute('aria-label', S.playing ? 'Pauza' : 'Videoni ishga tushirish');
        bar.hidden = !S.started;
        fill.style.width = Math.round(S.pos * 100) + '%';
        tm.textContent = fmt(S.pos * LESSON_SEC);
      }
      function endLesson() {
        stop(); S.playing = false; S.started = false; S.pos = 0;
        if (S.sel === S.unlocked - 1 && S.unlocked < LESSONS.length) {
          S.unlocked++; S.sel = S.unlocked - 1;
          var p = sget('progress', {}); p[key] = S.unlocked; sset('progress', p);
          D.toast('Demo — dars tugadi, keyingi dars ochildi');
        } else if (S.sel === LESSONS.length - 1) D.toast('Demo — darslar tugadi: «' + nx.label + '»');
        else D.toast('Demo — dars tugadi');
        paintRows(); paintVideo();
      }
      function tick() {
        if (!el.isConnected) { stop(); return; }
        S.pos = Math.min(1, S.pos + 0.25 / SIM_SEC);
        paintVideo();
        if (S.pos >= 1) endLesson();
      }
      function toggle() {
        if (S.playing) { S.playing = false; stop(); }
        else { S.playing = true; S.started = true; if (S.pos >= 1) S.pos = 0; stop(); timer = setInterval(tick, 250); }
        paintVideo();
      }

      D.on(el, 'click', '[data-act="toggle"]', toggle);
      D.on(el, 'click', '.s-video__img', toggle);
      D.on(el, 'click', '.s-lesson', function (e, t) {
        var i = +t.getAttribute('data-i');
        if (i >= S.unlocked) { D.toast('Demo — avval oldingi darsni tugating'); return; }
        if (i === S.sel) { toggle(); return; }
        stop(); S.sel = i; S.pos = 0; S.playing = false; S.started = false; paintRows(); paintVideo();
      });
      D.on(el, 'click', '[data-act="next"]', function () {
        stop();
        if (nx.finish) { setFinished(c.id); D.toast('Demo — kurs tugatildi'); D.go(ROOT + '/' + c.id); return; }
        D.go(ROOT + '/' + c.id + '/' + nx.to);
      });
      paintVideo();
    },
    unmount: function (el) { if (el && el.__stop) el.__stop(); }
  });
})(window, document);
