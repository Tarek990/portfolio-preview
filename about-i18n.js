/* about-i18n.js - swaps the About page's prose block by block.
   site-i18n.js owns the language and theme state; this follows the lang attribute. */
(function () {
  var MAP = window.ABOUT_AR || {};
  var SEL = 'main h1, main h2, main h3, main p, main li';
  var norm = function (s) { return (s || '').replace(/\s+/g, ' ').trim(); };
  var originals = null;
  var busy = false;

  function collect() {
    if (originals) return;
    originals = [];
    document.querySelectorAll(SEL).forEach(function (el) {
      var key = norm(el.textContent);
      if (MAP[key]) originals.push({ el: el, key: key, html: el.innerHTML });
    });
  }

  function apply(ar) {
    collect();
    busy = true;
    originals.forEach(function (o) {
      if (ar) {
        if (o.el.innerHTML !== MAP[o.key]) o.el.innerHTML = MAP[o.key];
      } else if (o.el.innerHTML !== o.html) {
        o.el.innerHTML = o.html;
      }
    });
    busy = false;
  }

  function sync() {
    if (busy) return;
    apply(document.documentElement.lang === 'ar');
  }

  function start() {
    collect();
    sync();
    setTimeout(sync, 120);
    setTimeout(sync, 600);
    new MutationObserver(sync).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['lang', 'dir']
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  window.addEventListener('load', sync);
})();
