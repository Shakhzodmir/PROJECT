/* screens/staff-courses.js - package "staff-courses": Director + admin course lists (staff root routes)
 *   director/courses  - Kurslar ro’yhati  [frame 2:67498]   read-only list: "Yaqinda qo’shilgan kurslar" (3 cards) + "Barcha kurslar" (tabs + 4-column grid)
 *   admin/courses     - Kurslar ro’yhati  [frame 2:68010]   the same + "Yangi kurs qo’shish" (modal 2:70244) -> the new card is added to "Yaqinda qo’shilgan kurslar" (2:70791)
 *                                                           and to the end of "Barcha kurslar"; a card opens admin/courses/:id/lessons;
 *                                                           ?view=all (Demo strip under the grid) = variant 2:68531 (only "Barcha kurslar")
 * Both pages share one body builder (render(role)). The staff shell (sidebar, user chip, popover, 2-step login/password modals, logout confirm,
 * hamburger menus) is UI.staffLayout - nothing of it is rebuilt here.
 * Store: DEMO.store key "staffcourses.added" = courses added with the modal (shared by both roles; cleared by the Demo strip or "Reset demo data").
 * Own files only: this file, screens/staff-courses.css, assets/img/staff-courses/. */
(function (w, d) {
  'use strict';
  var D = w.DEMO, U = w.UI, DD = D.data, esc = D.esc;
  var IMG = 'assets/img/staff-courses/';
  var KEY = 'staffcourses.added';

  /* ---------- copy (design texts; the three places where the design copy is wrong are marked FIX) ---------- */
  var COPY = {
    page: 'Kurslar ro’yhati',
    recent: 'Yaqinda qo’shilgan kurslar',
    all: 'Barcha kurslar',
    add: 'Yangi kurs qo’shish',
    modal: 'Yangi kurs qo’shish',
    nameLabel: 'Kurs nomi',
    namePh: 'Kurs nomi',                         // FIX: the design placeholder says "Tarif nomi" (copied from the tariff modal)
    banner: 'Banner',
    comment: 'Comment',
    commentPh: 'Write a Comment...',
    save: 'Saqlash',
    empty: 'Bu kategoriyada kurslar topilmadi',
    desc: function (name) { return name + ' qiziquvchilari uchun mo‘ljallangan maxsus onlayn kurs.'; }   // FIX: the new card of frame 2:70791 repeats "Nemis tili ..."
  };
  var TABS = ['All', 'Rus tili', 'English tili', 'Nemis tili', 'Arab tili', 'Xitoy tili'];   // the design order (DEMO.data.categories has English before Rus)

  /* ---------- mock data: the cards of the design (titles, counts, texts come from DEMO.data.course(id); the photos are this package's own) ---------- */
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function base(id, file) { var c = DD.course(id); c.thumb = IMG + file; return c; }
  var RECENT = [base(1, 'course-r1.jpg'), base(2, 'course-r2.jpg'), base(3, 'course-r3.jpg')];
  /* the grid repeats English / Rus tili / Nemis tili / Nemis tili four times; these ids carry exactly those titles in DEMO.data */
  var GRID_IDS = [6, 7, 8, 9, 17, 18, 19, 20, 28, 29, 30, 31, 39, 40, 41, 42];
  var GRID = GRID_IDS.map(function (id, i) { return base(id, 'course-g' + pad(i + 1) + '.jpg'); });

  function loadAdded() { var l = D.store.get(KEY, []); return Array.isArray(l) ? l : []; }
  function saveAdded(list) {
    try { D.store.set(KEY, list); } catch (e) {
      try { D.store.set(KEY, list.map(function (c) { return c.custom ? Object.assign({}, c, { thumb: IMG + 'course-new.jpg', custom: false }) : c; })); } catch (e2) { /* storage full: keep it in memory only */ }
    }
  }
  /* "Arab tili" -> category "Arab tili"; an unknown name only shows in "All" */
  function catOf(name) {
    var first = String(name || '').trim().toLowerCase().split(/\s+/)[0];
    if (!first) return '';
    for (var i = 1; i < TABS.length; i++) if (TABS[i].toLowerCase().split(' ')[0] === first) return TABS[i];
    return '';
  }

  /* ---------- markup ---------- */
  function cardHtml(c, role) {
    var html = U.courseCard(c, role === 'admin' ? { go: function (x) { return 'admin/courses/' + x.id + '/lessons'; } } : {});   // director = read-only (article), admin = link to "Dars joylash"
    return c.added ? html.replace('class="course-card', 'class="course-card is-added') : html;
  }
  function cards(list, role) { return list.map(function (c) { return cardHtml(c, role); }).join(''); }
  function tabs() {
    return '<div class="tabs" role="group" aria-label="Kategoriyalar">' + TABS.map(function (cat) {
      var on = cat === 'All';
      return '<button type="button" class="tab' + (on ? ' is-active" aria-current="true' : '') + '" data-ui="cat" data-cat="' + esc(cat) + '">' + esc(cat) + '</button>';
    }).join('') + '</div>';
  }
  function addButton() {
    return '<button type="button" class="btn btn--primary sfc-add" data-act="add-course" aria-label="' + esc(COPY.add) + '">' + U.icon('plus', 24, '#f5f5f5') + '<span class="sfc-add__text">' + esc(COPY.add) + '</span></button>';
  }
  function head(title, extra, cls) { return '<div class="sfc-head' + (cls ? ' ' + cls : '') + '"><h2 class="sfc-title">' + esc(title) + '</h2>' + (extra || '') + '</div>'; }
  /* Demo strip under the grid (outside the design area): the admin variant of frame 2:68531 and "clear the courses I added" */
  function strip(role, nAdded, allOnly) {
    var chips = '';
    if (role === 'admin') {
      chips += '<button type="button" class="sfc-demo__chip" data-act="view" data-view="full"' + (allOnly ? '' : ' aria-current="true"') + '>Yaqinda qo’shilganlar bilan</button>' +
        '<button type="button" class="sfc-demo__chip" data-act="view" data-view="all"' + (allOnly ? ' aria-current="true"' : '') + '>Faqat «Barcha kurslar»</button>';
    }
    if (nAdded) chips += '<button type="button" class="sfc-demo__chip" data-act="clear-added">Qo’shilgan kurslarni tozalash (' + nAdded + ')</button>';
    return chips ? '<div class="sfc-demo" data-strip><span>Demo · ko‘rinish:</span>' + chips + '</div>' : '<div class="sfc-demo" data-strip hidden></div>';
  }

  function render(role, query) {
    var admin = role === 'admin', added = loadAdded();
    var allOnly = admin && query && query.view === 'all';
    var body = '<div class="sfc-page sfc-page--' + role + (allOnly ? ' is-all-only' : '') + '">' +
      '<h1 class="sr-only">' + esc(COPY.page) + '</h1>' +
      '<section class="course-block sfc-recent">' + head(COPY.recent, admin ? addButton() : '') +
        '<div class="course-grid" data-grid="recent">' + cards(RECENT.concat(added), role) + '</div></section>' +
      '<section class="course-block sfc-all">' + head(COPY.all, admin ? addButton() : '', 'sfc-head--all') + tabs() +
        '<div class="course-grid" data-grid="all">' + cards(GRID.concat(added), role) + '<p class="course-empty" hidden>' + esc(COPY.empty) + '</p></div></section>' +
      strip(role, added.length, allOnly) + '</div>';
    return U.staffLayout(role, 'courses', body, { cls: 'sfc-main' });
  }

  /* ---------- behaviour ---------- */
  function refilter(el) { var on = D.$('.sfc-all .tab.is-active', el); if (on) U.actions.cat(on); }
  function refreshStrip(el, role) {
    var s = D.$('[data-strip]', el), root = D.$('.sfc-page', el);
    if (!s) return;
    var tmp = d.createElement('div'); tmp.innerHTML = strip(role, loadAdded().length, root.classList.contains('is-all-only'));
    s.parentNode.replaceChild(tmp.firstChild, s);
  }
  function setView(el, role, view) {
    var root = D.$('.sfc-page', el); if (!root) return;
    root.classList.toggle('is-all-only', view === 'all');
    D.$$('[data-act="view"]', el).forEach(function (b) { if (b.getAttribute('data-view') === view) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    w.scrollTo(0, 0);
  }

  /* banner: any image -> 510x320 JPEG data URL (kept small so it fits into localStorage) */
  function readBanner(file, done, fail) {
    if (!file || !/^image\//.test(file.type)) { fail('Faqat rasm faylini tanlang'); return; }
    var fr = new FileReader();
    fr.onerror = function () { fail('Faylni o’qib bo’lmadi'); };
    fr.onload = function () {
      var img = new Image();
      img.onerror = function () { fail('Rasmni ochib bo’lmadi'); };
      img.onload = function () {
        var W = 510, H = 320, cv = d.createElement('canvas'), k = Math.max(W / img.width, H / img.height), sw = W / k, sh = H / k;
        cv.width = W; cv.height = H;
        cv.getContext('2d').drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, W, H);
        try { done(cv.toDataURL('image/jpeg', 0.82)); } catch (e) { fail('Rasmni qayta ishlab bo’lmadi'); }
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  function modalBody() {
    var tool = function (cmd, icon, label) { return '<button type="button" class="sfc-tool" data-cmd="' + cmd + '" aria-label="' + label + '" aria-pressed="false">' + U.icon(icon, 20, 'currentColor') + '</button>'; };
    return '<form class="form sfc-form" novalidate>' +
      U.field({ label: COPY.nameLabel, name: 'title', placeholder: COPY.namePh }) +
      '<div class="field" data-field="banner"><span class="field__label" id="sfc-banner-label">' + COPY.banner + '</span>' +
        '<label class="sfc-upload" aria-labelledby="sfc-banner-label"><span class="sfc-upload__btn">' + U.icon('upload', 24, 'currentColor') + '</span><span class="sr-only">Banner rasmini tanlang</span>' +
        '<input class="sr-only" type="file" name="banner" accept="image/*"></label><div class="field__error" role="alert"></div></div>' +
      '<div class="field" data-field="comment"><span class="field__label" id="sfc-comment-label">' + COPY.comment + '</span>' +
        '<div class="sfc-editor"><div class="sfc-editor__area" contenteditable="true" role="textbox" aria-multiline="true" aria-labelledby="sfc-comment-label" data-placeholder="' + esc(COPY.commentPh) + '"></div>' +
        '<div class="sfc-editor__tools">' + tool('bold', 'editor-bold', 'Qalin') + tool('italic', 'editor-italic', 'Kursiv') + tool('underline', 'editor-underline', 'Tagiga chizilgan') + tool('size', 'editor-text', 'Matn o’lchami') + '</div></div></div>' +
      '<button type="submit" class="btn btn--primary btn--lg btn--block">' + COPY.save + '</button></form>';
  }

  function openAddCourse(el, role) {
    var state = { banner: '' };
    var L = U.modal({ title: COPY.modal, body: modalBody(), className: 'sfc-modal' });
    var form = D.$('form', L.el), zone = D.$('.sfc-upload', L.el), file = D.$('input[type=file]', L.el), area = D.$('.sfc-editor__area', L.el), bannerField = D.$('[data-field="banner"]', L.el);
    var big = false;

    function syncTools() {
      D.$$('.sfc-tool', L.el).forEach(function (b) {
        var cmd = b.getAttribute('data-cmd'), on = false;
        if (cmd === 'size') on = big; else { try { on = d.queryCommandState(cmd); } catch (e) { on = false; } }
        b.classList.toggle('is-on', !!on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    D.on(L.el, 'mousedown', '.sfc-tool', function (e) { e.preventDefault(); });              // keep the selection in the editor
    D.on(L.el, 'click', '.sfc-tool', function (e, t) {
      var cmd = t.getAttribute('data-cmd');
      area.focus();
      if (cmd === 'size') { big = !big; d.execCommand('fontSize', false, big ? '5' : '3'); } else d.execCommand(cmd, false, null);
      syncTools();
    });
    ['keyup', 'mouseup', 'focus'].forEach(function (ev) { area.addEventListener(ev, syncTools); });
    area.addEventListener('input', function () { if (!area.textContent.trim() && !area.querySelector('img')) area.innerHTML = ''; });   // keeps the placeholder after "select all + delete"

    file.addEventListener('change', function () {
      var f = file.files && file.files[0];
      if (!f) return;
      readBanner(f, function (url) {
        state.banner = url; zone.classList.add('has-file'); zone.style.backgroundImage = 'url("' + url + '")'; U.fieldError(bannerField, '');
      }, function (msg) { state.banner = ''; zone.classList.remove('has-file'); zone.style.backgroundImage = ''; file.value = ''; U.fieldError(bannerField, msg); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!U.validate(form, { title: U.rules.required('Kurs nomini kiriting') })) return;
      var title = form.elements.title.value.trim().replace(/\s+/g, ' '), text = (area.innerText || '').trim().replace(/\s+/g, ' '), cat = catOf(title);
      var known = cat ? DD.courses.filter(function (c) { return c.cat === cat; })[0] : null;
      var course = { id: known ? known.id : 100 + loadAdded().length, title: title, cat: cat, students: 0, rating: 0, level: 'O’rta', thumb: state.banner || IMG + 'course-new.jpg',
        custom: !!state.banner, desc: text ? text.slice(0, 160) : COPY.desc(title), added: true };
      var list = loadAdded(); list.push(course); saveAdded(list);
      L.close();
      if (D.$('.sfc-page', el).classList.contains('is-all-only')) setView(el, role, 'full');   // frame 2:70791: the new card shows in "Yaqinda qo’shilgan kurslar"
      var recent = D.$('[data-grid="recent"]', el), all = D.$('[data-grid="all"]', el), empty = D.$('.course-empty', all);
      recent.insertAdjacentHTML('beforeend', cardHtml(course, role));
      empty.insertAdjacentHTML('beforebegin', cardHtml(course, role));
      refilter(el); refreshStrip(el, role);
      var card = recent.lastElementChild; card.classList.add('is-flash'); setTimeout(function () { card.classList.remove('is-flash'); }, 1300);
      D.toast('Demo — yangi kurs qo’shildi');
    });
    setTimeout(function () { var i = D.$('input[name="title"]', L.el); if (i && !U.isMobile()) i.focus(); }, 60);
    return L;
  }

  function mountPage(el, role) {
    D.on(el, 'click', '[data-act="add-course"]', function () { openAddCourse(el, role); });
    D.on(el, 'click', '[data-act="view"]', function (e, t) { setView(el, role, t.getAttribute('data-view')); });
    D.on(el, 'click', '[data-act="clear-added"]', function () {
      D.store.del(KEY);
      D.$$('.course-card.is-added', el).forEach(function (n) { n.parentNode.removeChild(n); });
      refilter(el); refreshStrip(el, role);
      D.toast('Demo — qo’shilgan kurslar tozalandi');
    });
  }

  D.register('director/courses', { title: COPY.page, pkg: 'staff-courses',
    render: function (params, query) { return render('director', query); },
    mount: function (el) { mountPage(el, 'director'); } });
  D.register('admin/courses', { title: COPY.page, pkg: 'staff-courses',
    render: function (params, query) { return render('admin', query); },
    mount: function (el) { mountPage(el, 'admin'); } });
})(window, document);
