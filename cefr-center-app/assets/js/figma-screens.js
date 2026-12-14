/* figma-screens.js - screens that are not hand-built yet: the Figma export as a picture with click zones.
 * Data: window.DEMO_FIGMA (figma-screens-data.js). A route that a real screen has already registered is skipped,
 * so writing the real screen later replaces the picture with no other change. */
(function (w, d) {
  'use strict';
  var D = w.DEMO, screens = w.DEMO_FIGMA || {};
  var have = {};
  D.registered().forEach(function (r) { have[r.route] = 1; });

  var css = d.createElement('style');
  css.textContent =
    'body.figma-own-bar #statusbar{visibility:hidden}' +
    '.screen.figma-screen{background:#fff;padding:0}' +
    '.fs{max-width:1440px;margin:0 auto}' +
    '.fs-page,.fs-foot{position:relative;overflow:hidden;width:100%}' +
    '.fs-foot{position:sticky;bottom:0;z-index:2}' +
    '.fs-page>img{display:block;width:100%;height:auto}' +
    '.fs-foot>img{position:absolute;left:0;bottom:0;width:100%;height:auto}' +
    '.fs-z{position:absolute;display:block;border-radius:8px;-webkit-tap-highlight-color:transparent}' +
    '.fs-z:focus-visible,.fs.hint .fs-z{background:rgba(80,120,255,.20);box-shadow:inset 0 0 0 2px rgba(80,120,255,.85)}' +
    '.fs .tabbar{position:sticky;bottom:0}';
  d.head.appendChild(css);

  function pct(v, of) { return (v / of * 100).toFixed(3) + '%'; }
  /* zones between top and top+height, positioned relative to that slice */
  function zones(s, top, height, pick) {
    return s.z.filter(pick).map(function (z) {
      var to = z[4];
      return '<a class="fs-z" href="#/' + D.esc(to) + '" data-go="' + D.esc(to) + '" aria-label="' + D.esc(to) +
        '" style="left:' + pct(z[0], s.w) + ';top:' + pct(z[1] - top, height) + ';width:' + pct(z[2], s.w) + ';height:' + pct(z[3], height) + '"></a>';
    }).join('');
  }

  function html(s) {
    var foot = s.foot || 0, page = s.h - foot;
    function inFoot(z) { return foot && z[1] + z[3] / 2 > page; }
    var img = '<img src="' + D.esc(s.img) + '" alt="' + D.esc(s.title) + '">';
    var out = '<div class="fs"><div class="fs-page" style="aspect-ratio:' + s.w + '/' + page + '">' + img +
      zones(s, 0, page, function (z) { return !inFoot(z); }) + '</div>';
    if (foot) out += '<div class="fs-foot" style="aspect-ratio:' + s.w + '/' + foot + '">' + img.replace(/alt="[^"]*"/, 'alt=""') + zones(s, page, foot, inFoot) + '</div>';
    if (s.bar && w.UI && w.UI.tabbar) out += w.UI.tabbar(s.bar);
    return out + '</div>';
  }

  Object.keys(screens).forEach(function (route) {
    if (have[route]) return;
    var s = screens[route], timer = null;
    D.register(route, {
      title: s.title,
      pkg: 'figma pictures',
      sample: s.sample,
      root: s.root,
      className: 'figma-screen',
      render: function () { return html(s); },
      mount: function (el) {
        if (s.ownBar) d.body.classList.add('figma-own-bar');
        /* a tap outside every zone shows where the zones are */
        el.addEventListener('click', function (e) {
          if (e.target.closest('a,button')) return;
          var box = el.querySelector('.fs');
          box.classList.add('hint');
          clearTimeout(timer);
          timer = setTimeout(function () { box.classList.remove('hint'); }, 700);
        });
      },
      unmount: function () { d.body.classList.remove('figma-own-bar'); }
    });
  });
})(window, document);
