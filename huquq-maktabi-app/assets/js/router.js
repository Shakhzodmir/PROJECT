/* router.js - hash router + stage (phone or desktop) for SPA demos.  Needs core.js first.
 *
 * Screen contract (one call per screen, usually in assets/js/screens/<package>.js):
 *   DEMO.register('course/:id', {
 *     title:     'Course',               // document.title + the list on #/__screens
 *     pkg:       'courses',              // group name on #/__screens (optional)
 *     sample:    'course/1',             // concrete URL used by audits - REQUIRED when the pattern has :params
 *     root:      true,                   // tab-bar "root" screen: resets the back stack, cross-fade instead of slide
 *     layout:    'fixed',                // 'fixed' = screen does not scroll itself: header/footer stay, put the scrolling part into <div class="scroll">
 *     statusbar: 'light',                // 'light' = white fake status-bar icons (for dark backgrounds); default dark
 *     className: 'my-extra-class',
 *     render:    function (params, query) { return '<div>..</div>'; },   // HTML string or Element
 *     mount:     function (el, params, query) { ... },                   // wire events; el = <section class="screen">
 *     unmount:   function (el) { ... }
 *   });
 * DEMO.go('login') / DEMO.go('course/12', {replace:true}) / DEMO.back()      (or <a href="#/login"> / data-go="login" / data-back)
 * NO auth guards: every route must open by deep link (audits and reviewers do exactly that).
 * DEMO.routes   = planned routes from routes.js  [{route,title,pkg,sample?}]  (shown on #/__screens, checked by DEMO.missing())
 * window.DEMO_ROUTES is built at start from every registered route:  ['#/login','#/home',...]
 */
(function (w, d) {
  'use strict';
  var D = w.DEMO;
  var cfg = D.config;
  var defs = [];
  var registered = [];
  var appEl = null, deviceEl = null, wrapEl = null, sbEl = null;
  var cur = null, stack = [], scrollMem = {};
  var pending = null, cleanup = null, skipNext = false;
  var reduce = false;
  try { reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { reduce = false; }

  function compile(p) {
    var keys = [];
    var src = p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/:([A-Za-z_][A-Za-z0-9_]*)/g, function (_, k) { keys.push(k); return '([^/]+)'; });
    return { re: new RegExp('^' + src + '$'), keys: keys };
  }

  D.register = function (pattern, def) {
    def = def || {};
    def.pattern = pattern;
    var c = compile(pattern);
    defs.push({ pattern: pattern, re: c.re, keys: c.keys, def: def });
    registered.push({ route: pattern, sample: def.sample || (c.keys.length ? null : pattern), title: def.title || pattern, pkg: def.pkg || '' });
    return def;
  };
  D.registered = function () { return registered.slice(); };
  D.missing = function () {
    var have = {};
    registered.forEach(function (r) { have[r.route] = 1; });
    return (D.routes || []).map(function (r) { return r.route; }).filter(function (r) { return !have[r]; });
  };

  function parseHash() {
    var h = (w.location.hash || '').replace(/^#\/?/, '');
    var q = h.indexOf('?');
    var qs = '';
    if (q >= 0) { qs = h.slice(q + 1); h = h.slice(0, q); }
    var query = {};
    qs.split('&').forEach(function (kv) {
      if (!kv) return;
      var p = kv.split('=');
      query[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || '');
    });
    return { path: h.replace(/\/+$/, '') || cfg.home, query: query };
  }
  function match(path) {
    for (var i = 0; i < defs.length; i++) {
      var m = defs[i].re.exec(path);
      if (m) {
        var params = {};
        defs[i].keys.forEach(function (k, j) { params[k] = decodeURIComponent(m[j + 1]); });
        return { d: defs[i], params: params };
      }
    }
    return null;
  }

  D.go = function (path, opts) {
    opts = opts || {};
    path = String(path).replace(/^#?\/?/, '');
    var target = '#/' + path;
    if (w.location.hash === target) return;
    pending = { dir: opts.replace ? 'replace' : 'forward' };
    if (opts.replace) w.location.replace(target); else w.location.hash = target;
  };
  D.back = function () {
    if (stack.length > 1) { pending = { dir: 'back' }; w.history.back(); }
    else if (cur && cur.path !== cfg.home) D.go(cfg.home, { replace: true });
  };
  D.current = function () { return cur ? { path: cur.path, pattern: cur.pattern, el: cur.el } : null; };

  /* ---------- scroll helpers (phone: the screen / .scroll element scrolls, desktop: the window) ---------- */
  function scroller(el) { return (el.classList.contains('screen-fixed') && el.querySelector('.scroll')) || el; }
  function getScroll(c) { return cfg.stage === 'desktop' ? (w.pageYOffset || 0) : scroller(c.el).scrollTop; }
  function setScroll(el, v) { if (cfg.stage === 'desktop') w.scrollTo(0, v); else scroller(el).scrollTop = v; }

  function onHash() {
    var h = parseHash();
    var dir;
    if (pending) { dir = pending.dir; pending = null; }
    else if (stack.length > 1 && stack[stack.length - 2] === h.path) dir = 'back';
    else if (stack[stack.length - 1] === h.path) dir = 'none';
    else dir = 'forward';
    var m = match(h.path);
    if (m && m.d.def.root) { stack = [h.path]; if (dir === 'forward' || dir === 'back') dir = 'fade'; }
    else if (dir === 'forward') stack.push(h.path);
    else if (dir === 'back') { stack.pop(); if (stack[stack.length - 1] !== h.path) stack.push(h.path); }
    else if (dir === 'replace') { if (stack.length) stack[stack.length - 1] = h.path; else stack.push(h.path); }
    show(h, m, dir);
  }

  function show(h, m, dir) {
    if (cleanup) cleanup();
    if (!m) m = match('404');
    if (!m) {
      if (h.path !== cfg.home && match(cfg.home)) { D.go(cfg.home, { replace: true }); return; }
      appEl.innerHTML = '<div class="demo-missing">Screen "' + D.esc(h.path) + '" is not built yet. <a href="#/__screens">All screens</a></div>';
      return;
    }
    var def = m.d.def;
    var el = d.createElement('section');
    el.className = 'screen' + (def.layout === 'fixed' ? ' screen-fixed' : '') + (def.className ? ' ' + def.className : '');
    el.setAttribute('data-screen', m.d.pattern);
    var out = '';
    try { out = def.render ? def.render(m.params, h.query) : ''; }
    catch (err) { if (w.console) console.error('[demo] render failed: ' + m.d.pattern, err); out = '<div class="demo-missing">Render error in "' + D.esc(m.d.pattern) + '": ' + D.esc(err && err.message) + '</div>'; }
    if (typeof out === 'string') el.innerHTML = out; else if (out && out.nodeType) el.appendChild(out);

    var prev = cur;
    if (prev) {
      scrollMem[prev.path] = getScroll(prev);
      try { if (prev.def.unmount) prev.def.unmount(prev.el); } catch (e1) { if (w.console) console.error(e1); }
    }
    D.closeLayers();
    appEl.appendChild(el);
    cur = { path: h.path, el: el, def: def, pattern: m.d.pattern };
    try { if (def.mount) def.mount(el, m.params, h.query); }
    catch (err2) { if (w.console) console.error('[demo] mount failed: ' + m.d.pattern, err2); }
    if (sbEl) sbEl.className = def.statusbar === 'light' ? 'light' : 'dark';
    var allLink = d.querySelector('#stage-note a[href="#/__screens"]:not([data-act])');
    if (allLink) { if (m.d.pattern === '__screens') allLink.setAttribute('aria-current', 'page'); else allLink.removeAttribute('aria-current'); }
    d.title = (def.title ? def.title + ' - ' : '') + cfg.title;
    if (dir === 'back' && scrollMem[h.path]) setScroll(el, scrollMem[h.path]);
    else if (cfg.stage === 'desktop') w.scrollTo(0, 0);
    transition(prev, el, dir);
    d.dispatchEvent(new CustomEvent('demo:route', { detail: { path: h.path, pattern: m.d.pattern, dir: dir } }));
  }

  function transition(prev, el, dir) {
    if (!prev) return;
    var kind = dir === 'forward' ? 'forward' : dir === 'back' ? 'back' : dir === 'none' ? null : 'fade';
    if (!kind || reduce || cfg.transitions === false || cfg.stage === 'desktop') { prev.el.parentNode && prev.el.parentNode.removeChild(prev.el); return; }
    el.classList.add('anim-in-' + kind);
    prev.el.classList.add('anim-out-' + kind);
    void el.offsetWidth;
    el.classList.add('go');
    prev.el.classList.add('go');
    var done = false;
    function fin() {
      if (done) return;
      done = true;
      if (prev.el.parentNode) prev.el.parentNode.removeChild(prev.el);
      el.classList.remove('anim-in-' + kind, 'go');
      cleanup = null;
    }
    cleanup = fin;
    setTimeout(fin, kind === 'fade' ? 190 : 290);
  }

  /* ---------- stage: phone bezel scaled to fit the window, or plain desktop page ---------- */
  var SB_SIGNAL = '<svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>';
  var SB_WIFI = '<svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor"><path d="M8.5 2.4a9.2 9.2 0 0 1 6.3 2.5l1-1.1A10.7 10.7 0 0 0 8.5.9 10.7 10.7 0 0 0 1.2 3.8l1 1.1A9.2 9.2 0 0 1 8.5 2.4Z"/><path d="M8.5 5.7a6 6 0 0 1 4 1.6l1-1.1a7.5 7.5 0 0 0-10 0l1 1.1a6 6 0 0 1 4-1.6Z"/><path d="M8.5 9a2.8 2.8 0 0 1 1.8.7L8.5 11.6 6.7 9.7A2.8 2.8 0 0 1 8.5 9Z"/></svg>';
  var SB_BATT = '<svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x=".5" y=".5" width="22" height="12" rx="3.5" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="19" height="9" rx="2" fill="currentColor"/><path d="M24 4.5v4c.8-.3 1.5-1.1 1.5-2s-.7-1.7-1.5-2Z" fill="currentColor" opacity=".5"/></svg>';

  function fit() {
    if (cfg.stage !== 'phone' || !wrapEl) return;
    var small = false;
    try { small = w.matchMedia('(max-width: 500px), (max-height: 520px)').matches; } catch (e) { small = false; }
    if (small) { wrapEl.removeAttribute('style'); deviceEl.removeAttribute('style'); return; }
    var bw = cfg.designWidth + 20, bh = cfg.designHeight + 20;
    var s = Math.max(0.4, Math.min(1, (w.innerHeight - 70) / bh, (w.innerWidth - 24) / bw));
    wrapEl.style.width = Math.round(bw * s) + 'px';
    wrapEl.style.height = Math.round(bh * s) + 'px';
    deviceEl.style.width = cfg.designWidth + 'px';
    deviceEl.style.height = cfg.designHeight + 'px';
    deviceEl.style.transform = 'scale(' + s + ')';
  }

  function buildStage() {
    var body = d.body;
    body.classList.add(cfg.stage === 'desktop' ? 'demo-desktop' : 'demo-phone');
    if (!d.getElementById('stage')) {
      body.innerHTML = '<div id="stage"><div id="device-wrap"><div id="device"><div id="app"></div><div id="overlays"></div></div></div>' +
        (cfg.stage === 'phone' ? '<div id="stage-note">DEMO &middot; mock data &middot; <a href="#/__screens">all screens</a> &middot; <a href="#/__screens" data-act="reset-demo">reset</a></div>' : '') + '</div>';
    }
    if (cfg.stage !== 'phone') { var note = d.getElementById('stage-note'); if (note && note.parentNode) note.parentNode.removeChild(note); }
    appEl = d.getElementById('app');
    deviceEl = d.getElementById('device');
    wrapEl = d.getElementById('device-wrap');
    if (cfg.stage === 'phone' && cfg.statusBar !== false && !d.getElementById('statusbar')) {
      sbEl = d.createElement('div');
      sbEl.id = 'statusbar';
      sbEl.className = 'dark';
      sbEl.innerHTML = '<span class="sb-time">9:41</span><span class="sb-island"></span><span class="sb-icons">' + SB_SIGNAL + SB_WIFI + SB_BATT + '</span>';
      deviceEl.insertBefore(sbEl, d.getElementById('overlays'));
    }
    var reset = d.querySelector('[data-act="reset-demo"]');
    if (reset) reset.addEventListener('click', function (e) { e.preventDefault(); D.reset(); });
  }

  /* ---------- built-in index of all screens: #/__screens ---------- */
  function registerIndex() {
    D.register('__screens', {
      title: 'All screens',
      render: function () {
        var have = {};
        registered.forEach(function (r) { have[r.route] = r; });
        var rows = (D.routes && D.routes.length ? D.routes : registered).map(function (r) { return { route: r.route, title: r.title || r.route, pkg: r.pkg || '', sample: r.sample || (have[r.route] && have[r.route].sample) || (r.route.indexOf(':') < 0 ? r.route : null) }; });
        var groups = {}, order = [];
        rows.forEach(function (r) { var g = r.pkg || 'screens'; if (!groups[g]) { groups[g] = []; order.push(g); } groups[g].push(r); });
        var built = rows.filter(function (r) { return have[r.route]; }).length;
        var html = '<div class="demo-index"><h1>' + D.esc(cfg.title) + '</h1><p class="sub">All screens of the prototype &middot; ' + built + ' of ' + rows.length + ' built &middot; mock data, nothing is sent anywhere.</p>';
        order.forEach(function (g) {
          html += '<h2>' + D.esc(g) + '</h2><ul>';
          groups[g].forEach(function (r) {
            if (have[r.route] && r.sample) html += '<li><a href="#/' + D.esc(r.sample) + '">' + D.esc(r.title) + '</a> <small>' + D.esc(r.route) + '</small></li>';
            else html += '<li class="missing"><span>' + D.esc(r.title) + '</span> <small>' + D.esc(r.route) + (have[r.route] ? '' : ' - not built') + '</small></li>';
          });
          html += '</ul>';
        });
        html += '<p><button type="button" class="demo-btn" data-act="reset">Reset demo data</button> <a class="demo-btn" href="#/' + D.esc(cfg.home) + '">Start</a></p></div>';
        return html;
      },
      mount: function (el) { var b = el.querySelector('[data-act="reset"]'); if (b) b.addEventListener('click', D.reset); }
    });
  }

  D.start = function () {
    D.theme.init();
    buildStage();
    registerIndex();
    var seen = {}, list = [];
    registered.forEach(function (r) {
      if (r.route === '__screens') return;
      var s = r.sample;
      if (s && !seen[s]) { seen[s] = 1; list.push('#/' + s); }
    });
    list.push('#/__screens');
    w.DEMO_ROUTES = list;
    fit();
    w.addEventListener('resize', fit);
    var h0 = w.location.hash;
    if (!h0 || h0 === '#' || h0 === '#/') { skipNext = true; w.location.replace('#/' + cfg.home); }
    w.addEventListener('hashchange', function () { if (skipNext) { skipNext = false; return; } onHash(); });
    onHash();
    if (D.hubLink) D.hubLink();
  };
})(window, document);
