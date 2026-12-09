/* Arabic name in the hero, nav mark and footer. Latin name restored on English. */
(function () {
  var AR = { first: 'طارق', last: 'التهامي', mark: 'ط\u200F.\u200Fت' };
  var EN = { first: 'Tarek', last: 'Eltohamy', mark: 'TE' };
  var busy = false;

  function run() {
    if (busy) return;
    busy = true;
    try {
      var ar = document.documentElement.lang === 'ar';
      var title = document.getElementById('heroTitle');
      if (title) {
        title.querySelectorAll('.hero__title-line').forEach(function (line) {
          var span = line.querySelector('span') || line;
          var isOutline = line.classList.contains('hero__title-line--outline');
          var text = ar ? (isOutline ? AR.last : AR.first) : (isOutline ? EN.last : EN.first);
          if (span.textContent !== text) span.textContent = text;
          if (ar) span.removeAttribute('dir'); else span.setAttribute('dir', 'ltr');
        });
      }
      var mark = document.querySelector('.nav__logo-mark span') || document.querySelector('.nav__logo-mark');
      if (mark) {
        var want = ar ? AR.mark : EN.mark;
        if (mark.textContent.trim() !== want) mark.textContent = want;
        if (!ar) mark.setAttribute('dir', 'ltr');
      }
      var map = ar ? { 'Tarek': AR.first, 'Eltohamy': AR.last } : { 'طارق': EN.first, 'التهامي': EN.last };
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      var nodes = [], n;
      while ((n = walker.nextNode())) {
        var t = n.nodeValue.trim();
        if (!t || !map[t]) continue;
        var p = n.parentNode;
        if (!p || p.closest('script, style, h1')) continue;
        nodes.push({ node: n, text: t });
      }
      nodes.forEach(function (o) { o.node.nodeValue = o.node.nodeValue.replace(o.text, map[o.text]); });
    } catch (e) {}
    busy = false;
  }

  document.addEventListener('DOMContentLoaded', run);
  window.addEventListener('load', run);
  new MutationObserver(run).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  setTimeout(run, 400);
  setTimeout(run, 1400);
  setTimeout(run, 2600);
})();
