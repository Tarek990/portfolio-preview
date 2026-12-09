function __stepperInit() {
  var work = document.querySelector('#work');
  if (!work || work.dataset.stepper === '1') return;
  var stage = work.querySelector('.pstage');
  var railwrap = work.querySelector('.pstage__railwrap');
  var rail = work.querySelector('.planets-stage');
  if (!stage || !railwrap || !rail) return;
  var planets = [].slice.call(rail.querySelectorAll('.planet'));
  if (planets.length < 2) return;

  var track = document.createElement('div');
  track.className = 'planets-track';
  while (rail.firstChild) track.appendChild(rail.firstChild);
  rail.appendChild(track);

  var st = document.createElement('style');
  st.id = 'stepper-css';
  st.textContent = [
    '.pin-stage{position:sticky;top:84px;z-index:3}',
    '.work.stepper-on{position:relative}',
    '@media (min-width:721px){.planets-track .planet{flex:0 0 240px}}',
    '.planets-track .planet{flex:0 0 var(--tile,240px)}',
    '.planets-track{display:flex;align-items:flex-end;gap:18px;width:max-content;will-change:transform;transition:transform .12s linear}',
    '.planets-stage .planet{opacity:.38;filter:saturate(.45);transition:opacity .45s ease,filter .45s ease}',
    '.planets-stage .planet.is-active{opacity:1;filter:none}',
    '.stepper-progress{position:relative;height:3px;margin:14px auto 0;width:min(420px,60%);border-radius:2px;background:rgba(246,241,231,.16);overflow:hidden}',
    '.stepper-progress i{position:absolute;top:0;bottom:0;left:0;width:0;background:#f4b860;border-radius:2px;transition:width .18s linear}',
    'html[dir="rtl"] .stepper-progress i{left:auto;right:0}',
    '@media (max-width:720px){.pin-stage{top:64px;padding:8px 0 6px}.stepper-progress{width:70%}}',
    'html[dir="rtl"] .ar-flip{display:inline-block;transform:scaleX(-1)}'
  ].join('\n');
  document.head.appendChild(st);

  var pin = document.createElement('div');
  pin.className = 'pin-stage';
  var mode = '';
  function place() {
    if (mode === 'done') return;
    mode = 'done';
    work.insertBefore(pin, stage);
    pin.appendChild(stage);
    pin.appendChild(railwrap);
  }
  place();
  var bar = document.createElement('div');
  bar.className = 'stepper-progress';
  bar.setAttribute('aria-hidden', 'true');
  var fill = document.createElement('i');
  bar.appendChild(fill);
  pin.appendChild(bar);
  work.classList.add('stepper-on');
  work.dataset.stepper = '1';

  var ticking = false;
  var lastIdx = -1;

  var centers = [];
  var halfW = 120;
  /* geometry read from the elements themselves, so LTR and RTL share one code path:
     base = the track's own start edge inside the clip box, tw = track width, cw = clip width */
  var base = 0, tw = 0, cw = 0;

  function measure() {
    var prev = track.style.transform;
    var prevTr = track.style.transition;
    track.style.transition = 'none';
    track.style.transform = 'translate3d(0px,0,0)';
    var cr = rail.getBoundingClientRect();
    cw = rail.clientWidth;
    /* fit a whole number of tiles into the clip width, so neither end of the rail
       ever shows a cut tile: total = n*tile + (n-1)*gap = cw  =>  tile = (cw+gap)/n - gap */
    var gap = parseFloat(getComputedStyle(track).columnGap || '') || 18;
    var curW = planets[0].getBoundingClientRect().width;
    if (curW > 0 && cw > 0) {
      var n = Math.max(2, Math.round((cw + gap) / (curW + gap)));
      var tile = (cw + gap) / n - gap;
      if (tile > 0 && Math.abs(tile - curW) > 0.5) {
        track.style.setProperty('--tile', tile.toFixed(2) + 'px');
        track.offsetWidth;
        /* correct once so the track spans the clip width exactly and no tile peeks at the ends */
        var d = cw - track.getBoundingClientRect().width;
        if (Math.abs(d) > 0.5) {
          track.style.setProperty('--tile', (tile + d / n).toFixed(2) + 'px');
          track.offsetWidth;
        }
      }
    }
    var tr = track.getBoundingClientRect();
    base = tr.left - cr.left;
    tw = tr.width;
    centers = planets.map(function (pl) {
      var r = pl.getBoundingClientRect();
      halfW = r.width / 2;
      return r.left + r.width / 2 - tr.left;
    });
    track.style.transform = prev || 'translate3d(0px,0,0)';
    track.offsetWidth;
    track.style.transition = prevTr;
  }

  function layout() {
    place();
    var extra = (planets.length - 1) * 0.55 * window.innerHeight;
    work.style.minHeight = (window.innerHeight + extra) + 'px';
    measure();
    update();
  }

  function update() {
    ticking = false;
    var r = work.getBoundingClientRect();
    var total = work.offsetHeight - window.innerHeight;
    if (total <= 0) return;
    var p = Math.min(Math.max(-r.top / total, 0), 1);
    var frac = p * (planets.length - 1);
    var i0 = Math.floor(frac);
    var i1 = Math.min(i0 + 1, planets.length - 1);
    var t = frac - i0;
    if (!centers.length || !tw || rail.clientWidth !== cw ||
        Math.abs(track.getBoundingClientRect().width - tw) > 0.5) measure();
    var want = (centers[i0] || 0) + ((centers[i1] || 0) - (centers[i0] || 0)) * t;
    /* put the wanted point at the clip centre, then pull it back so the track's own
       start edge or end edge sits flush and never leaves empty space */
    var x = cw / 2 - base - want;
    var xMin = cw - base - tw;
    var xMax = -base;
    if (xMin > xMax) x = (xMin + xMax) / 2;
    else if (x < xMin) x = xMin;
    else if (x > xMax) x = xMax;
    track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
    fill.style.width = (p * 100).toFixed(1) + '%';
    var idx = Math.round(frac);
    var phone = window.innerWidth <= 720;
    var live = phone && r.top < -160 && r.bottom > 140;
    pin.style.position = live ? 'fixed' : 'sticky';
    pin.style.left = live ? '0' : '';
    pin.style.right = live ? '0' : '';
    pin.style.top = phone ? '64px' : '84px';
    pin.style.zIndex = live ? '5' : '3';
    planets.forEach(function (pl, i) { pl.classList.toggle('is-active', i === idx); });
    if (idx !== lastIdx) {
      lastIdx = idx;
      try { planets[idx].click(); } catch (err) {}
      /* the card is rebuilt from the site's own data on click, so re-apply the language
         to the fresh nodes and re-flip the arrows for the new direction */
      try {
        if (window.__setLang) window.__setLang(document.documentElement.lang === 'ar' ? 'ar' : 'en');
      } catch (err) {}
      fixArrows();
    }
    work.dataset.step = idx;
  }

  [].forEach.call(railwrap.querySelectorAll('.pstage__arrow'), function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      var cur = parseInt(work.dataset.step || '0', 10);
      var dir = btn.classList.contains('pstage__arrow--next') ? 1 : -1;
      var next = Math.min(Math.max(cur + dir, 0), planets.length - 1);
      var span = work.offsetHeight - window.innerHeight;
      window.scrollTo({ top: work.offsetTop + span * (next / (planets.length - 1)), behavior: 'smooth' });
    }, true);
  });

  var FLIP = { '\u2192': 1, '\u2190': 1, '\u2197': 1, '\u2196': 1 };
  function fixArrows() {
    var rtl = getComputedStyle(document.documentElement).direction === 'rtl';
    var cands = document.querySelectorAll('i, span, b, em, button, a');
    for (var i = 0; i < cands.length; i++) {
      var el = cands[i];
      var own = '';
      for (var c = 0; c < el.childNodes.length; c++) {
        var n = el.childNodes[c];
        if (n.nodeType === 3) own += n.textContent;
      }
      own = own.replace(/\s+/g, '');
      var isGlyph = own.length === 1 && FLIP[own];
      if (isGlyph && rtl) el.classList.add('ar-flip');
      else if (el.classList.contains('ar-flip') && (!isGlyph || !rtl)) el.classList.remove('ar-flip');
    }
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', layout);
  window.addEventListener('load', layout);
  layout();
  setTimeout(layout, 800);
  fixArrows();
  setTimeout(fixArrows, 1200);
  setTimeout(fixArrows, 3000);
  try {
    new MutationObserver(function () { setTimeout(fixArrows, 60); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['dir', 'lang'] });
  } catch (err) {}
}
function __stepperBoot() { setTimeout(__stepperInit, 350); }
if (document.readyState === 'complete') __stepperBoot();
else window.addEventListener('load', __stepperBoot);
