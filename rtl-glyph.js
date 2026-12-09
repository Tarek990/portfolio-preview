/* RTL arrow glyphs: wrap horizontal directional arrows so they mirror in Arabic. */
(function () {
  var RE = /[→←➜➝]/;
  var SPLIT = /([→←➜➝])/;
  function wrap(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = walker.nextNode())) {
      if (!RE.test(n.nodeValue)) continue;
      var p = n.parentNode;
      if (!p || p.nodeType !== 1) continue;
      if (p.closest('script, style, svg, .dir-glyph')) continue;
      nodes.push(n);
    }
    nodes.forEach(function (t) {
      var frag = document.createDocumentFragment();
      t.nodeValue.split(SPLIT).forEach(function (part) {
        if (!part) return;
        if (SPLIT.test(part) && part.length === 1) {
          var s = document.createElement('span');
          s.className = 'dir-glyph';
          s.textContent = part;
          frag.appendChild(s);
        } else {
          frag.appendChild(document.createTextNode(part));
        }
      });
      if (t.parentNode) t.parentNode.replaceChild(frag, t);
    });
  }
  function run() { try { wrap(document.body); } catch (e) {} }
  document.addEventListener('DOMContentLoaded', run);
  window.addEventListener('load', run);
  new MutationObserver(function () { run(); }).observe(document.documentElement, {
    attributes: true, attributeFilter: ['lang']
  });
  setTimeout(run, 500);
  setTimeout(run, 1500);
})();
