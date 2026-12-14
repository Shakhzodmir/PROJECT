/* ui.js - shared UI builders (window.UI). Classic script, no modules. Load order: routes, core, icons-data, data, ui, layout, pages/<page>.
 * Every builder returns an HTML STRING (use UI.mount(target, html) or element.innerHTML = html), every UI.init* function wires behaviour
 * on already rendered markup (event delegation, safe to call twice). Markup + class names are documented in components.css.
 * Navigation: real <a href="page.html">; "not designed" actions are <button data-demo> (core.js shows the Demo toast). */
(function (w, d) {
  'use strict';
  var D = w.DEMO;
  var esc = D.esc;
  var UI = (w.UI = w.UI || {});
  UI.esc = esc;
  UI.toast = function (msg, ms) { D.toast(msg, ms); };
  UI.icon = function (name, o) { return D.icon(name, o); };       /* '<svg ...>' string, currentColor; o = {size, cls, color} */
  UI.mount = function (target, html) {                           /* UI.mount('#grid', html) | UI.mount(element, html) */
    var el = typeof target === 'string' ? d.querySelector(target) : target;
    if (el) el.innerHTML = html;
    return el;
  };

  function extraAttrs(o) {                                       /* o.attrs = {id:'x', 'aria-label':'y', hidden:true} */
    var s = '', a = (o && o.attrs) || {};
    Object.keys(a).forEach(function (k) { if (a[k] === true) s += ' ' + k; else if (a[k] !== false && a[k] != null) s += ' ' + k + '="' + esc(a[k]) + '"'; });
    return s;
  }
  function demoAttr(toast) { return toast === undefined || toast === true || toast === '' ? ' data-demo' : ' data-toast="' + esc(toast) + '"'; }

  /* ---------------- buttons ---------------- */
  /* UI.button({label, href, toast, size:'lg'|'md'|'sm', variant:'primary'|'tinted'|'gray'|'plain', icon, iconRight, block, cls, type, attrs})
   * href -> <a>; no href -> <button> that shows the Demo toast (toast:'own text' to change it; type:'submit' for form buttons). */
  UI.button = function (o) {
    o = o || {};
    var cls = 'btn' + (o.size === 'lg' ? ' btn--lg' : o.size === 'sm' ? ' btn--sm' : '') +
      (o.variant && o.variant !== 'primary' ? ' btn--' + o.variant : '') + (o.block ? ' btn--block' : '') + (o.cls ? ' ' + o.cls : '');
    var inner = (o.icon ? '<span class="btn__icon" aria-hidden="true">' + D.icon(o.icon) + '</span>' : '') +
      '<span class="btn__label">' + esc(o.label) + '</span>' +
      (o.iconRight ? '<span class="btn__icon btn__icon--right" aria-hidden="true">' + D.icon(o.iconRight) + '</span>' : '');
    if (o.href) return '<a class="' + cls + '" href="' + esc(o.href) + '"' + extraAttrs(o) + '>' + inner + '</a>';
    var type = o.type || 'button';
    return '<button type="' + type + '" class="' + cls + '"' + (type === 'submit' ? '' : demoAttr(o.toast)) + extraAttrs(o) + '>' + inner + '</button>';
  };
  /* the light-blue icon square: UI.iconChip('language', 'lg'|'md'|'sm') */
  UI.iconChip = function (name, size) {
    return '<span class="icon-chip icon-chip--' + (size || 'lg') + '" aria-hidden="true">' + D.icon(name) + '</span>';
  };

  /* ---------------- cards ---------------- */
  /* UI.serviceCard({title, text, href, icon}) - href -> link card, no href -> Demo-toast button card. UI.serviceCards(list) = all joined. */
  UI.serviceCard = function (s) {
    var inner = UI.iconChip(s.icon || 'language', 'lg') +
      '<span class="service-card__body"><span class="service-card__title">' + esc(s.title) + '</span><span class="service-card__text">' + esc(s.text) + '</span></span>';
    return s.href ? '<a class="service-card" href="' + esc(s.href) + '">' + inner + '</a>'
      : '<button type="button" class="service-card" data-demo>' + inner + '</button>';
  };
  UI.serviceCards = function (list) { return (list || D.data.services).map(UI.serviceCard).join(''); };
  /* UI.advantageCard({title, text, icon}) - static card. UI.advantageCards(list) */
  UI.advantageCard = function (a, level) {
    var h = 'h' + (level || 3);
    return '<article class="advantage-card">' + UI.iconChip(a.icon || 'play-circle', 'md') +
      '<div class="advantage-card__body"><' + h + ' class="advantage-card__title">' + esc(a.title) + '</' + h + '><p class="advantage-card__text">' + esc(a.text) + '</p></div></article>';
  };
  UI.advantageCards = function (list, level) { return (list || D.data.advantages).map(function (a) { return UI.advantageCard(a, level); }).join(''); };
  /* UI.newsCard({title, date, excerpt, img, href, alt}) - link card (href default news-article.html). Get the text with DEMO.data.newsItem(i). */
  UI.newsCard = function (n, level) {
    var h = 'h' + (level || 3);
    return '<a class="news-card" href="' + esc(n.href || 'news-article.html') + '">' +
      (n.img ? '<img class="news-card__cover" src="' + esc(n.img) + '" alt="' + esc(n.alt || '') + '" loading="lazy" width="400" height="280">' : '<span class="news-card__cover"></span>') +
      '<span class="news-card__date">' + esc(n.date) + '</span><' + h + ' class="news-card__title">' + esc(n.title) + '</' + h + '>' +
      '<span class="news-card__text">' + esc(n.excerpt) + '</span></a>';
  };

  /* ---------------- socials ---------------- */
  /* UI.socials({variant:'footer'|'blue'}) -> <ul class="socials ..."> 4 Demo-toast buttons (Telegram, Instagram, YouTube, Facebook) */
  UI.socials = function (o) {
    o = o || {};
    return '<ul class="socials' + (o.variant === 'footer' ? ' socials--footer' : '') + '">' + D.data.socials.map(function (s) {
      return '<li><button type="button" class="social" data-demo aria-label="' + esc(s.label) + '">' + D.icon(s.icon) + '</button></li>';
    }).join('') + '</ul>';
  };

  /* ---------------- accordion (technologies + FAQ on index) ---------------- */
  var accN = 0;
  /* UI.accordion([{title, html, open}], {variant:'tech'|'faq', single:true}) -> html. Then UI.initAccordions(root) once. */
  UI.accordion = function (items, o) {
    o = o || {};
    var uid = 'acc' + (++accN);
    return '<div class="accordion accordion--' + (o.variant || 'faq') + '" data-accordion' + (o.single === false ? ' data-multi' : '') + '>' +
      items.map(function (it, i) {
        var id = uid + '-' + i;
        return '<div class="accordion__item' + (it.open ? ' is-open' : '') + '">' +
          '<h3 class="accordion__h"><button type="button" class="accordion__head" id="' + id + '-h" aria-expanded="' + (it.open ? 'true' : 'false') + '" aria-controls="' + id + '">' +
          '<span class="accordion__title">' + esc(it.title) + '</span>' + D.icon('chevron-down-lg', { cls: 'accordion__chev' }) + '</button></h3>' +
          '<div class="accordion__body" id="' + id + '" role="region" aria-labelledby="' + id + '-h">' + (it.html || '') + '</div></div>';
      }).join('') + '</div>';
  };
  UI.initAccordions = function (root) {
    root = root || d;
    if (root.__accInit) return;
    root.__accInit = true;
    D.on(root, 'click', '.accordion__head', function (e, head) {
      var item = head.closest('.accordion__item'), acc = item.parentNode, open = !item.classList.contains('is-open');
      if (open && !acc.hasAttribute('data-multi')) {
        D.$$('.accordion__item.is-open', acc).forEach(function (o) { o.classList.remove('is-open'); D.$('.accordion__head', o).setAttribute('aria-expanded', 'false'); });
      }
      item.classList.toggle('is-open', open);
      head.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  };

  /* ---------------- tabs / filter ---------------- */
  /* UI.tabs([{key,label}], activeKey) -> html;  UI.initTabs(root, function(key){...}) */
  UI.tabs = function (list, active) {
    return '<div class="tabs" role="tablist">' + list.map(function (t) {
      var on = t.key === active;
      return '<button type="button" class="tab' + (on ? ' is-active' : '') + '" role="tab" aria-selected="' + on + '" data-tab="' + esc(t.key) + '">' + esc(t.label) + '</button>';
    }).join('') + '</div>';
  };
  UI.initTabs = function (root, onChange) {
    if (!root || root.__tabsInit) return;                       /* once per tab strip */
    root.__tabsInit = true;
    D.on(root, 'click', '.tab', function (e, tab) {
      D.$$('.tab', tab.parentNode).forEach(function (t) { var on = t === tab; t.classList.toggle('is-active', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); });
      if (onChange) onChange(tab.getAttribute('data-tab'), tab);
    });
  };

  /* ---------------- forms ---------------- */
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function fieldOf(el) { return el.closest('.field'); }
  function setError(el, msg) {
    var f = fieldOf(el), err = f && f.querySelector('.field__error');
    if (!msg) { el.classList.remove('is-invalid'); el.removeAttribute('aria-invalid'); if (err) err.parentNode.removeChild(err); return; }
    el.classList.add('is-invalid'); el.setAttribute('aria-invalid', 'true');
    if (!err && f) { err = d.createElement('p'); err.className = 'field__error'; err.setAttribute('role', 'alert'); f.appendChild(err); }
    if (err) err.textContent = msg;
  }
  /* UI.validateForm(form) -> {ok, errors:[{el,msg}]}  rules: [required] -> not empty, type=email -> format. Shows the errors under the fields. */
  UI.validateForm = function (form) {
    var E = D.data.contactForm.errors, errors = [];
    D.$$('input, textarea, select', form).forEach(function (el) {
      var v = String(el.value || '').trim(), msg = '';
      if (el.hasAttribute('required') && !v) msg = E.required;
      else if (v && el.type === 'email' && !EMAIL.test(v)) msg = E.email;
      setError(el, msg);
      if (msg) errors.push({ el: el, msg: msg });
    });
    return { ok: !errors.length, errors: errors };
  };
  /* UI.initForm(form, {success:'text', onSuccess:fn}) - validate on submit, errors vanish while typing, success note says "Demo" (nothing is sent) */
  UI.initForm = function (form, o) {
    if (!form || form.__formInit) return;
    form.__formInit = true;
    o = o || {};
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var old = form.querySelector('.form-note');
      if (old) old.parentNode.removeChild(old);
      var res = UI.validateForm(form);
      if (!res.ok) { res.errors[0].el.focus(); return; }
      var note = d.createElement('p');
      note.className = 'form-note'; note.setAttribute('role', 'status');
      note.innerHTML = D.icon('check-circle') + '<span>' + esc(o.success || D.data.contactForm.success) + '</span>';
      form.appendChild(note);
      form.reset();
      if (o.onSuccess) o.onSuccess(form);
    });
    form.addEventListener('input', function (e) { if (e.target.classList && e.target.classList.contains('is-invalid')) setError(e.target, ''); });
  };
  function formField(id, key, type) {
    var f = D.data.contactForm[key], req = f.required;
    var ctl = type === 'textarea'
      ? '<textarea class="textarea" id="' + id + '-' + key + '" name="' + key + '" placeholder="' + esc(f.placeholder) + '"' + (req ? ' required' : '') + '></textarea>'
      : '<input class="input" id="' + id + '-' + key + '" name="' + key + '" type="' + type + '" placeholder="' + esc(f.placeholder) + '"' + (key === 'name' ? ' autocomplete="name"' : key === 'email' ? ' autocomplete="email"' : '') + (req ? ' required' : '') + '>';
    return '<div class="field"><label class="field__label" for="' + id + '-' + key + '">' + esc(f.label) + (req ? ' <span class="req">*</span>' : '') + '</label>' + ctl + '</div>';
  }
  /* UI.contactBlock({id}) -> the light panel: form (name, e-mail, message, "Yuborish") + address / phone / e-mail rows + 4 socials.
   * Call UI.initForm(document.querySelector('.contact-block form')) afterwards (UI.mountContactBlock does both). */
  UI.contactBlock = function (o) {
    o = o || {};
    var id = o.id || 'cf', c = D.data.company, f = D.data.contactForm;
    return '<div class="contact-block">' +
      '<form class="contact-block__form" novalidate aria-label="' + esc(f.title) + '">' +
        formField(id, 'name', 'text') + formField(id, 'email', 'email') + formField(id, 'message', 'textarea') +
        '<div>' + UI.button({ label: f.submit, size: 'lg', icon: 'play-circle', type: 'submit' }) + '</div>' +
      '</form>' +
      '<div class="contact-block__info">' +
        '<div class="contact-block__rows">' +
          '<div class="contact-row contact-row--top">' + D.icon('location-on') + '<span>' + esc(c.address) + '</span></div>' +
          '<div class="contact-row">' + D.icon('call') + '<span>' + esc(c.phone) + '</span></div>' +
          '<div class="contact-row">' + D.icon('mail') + '<span>' + esc(c.email) + '</span></div>' +
        '</div>' + UI.socials() +
      '</div></div>';
  };
  UI.mountContactBlock = function (target, o) {
    var el = UI.mount(target, UI.contactBlock(o));
    if (el) UI.initForm(el.querySelector('form'));
    return el;
  };

  /* ---------------- small helpers ---------------- */
  /* UI.countUp(el, to, ms) - counts a number up once, when it scrolls into view ("56", "27", "12", "5+": pass suffix in o.suffix) */
  UI.countUp = function (el, to, ms, suffix) {
    if (!el) return;
    suffix = suffix || '';
    var run = function () {
      var t0 = null, dur = ms || 1200;
      function step(t) { if (t0 === null) t0 = t; var k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + (k === 1 ? suffix : ''); if (k < 1) w.requestAnimationFrame(step); }
      w.requestAnimationFrame(step);
    };
    if (!('IntersectionObserver' in w)) { el.textContent = to + suffix; return; }
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); run(); } }, { threshold: .4 });
    io.observe(el);
  };
})(window, document);
