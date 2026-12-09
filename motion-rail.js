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
    '.planets-track{display:flex;align-items:flex-end;gap:18px;width:max-content;will-change:transform;transition:transform .12s linear}',
    '.planets-stage .planet{opacity:.38;filter:saturate(.45);transition:opacity .45s ease,filter .45s ease}',
    '.planets-stage .planet.is-active{opacity:1;filter:none}',
    '.stepper-progress{position:relative;height:3px;margin:14px auto 0;width:min(420px,60%);border-radius:2px;background:rgba(246,241,231,.16);overflow:hidden}',
    '.stepper-progress i{position:absolute;top:0;bottom:0;left:0;width:0;background:#f4b860;border-radius:2px;transition:width .18s linear}',
    'html[dir="rtl"] .stepper-progress i{left:auto;right:0}',
    '@media (max-width:720px){.pin-stage{top:64px;padding:8px 0 6px}.stepper-progress{width:70%}}'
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
  var edges = { min: 0, max: 0 };

  function measure() {
    var prev = track.style.transform;
    var prevTr = track.style.transition;
    track.style.transition = 'none';
    track.style.transform = 'translate3d(0px,0,0)';
    var sr = railwrap.getBoundingClientRect();
    sr = { left: sr.left + railwrap.clientLeft, width: railwrap.clientWidth };
    var minL = Infinity, maxR = -Infinity;
    centers = planets.map(function (pl) {
      var r = pl.getBoundingClientRect();
      halfW = r.width / 2;
      if (r.left - sr.left < minL) minL = r.left - sr.left;
      if (r.right - sr.left > maxR) maxR = r.right - sr.left;
      return r.left + r.width / 2 - sr.left;
    });
    edges.min = minL; edges.max = maxR;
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
    if (!centers.length) measure();
    var want = (centers[i0] || 0) + ((centers[i1] || 0) - (centers[i0] || 0)) * t;
    var x = stage.clientWidth / 2 - want;
    /* clamp on transform-free geometry so the rail never runs past its ends */
    var xMin = railwrap.clientWidth - edges.max;
    var xMax = -edges.min;
    if (xMin > xMax) x = (xMin + xMax) / 2;
    else if (x < xMin) x = xMin;
    else if (x > xMax) x = xMax;
    track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
    fill.style.width = (p * 100).toFixed(1) + '%';
    var idx = Math.round(frac);
    var phone = window.innerWidth <= 720;
    var live = phone && p > 0.001 && r.bottom > 140;
    pin.style.position = live ? 'fixed' : 'sticky';
    pin.style.left = live ? '0' : '';
    pin.style.right = live ? '0' : '';
    pin.style.top = phone ? '64px' : '84px';
    pin.style.zIndex = live ? '5' : '3';
    planets.forEach(function (pl, i) { pl.classList.toggle('is-active', i === idx); });
    if (idx !== lastIdx) {
      lastIdx = idx;
      try { planets[idx].click(); } catch (err) {}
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
}
function __stepperBoot() { setTimeout(__stepperInit, 350); }
if (document.readyState === 'complete') __stepperBoot();
else window.addEventListener('load', __stepperBoot);
