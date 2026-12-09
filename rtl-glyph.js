/* RTL text fixes: mirror arrow glyphs, isolate Latin and numeric runs inside Arabic,
   and normalise Arabic-Indic digits to Latin so one numeral convention is used. */
(function () {
  var ARROW = /[→←➜➝]/;
  var ARROW_SPLIT = /([→←➜➝])/;
  var LATIN = /[A-Za-z][A-Za-z0-9@._+\/#-]*|[+]?\d[\d.,]*/g;
  var ARABIC = /[\u0600-\u06FF]/;
  var DIGITS = { '\u0660':'0','\u0661':'1','\u0662':'2','\u0663':'3','\u0664':'4','\u0665':'5','\u0666':'6','\u0667':'7','\u0668':'8','\u0669':'9',
                 '\u06F0':'0','\u06F1':'1','\u06F2':'2','\u06F3':'3','\u06F4':'4','\u06F5':'5','\u06F6':'6','\u06F7':'7','\u06F8':'8','\u06F9':'9' };
  var busy = false;
  var saved = [];   /* {node, value} for every text node we rewrite, so English can be put back exactly */

  function remember(node) {
    /* only remember nodes that are pure English text: an Arabic node's "original" is the
       translated copy, and writing that back would leave English looking Arabic */
    if (/[\u0600-\u06FF]/.test(node.nodeValue)) return;
    for (var i = 0; i < saved.length; i++) if (saved[i].node === node) return;
    saved.push({ node: node, value: node.nodeValue });
  }

  function restoreEnglish() {
    for (var i = saved.length - 1; i >= 0; i--) {
      var s = saved[i];
      if (!s.node || !s.node.parentNode) continue;
      s.node.nodeValue = s.value;
    }
    saved.length = 0;
    document.querySelectorAll('.ltr-run, .dir-glyph').forEach(function (el) {
      var parent = el.parentNode;
      if (!parent) return;
      while (el.firstChild) parent.insertBefore(el.firstChild, el);
      parent.removeChild(el);
      parent.normalize();
    });
  }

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
      remember(t);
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

  function normaliseDigits(root) {
    if (document.documentElement.lang !== 'ar') return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walker.nextNode())) {
      if (!/[\u0660-\u0669\u06F0-\u06F9]/.test(n.nodeValue)) continue;
      var p = n.parentNode;
      if (!p || p.nodeType !== 1 || p.closest('script, style')) continue;
      n.nodeValue = n.nodeValue.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, function (d) { return DIGITS[d] || d; });
    }
  }

  function isolateLatin(root) {
    if (document.documentElement.lang !== 'ar') return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = walker.nextNode())) {
      if (!/[A-Za-z0-9]/.test(n.nodeValue)) continue;
      var p = n.parentNode;
      if (!p || p.nodeType !== 1) continue;
      if (p.closest('script, style, svg, .ltr-run, .dir-glyph')) continue;
      nodes.push(n);
    }
    nodes.forEach(function (t) {
      remember(t);
      var v = t.nodeValue, m, last = 0, hit = false;
      var frag = document.createDocumentFragment();
      LATIN.lastIndex = 0;
      while ((m = LATIN.exec(v))) {
        hit = true;
        var before = v.slice(last, m.index);
        var word = m[0];
        var prev = before.slice(-1);
        var next = v.slice(m.index + word.length, m.index + word.length + 1);
        frag.appendChild(document.createTextNode(before));
        var s = document.createElement('span');
        /* the gap is CSS, never a space character: changing the text would stop the
           language engine matching its own strings when it swaps back to English */
        s.className = 'ltr-run' +
          (prev && ARABIC.test(prev) ? ' ltr-run--gap-start' : '') +
          (next && ARABIC.test(next) ? ' ltr-run--gap-end' : '');
        s.setAttribute('dir', 'ltr');
        s.textContent = word;
        frag.appendChild(s);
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
    try { wrapArrows(document.body); normaliseDigits(document.body); isolateLatin(document.body); } catch (e) {}
    busy = false;
  }

  document.addEventListener('DOMContentLoaded', run);
  window.addEventListener('load', run);
  new MutationObserver(run).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  setTimeout(run, 400);
  setTimeout(run, 1200);
  setTimeout(run, 2200);
})();
