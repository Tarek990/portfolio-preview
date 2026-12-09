/* motion pass: drifting sand over the hero + a marquee band. additive only. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- drifting sand ---------- */
  var hero = document.querySelector('.hero');
  if (hero && !hero.querySelector('.sand-layer')) {
    if (getComputedStyle(hero).position === 'static') hero.style.position = 'relative';
    var cv = document.createElement('canvas');
    cv.className = 'sand-layer';
    cv.setAttribute('aria-hidden', 'true');
    hero.insertBefore(cv, hero.firstChild);

    var ctx = cv.getContext('2d');
    var grains = [];
    var w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var mx = 0, my = 0, tx = 0, ty = 0;

    function size() {
      var r = hero.getBoundingClientRect();
      w = r.width; h = r.height;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cv.style.width = w + 'px';
      cv.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = w < 640 ? 34 : Math.min(110, Math.round(w / 14));
      grains = [];
      for (var i = 0; i < count; i++) {
        grains.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.6 + Math.random() * 1.5,
          vx: 6 + Math.random() * 14,
          vy: -2 + Math.random() * 7,
          a: 0.12 + Math.random() * 0.34,
          d: 0.4 + Math.random() * 0.9
        });
      }
    }

    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - 0.5;
      my = (e.clientY - r.top) / r.height - 0.5;
    });
    hero.addEventListener('pointerleave', function () { mx = 0; my = 0; });

    var last = 0;
    function frame(t) {
      if (!last) last = t;
      var dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      tx += (mx - tx) * 0.06;
      ty += (my - ty) * 0.06;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < grains.length; i++) {
        var g = grains[i];
        g.x += g.vx * dt * g.d;
        g.y += g.vy * dt * g.d;
        if (g.x > w + 8) g.x = -8;
        if (g.x < -8) g.x = w + 8;
        if (g.y < -8) g.y = h + 8;
        if (g.y > h + 8) g.y = -8;
        var px = g.x + tx * 26 * g.d;
        var py = g.y + ty * 18 * g.d;
        ctx.beginPath();
        ctx.arc(px, py, g.r, 0, 6.2832);
        ctx.fillStyle = 'rgba(244,184,96,' + g.a + ')';
        ctx.fill();
      }
      requestAnimationFrame(frame);
    }

    size();
    window.addEventListener('resize', size);
    if (!reduce) requestAnimationFrame(frame);
    else {
      /* static dusting for reduced motion */
      for (var i = 0; i < grains.length; i++) {
        var g = grains[i];
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r, 0, 6.2832);
        ctx.fillStyle = 'rgba(244,184,96,' + g.a + ')';
        ctx.fill();
      }
    }
  }

  /* ---------- marquee band ---------- */
  if (!document.querySelector('.marquee-band')) {
    var foot = document.querySelector('footer') || document.querySelector('.footer');
    var band = document.createElement('div');
    band.className = 'marquee-band';
    band.setAttribute('aria-hidden', 'true');
    var words = ['React', 'Next.js', 'TypeScript', 'Tailwind', 'Redux', 'REST APIs', 'Responsive UI', 'Git'];
    var run = document.createElement('div');
    run.className = 'marquee-band__run';
    var line = '';
    for (var k = 0; k < 2; k++) {
      for (var j = 0; j < words.length; j++) {
        line += '<span>' + words[j] + '</span><i aria-hidden="true">·</i>';
      }
    }
    run.innerHTML = line;
    band.appendChild(run);
    if (foot && foot.parentNode) foot.parentNode.insertBefore(band, foot);
    else document.body.appendChild(band);
  }

  /* ---------- styles ---------- */
  if (!document.getElementById('motion-pass-css')) {
    var st = document.createElement('style');
    st.id = 'motion-pass-css';
    st.textContent = [
      '.hero .sand-layer{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:.9}',
      '.marquee-band{position:relative;overflow:hidden;border-top:1px solid rgba(246,241,231,.10);border-bottom:1px solid rgba(246,241,231,.10);padding:18px 0;background:rgba(10,8,6,.6)}',
      '.marquee-band__run{display:flex;align-items:center;gap:26px;width:max-content;animation:mp-band 26s linear infinite;will-change:transform}',
      '.marquee-band__run span{font-family:Fraunces,Georgia,serif;font-size:clamp(20px,2.6vw,34px);letter-spacing:.02em;color:rgba(246,241,231,.30);white-space:nowrap}',
      '.marquee-band__run i{color:rgba(244,184,96,.45);font-style:normal;font-size:18px}',
      '@keyframes mp-band{from{transform:translate3d(0,0,0)}to{transform:translate3d(-50%,0,0)}}',
      '@media (prefers-reduced-motion:reduce){.marquee-band__run{animation:none}}',
      'html[dir="rtl"] .marquee-band__run{animation-direction:reverse}'
    ].join('\n');
    document.head.appendChild(st);
  }
})();
