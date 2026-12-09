/* about-i18n.js - swaps the About page's prose block by block, following html.lang. */
(function () {
  var MAP = window.ABOUT_AR || {};
  var EXTRA = { 'ABOUT': 'عني', 'Back to home ↑': 'رجوع للرئيسية ↑' };
  for (var k in EXTRA) { if (!MAP[k]) MAP[k] = EXTRA[k]; }
  var SEL = 'h1, h2, h3, h4, p, li, span, a, button';
  var norm = function (s) { return (s || '').replace(/\s+/g, ' ').trim(); };
  var originals = null;
  var busy = false;

  function collect() {
    if (originals) return;
    originals = [];
    var seen = [];
    document.querySelectorAll(SEL).forEach(function (el) {
      var key = norm(el.textContent);
      if (!MAP[key]) return;
      if (el.children.length && !/^(P|LI|H1|H2|H3|H4)$/.test(el.tagName)) return;
      if (seen.indexOf(key) > -1 && el.children.length === 0 && el.tagName === 'SPAN') {
        // keep every occurrence; no dedupe
      }
      originals.push({ el: el, key: key, html: el.innerHTML });
    });
  }

  function apply(ar) {
    collect();
    busy = true;
    originals.forEach(function (o) {
      if (!o.el.isConnected) return;
      var target = ar ? MAP[o.key] : o.html;
      if (o.el.innerHTML !== target) o.el.innerHTML = target;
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
    setTimeout(sync, 1500);
    new MutationObserver(sync).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['lang', 'dir']
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  window.addEventListener('load', sync);
})();
