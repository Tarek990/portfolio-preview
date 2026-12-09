/* Navbar shrink-on-scroll + timeline fill flare.
   Behaviour follows the measurements taken from the reference site:
   collapse past 80px of scroll on the way down, expand on the way up.
   The direction test accumulates movement over a window, needs a real distance
   before it flips, locks for a settle period after each flip, and ignores any
   scroll change caused by the page growing or shrinking under the reader. */
(function () {
  var nav = document.querySelector('.nav');
  /* The bar must overlay the page, never sit in the flow: if its own height
     change shifts the document, the browser moves the scroll position for us
     and that movement reads back as a direction change. */
  if (!document.getElementById('nav-overlay-fix')) {
    var fix = document.createElement('style');
    fix.id = 'nav-overlay-fix';
    fix.textContent = '.nav{position:fixed;top:0;left:0;right:0}';
    (document.head || document.documentElement).appendChild(fix);
  }
  var se = document.scrollingElement || document.documentElement;

  function scrollY() {
    return (se && typeof se.scrollTop === 'number') ? se.scrollTop : (window.scrollY || 0);
  }
  function docHeight() {
    return (se ? se.scrollHeight : document.documentElement.scrollHeight) || 0;
  }
  function now() {
    return (window.performance && performance.now) ? performance.now() : Date.now();
  }

  var compact = false;
  var lastY = scrollY();
  var lastH = docHeight();
  var lastVH = window.innerHeight;
  var acc = 0;
  var lockUntil = 0;
  var lastFlip = 0;
  var COLLAPSE_AT = 44; /* net px down before the bar tightens */
  var EXPAND_AT = 26;   /* net px up before the bar opens again */
  var JUMP = 150;      /* a single frame this big is a layout jump, not a scroll */
  var SETTLE = 480;    /* ms after a flip during which we do not flip back */
  var TICKING = false;

  function setCompact(next, why) {
    if (!nav || next === compact) return;
    compact = next;
    nav.classList.toggle('is-compact', compact);
    lastFlip = now();
    lockUntil = lastFlip + SETTLE;
    acc = 0;
    lastY = scrollY();
    lastH = docHeight();
    if (compact) {
      var links = nav.querySelector('.nav__links.is-open');
      var burger = nav.querySelector('.nav__burger[aria-expanded="true"]');
      if (links) links.classList.remove('is-open');
      if (burger) burger.setAttribute('aria-expanded', 'false');
      document.documentElement.classList.remove('nav-open');
      document.body.classList.remove('nav-open');
    }
  }

  function sample() {
    TICKING = false;
    var y = scrollY();
    var h = docHeight();
    var vh = window.innerHeight;
    /* iOS collapses and expands the address bar while you scroll: the visual
       viewport changes height and the browser moves the scroll position for us.
       None of that is the reader scrolling, so it must not count as direction. */
    if (Math.abs(vh - lastVH) > 0.5) {
      lastVH = vh;
      lastY = y;
      lastH = h;
      acc = 0;
      lockUntil = now() + 260;
      return;
    }
    /* the page itself changed size (bar grew, image decoded, address bar): the
       browser may move the scroll position for us, which is not the reader scrolling */
    if (Math.abs(h - lastH) > 0.5) {
      lastH = h;
      lastY = y;
      acc = 0;
      lockUntil = Math.max(lockUntil, now() + 240);
      return;
    }
    var d = y - lastY;
    lastY = y;
    if (y < 80) { acc = 0; if (compact) setCompact(false, 'top'); return; }
    if (!d) return;
    if (Math.abs(d) > JUMP) { acc = 0; return; }
    if (now() < lockUntil) { acc = 0; return; }
    if (y < 80) {
      acc = 0;
      if (compact) setCompact(false, 'top');
      return;
    }
    if (d > 0 && acc < 0) acc = 0;
    if (d < 0 && acc > 0) acc = 0;
    acc += d;
    if (acc >= COLLAPSE_AT) setCompact(true, 'down');
    else if (acc <= -EXPAND_AT) setCompact(false, 'up');
  }

  function onScroll() {
    if (TICKING) return;
    TICKING = true;
    requestAnimationFrame(sample);
  }

  /* every scroll, wherever it comes from: window, document, or an inner scroller */
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('scroll', onScroll, { capture: true, passive: true });
  window.addEventListener('touchmove', onScroll, { passive: true });
  window.addEventListener('touchend', onScroll, { passive: true });
  window.addEventListener('wheel', onScroll, { passive: true });
  if (window.visualViewport) window.visualViewport.addEventListener('scroll', onScroll, { passive: true });
  /* safety net: if a browser swallows the scroll event entirely, this still runs */
  setInterval(onScroll, 180);
  window.addEventListener('resize', function () {
    lastH = docHeight();
    lastVH = window.innerHeight;
    lastY = scrollY();
    acc = 0;
    lockUntil = now() + 350;
  });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', function () {
    lastVH = window.innerHeight;
    lastY = scrollY();
    acc = 0;
    lockUntil = now() + 350;
  });


  /* On a phone the only visible difference was 26 pixels of height, which is
     nothing at arm's length. Compact becomes a small floating pill instead:
     the bar detaches from the edges and keeps only the mark and the two icon
     controls, so the state change is unmistakable on a phone recording. */
  if (!document.getElementById('nav-pill-css')) {
    var pill = document.createElement('style');
    pill.id = 'nav-pill-css';
    pill.textContent = [
      '@media (max-width: 720px){',
      '.nav.is-compact{background:transparent;box-shadow:none;border:0;backdrop-filter:none;-webkit-backdrop-filter:none}',
      '.nav.is-compact .nav__inner{width:auto;max-width:calc(100vw - 40px);height:46px;margin:10px 20px 0;padding:0 12px;border-radius:999px;gap:10px;background:rgba(12,10,8,.92);box-shadow:0 10px 26px rgba(0,0,0,.38);justify-content:flex-start}',
      '.nav.is-compact .nav__links,.nav.is-compact .btn,.nav.is-compact .nav__inner > .btn{display:none !important}',
      '.nav.is-compact .nav__logo-mark{transform:scale(.82)}',
      '.nav.is-compact .nav__tool{width:30px;height:30px;min-width:30px}',
      '}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(pill);
  }

  /* ---- put every timeline dot on the track, whichever direction the page runs ---- */
  function alignDots() {
    var tl = document.querySelector('.timeline');
    if (!tl) return;
    var line = tl.querySelector('.timeline__line');
    if (!line) return;
    var lr = line.getBoundingClientRect();
    if (!lr.width && !lr.height) return;
    var center = lr.left + lr.width / 2;
    tl.querySelectorAll('.timeline__item').forEach(function (item) {
      var dot = item.querySelector('.timeline__dot');
      if (!dot) return;
      dot.style.left = '';
      dot.style.right = '';
      var dr = dot.getBoundingClientRect();
      var dx = center - (dr.left + dr.width / 2);
      if (Math.abs(dx) > 0.5) {
        var prev = dot.dataset.nudge ? parseFloat(dot.dataset.nudge) : 0;
        var total = prev + dx;
        dot.dataset.nudge = total;
        dot.style.transform = 'translateX(' + total + 'px)';
      }
    });
  }
  window.addEventListener('load', alignDots);
  window.addEventListener('resize', alignDots);
  new MutationObserver(alignDots).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
  setTimeout(alignDots, 300);
  setTimeout(alignDots, 1200);
  setTimeout(alignDots, 2400);

  /* ---- timeline: dim the unreached line, flare each point as the fill arrives ---- */
  var tl = document.querySelector('.timeline');
  var fill = document.getElementById('timelineFill');
  if (tl && fill) {
    var items = [].slice.call(tl.querySelectorAll('.timeline__item'));
    var lit = new Array(items.length);
    var update = function () {
      var r = tl.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = Math.min(Math.max((vh * 0.75 - r.top) / r.height, 0), 1);
      var reached = p * r.height;
      items.forEach(function (item, i) {
        var dot = item.querySelector('.timeline__dot');
        if (!dot) return;
        var dotTop = item.offsetTop + dot.offsetTop + dot.offsetHeight / 2;
        var on = dotTop <= reached;
        if (on !== lit[i]) {
          lit[i] = on;
          item.classList.toggle('is-lit', on);
        }
      });
    };
    var t2 = false;
    window.addEventListener('scroll', function () {
      if (t2) return;
      t2 = true;
      requestAnimationFrame(function () { update(); t2 = false; });
    }, { passive: true });
    window.addEventListener('load', update);
    update();
  }

  window.__navState = function () { return compact ? 'compact' : 'full'; };
})();
