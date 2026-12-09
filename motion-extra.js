/* Navbar shrink-on-scroll + timeline fill flare.
   Thresholds and easing follow the measurements taken from the reference site:
   collapse past 80px, a downward move over 4px collapses, an upward move over 4px expands. */
(function () {
  var nav = document.querySelector('.nav');
  var lastY = window.scrollY || 0;
  var compact = false;
  var ticking = false;

  function setCompact(next) {
    if (!nav || next === compact) return;
    compact = next;
    nav.classList.toggle('is-compact', compact);
    if (compact) {
      var links = nav.querySelector('.nav__links.is-open');
      var burger = nav.querySelector('.nav__burger[aria-expanded="true"]');
      if (links) links.classList.remove('is-open');
      if (burger) burger.setAttribute('aria-expanded', 'false');
      document.documentElement.classList.remove('nav-open');
      document.body.classList.remove('nav-open');
    }
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || 0;
      var d = y - lastY;
      lastY = y;
      if (y < 80) { setCompact(false); ticking = false; return; }
      if (d > 4) setCompact(true);
      else if (d < -4) setCompact(false);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { if ((window.scrollY || 0) < 80) setCompact(false); });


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
    var ticking2 = false;
    window.addEventListener('scroll', function () {
      if (ticking2) return;
      ticking2 = true;
      requestAnimationFrame(function () { update(); ticking2 = false; });
    }, { passive: true });
    window.addEventListener('load', update);
    update();
  }
})();
