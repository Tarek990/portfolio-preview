/* RTL text fixes: mirror directional arrow glyphs and isolate Latin runs inside Arabic. */
(function () {
  var ARROW = /[→←➜➝]/;
  var ARROW_SPLIT = /([→←➜➝])/;
  var LATIN = /[A-Za-z][A-Za-z0-9@._+\/#-]*/g;
  var ARABIC = /[\u0600-\u06FF]/;
  var busy = false;

  function wrapArrows(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = walker.nextNode())) {
      if (!ARROW.test(n.nodeValue)) continue;
      var p = n.parentNode;
      if (!p || p.nodeType !== 1) continue;
      if (p.closest('script, style, svg, .dir-glyph')) continue;
      nodes.push(n);
    }
    nodes.forEach(function (t) {
      var frag = document.createDocumentFragment();
      t.nodeValue.split(ARROW_SPLIT).forEach(function (part) {
        if (!part) return;
        if (part.length === 1 && ARROW_SPLIT.test(part)) {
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

  function isolateLatin(root) {
    if (document.documentElement.lang !== 'ar') return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = walker.nextNode())) {
      if (!/[A-Za-z]/.test(n.nodeValue)) continue;
      var p = n.parentNode;
      if (!p || p.nodeType !== 1) continue;
      if (p.closest('script, style, svg, .ltr-run, .dir-glyph')) continue;
      nodes.push(n);
    }
    nodes.forEach(function (t) {
      var v = t.nodeValue, m, last = 0, hit = false;
      var frag = document.createDocumentFragment();
      LATIN.lastIndex = 0;
      while ((m = LATIN.exec(v))) {
        hit = true;
        var before = v.slice(last, m.index);
        var word = m[0];
        var prev = before.slice(-1);
        if (prev && ARABIC.test(prev)) before = before + ' ';
        var next = v.slice(m.index + word.length, m.index + word.length + 1);
        frag.appendChild(document.createTextNode(before));
        var s = document.createElement('span');
        s.className = 'ltr-run';
        s.setAttribute('dir', 'ltr');
        s.textContent = word;
        frag.appendChild(s);
        if (next && ARABIC.test(next)) frag.appendChild(document.createTextNode(' '));
        last = m.index + word.length;
      }
      if (!hit) return;
      frag.appendChild(document.createTextNode(v.slice(last)));
      if (t.parentNode) t.parentNode.replaceChild(frag, t);
    });
  }

  function run() {
    if (busy) return;
    busy = true;
    try { wrapArrows(document.body); isolateLatin(document.body); } catch (e) {}
    busy = false;
  }

  document.addEventListener('DOMContentLoaded', run);
  window.addEventListener('load', run);
  new MutationObserver(run).observe(document.documentElement, {
    attributes: true, attributeFilter: ['lang']
  });
  setTimeout(run, 400);
  setTimeout(run, 1200);
  setTimeout(run, 2200);
})();
