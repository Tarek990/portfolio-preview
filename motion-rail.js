function __stepperInit() {
  var work = document.querySelector('#work');
  if (!work || work.dataset.stepper === '1') return;
  var stage = work.querySelector('.pstage');
  var railwrap = work.querySelector('.pstage__railwrap');
  var rail = work.querySelector('.planets-stage');
  if (!stage || !railwrap || !rail) return;
  var planets = [].slice.call(rail.querySelectorAll('.planet'));
  if (planets.length < 2) return;

  var st = document.createElement('style');
  st.id = 'stepper-css';
  st.textContent = [
    '.pin-stage{position:sticky;top:84px;z-index:3}',
    '.work.stepper-on{position:relative}',
    '.planets-stage .planet{opacity:.38;filter:saturate(.45);transition:opacity .45s ease,filter .45s ease}',
    '.planets-stage .planet.is-active{opacity:1;filter:none}',
    '.stepper-progress{position:relative;height:3px;margin:14px auto 0;width:min(420px,60%);border-radius:2px;background:rgba(246,241,231,.16);overflow:hidden}',
    '.stepper-progress i{position:absolute;top:0;bottom:0;left:0;width:0;background:#f4b860;border-radius:2px;transition:width .18s linear}',
    'html[dir="rtl"] .stepper-progress i{left:auto;right:0}',
    '@media (max-width:720px){.pin-stage{top:64px}.stepper-progress{width:70%}}'
  ].join('\n');
  document.head.appendChild(st);

  var pin = document.createElement('div');
  pin.className = 'pin-stage';
  work.insertBefore(pin, stage);
  pin.appendChild(stage);
  pin.appendChild(railwrap);
  var bar = document.createElement('div');
  bar.className = 'stepper-progress';
  bar.setAttribute('aria-hidden', 'true');
  var fill = document.createElement('i');
  bar.appendChild(fill);
  pin.appendChild(bar);
  work.classList.add('stepper-on');
  work.dataset.stepper = '1';

  var ticking = false;

  function maxShift() {
    return Math.max(rail.scrollWidth - rail.clientWidth, 0);
  }

  function layout() {
    var extra = (planets.length - 1) * 0.55 * window.innerHeight;
    work.style.minHeight = (window.innerHeight + extra) + 'px';
    update();
  }

  function update() {
    ticking = false;
    var r = work.getBoundingClientRect();
    var total = work.offsetHeight - window.innerHeight;
    if (total <= 0) return;
    var p = Math.min(Math.max(-r.top / total, 0), 1);
    var shift = p * maxShift();
    var rtl = getComputedStyle(document.documentElement).direction === 'rtl';
    rail.scrollLeft = rtl ? -shift : shift;
    fill.style.width = (p * 100).toFixed(1) + '%';
    var idx = Math.round(p * (planets.length - 1));
    planets.forEach(function (pl, i) { pl.classList.toggle('is-active', i === idx); });
    work.dataset.step = idx;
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
}
function __stepperBoot() { setTimeout(__stepperInit, 350); }
if (document.readyState === 'complete') __stepperBoot();
else window.addEventListener('load', __stepperBoot);
