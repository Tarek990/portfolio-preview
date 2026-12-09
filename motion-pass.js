/* Motion pass: drifting sand over the hero, the name rising out of its own line,
   and the tool band under the hero. Additive only: it adds one canvas, wraps the
   two name lines and inserts one band. Nothing existing is rewritten. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. drifting sand over the hero ---------- */
  var hero = document.querySelector('.hero');
  if (hero && !hero.querySelector('.sand-layer')) {
    var bg = hero.querySelector('.hero__bg') || hero;
    var cv = document.createElement('canvas');
    cv.className = 'sand-layer';
    cv.setAttribute('aria-hidden', 'true');
    bg.appendChild(cv);

    var ctx = cv.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 1, h = 1, grains = [], raf = 0, t0 = 0, playing = false;
    var mx = 0, my = 0, tx = 0, ty = 0;

    function build() {
      var small = w < 640;
      var count = small ? 24 : Math.min(84, Math.round(w / 17));
      grains = [];
      for (var i = 0; i < count; i++) {
        var r = small ? 0.5 + Math.random() * 0.8 : 0.55 + Math.random() * 1.35;
        grains.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: r,
          vx: 14 + Math.random() * 28,
          vy: -5 + Math.random() * 13,
          a: (small ? 0.09 : 0.10) + Math.random() * 0.24,
          d: 0.35 + Math.random() * 0.85,
          streak: r > 1.15 && Math.random() < 0.55
        });
      }
    }

    function paint(now, dt) {
      ctx.clearRect(0, 0, w, h);
      var gust = 0.62 + 0.38 * Math.sin(now * 0.00034);
      tx += (mx - tx) * 0.055;
      ty += (my - ty) * 0.055;
      for (var i = 0; i < grains.length; i++) {
        var g = grains[i];
        g.x += g.vx * dt * g.d * gust;
        g.y += g.vy * dt * g.d * gust;
        if (g.x > w + 10) g.x = -10; else if (g.x < -10) g.x = w + 10;
        if (g.y > h + 10) g.y = -10; else if (g.y < -10) g.y = h + 10;
        var px = g.x + tx * 20 * g.d;
        var py = g.y + ty * 12 * g.d;
        ctx.fillStyle = 'rgba(244,184,96,' + g.a.toFixed(3) + ')';
        if (g.streak) {
          ctx.strokeStyle = ctx.fillStyle;
          ctx.lineWidth = g.r * 0.85;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px - g.vx * gust * 0.055, py - g.vy * gust * 0.055);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(px, py, g.r, 0, 6.2832);
          ctx.fill();
        }
      }
    }

    function frame(now) {
      if (!t0) t0 = now;
      var dt = Math.min((now - t0) / 1000, 0.05);
      t0 = now;
      paint(now, dt);
      raf = requestAnimationFrame(frame);
    }

    function size() {
      var r = hero.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cv.style.width = w + 'px';
      cv.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      paint(0, 0);
    }

    function play() {
      if (playing || reduce) return;
      playing = true;
      t0 = 0;
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      playing = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }

    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      mx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
      my = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
    }, { passive: true });
    hero.addEventListener('pointerleave', function () { mx = 0; my = 0; });

    size();
    if (window.ResizeObserver) {
      try { new ResizeObserver(size).observe(hero); } catch (err) { window.addEventListener('resize', size); }
    } else {
      window.addEventListener('resize', size);
    }
    window.addEventListener('orientationchange', function () { setTimeout(size, 250); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { stop(); return; }
      var r = hero.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) play();
    });
    if (!reduce) {
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            if (e.isIntersecting && !document.hidden) play(); else stop();
          });
        }, { threshold: 0 }).observe(hero);
      } else {
        play();
      }
    }
  }

  /* ---------- 2. the name rises out of its own line ---------- */
  var title = document.getElementById('heroTitle');
  if (title && !title.dataset.mrise) {
    title.dataset.mrise = '1';
    var lines = [];
    var raw = title.querySelectorAll('.hero__title-line');
    for (var n = 0; n < raw.length; n++) {
      if (!raw[n].closest('.hero__beam')) lines.push(raw[n]);
    }
    var rise = function () {
      for (var k = 0; k < lines.length; k++) {
        var p = lines[k].parentNode;
        if (p && p.classList) p.classList.add('is-in');
      }
    };
    for (var m = 0; m < lines.length; m++) {
      var mask = document.createElement('span');
      mask.className = 'mline';
      mask.style.setProperty('--rise', (m * 120) + 'ms');
      lines[m].parentNode.insertBefore(mask, lines[m]);
      mask.appendChild(lines[m]);
    }
    if (reduce) {
      rise();
    } else if (title.classList.contains('is-in')) {
      setTimeout(rise, 120);
    } else {
      var mo = new MutationObserver(function () {
        if (title.classList.contains('is-in')) {
          mo.disconnect();
          setTimeout(rise, 90);
        }
      });
      mo.observe(title, { attributes: true, attributeFilter: ['class'] });
      setTimeout(function () { mo.disconnect(); rise(); }, 3500);
    }
  }

  /* ---------- 3. the tool band under the hero ---------- */
  var heroEl = document.querySelector('.hero');
  if (heroEl && !document.querySelector('.marquee--hero')) {
    var words = ['React', 'Next.js', 'TypeScript', 'Redux', 'Tailwind', 'REST APIs', 'Responsive UI', 'Git'];
    var band = document.createElement('div');
    band.className = 'marquee marquee--hero';
    band.setAttribute('aria-hidden', 'true');
    var track = document.createElement('div');
    track.className = 'marquee__track';
    var out = '';
    for (var c = 0; c < 2; c++) {
      for (var j = 0; j < words.length; j++) out += '<span>' + words[j] + '</span><i></i>';
    }
    track.innerHTML = out;
    band.appendChild(track);
    heroEl.parentNode.insertBefore(band, heroEl.nextSibling);
  }

  /* ---------- styles ---------- */
  if (!document.getElementById('motion-pass-css')) {
    var st = document.createElement('style');
    st.id = 'motion-pass-css';
    st.textContent = [
      '.hero .hero__bg .sand-layer{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;opacity:.9}',
      '@media (max-width:720px){.hero .hero__bg .sand-layer{opacity:.75}}',
      '.mline{display:block;overflow:hidden;padding:0 .22em .15em;margin:0 -.22em -.15em}',
      '.mline>.hero__title-line{transform:translateY(118%);transition:transform 1.05s cubic-bezier(.22,.68,.16,1);transition-delay:var(--rise,0ms);will-change:transform}',
      '.mline.is-in>.hero__title-line{transform:none}',
      'html[dir="rtl"] .marquee--hero .marquee__track{animation-direction:reverse}',
      '@media (prefers-reduced-motion:reduce){.mline>.hero__title-line{transform:none!important;transition:none!important}}'
    ].join('\n');
    document.head.appendChild(st);
  }
})();
