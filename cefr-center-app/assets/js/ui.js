/* ui.js - window.UI: shared components of "CEFR center".  Plain functions that RETURN HTML STRINGS (classic script, no modules).
 * Markup classes live in assets/css/components.css.  Screens compose these in render() and wire their own events in mount().
 * Needs: core.js (DEMO.esc / icon / sheet / toast / store), icons-data.js, data.js (DEMO.data).
 *
 * Quick map (all options are optional unless noted):
 *   UI.page({header:{title,back,right}, tab:'home'|'results'|'profile', body, foot, cls})   whole screen (use with layout:'fixed');  UI.footer(html,{tab}) wraps a pinned CTA for foot
 *   UI.header({title, back:'route'|true, right:html})      UI.tabbar(active)
 *   UI.btn({label, tone:'primary|grey|peach|outline', size:'md|sm', go, toast, back, close, id, disabled, auto, link, icon, attrs})
 *   UI.startPill({label, go, id})                           dark "Testni boshlash" pill
 *   UI.titleBlock({title, sub})                             28/36 heading + 16/24 sub ("\n" in title = line break)
 *   UI.field({label, hint, control | ...input options})     label + control      UI.input({...})   UI.select({...})   UI.phoneInput({value})
 *   UI.switchEl / UI.switchRow / UI.radioRow / UI.radioList / UI.seg
 *   UI.listRow / UI.menuCard / UI.menuRow / UI.statRow / UI.statCard / UI.avatar / UI.ring
 *   UI.codeBoxes / UI.codeSet      UI.numpad / UI.numpadMount      UI.phoneSet / UI.dateMask
 *   UI.sheet({title, body, foot, pb}) -> {el, root, close}     UI.sheetHtml(...)     UI.pickerSheet(...)     UI.openSoundSheet({title, onSave})
 * Delegated handlers (installed once, work on any markup made here): .switch  .radio-row  .seg__btn  [data-select]
 * They flip the state and fire a bubbling CustomEvent "ui:change" on the element, detail = {kind, value, checked}. */
(function (w, d) {
  'use strict';
  var D = w.DEMO;
  var esc = D.esc;
  var UI = (w.UI = w.UI || {});

  /* ---------------- tiny helpers ---------------- */
  function icon(name, o) { return D.icon(name, o); }
  function attrStr(a) {                       /* {id:'x', 'data-a':1, hidden:true, nope:null} -> ' id="x" data-a="1" hidden' */
    var s = '';
    if (!a) return s;
    Object.keys(a).forEach(function (k) {
      var v = a[k];
      if (v === null || v === undefined || v === false) return;
      s += v === true ? ' ' + k : ' ' + k + '="' + esc(v) + '"';
    });
    return s;
  }
  function act(o) {                           /* navigation / feedback attributes shared by buttons and rows */
    var a = {};
    if (o.go) a['data-go'] = o.go;
    if (o.back) a['data-back'] = true;
    if (o.toast !== undefined && o.toast !== false && o.toast !== null) a['data-toast'] = o.toast === true ? '' : o.toast;
    if (o.close) a['data-close'] = true;
    if (o.id) a.id = o.id;
    if (o.disabled) a['aria-disabled'] = 'true';
    return attrStr(a) + attrStr(o.attrs);
  }
  function nl(s) { return esc(s).replace(/\r?\n/g, '<br>'); }
  function fire(el, kind, value, checked) {
    el.dispatchEvent(new CustomEvent('ui:change', { bubbles: true, detail: { kind: kind, value: value, checked: checked } }));
  }
  UI.esc = esc; UI.icon = icon; UI.attrs = attrStr; UI.nl = nl;

  /* ---------------- app bar + tab bar + page shell ---------------- */
  UI.header = function (o) {
    o = o || {};
    var left = '';
    if (o.back) left = '<button type="button" class="appbar__back"' + (o.back === true ? ' data-back' : ' data-go="' + esc(o.back) + '"') + ' aria-label="Back">' + icon('chevron-left') + '</button>';
    var right = o.right ? '<div class="appbar__right">' + o.right + '</div>' : '';
    return '<header class="appbar">' + left + '<h1 class="appbar__title">' + esc(o.title || '') + '</h1>' + right + '</header>';
  };
  UI.tabbar = function (active) {
    var items = D.data.tabs.map(function (t) {
      return '<a class="tabbar__item" href="#/' + t.route + '" data-go="' + t.route + '"' + (t.id === active ? ' aria-current="page"' : '') + '>' +
        '<span class="tabbar__ico">' + icon(t.icon) + '</span><span>' + esc(t.label) + '</span></a>';
    }).join('');
    return '<nav class="tabbar" aria-label="Tabs">' + items + '</nav>';
  };
  /* header (fixed) + scrolling body + optional fixed footer + tab bar.  Register the route with layout:'fixed'. */
  UI.page = function (o) {
    o = o || {};
    return (o.header ? UI.header(o.header) : '') +
      '<div class="scroll' + (o.tab ? ' scroll--tab' : '') + (o.cls ? ' ' + o.cls : '') + '">' + (o.body || '') + '</div>' +
      (o.foot || '') + (o.tab ? UI.tabbar(o.tab) : '');
  };

  UI.footer = function (html, o) {                               /* fixed CTA under the scroll area; {tab:true} lifts it above the tab bar */
    return '<div class="page-foot' + (o && o.tab ? ' page-foot--tab' : '') + '">' + html + '</div>';
  };

  /* ---------------- buttons ---------------- */
  UI.btn = function (o) {
    o = o || {};
    var c = 'btn' + (o.tone && o.tone !== 'primary' ? ' btn--' + o.tone : '') + (o.size ? ' btn--' + o.size : '') + (o.auto ? ' btn--auto' : '') + (o.link ? ' btn--link' : '') + (o.cls ? ' ' + o.cls : '');
    return '<button type="button" class="' + c + '"' + act(o) + '>' + (o.icon ? icon(o.icon) : '') + (o.html || esc(o.label || '')) + '</button>';
  };
  UI.startPill = function (o) {
    o = o || {};
    return '<button type="button" class="btn-start' + (o.cls ? ' ' + o.cls : '') + '"' + act(o) + '><span class="btn-start__chip">' + icon('chevrons-right') + '</span><span>' + esc(o.label || 'Testni boshlash') + '</span></button>';
  };
  UI.titleBlock = function (o) {
    o = o || {};
    return '<div class="titleblock' + (o.cls ? ' ' + o.cls : '') + '"><h1 class="titleblock__h">' + nl(o.title || '') + '</h1>' + (o.sub ? '<p class="titleblock__sub">' + nl(o.sub) + '</p>' : '') + '</div>';
  };

  /* ---------------- form fields ---------------- */
  /* text input in a pill.  size: '' (16/24, profile-info) | 'sm' (14/20, sign-up profile).  icon: 'calendar' ...  right: html (e.g. the "Add" link) */
  UI.input = function (o) {
    o = o || {};
    var cls = 'input' + (o.size ? ' input--' + o.size : '') + (o.cls ? ' ' + o.cls : '');
    var a = { id: o.id, name: o.name, type: o.type || 'text', value: o.value, placeholder: o.placeholder, inputmode: o.inputmode, maxlength: o.maxlength,
      autocomplete: o.autocomplete || 'off', readonly: o.readonly, 'aria-label': o.label || o.placeholder || o.name };
    return '<label class="' + cls + '"><input class="input__el"' + attrStr(a) + attrStr(o.attrs) + '>' +
      (o.right || '') + (o.icon ? '<span class="input__ico">' + icon(o.icon) + '</span>' : '') + '</label>';
  };
  /* label above a control.  Pass control (html) or the same options as UI.input */
  UI.field = function (o) {
    o = o || {};
    var control = o.control !== undefined ? o.control : UI.input(o);
    return '<div class="field' + (o.error ? ' field--error' : '') + (o.cls ? ' ' + o.cls : '') + '">' +
      (o.label ? '<span class="field__label">' + esc(o.label) + '</span>' : '') + control + (o.hint ? '<span class="field__hint">' + esc(o.hint) + '</span>' : '') + '</div>';
  };
  /* picker field: a button that opens a sheet with radio rows (no native <select>).  options: ['A1', ...] or [{value,label}] */
  UI.select = function (o) {
    o = o || {};
    var opts = (o.options || []).map(function (x) { return typeof x === 'string' ? { value: x, label: x } : x; });
    var cur = null;
    opts.forEach(function (x) { if (String(x.value) === String(o.value)) cur = x; });
    var cls = 'input input--btn' + (o.size ? ' input--' + o.size : '') + (o.cls ? ' ' + o.cls : '');
    return '<button type="button" class="' + cls + '"' + attrStr({ id: o.id, 'data-select': o.name || o.id || 'select', 'data-value': cur ? cur.value : '', 'data-title': o.title || o.label || o.placeholder || '', 'data-options': JSON.stringify(opts), 'data-ph': o.placeholder || '' }) + '>' +
      '<span class="' + (cur ? 'input__val' : 'input__ph') + '">' + esc(cur ? cur.label : (o.placeholder || '')) + '</span><span class="input__ico">' + icon('chevron-down') + '</span></button>';
  };
  /* sign-up phone field: "+998" | placeholder or digits.  Not an <input> (the in-page numpad types into it); update with UI.phoneSet */
  UI.phoneInput = function (o) {
    o = o || {};
    var digits = String(o.value || '').replace(/\D/g, '');
    return '<div class="input input--phone' + (o.cls ? ' ' + o.cls : '') + '"' + attrStr({ id: o.id, 'data-ph': o.placeholder || 'Phone number' }) + '><span class="input__prefix">+998</span><span class="input__sep"></span>' +
      '<span class="input__ph' + (digits ? ' is-filled' : '') + '">' + esc(digits ? D.data.formatPhone(digits) : (o.placeholder || 'Phone number')) + '</span></div>';
  };
  UI.phoneSet = function (root, digits) {
    var f = root.classList && root.classList.contains('input--phone') ? root : root.querySelector('.input--phone');
    if (!f) return;
    var ph = f.querySelector('.input__ph');
    digits = String(digits || '').replace(/\D/g, '');
    ph.textContent = digits ? D.data.formatPhone(digits) : (f.getAttribute('data-ph') || 'Phone number');
    ph.classList.toggle('is-filled', !!digits);
  };
  /* mask an <input> as DD-MM-YYYY while typing */
  UI.dateMask = function (el) {
    el.addEventListener('input', function () {
      var v = el.value.replace(/\D/g, '').slice(0, 8), out = v.slice(0, 2);
      if (v.length > 2) out += '-' + v.slice(2, 4);
      if (v.length > 4) out += '-' + v.slice(4, 8);
      el.value = out;
    });
  };

  /* ---------------- switch / radio / segmented ---------------- */
  UI.switchEl = function (o) {
    o = o || {};
    return '<button type="button" class="switch" role="switch" aria-checked="' + (o.checked ? 'true' : 'false') + '"' + attrStr({ id: o.id, 'aria-label': o.label, 'data-key': o.key }) + '></button>';
  };
  UI.switchRow = function (o) {
    o = o || {};
    return '<div class="switch-row"><span>' + esc(o.label || '') + '</span>' + UI.switchEl(o) + '</div>';
  };
  UI.radioRow = function (o) {
    o = o || {};
    var on = !!o.checked;
    return '<button type="button" class="radio-row" role="radio" aria-checked="' + (on ? 'true' : 'false') + '"' + (on ? ' aria-current="true"' : '') + attrStr({ 'data-value': o.value, id: o.id }) + '>' +
      '<span class="radio-row__dot">' + icon('radio-off', { cls: 'off' }) + icon('radio-on', { cls: 'on' }) + '</span>' +
      '<span class="radio-row__label">' + esc(o.label || '') + '</span>' + (o.flag ? '<span class="radio-row__flag">' + o.flag + '</span>' : '') + '</button>';
  };
  UI.radioList = function (items, value) {                      /* items: [{value,label,flag}] */
    return '<div class="radio-list" role="radiogroup">' + items.map(function (x) {
      return UI.radioRow({ value: x.value !== undefined ? x.value : x.code, label: x.label, flag: x.flag, checked: String(x.value !== undefined ? x.value : x.code) === String(value) });
    }).join('') + '</div>';
  };
  UI.seg = function (o) {                                       /* items: [{id,label}], active: id */
    o = o || {};
    return '<div class="seg" role="tablist"' + attrStr({ id: o.id }) + '>' + (o.items || []).map(function (x) {
      var on = x.id === o.active;
      return '<button type="button" class="seg__btn" role="tab" aria-selected="' + (on ? 'true' : 'false') + '"' + (on ? ' aria-current="true"' : '') + ' data-value="' + esc(x.id) + '">' + esc(x.label) + '</button>';
    }).join('') + '</div>';
  };

  /* ---------------- cards and rows ---------------- */
  UI.listRow = function (o) {                                   /* white row + arrow chip */
    o = o || {};
    return '<button type="button" class="list-row' + (o.cls ? ' ' + o.cls : '') + '"' + act(o) + '><span class="list-row__text">' + esc(o.label || '') + '</span><span class="list-row__chip">' + icon(o.icon || 'arrow-up-right') + '</span></button>';
  };
  UI.menuRow = function (o) {                                   /* grey card row: icon + text */
    o = o || {};
    return '<button type="button" class="menu-row"' + act(o) + '><span class="menu-row__ico">' + icon(o.icon) + '</span><span class="menu-row__text">' + esc(o.label || '') + '</span></button>';
  };
  UI.menuCard = function (rows) { return '<div class="menu-card">' + rows.map(UI.menuRow).join('') + '</div>'; };
  UI.statCard = function (o) { return '<div class="stat-card"><span class="stat-card__val">' + esc(o.value) + '</span><span class="stat-card__label">' + esc(o.label) + '</span></div>'; };
  UI.statRow = function (cards) { return '<div class="stat-row">' + cards.map(UI.statCard).join('') + '</div>'; };
  UI.avatar = function (o) {
    o = o || {};
    return '<span class="avatar' + (o.size === 'sm' ? ' avatar--sm' : '') + (o.cls ? ' ' + o.cls : '') + '">' + (o.src ? '<img src="' + esc(o.src) + '" alt="">' : esc(o.initials || D.data.initials())) + '</span>';
  };
  UI.ring = function (o) {                                      /* 56 x 56, stroke 8.4 with round caps; the VISIBLE arc (caps included) covers value % of the circle, starting at 12 o'clock, clockwise */
    o = o || {};
    var v = Math.max(0, Math.min(100, o.value || 0)), r = 23.8, c = 2 * Math.PI * r;
    var cap = (4.2 / r) * 180 / Math.PI, sweep = Math.max(0.01, 360 * v / 100 - 2 * cap);
    return '<span class="ring"' + (o.color ? ' style="--ring:' + esc(o.color) + '"' : '') + ' role="img" aria-label="' + v + '%"><svg viewBox="0 0 56 56" width="56" height="56" fill="none" stroke-width="8.4" aria-hidden="true">' +
      '<circle class="ring__track" cx="28" cy="28" r="' + r + '"/>' + (v > 0 ? '<circle class="ring__arc" cx="28" cy="28" r="' + r + '" stroke-dasharray="' + (c * sweep / 360).toFixed(2) + ' ' + c.toFixed(2) + '" stroke-dashoffset="' + (-c * cap / 360).toFixed(2) + '"/>' : '') + '</svg><span>' + v + '%</span></span>';
  };

  /* ---------------- OTP boxes + numeric keypad ---------------- */
  UI.codeBoxes = function (o) {
    o = o || {};
    var n = o.length || 4, v = String(o.value || '').slice(0, n), html = '';
    for (var i = 0; i < n; i++) html += '<div class="code__box' + (i === Math.min(v.length, n - 1) && v.length < n ? ' is-active' : '') + '">' + esc(v.charAt(i)) + '</div>';
    return '<div class="code"' + attrStr({ id: o.id, 'data-len': n }) + '>' + html + '</div>';
  };
  UI.codeSet = function (root, value) {                         /* fill the boxes, move the orange focus to the first empty one */
    var el = root.classList && root.classList.contains('code') ? root : root.querySelector('.code');
    if (!el) return;
    var boxes = el.querySelectorAll('.code__box'), v = String(value || '').slice(0, boxes.length);
    for (var i = 0; i < boxes.length; i++) {
      boxes[i].textContent = v.charAt(i);
      boxes[i].classList.toggle('is-active', i === v.length && v.length < boxes.length);
    }
  };
  var KEY_LETTERS = { '1': '', '2': 'ABC', '3': 'DEF', '4': 'GHI', '5': 'JKL', '6': 'MNO', '7': 'PQRS', '8': 'TUV', '9': 'WXYZ', '0': '' };
  UI.numpad = function () {
    function key(k, extra) {
      return '<button type="button" class="numpad__key' + (extra || '') + '" data-key="' + k + '"><span class="numpad__digit">' + k + '</span>' + (KEY_LETTERS[k] ? '<span class="numpad__letters">' + KEY_LETTERS[k] + '</span>' : '') + '</button>';
    }
    var h = '';
    for (var i = 1; i <= 9; i++) h += key(String(i));
    return '<div class="numpad" role="group" aria-label="Keypad">' + h + '<span class="numpad__gap" aria-hidden="true"></span>' + key('0', ' numpad__key--zero') +
      '<button type="button" class="numpad__key numpad__key--back" data-key="back" aria-label="Delete" aria-disabled="true">' + icon('backspace') + '</button></div>';
  };
  /* wire the keypad: o = {max, value, onChange(value), onFull(), keyboard:true}.  Returns {get, set, clear, destroy}.
   * Dead-click traps handled here: the delete key is aria-disabled while empty, every press bumps data-k on the pad (so a press that
   * changes nothing, e.g. a digit when the field is full, is still a state change), physical keyboard works too. */
  UI.numpadMount = function (root, o) {
    o = o || {};
    var pad = root.classList && root.classList.contains('numpad') ? root : root.querySelector('.numpad');
    var max = o.max || 9, val = String(o.value || '').replace(/\D/g, '').slice(0, max), presses = 0;
    var back = pad.querySelector('[data-key="back"]');
    function sync() { back.setAttribute('aria-disabled', val.length ? 'false' : 'true'); }
    function emit() { sync(); if (o.onChange) o.onChange(val); }
    function press(k) {
      pad.setAttribute('data-k', String(++presses));
      if (k === 'back') { if (!val) return; val = val.slice(0, -1); }
      else if (val.length >= max) { if (o.onFull) o.onFull(); return; }
      else val += k;
      emit();
    }
    function onClick(e) {
      var b = e.target.closest ? e.target.closest('[data-key]') : null;
      if (!b || !pad.contains(b) || b.getAttribute('aria-disabled') === 'true') return;
      press(b.getAttribute('data-key'));
    }
    function onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target && e.target.tagName;
      if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT') return;
      if (/^[0-9]$/.test(e.key)) { press(e.key); e.preventDefault(); }
      else if (e.key === 'Backspace') { press('back'); e.preventDefault(); }
    }
    pad.addEventListener('click', onClick);
    if (o.keyboard !== false) d.addEventListener('keydown', onKey);
    sync();
    return {
      get: function () { return val; },
      set: function (v) { val = String(v || '').replace(/\D/g, '').slice(0, max); emit(); },
      clear: function () { val = ''; emit(); },
      destroy: function () { pad.removeEventListener('click', onClick); d.removeEventListener('keydown', onKey); }
    };
  };

  /* ---------------- bottom sheets ---------------- */
  UI.sheetHtml = function (o) {
    o = o || {};
    var st = (o.pb !== undefined ? '--sheet-pb:' + (+o.pb) + 'px;' : '') + (o.gap !== undefined ? '--sheet-gap:' + (+o.gap) + 'px;' : '') + (o.footPt !== undefined ? '--sheet-foot-pt:' + (+o.footPt) + 'px;' : '') + (o.minH ? 'min-height:' + (+o.minH) + 'px;' : '');
    return '<div class="sheet' + (o.noLine ? ' sheet--noline' : '') + (o.cls ? ' ' + o.cls : '') + '"' + (st ? ' style="' + st + '"' : '') + '><span class="sheet__grab"></span>' +
      '<div class="sheet__head"><h2 class="sheet__title">' + esc(o.title || '') + '</h2><button type="button" class="sheet__close" data-close aria-label="Close">' + icon('xmark') + '</button></div>' +
      '<div class="sheet__body">' + (o.body || '') + '</div>' +
      (o.foot ? '<div class="sheet__foot' + (o.footLine ? ' sheet__foot--line' : '') + '">' + o.foot + '</div>' : '') + '</div>';
  };
  /* opens the sheet and returns {el, root, close}; el = the panel (query your own buttons inside it) */
  UI.sheet = function (o) {
    o = o || {};
    return D.sheet(UI.sheetHtml(o), { onClose: o.onClose, dismiss: o.dismiss, className: o.layerClass });
  };
  /* sheet with radio rows; picking one calls onPick(value, option) and closes */
  UI.pickerSheet = function (o) {
    o = o || {};
    var items = (o.options || []).map(function (x) { return typeof x === 'string' ? { value: x, label: x } : x; });
    var s = UI.sheet({ title: o.title, body: UI.radioList(items, o.value), pb: o.pb !== undefined ? o.pb : 31 });
    s.el.addEventListener('ui:change', function (e) {
      if (e.detail.kind !== 'radio') return;
      var picked = null;
      items.forEach(function (x) { if (String(x.value) === String(e.detail.value)) picked = x; });
      setTimeout(function () { s.close(); }, 140);
      if (o.onPick && picked) o.onPick(picked.value, picked);
    });
    return s;
  };
  /* "Ovoz sifati va aniqlik" (profile) and "Options" (test "..." button): two switches + Saqlash.  Store keys quizTimer / soundEffects. */
  UI.openSoundSheet = function (o) {
    o = o || {};
    var body = '<div class="stack" style="gap:16px">' +
      UI.switchRow({ id: 'ui-sw-timer', label: 'Quiz timer', checked: D.data.settings.quizTimer() }) +
      UI.switchRow({ id: 'ui-sw-sound', label: 'Sound effects', checked: D.data.settings.soundEffects() }) + '</div>';
    var s = UI.sheet({ title: o.title || 'Ovoz sifati va aniqlik', body: body, foot: UI.btn({ tone: 'grey', label: 'Saqlash', id: 'ui-sound-save' }), footLine: true, pb: 53, onClose: o.onClose });
    var save = s.el.querySelector('#ui-sound-save');
    s.el.addEventListener('ui:change', function () { save.classList.remove('btn--grey'); });      /* grey until something changed */
    save.addEventListener('click', function () {
      var vals = { quizTimer: s.el.querySelector('#ui-sw-timer').getAttribute('aria-checked') === 'true', soundEffects: s.el.querySelector('#ui-sw-sound').getAttribute('aria-checked') === 'true' };
      D.store.set('quizTimer', vals.quizTimer);
      D.store.set('soundEffects', vals.soundEffects);
      D.toast('Saqlandi');
      s.close();
      if (o.onSave) o.onSave(vals);
    });
    return s;
  };

  /* ---------------- delegated state handlers (one listener for the whole app) ---------------- */
  d.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    var el = t.closest('.switch');
    if (el) {
      var on = el.getAttribute('aria-checked') !== 'true';
      el.setAttribute('aria-checked', on ? 'true' : 'false');
      fire(el, 'switch', on, on);
      return;
    }
    el = t.closest('.radio-row');
    if (el) {
      var grp = el.closest('[role="radiogroup"]') || el.parentNode;
      Array.prototype.forEach.call(grp.querySelectorAll('.radio-row'), function (r) { r.setAttribute('aria-checked', 'false'); r.removeAttribute('aria-current'); });
      el.setAttribute('aria-checked', 'true');
      el.setAttribute('aria-current', 'true');
      fire(el, 'radio', el.getAttribute('data-value'), true);
      return;
    }
    el = t.closest('.seg__btn');
    if (el) {
      var seg = el.closest('.seg');
      Array.prototype.forEach.call(seg.querySelectorAll('.seg__btn'), function (b) { b.setAttribute('aria-selected', 'false'); b.removeAttribute('aria-current'); });
      el.setAttribute('aria-selected', 'true');
      el.setAttribute('aria-current', 'true');
      fire(el, 'seg', el.getAttribute('data-value'), true);
      return;
    }
    el = t.closest('[data-select]');
    if (el) {
      var opts = [];
      try { opts = JSON.parse(el.getAttribute('data-options') || '[]'); } catch (err) { opts = []; }
      UI.pickerSheet({
        title: el.getAttribute('data-title'), options: opts, value: el.getAttribute('data-value'),
        onPick: function (val, opt) {
          el.setAttribute('data-value', val);
          var lab = el.querySelector('.input__ph, .input__val');
          lab.textContent = opt.label;
          lab.className = 'input__val';
          fire(el, 'select', val, true);
        }
      });
    }
  });
})(window, document);
