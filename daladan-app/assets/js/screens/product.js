/* screens/product.js - package "product": Product detail + add / edit listing
 * Routes: product/:id, add-listing, edit-listing   (css prefix pr-, see assets/css/screens/product.css)
 *   product/:id   opens with the description COLLAPSED ("Batafsil"), tap it = expanded, tap the text = collapsed again;
 *                 the green button opens the call sheet; thumbs switch the photo; cards of "O’xshash mahsulotlar" open the next product.
 *   add-listing   the form (selects Kategoriya -> Bo’limlar -> Nomi, photo tile, price / weight, text, Viloyat -> Tuman ...);
 *                 the CTA looks grey until every required field is filled; a tap on the grey CTA marks the missing fields.
 *                 state link: #/add-listing?filled=1 = the form filled with the sample listing (green CTA).
 *   edit-listing  the same form in "edit" mode: #/edit-listing?id=<product id> is prefilled from that product,
 *                 without ?id= the sample listing of the design (potatoes) is shown.  Save writes UI.saveListing(fields, id).
 *   state links (screenshots / review): product/1?open=1 expanded text, product/1?call=1 call sheet open; add ?theme=dark for the dark frames.
 * Contract: see the top of router.js and .work/BUILD_NOTES.md. */
(function () {
  'use strict';
  var D = window.DEMO, U = window.UI, esc = D.esc;
  var uidN = 0;

  /* ---------- the route before this one (back arrow: real "back" when we came from a screen, else a fixed fallback) ---------- */
  var curPath = null;                    /* render() of a new screen runs before demo:route fires, so curPath is still the screen we come from */
  document.addEventListener('demo:route', function (e) { curPath = e.detail.path; });

  function img(file) { return esc(D.data.img(file)); }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }

  /* =====================================================================================================================
   *  product/:id
   * ===================================================================================================================== */
  var SIMILAR_IDS = [8, 9, 3, 6, 2, 5, 7, 4];            /* product 1 shows Tarvuz and Qizil sabzi first, like the design */
  function similarOf(p) {
    var all = U.products(), out = [];
    SIMILAR_IDS.forEach(function (id) { var q = all.filter(function (x) { return x.id === id; })[0]; if (q && q.id !== p.id) out.push(q); });
    all.forEach(function (q) { if (out.length < 6 && q.feed && q.id !== p.id && out.indexOf(q) < 0) out.push(q); });
    return out.slice(0, 6);
  }

  function phoneRow(label, num) {
    return '<button type="button" class="pr-callsheet__row" data-toast=""><span class="pr-callsheet__lbl">' + esc(label) + '</span><span class="pr-callsheet__num">' + esc(num) + '</span></button>';
  }
  function openCallSheet(p) {
    var first = D.data.contact.phone, second = p.phone2 ? '+998 ' + U.formatPhone(p.phone2) : '+998 00 000 00 01';
    U.sheet('<div class="pr-callsheet"><h2 class="pr-callsheet__title">Qo’ng’iroq qilish</h2>' + phoneRow('Telefon raqam', first) + phoneRow('Qo’shimcha telefon raqam', second) + '</div>', { className: 'pr-sheet' });
  }

  /* collapsed description: the text is cut so that line 3 ends before the "Batafsil" link (which sits at x 243, as in the design) */
  function descController(box, full) {
    var pEl = box.querySelector('.pr-desc__p');
    function fit() {
      if (box.classList.contains('is-open')) return;
      var lh = parseFloat(getComputedStyle(pEl).lineHeight) || 22.1, max = lh * 3 + 2;
      pEl.innerHTML = U.txt(full);
      if (pEl.offsetHeight <= max) { box.classList.remove('is-fit'); return; }        /* short text: nothing to expand */
      var lo = 0, hi = full.length, mid;
      while (lo < hi) {
        mid = (lo + hi + 1) >> 1;
        pEl.innerHTML = U.txt(full.slice(0, mid).replace(/\s+$/, '')) + '…<span class="pr-desc__gap"></span>';
        if (pEl.offsetHeight <= max) lo = mid; else hi = mid - 1;
      }
      pEl.innerHTML = U.txt(full.slice(0, lo).replace(/\s+$/, '')) + '…';
      box.classList.add('is-fit');
    }
    function open() { box.classList.add('is-open'); box.classList.remove('is-fit'); pEl.innerHTML = U.txt(full); }
    function close() { box.classList.remove('is-open'); fit(); }
    D.on(box, 'click', '.pr-more', function () { open(); });
    D.on(box, 'click', '.pr-desc__p', function () { if (box.classList.contains('is-open')) close(); });
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    return { open: open, close: close };
  }

  /* mouse users cannot swipe: drag the "similar" row with the mouse (a drag never opens the card under the pointer) */
  function dragScroll(row) {
    var sx = 0, sl = 0, k = 1, moved = false;
    function move(e) {
      var dx = (e.clientX - sx) / k;
      if (!moved && Math.abs(dx) > 5) { moved = true; row.classList.add('is-drag'); }
      if (moved) row.scrollLeft = sl - dx;
    }
    function up() {
      document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up);
      row.classList.remove('is-drag');
      if (moved) {
        var stop = function (e) { e.stopPropagation(); e.preventDefault(); };
        row.addEventListener('click', stop, true);
        setTimeout(function () { row.removeEventListener('click', stop, true); }, 0);
      }
    }
    row.addEventListener('mousedown', function (e) {
      if (e.button !== 0) return;
      sx = e.clientX; sl = row.scrollLeft; moved = false;
      k = row.getBoundingClientRect().width / row.offsetWidth || 1;
      document.addEventListener('mousemove', move); document.addEventListener('mouseup', up);
    });
    row.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }

  D.register('product/:id', {
    title: 'Mahsulot haqida ma’lumot',
    pkg: 'product',
    layout: 'fixed',
    sample: 'product/1',
    render: function (params) {
      var p = U.product(params.id);
      var photos = p.photos && p.photos.length ? p.photos : [p.photo];
      var share = '<button type="button" class="icon-btn icon-btn--soft" data-toast="" aria-label="Ulashish">' + U.icon('share', '19x20') + '</button>';
      var thumbs = photos.length > 1 ? '<div class="thumbs">' + photos.map(function (f, i) {
        return '<button type="button" class="thumb' + (i === 0 ? ' is-active' : '') + '" data-photo="' + esc(f) + '" aria-label="Rasm ' + (i + 1) + '"><img src="' + img(f) + '" alt=""></button>';
      }).join('') + '</div>' : '';
      return U.appbar({ back: true, between: true, right: share + U.favBtn(p.id, 'soft') }) +
        '<div class="scroll"><div class="pr-page">' +
          '<div class="pr-gallery"><div class="pr-hero"><img src="' + img(photos[0]) + '" alt="' + esc(p.title) + '"></div>' + thumbs + '</div>' +
          '<div class="pr-meta"><span><span class="ic-box ic-box--24">' + U.icon('clock', 20) + '</span>' + esc(p.date) + '</span>' +
            '<span class="pr-views"><span class="ic-box ic-box--24">' + U.icon('eye', '22x18') + '</span>' + esc(p.views) + '</span></div>' +
          '<div class="pr-info">' +
            '<div class="pr-head">' +
              '<div class="pr-titles"><h1 class="pr-title">' + esc(p.title) + '</h1>' +
                '<div class="pr-loc"><span class="ic-box ic-box--24">' + U.icon('pin', '18x22') + '</span><span>' + esc(U.locLong(p)) + '</span></div></div>' +
              '<div class="pr-desc" data-desc><p class="pr-desc__p">' + U.txt(p.long || p.desc || '') + '</p><button type="button" class="pr-more">Batafsil</button></div>' +
            '</div>' +
            '<div class="pr-price-row"><div class="pr-price"><span class="pr-price__lbl">Narxi</span><span class="pr-price__val">' + esc(U.priceText(p, true)) + '</span></div>' +
              (p.stock ? '<span class="pr-stock">Omborda ' + esc(p.stock) + ' bor</span>' : '') + '</div>' +
            '<button type="button" class="pr-seller" data-toast=""><img src="' + esc(D.data.seller.photo) + '" alt=""><span class="pr-seller__name">' + esc(D.data.seller.name) + '</span></button>' +
          '</div>' +
          '<section class="pr-similar"><h2 class="h2">O’xshash mahsulotlar</h2><div class="pr-similar__row" data-similar>' +
            similarOf(p).map(function (q) { return U.productCard(q, { lg: true }); }).join('') + '</div></section>' +
        '</div></div>' +
        '<div class="bottombar pr-cta"><div class="pr-cta__price"><span class="pr-cta__lbl">Narxi</span><span class="pr-cta__val">' + esc(U.priceText(p)) + '</span></div>' +
          U.button({ label: 'Qo’ng’iroq qilish', cls: 'btn--primary btn--20 pr-call', attrs: 'data-call' }) + '</div>';
    },
    mount: function (el, params, query) {
      var p = U.product(params.id), hero = el.querySelector('.pr-hero img');
      D.on(el, 'click', '.thumb', function (e, t) {
        D.$$('.thumb', el).forEach(function (b) { b.classList.toggle('is-active', b === t); });
        hero.setAttribute('src', t.querySelector('img').getAttribute('src'));
      });
      D.on(el, 'click', '[data-call]', function () { openCallSheet(p); });
      var desc = descController(el.querySelector('[data-desc]'), p.long || p.desc || '');
      dragScroll(el.querySelector('[data-similar]'));
      if (query && query.open) desc.open();                 /* #/product/1?open=1  = expanded description (the primary frame) */
      if (query && query.call) openCallSheet(p);            /* #/product/1?call=1  = call sheet open */
    }
  });

  /* =====================================================================================================================
   *  add-listing / edit-listing  (one form, two modes)
   * ===================================================================================================================== */
  var CATS = [
    { value: 'poliz', label: 'Poliz ekinlar' }, { value: 'sabzavot', label: 'Sabzovotlar' }, { value: 'dukkak', label: 'Dukkakli ekinlar' },
    { value: 'don', label: 'Donli ekinlar' }, { value: 'moy', label: 'Moyli ekinlar' }, { value: 'meva', label: 'Mevalar' }
  ];
  /* "Nomi" is a dropdown in the design: the names (varieties) offered for the chosen section */
  var VARIETY = {
    Kartoshka: ['Kartoshka Aqrab navi', 'Kartoshka Sante navi', 'Kartoshka Romano navi', 'Kartoshka Rozara navi'],
    Piyoz: ['Piyoz Qizil navi', 'Piyoz Sariq navi', 'Piyoz Oq navi'],
    Sabzi: ['Qizil sabzi', 'Sariq sabzi', 'Sabzi Nantes navi'],
    Pomidor: ['Pomidor Pushti navi', 'Pomidor Qizil navi', 'Pomidor Cherri'],
    Tarvuz: ['Tarvuz Qoraqo’zi', 'Tarvuz Mirzacho’l'],
    Qovun: ['Handalak', 'Qovun Gulobi', 'Qovun Torpedo'],
    Qavoq: ['Qavoq Shirin', 'Qavoq Oshlik']
  };
  var SAMPLE = {          /* the pre-filled listing of the edit frame (design values; the phone is a placeholder) */
    cat: 'sabzavot', section: 'Kartoshka', name: 'Kartoshka Aqrab navi', price: '3 500', weight: '500', unit: 'kg', region: 'Qashqadaryo', district: 'Yakkabog’', village: 'G’urjob', phone: '000000000',
    photos: ['potato-hero.jpg', 'potato-pile.jpg', 'potato-hero.jpg', 'potato-baskets.jpg', 'potato-hero.jpg'],
    desc: "Kartoshka dunyoning turli mintaqalarida etishtiriladi, ularning eng yirik ishlab chiqaruvchilari Xitoy, Hindiston, Rossiya va AQShdir. Ular odatda bahorda ekilgan va kuzda yig'ib olinadi. Kartoshka moslashuvchanligi bilan mashhur va uni turli iqlim va tuproq turlarida etishtirish mumkin.\nKartoshka turli zararkunandalar va kasalliklarga, jumladan kartoshka qo'ng'izlari, kech blight va erta blightga moyil. Fermerlar ko'pincha o'z ekinlarini himoya qilish uchun zararkunandalarga qarshi kurash usullari va kasalliklarga chidamli kartoshka navlarini qo'llashadi."
  };
  var MSG = { cat: 'Kategoriyani tanlang', section: 'Bo’limni tanlang', name: 'Nomini tanlang', photos: 'Kamida bitta rasm qo’shing', price: 'Narxni kiriting', weight: 'Og’irlikni kiriting', desc: 'Izoh yozing', region: 'Viloyatni tanlang', district: 'Tumanni tanlang' };
  var ORDER = ['cat', 'section', 'name', 'photos', 'price', 'weight', 'desc', 'region', 'district'];
  var CTRL = { cat: '.select', section: '.select', name: '.select', photos: '.upload', price: '.input', weight: '.pr-weight', desc: '.textarea', region: '.select', district: '.select' };

  function sectionsOf(cat) { return (D.data.sections[cat] || []).slice(); }
  function districtsOf(region) { var r = D.data.regions.filter(function (x) { return x.name === region; })[0]; return r ? r.districts.slice() : []; }
  function namesFor(section, current) {
    if (!section) return [];
    var a = (VARIETY[section] || [section + ' mahalliy navi', section + ' import navi']).slice();
    if (current && a.indexOf(current) < 0) a.unshift(current);
    return a;
  }
  /* sample photos the "Rasm qo’shish" tile adds: potatoes get the photo set of the design, other sections the photo of a product of that section */
  function photoSetFor(section, cat) {
    if (!section || section === 'Kartoshka') return SAMPLE.photos.slice();
    var all = U.products(), m = all.filter(function (p) { return p.section === section; })[0] || all.filter(function (p) { return p.cat === cat; })[0];
    var f = m ? m.photo : 'potato-hero.jpg';
    return [f, f, f, f, f];
  }

  function modelFor(mode, query) {
    var m = { cat: '', section: '', name: '', photos: [], price: '', weight: '', unit: 'kg', desc: '', region: '', district: '', village: '', phone: '' };
    if (mode !== 'edit') {
      if (query && query.filled) { for (var f in SAMPLE) m[f] = SAMPLE[f]; m.photos = SAMPLE.photos.slice(); }          /* #/add-listing?filled=1 = the filled frame (state link) */
      return m;
    }
    var id = query && query.id ? Number(query.id) : 0, p = id ? U.products().filter(function (x) { return x.id === id; })[0] : null;
    if (!p) { for (var k in SAMPLE) m[k] = SAMPLE[k]; m.photos = SAMPLE.photos.slice(); return m; }
    var w = /^\s*([\d.,]+)\s*(\S*)/.exec(p.weight || '');
    m.cat = p.cat; m.section = p.section; m.name = p.title; m.photos = (p.photos && p.photos.length ? p.photos : [p.photo]).slice(0, 5);
    m.price = U.money(p.price); m.weight = w ? w[1] : ''; m.unit = w && w[2] === 'tonna' ? 'tonna' : 'kg';
    m.desc = p.long || p.desc || ''; m.region = p.region; m.district = p.district; m.village = p.village || ''; m.phone = digits(p.phone2);
    m.id = p.id;
    return m;
  }

  function errorsOf(v) {
    var e = {};
    if (!v.cat) e.cat = 1;
    if (!v.section) e.section = 1;
    if (!v.name) e.name = 1;
    if (!v.photos.length) e.photos = 1;
    if (!(Number(v.price) > 0)) e.price = 1;
    if (!(parseFloat(String(v.weight).replace(',', '.')) > 0)) e.weight = 1;
    if (!v.desc) e.desc = 1;
    if (!v.region) e.region = 1;
    if (!v.district) e.district = 1;
    return e;
  }

  function photosHTML(list, mode, bad) {
    if (!list.length) {
      return '<button type="button" class="upload' + (bad ? ' is-error' : '') + '" data-add-photo><span class="ic-box ic-box--24">' + U.icon('image-add', '22x20') + '</span><span>Rasm qo’shish</span></button>';
    }
    var main = '<div class="pr-photos__main"><div class="pr-pic"><img src="' + img(list[0]) + '" alt="">' +
      '<button type="button" class="pr-trash pr-trash--lg" data-del="0" aria-label="Rasmni o’chirish">' + U.icon('trash', 24) + '</button></div>' +
      (mode === 'add' ? '<div class="pr-note">' + U.icon('alert-circle', 16) + '<span>Birinch joylagan rasmingiz asosiy ko’rinadigan rasm bo’ladi</span></div>' : '') + '</div>';
    var minis = list.slice(1).map(function (f, i) {
      return '<div class="pr-mini" data-pick="' + (i + 1) + '"><img src="' + img(f) + '" alt="">' +
        '<button type="button" class="pr-trash pr-trash--sm" data-del="' + (i + 1) + '" aria-label="Rasmni o’chirish">' + U.icon('trash', 19) + '</button></div>';
    }).join('');
    return main + (minis ? '<div class="pr-minis">' + minis + '</div>' : '');
  }

  function formHTML(mode, m, uid) {
    function id(k) { return 'pr' + uid + '-' + k; }
    function fld(key, label, req, control, o) {
      o = o || {};
      return '<div class="field' + (o.gap16 ? ' field--16' : '') + '" data-field="' + key + '"><label class="field__label"' + (o.nofor ? '' : ' for="' + id(key) + '"') + '>' + esc(label) + (req ? (o.tight ? '' : ' ') + '<span class="req">*</span>' : '') + '</label>' +
        control + (req ? '<div class="field__error" role="alert" hidden></div>' : '') + '</div>';
    }
    var sel = function (k, ph, opts, val, empty) { return U.select({ id: id(k), placeholder: ph, title: ph, options: opts, value: val, empty: empty }); };
    var priceLabel = mode === 'edit' ? 'Narx (so’m)' : 'Narx (so’m, 1kg)';
    return '<div class="pr-form" data-uid="' + uid + '">' +
      fld('cat', 'Kategoriya', true, sel('cat', 'Kategoriya', CATS, m.cat), { tight: true }) +
      fld('section', 'Bo’limlar', true, sel('section', 'Bo’limlar', sectionsOf(m.cat), m.section, 'Avval kategoriyani tanlang')) +
      fld('name', 'Nomi', true, sel('name', 'Nomi', namesFor(m.section, m.name), m.name, 'Avval bo’limni tanlang')) +
      fld('photos', 'Rasm', true, '<div class="pr-photos" data-photos>' + photosHTML(m.photos, mode) + '</div>', { gap16: true, nofor: true }) +
      '<div class="field-row">' +
        fld('price', priceLabel, true, '<input class="input" id="' + id('price') + '" name="price" type="text" inputmode="numeric" placeholder="Narx" autocomplete="off" maxlength="11" value="' + esc(m.price) + '">') +
        fld('weight', 'Og’irligi', true, '<div class="pr-weight"><input id="' + id('weight') + '" name="weight" type="text" inputmode="decimal" placeholder="Og’irligi" autocomplete="off" maxlength="8" value="' + esc(m.weight) + '">' +
          U.select({ id: id('unit'), placeholder: 'kg', title: 'Birlik', options: ['kg', 'tonna'], value: m.unit, cls: 'select--inline' }) + '</div>') +
      '</div>' +
      fld('desc', 'Izoh', true, '<textarea class="textarea" id="' + id('desc') + '" name="desc" placeholder="Mahsulot haqida qisqacha ma’lumot">' + esc(m.desc) + '</textarea>', { gap16: true }) +
      fld('region', 'Viloyat', true, sel('region', 'Viloyat', D.data.regions.map(function (r) { return r.name; }), m.region)) +
      fld('district', 'Tuman', true, sel('district', 'Tuman', districtsOf(m.region), m.district, 'Avval viloyatni tanlang')) +
      fld('village', 'Qishloq / Mahalla nomi', false, '<input class="input pr-in42" id="' + id('village') + '" name="village" type="text" placeholder="Qishloq / Mahalla nomi" autocomplete="off" maxlength="60" value="' + esc(m.village) + '">') +
      fld('phone', 'Aloqa uchun qo’shimcha telefon raqam', false, '<label class="input pr-phone"><span class="input__prefix">+998</span><input id="' + id('phone') + '" name="phone" type="tel" inputmode="numeric" autocomplete="off" maxlength="12" value="' + esc(U.formatPhone(m.phone)) + '"></label>') +
    '</div>';
  }

  function valuesOf(m) { return { cat: m.cat, section: m.section, name: m.name, photos: m.photos, price: digits(m.price), weight: m.weight, desc: String(m.desc || '').trim(), region: m.region, district: m.district }; }

  function mountForm(el, mode, query) {
    var root = el.querySelector('.pr-form'), uid = root.getAttribute('data-uid');
    var m = modelFor(mode, query);
    function $(k) { return el.querySelector('#pr' + uid + '-' + k); }
    var photosBox = el.querySelector('[data-photos]'), cta = el.querySelector('.pr-submit');
    var photos = m.photos.slice(), shown = false;

    function read() {
      return {
        cat: U.selectValue($('cat')), section: U.selectValue($('section')), name: U.selectValue($('name')), photos: photos,
        price: digits($('price').value), weight: $('weight').value.trim(), unit: U.selectValue($('unit')) || 'kg', desc: $('desc').value.trim(),
        region: U.selectValue($('region')), district: U.selectValue($('district')), village: $('village').value.trim(), phone: digits($('phone').value)
      };
    }
    function mark(errs) {
      ORDER.forEach(function (k) {
        var f = el.querySelector('[data-field="' + k + '"]'), c = f && f.querySelector(CTRL[k]), er = f && f.querySelector('.field__error');
        if (!f) return;
        if (c) c.classList.toggle('is-error', !!errs[k]);
        if (er) { er.hidden = !errs[k]; er.textContent = errs[k] ? MSG[k] : ''; }
      });
    }
    function refresh() {
      var e = errorsOf(read()), ok = !Object.keys(e).length;
      cta.classList.toggle('btn--primary', ok);
      cta.classList.toggle('btn--soft', !ok);
      if (shown) mark(e);
    }
    function drawPhotos() { photosBox.innerHTML = photosHTML(photos, mode, shown && !photos.length); refresh(); }

    /* dependent selects */
    el.addEventListener('change', function (e) {
      var t = e.target, sid = t && t.getAttribute ? t.getAttribute('data-select') : null;
      if (sid === 'pr' + uid + '-cat') { U.setSelectOptions($('section'), sectionsOf(e.detail.value)); U.setSelectOptions($('name'), []); }
      else if (sid === 'pr' + uid + '-section') { U.setSelectOptions($('name'), namesFor(e.detail.value)); }
      else if (sid === 'pr' + uid + '-region') { U.setSelectOptions($('district'), districtsOf(e.detail.value)); }
      refresh();
    });
    $('price').addEventListener('input', function () { this.value = digits(this.value).slice(0, 9).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); refresh(); });
    $('weight').addEventListener('input', function () { this.value = this.value.replace(/[^\d.,]/g, ''); refresh(); });
    function grow() { var t = $('desc'); t.style.height = 'auto'; t.style.height = Math.max(200, t.scrollHeight) + 'px'; }
    $('desc').addEventListener('input', function () { grow(); refresh(); });
    grow();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(grow);
    $('village').addEventListener('input', refresh);
    U.bindPhone($('phone'), function () { refresh(); });

    /* photos: add (sample set), delete, make main */
    D.on(el, 'click', '[data-add-photo]', function () { photos = photoSetFor(U.selectValue($('section')), U.selectValue($('cat'))); drawPhotos(); });
    D.on(el, 'click', '[data-del]', function (e, t) { e.stopPropagation(); photos.splice(Number(t.getAttribute('data-del')), 1); drawPhotos(); });
    D.on(el, 'click', '[data-pick]', function (e, t) {
      if (e.target.closest && e.target.closest('[data-del]')) return;
      var i = Number(t.getAttribute('data-pick')); photos.unshift(photos.splice(i, 1)[0]); drawPhotos();
    });

    /* save */
    D.on(el, 'click', '.pr-submit', function () {
      shown = true;
      var v = read(), e = errorsOf(v);
      if (Object.keys(e).length) {
        mark(e);
        var bad = el.querySelector('.is-error');
        if (bad && bad.scrollIntoView) bad.scrollIntoView({ block: 'center' });
        D.toast('Majburiy maydonlarni to’ldiring');
        return;
      }
      var w = String(parseFloat(v.weight.replace(',', '.'))) + ' ' + v.unit;
      var f = { title: v.name, cat: v.cat, section: v.section, price: Number(v.price), unit: 'kg', weight: w, stock: w, region: v.region, district: v.district, village: v.village, phone2: v.phone, desc: v.desc, long: v.desc, photo: v.photos[0], photos: v.photos.slice() };
      U.saveListing(f, mode === 'edit' && m.id ? m.id : undefined);
      U.successModal({ title: 'Tabriklaymiz', text: 'Sizning E’loningiz tayyor. Siz bir necha soniya ichida Bosh sahifaga yo\'naltirilasiz', go: 'home' });
    });
    refresh();
  }

  function registerForm(route, mode, title, fallback) {
    D.register(route, {
      title: title,
      pkg: 'product',
      layout: 'fixed',
      render: function (params, query) {
        var m = modelFor(mode, query), v = valuesOf(m), ok = !Object.keys(errorsOf(v)).length;
        return U.appbar({ back: curPath ? true : fallback, title: title }) +
          '<div class="scroll">' + formHTML(mode, m, ++uidN) + '</div>' +
          '<div class="bottombar pr-bar">' + U.button({ label: 'E’lonni joylash', cls: 'btn--lg btn--block pr-submit ' + (ok ? 'btn--primary' : 'btn--soft') }) + '</div>';
      },
      mount: function (el, params, query) { mountForm(el, mode, query); }
    });
  }
  registerForm('add-listing', 'add', 'E’lon qo’shish', 'home');
  registerForm('edit-listing', 'edit', 'Maxsulotni ko’rish', 'my-products');
})();
