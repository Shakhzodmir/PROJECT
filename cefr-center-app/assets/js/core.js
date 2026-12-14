/* core.js - helpers shared by every demo (classic script, no modules, no network).
 * Exposes window.DEMO:  config, store, theme, toast, sheet, modal, closeLayers, icon, on, esc, reset
 * and ONE global click handler for declarative attributes (so a screen needs no JS for plain links):
 *   data-go="route"      go to a route (SPA hash route "login", "course/12") - or a page URL in a multipage site ("about.html")
 *   data-back            go back (history)
 *   data-toast="text"    show a toast (empty value = the default "Demo" text)
 *   data-demo            same as data-toast with the default text  -> use for "not part of the prototype" actions
 *   data-close           close the sheet / modal that contains the element
 * Load order:  routes.js (sets DEMO.config / routes)  ->  core.js  ->  router.js (SPA only)  ->  ...  ->  boot.js
 */
(function (w, d) {
  'use strict';
  var D = (w.DEMO = w.DEMO || {});
  var base = { name: 'demo', title: 'Demo', stage: 'phone', home: 'home', designWidth: 393, designHeight: 852, transitions: true, statusBar: true, theme: 'light', toast: 'Demo - this feature is not part of the prototype' };
  var cfg = (D.config = D.config || {});
  Object.keys(base).forEach(function (k) { if (cfg[k] === undefined) cfg[k] = base[k]; });

  /* ---------------- store: localStorage with in-memory fallback (file:// in some browsers) ---------------- */
  var mem = {};
  var ls = null;
  try { ls = w.localStorage; ls.setItem('__demo_t', '1'); ls.removeItem('__demo_t'); } catch (e) { ls = null; }
  function sk(k) { return cfg.name + ':' + k; }
  D.store = {
    get: function (k, def) {
      var raw = ls ? ls.getItem(sk(k)) : mem[sk(k)];
      if (raw === null || raw === undefined) return def;
      try { return JSON.parse(raw); } catch (e) { return def; }
    },
    set: function (k, v) { var raw = JSON.stringify(v); if (ls) ls.setItem(sk(k), raw); else mem[sk(k)] = raw; return v; },
    del: function (k) { if (ls) ls.removeItem(sk(k)); else delete mem[sk(k)]; },
    clear: function () {
      var p = cfg.name + ':';
      if (ls) { Object.keys(ls).forEach(function (k) { if (k.indexOf(p) === 0) ls.removeItem(k); }); }
      mem = {};
    }
  };
  D.reset = function () {
    D.store.clear();
    try { w.sessionStorage.clear(); } catch (e) { /* ignore */ }
    if (D.go) { w.location.hash = '#/' + cfg.home; }
    w.location.reload();
  };

  /* ---------------- small helpers ---------------- */
  D.esc = function (s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  D.$ = function (sel, root) { return (root || d).querySelector(sel); };
  D.$$ = function (sel, root) { return Array.prototype.slice.call((root || d).querySelectorAll(sel)); };
  /* D.on(root, 'click', '.item', fn)  - delegated listener; fn(event, matchedElement) */
  D.on = function (root, type, sel, fn) {
    root.addEventListener(type, function (e) {
      var t = e.target && e.target.closest ? e.target.closest(sel) : null;
      if (t && root.contains(t)) fn.call(t, e, t);
    });
  };

  /* ---------------- theme (light/dark via data-theme on <html>; tokens.css decides the colours) ---------------- */
  D.theme = {
    get: function () { return d.documentElement.getAttribute('data-theme') || 'light'; },
    set: function (t) { d.documentElement.setAttribute('data-theme', t); D.store.set('theme', t); d.dispatchEvent(new CustomEvent('demo:theme', { detail: t })); return t; },
    toggle: function () { return D.theme.set(D.theme.get() === 'dark' ? 'light' : 'dark'); },
    init: function () { d.documentElement.setAttribute('data-theme', D.store.get('theme', cfg.theme)); }
  };

  /* ---------------- overlays: toast / sheet / modal live in #overlays (inside the phone) or <body> ---------------- */
  function overlayRoot() { return d.getElementById('overlays') || d.body; }
  var toastTimer = null;
  D.toast = function (msg, ms) {
    var t = d.getElementById('demo-toast');
    if (!t) {
      t = d.createElement('div');
      t.id = 'demo-toast';
      t.className = 'demo-toast';
      t.setAttribute('role', 'status');
      overlayRoot().appendChild(t);
    }
    t.textContent = msg || cfg.toast;
    void t.offsetWidth;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, ms || 2200);
  };

  function layer(kind, content, opts) {
    opts = opts || {};
    var wrap = d.createElement('div');
    wrap.className = 'demo-layer demo-' + kind + (opts.className ? ' ' + opts.className : '');
    wrap.innerHTML = '<div class="demo-backdrop"></div><div class="demo-panel" role="dialog" aria-modal="true"></div>';
    var panel = wrap.querySelector('.demo-panel');
    if (typeof content === 'string') panel.innerHTML = content; else if (content && content.nodeType) panel.appendChild(content);
    overlayRoot().appendChild(wrap);
    void wrap.offsetWidth;
    wrap.classList.add('open');
    var closed = false;
    function onKey(e) { if (e.key === 'Escape') close(); }
    function close() {
      if (closed) return;
      closed = true;
      d.removeEventListener('keydown', onKey);
      wrap.classList.remove('open');
      setTimeout(function () { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 230);
      if (opts.onClose) opts.onClose();
    }
    d.addEventListener('keydown', onKey);
    wrap.addEventListener('click', function (e) {
      if (e.target.classList.contains('demo-backdrop')) { if (opts.dismiss !== false) close(); return; }
      if (e.target.closest && e.target.closest('[data-close]')) close();
    });
    wrap.__close = close;
    return { el: panel, root: wrap, close: close };
  }
  D.sheet = function (content, opts) { return layer('sheet', content, opts); };   /* bottom sheet (full width, slides up) */
  D.modal = function (content, opts) { return layer('modal', content, opts); };   /* centred dialog */
  D.closeLayers = function () {
    D.$$('.demo-layer').forEach(function (l) { if (l.__close) l.__close(); else if (l.parentNode) l.parentNode.removeChild(l); });
  };

  /* ---------------- icons: DEMO.icons[name] = '<svg ...>' (written by _tools/mkicons.mjs into assets/js/icons-data.js) ---------------- */
  D.icons = D.icons || {};
  D.icon = function (name, o) {
    o = o || {};
    var svg = D.icons[name];
    if (!svg) { if (w.console) console.warn('[demo] missing icon: ' + name); return ''; }
    var attrs = '';
    if (o.size) attrs += ' width="' + o.size + '" height="' + o.size + '"';
    if (o.cls) attrs += ' class="' + o.cls + '"';
    if (o.color) attrs += ' style="color:' + o.color + '"';
    return attrs ? svg.replace('<svg', '<svg' + attrs) : svg;
  };

  /* ---------------- ONE global click handler for the data-* attributes ---------------- */
  d.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-go],[data-back],[data-toast],[data-demo]') : null;
    if (!t) return;
    if (t.matches('a')) e.preventDefault();
    if (t.hasAttribute('data-back')) { if (D.back) D.back(); else w.history.back(); return; }
    if (t.hasAttribute('data-go')) {
      var to = t.getAttribute('data-go');
      if (D.go) D.go(to); else w.location.href = to;
      return;
    }
    if (t.hasAttribute('data-toast')) { D.toast(t.getAttribute('data-toast') || null); return; }
    if (t.hasAttribute('data-demo')) { D.toast(t.getAttribute('data-demo') || null); }
  });
  /* ---------------- optional link back to the portfolio hub: set DEMO.config.hub = '../index.html' (done by the hub stage) ---------------- */
  D.hubLink = function () {
    if (!cfg.hub || d.getElementById('demo-hub')) return;
    var note = d.getElementById('stage-note');
    if (note) {
      note.insertAdjacentHTML('beforeend', ' &middot; <a id="demo-hub" href="' + cfg.hub + '">&larr; all projects</a>');
      return;
    }
    var a = d.createElement('a');
    a.id = 'demo-hub';
    a.href = cfg.hub;
    a.textContent = '\u2190 Projects';
    a.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2147483000;padding:7px 12px;border-radius:999px;background:rgba(17,24,39,.88);color:#fff;font:600 12px/1 system-ui,-apple-system,Segoe UI,sans-serif;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.25)';
    (d.body || d.documentElement).appendChild(a);
  };
  D.hubLink();
})(window, document);
