/* Projects stepper: the projects section pins, the rail steps sideways with scroll.
   Self-disabling: if the expected markup is not there, it does nothing at all. */
(function () {
  var work = document.querySelector('#work');
  if (!work) return;
  var grid = work.querySelector('.work__grid');
  if (!grid) return;
  var cards = [].slice.call(grid.children).filter(function (c) { return c.nodeType === 1; });
  if (cards.length < 2) return;
  if (work.dataset.railOn === '1') return;

  var NAV_H = 74;
  var step = 0.62;             /* share of a viewport per extra project */
  var ticking = false;
  var dots = null;

  var st = document.createElement('style');
  st.id = 'rail-pin-css';
  st.textContent = [
    '.work.rail-on{position:relative}',
    '.rail-pin__stage{position:sticky;top:' + NAV_H + 'px;height:calc(100vh - ' + (NAV_H + 16) + 'px);display:flex;flex-direction:column;justify-content:center;overflow:hidden}',
    '.rail-pin__window{overflow:hidden;width:100%}',
    '.work.rail-on .work__grid{display:flex !important;flex-wrap:nowrap;gap:24px;margin:0;padding:0 4vw;transition:none;will-change:transform}',
    '.work.rail-on .pstage,.work.rail-on .pstage__railwrap{display:none !important}',
    '.work.rail-on .work__grid > .project__link{flex:0 0 min(520px,78vw);opacity:.32;transition:opacity .45s ease,filter .45s ease;filter:saturate(.5)}',
    '.work.rail-on .work__grid > .project__link.is-active{opacity:1;filter:none}',
    '.rail-pin__dots{display:flex;gap:10px;justify-content:center;padding:18px 0 0}',
    '.rail-pin__dots button{width:34px;height:4px;border-radius:2px;border:0;padding:0;cursor:pointer;background:rgba(246,241,231,.20)}',
    '.rail-pin__dots button[aria-current="true"]{background:#f4b860}',
    '@media (prefers-reduced-motion:reduce){.work.rail-on .work__grid{transition:none}}'
  ].join('\n');
  document.head.appendChild(st);

  var stage = document.createElement('div');
  stage.className = 'rail-pin__stage';
  var win = document.createElement('div');
  win.className = 'rail-pin__window';
  grid.parentNode.insertBefore(stage, grid);
  win.appendChild(grid);
  stage.appendChild(win);

  dots = document.createElement('div');
  dots.className = 'rail-pin__dots';
  dots.setAttribute('role', 'tablist');
  cards.forEach(function (c, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Project ' + (i + 1));
    b.addEventListener('click', function () {
      var target = work.offsetTop + (work.offsetHeight - window.innerHeight) * (i / (cards.length - 1));
      window.scrollTo({ top: target, behavior: 'smooth' });
    });
    dots.appendChild(b);
  });
  stage.appendChild(dots);
  work.classList.add('rail-on');
  work.dataset.railOn = '1';

  function layout() {
    var extra = (cards.length - 1) * step * window.innerHeight;
    work.style.minHeight = (window.innerHeight + extra) + 'px';
    update();
  }

  function update() {
    ticking = false;
    var r = work.getBoundingClientRect();
    var total = work.offsetHeight - window.innerHeight;
    if (total <= 0) return;
    var p = Math.min(Math.max(-r.top / total, 0), 1);
    var maxShift = Math.max(grid.scrollWidth - win.clientWidth, 0);
    var rtl = getComputedStyle(document.documentElement).direction === 'rtl';
    var x = (rtl ? 1 : -1) * p * maxShift;
    grid.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
    var idx = Math.round(p * (cards.length - 1));
    cards.forEach(function (c, i) { c.classList.toggle('is-active', i === idx); });
    [].forEach.call(dots.children, function (b, i) { b.setAttribute('aria-current', i === idx ? 'true' : 'false'); });
    work.dataset.railStep = idx;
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
  setTimeout(layout, 600);
})();
