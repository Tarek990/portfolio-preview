/* =========================================================
   Tarek Eltohamy — portfolio behaviour
   vanilla only: reveals, tilt, marquee, counters, 3D globe
   ========================================================= */
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------------- split text ---------------- */
  const splitTargets = document.querySelectorAll("[data-split]");
  splitTargets.forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    words.forEach((w, i) => {
      const wrap = document.createElement("span");
      wrap.className = "word";
      const inner = document.createElement("i");
      inner.textContent = w;
      wrap.appendChild(inner);
      wrap.style.setProperty("--d", `${i * 70}ms`);
      el.appendChild(wrap);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
  });

  /* ---------------- reveal on scroll ---------------- */
  const revealEls = document.querySelectorAll(
    "[data-reveal], [data-split], [data-split-lines]"
  );
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        if (el.hasAttribute("data-split")) {
          el.querySelectorAll(".word").forEach((w, i) => {
            w.style.setProperty("--d", `${i * 70}ms`);
            requestAnimationFrame(() => w.classList.add("is-in"));
          });
        } else if (el.hasAttribute("data-split-lines")) {
          const words = el.textContent.trim().split(/\s+/);
          el.textContent = "";
          words.forEach((w, i) => {
            const wrap = document.createElement("span");
            wrap.className = "word";
            const inner = document.createElement("i");
            inner.textContent = w;
            wrap.appendChild(inner);
            wrap.style.setProperty("--d", `${i * 26}ms`);
            el.appendChild(wrap);
            el.appendChild(document.createTextNode(" "));
            requestAnimationFrame(() => wrap.classList.add("is-in"));
          });
        } else {
          el.classList.add("is-in");
        }
        revealObserver.unobserve(el);
      });
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.12 }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  /* ---------------- nav ---------------- */
  const nav = document.getElementById("nav");
  const burger = document.getElementById("navBurger");
  const navLinks = document.getElementById("navLinks");
  let lastY = window.scrollY;

  burger?.addEventListener("click", () => {
    const open = navLinks.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(open));
  });
  navLinks?.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      navLinks.classList.remove("is-open");
      burger?.setAttribute("aria-expanded", "false");
    })
  );

  /* ---------------- scroll progress + nav state ---------------- */
  const progress = document.getElementById("scrollProgress");
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = `${max > 0 ? (y / max) * 100 : 0}%`;

    nav?.classList.toggle("is-scrolled", y > 24);
    if (nav) {
      if (y > lastY && y > 240) nav.classList.add("is-hidden");
      else nav.classList.remove("is-hidden");
    }
    lastY = y;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();


  /* ---------------- scroll spy ---------------- */
  const spyLinks = [...document.querySelectorAll("[data-spy]")];
  if (spyLinks.length) {
    const spy = () => {
      const y = window.scrollY + window.innerHeight * 0.35;
      let current = null;
      spyLinks.forEach((link) => {
        const sec = document.getElementById(link.dataset.spy);
        if (sec && sec.offsetTop <= y) current = link;
      });
      spyLinks.forEach((l) => l.classList.toggle("is-active", l === current));
    };
    window.addEventListener("scroll", spy, { passive: true });
    spy();
  }

  /* ---------------- cursor light ---------------- */
  const light = document.getElementById("cursorLight");
  if (light && fine && !reduce) {
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let cx = tx;
    let cy = ty;
    window.addEventListener(
      "pointermove",
      (e) => {
        tx = e.clientX;
        ty = e.clientY;
        light.style.opacity = "1";
      },
      { passive: true }
    );
    const loop = () => {
      cx += (tx - cx) * 0.09;
      cy += (ty - cy) * 0.09;
      light.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loop);
    };
    loop();
  }

  /* ---------------- magnetic buttons ---------------- */
  if (fine && !reduce) {
    document.querySelectorAll("[data-magnetic]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        el.style.transform = `translate(${dx * 10}px, ${dy * 8}px)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* ---------------- custom cursor ---------------- */
  const cursor = document.getElementById("cursor");
  if (cursor && fine && !reduce) {
    const dot = cursor.querySelector(".cursor__dot");
    const ring = cursor.querySelector(".cursor__ring");
    const label = cursor.querySelector(".cursor__label");
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;

    window.addEventListener(
      "pointermove",
      (e) => {
        mx = e.clientX;
        my = e.clientY;
        cursor.classList.add("is-on");
        dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      },
      { passive: true }
    );

    const tick = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      requestAnimationFrame(tick);
    };
    tick();

    const hoverables = document.querySelectorAll(
      "a, button, [data-cursor], .skill, .project__link"
    );
    hoverables.forEach((el) => {
      el.addEventListener("pointerenter", () => {
        const text = el.dataset.cursor;
        if (text) {
          label.textContent = text;
          cursor.classList.add("is-hover");
        } else {
          cursor.classList.remove("is-hover");
          cursor.classList.add("is-link");
        }
      });
      el.addEventListener("pointerleave", () => {
        cursor.classList.remove("is-hover", "is-link");
      });
    });

    document.addEventListener("pointerleave", () => cursor.classList.remove("is-on"));
  }

  /* ---------------- spotlight inside project media ---------------- */
  if (fine && !reduce) {
    document.querySelectorAll(".project__media").forEach((media) => {
      media.addEventListener("pointermove", (e) => {
        const r = media.getBoundingClientRect();
        media.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
        media.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
      });
    });
  }

  /* ---------------- hero parallax ---------------- */
  if (fine && !reduce) {
    const hero = document.getElementById("hero");
    const portrait = document.getElementById("portrait");
    const layers = document.querySelectorAll("[data-parallax]");
    if (hero && portrait) {
      let tx = 0;
      let ty = 0;
      let cx = 0;
      let cy = 0;
      hero.addEventListener(
        "pointermove",
        (e) => {
          const r = hero.getBoundingClientRect();
          tx = (e.clientX - r.left) / r.width - 0.5;
          ty = (e.clientY - r.top) / r.height - 0.5;
        },
        { passive: true }
      );
      const loop = () => {
        cx += (tx - cx) * 0.06;
        cy += (ty - cy) * 0.06;
        portrait.style.transform = `translate3d(${cx * 14}px, ${cy * 12}px, 0)`;
        layers.forEach((l) => {
          const k = Number(l.dataset.parallax) || 1;
          l.style.translate = `${cx * k * 8}px ${cy * k * 8}px`;
        });
        requestAnimationFrame(loop);
      };
      loop();
    }
  }

  /* ---------------- 3D tilt ---------------- */
  if (fine && !reduce) {
    document.querySelectorAll("[data-tilt]").forEach((el) => {
      const depthEls = el.querySelectorAll("[data-depth]");
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        el.style.transform = `perspective(900px) rotateY(${dx * 7}deg) rotateX(${
          -dy * 7
        }deg) translateZ(0)`;
        depthEls.forEach((d) => {
          const k = Number(d.dataset.depth) || 20;
          d.style.transform = `translate3d(${dx * k}px, ${dy * k}px, 0)`;
        });
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
        depthEls.forEach((d) => (d.style.transform = ""));
      });
    });
  }

  /* ---------------- counters ---------------- */
  const counters = document.querySelectorAll("[data-count]");
  const countObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.count);
        const suffix = el.dataset.suffix || "";
        if (reduce) {
          el.textContent = target + suffix;
          countObserver.unobserve(el);
          return;
        }
        const start = performance.now();
        const dur = 1400;
        const step = (now) => {
          const p = Math.min((now - start) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        countObserver.unobserve(el);
      });
    },
    { threshold: 0.6 }
  );
  counters.forEach((c) => countObserver.observe(c));

  /* ---------------- timeline progress ---------------- */
  const fill = document.getElementById("timelineFill");
  const timeline = document.querySelector(".timeline");
  if (fill && timeline) {
    const updateFill = () => {
      const r = timeline.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(Math.max((vh * 0.75 - r.top) / r.height, 0), 1);
      fill.style.transform = `scaleY(${p})`;
    };
    window.addEventListener("scroll", updateFill, { passive: true });
    updateFill();
  }

  /* ---------------- copy email ---------------- */
  const copyBtn = document.getElementById("copyEmail");
  const toast = document.getElementById("toast");
  const email = "tarekeltohamy74@gmail.com";
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  };
  copyBtn?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(email);
      showToast("Email copied");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = email;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast("Email copied");
      } catch {
        showToast(email);
      }
      ta.remove();
    }
  });

  /* ---------------- portrait fallback ---------------- */
  const portraitImg = document.getElementById("portraitImg");
  const portraitFallback = document.getElementById("portraitFallback");
  if (portraitImg && portraitFallback) {
    const fail = () => {
      portraitImg.dataset.missing = "true";
      portraitFallback.classList.remove("is-hidden");
    };
    if (portraitImg.complete && portraitImg.naturalWidth === 0) fail();
    portraitImg.addEventListener("error", fail);
    const show = () => {
      if (portraitImg.naturalWidth > 0) portraitFallback.classList.add("is-hidden");
    };
    portraitImg.addEventListener("load", show);
    if (portraitImg.complete && portraitImg.naturalWidth > 0) show();
  }

  document.getElementById("year").textContent = new Date().getFullYear();

  /* =========================================================
     3D globe — canvas, no dependencies
     ========================================================= */
  const canvas = document.getElementById("globe");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let W = 0;
  let H = 0;
  let DPR = Math.min(window.devicePixelRatio || 1, 2);
  const N = 560;
  const pts = [];
  const arcs = [];
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let spin = 0;
  let visible = true;
  let rafId = null;

  /* drag to spin, with inertia */
  const drag = { on: false, x: 0, y: 0 };
  let spinVel = 0.0022;
  let tilt = 0;
  canvas.style.touchAction = "pan-y";
  canvas.style.cursor = "grab";
  canvas.addEventListener("pointerdown", (e) => {
    drag.on = true;
    drag.x = e.clientX;
    drag.y = e.clientY;
    canvas.style.cursor = "grabbing";
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag.on) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    spin += dx * 0.011;
    spinVel = dx * 0.011;
    tilt = Math.max(-0.7, Math.min(0.7, tilt + dy * 0.0035));
  });
  const endDrag = () => {
    if (!drag.on) return;
    drag.on = false;
    canvas.style.cursor = "grab";
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("pointerleave", endDrag);

  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = i * 2.399963229728653;
    pts.push({
      x: Math.cos(theta) * r,
      y,
      z: Math.sin(theta) * r,
      hue: i % 7 === 0 ? "violet" : "lime",
    });
  }

  // arcs between random surface points
  const randPoint = () => pts[(Math.random() * pts.length) | 0];
  for (let i = 0; i < 16; i++) {
    const a = randPoint();
    const b = randPoint();
    arcs.push({ a, b, t: Math.random(), speed: 0.0016 + Math.random() * 0.0032 });
  }

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    W = rect.width;
    H = rect.height;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  };

  const project = (p, radius, cosX, sinX, cosY, sinY) => {
    // rotate around Y then X
    let x = p.x * cosY - p.z * sinY;
    let z = p.x * sinY + p.z * cosY;
    let y = p.y * cosX - z * sinX;
    z = p.y * sinX + z * cosX;
    const persp = 1 / (1.9 - z * 0.55);
    return {
      x: x * radius * persp,
      y: y * radius * persp,
      z,
      scale: persp,
    };
  };

  const draw = () => {
    if (!W || !H) resize();
    const cx = W / 2;
    const cy = H / 2;
    const radius = Math.min(W, H) * 0.44;

    ctx.clearRect(0, 0, W, H);

    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    if (!drag.on) {
      spin += spinVel;
      spinVel *= 0.945;
      tilt *= 0.94;
      if (Math.abs(spinVel) < 0.0022 && !reduce) spinVel = 0.0022;
    }

    const angleY = spin + pointer.x * 0.6;
    const angleX = -0.28 + pointer.y * 0.35 + tilt;
    const cosY = Math.cos(angleY);
    const sinY = Math.sin(angleY);
    const cosX = Math.cos(angleX);
    const sinX = Math.sin(angleX);

    // orbit rings
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.22 + pointer.x * 0.2);
    for (let i = 0; i < 3; i++) {
      const rr = radius * (1.04 + i * 0.13);
      ctx.beginPath();
      ctx.ellipse(0, 0, rr, rr * 0.28, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(200,255,61,${0.1 - i * 0.025})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();

    // points
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const q = project(p, radius, cosX, sinX, cosY, sinY);
      const depth = (q.z + 1) / 2; // 0 back .. 1 front
      const alpha = 0.06 + depth * 0.72;
      const size = 0.6 + depth * 1.9;
      ctx.beginPath();
      ctx.arc(cx + q.x, cy + q.y, size, 0, Math.PI * 2);
      ctx.fillStyle =
        p.hue === "violet"
          ? `rgba(123,92,255,${alpha * 0.9})`
          : `rgba(200,255,61,${alpha})`;
      ctx.fill();
    }

    // arcs
    arcs.forEach((arc) => {
      const a = project(arc.a, radius, cosX, sinX, cosY, sinY);
      const b = project(arc.b, radius, cosX, sinX, cosY, sinY);
      const steps = 34;
      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const x = a.x + (b.x - a.x) * t;
        const y = a.y + (b.y - a.y) * t;
        const bulge = Math.sin(Math.PI * t) * radius * 0.22;
        const px = cx + x * (1 + bulge / radius / 2);
        const py = cy + y * (1 + bulge / radius / 2) - bulge * 0.5;
        s === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      const grad = ctx.createLinearGradient(cx + a.x, cy + a.y, cx + b.x, cy + b.y);
      grad.addColorStop(0, "rgba(200,255,61,0.0)");
      grad.addColorStop(0.5, "rgba(200,255,61,0.22)");
      grad.addColorStop(1, "rgba(123,92,255,0.0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1;
      ctx.stroke();

      if (!reduce) {
        arc.t += arc.speed;
        if (arc.t > 1) arc.t = 0;
        const t = arc.t;
        const x = a.x + (b.x - a.x) * t;
        const y = a.y + (b.y - a.y) * t;
        const bulge = Math.sin(Math.PI * t) * radius * 0.22;
        const px = cx + x * (1 + bulge / radius / 2);
        const py = cy + y * (1 + bulge / radius / 2) - bulge * 0.5;
        ctx.beginPath();
        ctx.arc(px, py, 2.1, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(200,255,61,0.95)";
        ctx.fill();
      }
    });

    if (!reduce && visible) rafId = requestAnimationFrame(draw);
  };

  resize();
  draw();
  if (reduce) {
    // one static frame, redrawn on resize
    window.addEventListener("resize", () => {
      resize();
      draw();
    });
  } else {
    window.addEventListener("resize", resize);
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    },
    { passive: true }
  );

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      visible = false;
      if (rafId) cancelAnimationFrame(rafId);
    } else if (!reduce) {
      visible = true;
      draw();
    }
  });
})();


/* ---------- Hero name: light beam reveals the letters ---------- */
(function heroBeam() {
  const title = document.getElementById("heroTitle");
  const hero = document.querySelector(".hero");
  if (!title || !hero) return;

  const spot = document.getElementById("heroSpot");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const overlay = document.createElement("span");
  overlay.className = "hero__beam";
  overlay.setAttribute("aria-hidden", "true");
  overlay.innerHTML = title.innerHTML;
  title.appendChild(overlay);
  title.classList.add("beam-on");

  let bx = 0.5;
  let by = 0.45;
  let tx = 0.5;
  let ty = 0.45;
  let lastMove = 0;

  const clamp = (v) => Math.max(-0.1, Math.min(1.1, v));

  hero.addEventListener(
    "pointermove",
    (e) => {
      const r = title.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width;
      ty = (e.clientY - r.top) / r.height;
      lastMove = performance.now();
    },
    { passive: true }
  );

  const paint = () => {
    title.style.setProperty("--bx", (bx * 100).toFixed(2) + "%");
    title.style.setProperty("--by", (by * 100).toFixed(2) + "%");
    if (spot) {
      const hr = hero.getBoundingClientRect();
      const r = title.getBoundingClientRect();
      const x = r.left - hr.left + bx * r.width;
      const y = r.top - hr.top + by * r.height;
      spot.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
    }
  };

  if (reduce) {
    paint();
    if (spot) spot.classList.add("is-on");
    return;
  }

  const t0 = performance.now();
  if (spot) spot.classList.add("is-on");

  const frame = (now) => {
    if (now - lastMove > 2200) {
      const t = (now - t0) / 1000;
      tx = 0.5 + Math.sin(t * 0.5) * 0.36;
      ty = 0.48 + Math.sin(t * 0.79 + 1.2) * 0.3;
    }
    bx += (clamp(tx) - bx) * 0.11;
    by += (clamp(ty) - by) * 0.11;
    paint();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();

/* toys.js - the hands-on layer: his card you can drag and flip, a skills ball you can
   spin, throwable tech chips, a springy portrait, click bursts and a hidden easter egg.
   Vanilla only. Respects reduced motion. Pauses when the tab is hidden. */
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- styles ---------------- */
  const css = document.createElement("style");
  css.textContent = `
  /* nothing here should ever paint a selection highlight */
  .portrait, .portrait *, .float-chip, .float-chip *, .idcard, .idcard *,
  .portrait img, .float-chip img, .idcard img, .skillsball, .skillsball *, .project__back {
    -webkit-user-select:none; user-select:none; -webkit-user-drag:none; user-drag:none;
  }
  .portrait img{ pointer-events:none; }

  .float-chip{ cursor:grab; touch-action:none; will-change:transform; }
  .float-chip.is-dragging{ cursor:grabbing; z-index:6; }
  .portrait{ touch-action:pan-y; }
  .portrait.is-pulling{ cursor:grabbing; }
  .portrait__grab{ position:absolute; inset:auto 8% 6% auto; font-family:"JetBrains Mono",monospace;
    font-size:10px; letter-spacing:.14em; text-transform:uppercase; color:rgba(244,244,240,.55);
    border:1px solid rgba(244,244,240,.18); border-radius:999px; padding:6px 10px; pointer-events:none;
    opacity:0; transition:opacity .3s ease; }
  .portrait:hover .portrait__grab{ opacity:1; }

  /* ---- his card: drag it, fling it, flip it ---- */
  .idcard{ position:absolute; top:0; left:0; width:288px; height:132px; perspective:900px;
    cursor:grab; touch-action:none; z-index:5; will-change:transform; }
  .idcard.is-held{ cursor:grabbing; }
  .idcard__inner{ position:relative; width:100%; height:100%; transform-style:preserve-3d;
    transition:transform .65s cubic-bezier(.2,.8,.2,1); }
  .idcard.is-flipped .idcard__inner{ transform:rotateY(180deg); }
  .idcard__face{ position:absolute; inset:0; border-radius:16px; padding:14px 16px;
    background:linear-gradient(150deg,rgba(24,26,20,.97),rgba(14,15,12,.97));
    border:1px solid rgba(200,255,61,.35); box-shadow:0 18px 40px rgba(0,0,0,.55);
    -webkit-backface-visibility:hidden; backface-visibility:hidden;
    display:flex; gap:12px; align-items:center; overflow:hidden; }
  .idcard.is-held .idcard__face{ border-color:rgba(200,255,61,.8); box-shadow:0 26px 54px rgba(0,0,0,.6), 0 0 30px rgba(200,255,61,.2); }
  .idcard__back{ transform:rotateY(180deg); display:block; padding:12px 14px; }
  .idcard__logo{ flex:0 0 34px; height:34px; border-radius:10px; display:grid; place-items:center;
    background:#c8ff3d; color:#0e1406; font-family:"JetBrains Mono",monospace; font-size:12px; font-weight:700; }
  .idcard__body{ display:flex; flex-direction:column; gap:2px; min-width:0; }
  .idcard__body b{ font-size:14px; letter-spacing:-.01em; color:#f4f4f0; }
  .idcard__body span{ font-size:10.5px; letter-spacing:.08em; text-transform:uppercase; color:rgba(244,244,240,.55);
    font-family:"JetBrains Mono",monospace; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .idcard__body em{ font-style:normal; font-size:10.5px; color:rgba(200,255,61,.85); font-family:"JetBrains Mono",monospace;
    white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .idcard__hint{ position:absolute; right:10px; top:8px; font-family:"JetBrains Mono",monospace;
    font-size:8px; letter-spacing:.12em; text-transform:uppercase; color:rgba(244,244,240,.4); }
  .idcard.is-known .idcard__hint{ display:none; }
  .idcard__back b{ display:block; font-family:"JetBrains Mono",monospace; font-size:9px; letter-spacing:.14em;
    text-transform:uppercase; color:rgba(200,255,61,.8); margin-bottom:7px; }
  .idcard__skills{ display:flex; flex-wrap:wrap; gap:5px; }
  .idcard__skills span{ font-family:"JetBrains Mono",monospace; font-size:9.5px; letter-spacing:.04em;
    color:rgba(244,244,240,.86); border:1px solid rgba(244,244,240,.16); border-radius:999px; padding:2px 7px; }

  /* ---- space ---- */
  .spacefx{ position:fixed; inset:0; width:100%; height:100%; z-index:0; pointer-events:none; }
  main{ position:relative; z-index:1; }
  .shuttle{ position:absolute; top:9%; right:5%; width:196px; height:134px; z-index:4;
    cursor:grab; touch-action:none; transform-style:preserve-3d; will-change:transform;
    filter:drop-shadow(0 18px 34px rgba(0,0,0,.65)); }
  .shuttle.is-held{ cursor:grabbing; filter:drop-shadow(0 22px 40px rgba(200,255,61,.25)); }
  .shuttle__hint{ position:absolute; left:50%; bottom:-6px; transform:translateX(-50%);
    font-family:"JetBrains Mono",monospace; font-size:9px; letter-spacing:.14em; text-transform:uppercase;
    color:rgba(244,244,240,.42); pointer-events:none; }
  @media (max-width:900px){ .shuttle{ width:132px; height:92px; top:6%; right:4%; } }
  .star{ position:absolute; left:4%; top:56%; width:118px; height:118px; z-index:4; cursor:grab;
    touch-action:none; transform-style:preserve-3d; will-change:transform;
    filter:drop-shadow(0 0 22px rgba(200,255,61,.35)); }
  .star.is-held{ cursor:grabbing; }
  .star__inner{ position:relative; width:100%; height:100%; transform-style:preserve-3d;
    transition:transform .7s cubic-bezier(.2,.8,.2,1); }
  .star.is-flipped .star__inner{ transform:rotateY(180deg); }
  .star__face{ position:absolute; inset:0; display:grid; place-items:center;
    -webkit-backface-visibility:hidden; backface-visibility:hidden; }
  .star__back{ transform:rotateY(180deg); text-align:center; font-family:"JetBrains Mono",monospace;
    font-size:9px; line-height:1.5; letter-spacing:.06em; text-transform:uppercase; color:#e8ffb0; }
  .star__back b{ display:block; color:#f4f4f0; font-size:11px; letter-spacing:.02em; text-transform:none; }
  @media (max-width:900px){ .star{ width:86px; height:86px; left:2%; top:60%; } }
  .flightrail{ position:fixed; right:14px; top:12vh; bottom:12vh; width:2px; z-index:2; pointer-events:none;
    background:linear-gradient(to bottom, rgba(200,255,61,.06), rgba(200,255,61,.22), rgba(200,255,61,.06)); }
  .flightrail__fill{ position:absolute; left:0; top:0; width:100%; height:0%;
    background:linear-gradient(to bottom, rgba(200,255,61,.1), rgba(200,255,61,.85)); }
  .rocket{ position:fixed; right:6px; top:0; width:22px; height:34px; z-index:3; pointer-events:none;
    will-change:transform; filter:drop-shadow(0 0 10px rgba(200,255,61,.55)); }
  @media (max-width:720px){ .flightrail{ right:8px; } .rocket{ right:2px; width:18px; height:28px; } }

  /* ---- skills ball inside the stack section ---- */
  .stack__ball{ position:relative; margin:0 auto 34px; width:min(100%,420px); }
  .stack__ball-note{ position:absolute; left:50%; transform:translateX(-50%); bottom:6px; margin:0;
    font-family:"JetBrains Mono",monospace; font-size:10px; letter-spacing:.14em; text-transform:uppercase;
    color:rgba(244,244,240,.35); pointer-events:none; }
  .skillsball{ position:relative; width:100%; height:250px; border-radius:20px; overflow:hidden;
    background:radial-gradient(circle at 50% 46%,rgba(200,255,61,.12),transparent 68%);
    border:1px dashed rgba(200,255,61,.2); cursor:grab; touch-action:none; }
  .skillsball.is-held{ cursor:grabbing; }
  .skillsball span{ position:absolute; left:50%; top:50%; font-family:"JetBrains Mono",monospace;
    font-size:11.5px; letter-spacing:.06em; color:#e8ffb0; white-space:nowrap; will-change:transform,opacity; }

  /* ---- project cards that turn over ---- */
  .project--flip{ perspective:1400px; }
  .project--flip .project__link{ position:relative; transform-style:preserve-3d;
    transition:transform .7s cubic-bezier(.2,.8,.2,1); }
  .project--flip .project__link > *:not(.project__back){ -webkit-backface-visibility:hidden; backface-visibility:hidden; }
  .project--flip.is-flipped .project__link{ transform:rotateY(180deg); }
  .project__back{ position:absolute; inset:0; transform:rotateY(180deg); -webkit-backface-visibility:hidden;
    backface-visibility:hidden; border-radius:var(--radius,18px); padding:26px 24px;
    border:1px solid rgba(200,255,61,.3); background:linear-gradient(155deg,rgba(26,30,20,.98),rgba(13,14,11,.98));
    display:flex; flex-direction:column; justify-content:center; gap:12px; cursor:pointer; }
  .project__back b{ font-size:20px; letter-spacing:-.01em; color:#f4f4f0; }
  .project__back .tags{ display:flex; flex-wrap:wrap; gap:6px; list-style:none; margin:0; padding:0; }
  .project__back .tags li{ font-family:"JetBrains Mono",monospace; font-size:10px; letter-spacing:.08em;
    text-transform:uppercase; color:rgba(244,244,240,.8); border:1px solid rgba(244,244,240,.18);
    border-radius:999px; padding:3px 9px; }
  .project__back-cta{ align-self:flex-start; margin-top:6px; font-family:"JetBrains Mono",monospace; font-size:11px;
    letter-spacing:.1em; text-transform:uppercase; color:#0e1406; background:#c8ff3d; border-radius:999px; padding:8px 14px; }
  .project__back-note{ font-family:"JetBrains Mono",monospace; font-size:9px; letter-spacing:.1em;
    text-transform:uppercase; color:rgba(244,244,240,.35); }
  @media (max-width:720px){ .idcard{ width:250px; height:124px; } .skillsball{ height:210px; } }

  .toyfx{ position:fixed; inset:0; width:100%; height:100%; pointer-events:none; z-index:60; }
  .toy__toast{ position:fixed; left:50%; bottom:28px; transform:translate(-50%,16px); z-index:70;
    background:rgba(200,255,61,.96); color:#0e1406; font-family:"JetBrains Mono",monospace;
    font-size:11px; letter-spacing:.12em; text-transform:uppercase; padding:10px 16px; border-radius:999px;
    opacity:0; transition:opacity .3s ease, transform .3s ease; pointer-events:none; }
  .toy__toast.is-on{ opacity:1; transform:translate(-50%,0); }

  `;
  document.head.appendChild(css);

  /* ---------------- shared particle canvas ---------------- */
  const fx = document.createElement("canvas");
  fx.className = "toyfx";
  document.body.appendChild(fx);
  const ctx = fx.getContext("2d");
  let dpr = Math.min(2, window.devicePixelRatio || 1);
  const sizeFx = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    fx.width = Math.floor(window.innerWidth * dpr);
    fx.height = Math.floor(window.innerHeight * dpr);
    fx.style.width = window.innerWidth + "px";
    fx.style.height = window.innerHeight + "px";
  };
  sizeFx();
  window.addEventListener("resize", sizeFx);

  const parts = [];
  const burst = (x, y, n, spread, power) => {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = (0.35 + Math.random()) * power;
      parts.push({
        x, y,
        vx: Math.cos(a) * s * spread,
        vy: Math.sin(a) * s * spread - power * 0.35,
        life: 1,
        r: 1.6 + Math.random() * 2.6,
        hue: Math.random() < 0.72 ? "200,255,61" : "244,244,240",
      });
    }
    if (parts.length > 260) parts.splice(0, parts.length - 260);
    if (!fxRaf) fxRaf = requestAnimationFrame(fxFrame);
  };
  let fxRaf = null;
  const fxFrame = () => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.vy += 0.34;
      p.vx *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.022;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      ctx.beginPath();
      ctx.fillStyle = `rgba(${p.hue},${Math.max(0, p.life)})`;
      ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
      ctx.fill();
    }
    if (parts.length) fxRaf = requestAnimationFrame(fxFrame);
    else { fxRaf = null; ctx.clearRect(0, 0, window.innerWidth, window.innerHeight); }
  };

  /* keep the browser from painting a selection over the toys */
  const clearSel = () => {
    const sel = window.getSelection && window.getSelection();
    if (sel && sel.rangeCount) sel.removeAllRanges();
  };
  document.addEventListener("selectstart", (e) => {
    if (e.target.closest && e.target.closest(".portrait, .float-chip, .idcard, .skillsball, .project")) e.preventDefault();
  });
  document.addEventListener("dragstart", (e) => {
    if (e.target.closest && e.target.closest(".portrait, .float-chip, .idcard, .skillsball, .project")) e.preventDefault();
  });
  document.querySelectorAll(".portrait img, .hero img").forEach((img) => {
    img.setAttribute("draggable", "false");
    img.style.webkitUserDrag = "none";
  });

  /* click bursts on anything the page treats as interactive */
  document.addEventListener("pointerdown", (e) => {
    const t = e.target.closest("a, button, [data-cursor], .skill, .project, .float-chip, .idcard, .skillsball");
    if (!t) return;
    burst(e.clientX, e.clientY, 12, 1, 3.4);
  }, { passive: true });

  /* ---------------- space: starfield + a shuttle you can spin ---------------- */
  const spaceCanvas = document.createElement("canvas");
  spaceCanvas.className = "spacefx";
  spaceCanvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(spaceCanvas);
  const sctx = spaceCanvas.getContext("2d");
  let sdpr = Math.min(2, window.devicePixelRatio || 1);
  let stars = [];
  let shoot = null;
  const sizeSpace = () => {
    sdpr = Math.min(2, window.devicePixelRatio || 1);
    spaceCanvas.width = Math.floor(window.innerWidth * sdpr);
    spaceCanvas.height = Math.floor(window.innerHeight * sdpr);
    spaceCanvas.style.width = window.innerWidth + "px";
    spaceCanvas.style.height = window.innerHeight + "px";
    const count = Math.round((window.innerWidth * window.innerHeight) / 12000);
    stars = Array.from({ length: Math.min(220, Math.max(70, count)) }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      z: 0.3 + Math.random() * 0.7,
      r: 0.4 + Math.random() * 1.3,
      tw: Math.random() * Math.PI * 2,
    }));
  };
  sizeSpace();
  window.addEventListener("resize", sizeSpace);

  let mx = 0, my = 0, tmx = 0, tmy = 0;
  window.addEventListener("pointermove", (e) => {
    tmx = (e.clientX / window.innerWidth - 0.5) * 2;
    tmy = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  let spaceRaf = null;
  let spaceLast = 0;
  const spaceFrame = (t) => {
    const dt = Math.min(40, t - (spaceLast || t)) / 16.7;
    spaceLast = t;
    mx += (tmx - mx) * 0.05;
    my += (tmy - my) * 0.05;
    sctx.setTransform(sdpr, 0, 0, sdpr, 0, 0);
    sctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const s of stars) {
      s.tw += 0.02 * dt;
      s.y += 0.06 * s.z * dt;
      if (s.y > window.innerHeight) s.y = 0;
      const px = s.x + mx * 14 * s.z;
      const py = s.y + my * 10 * s.z;
      const a = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(s.tw));
      sctx.beginPath();
      sctx.fillStyle = `rgba(244,244,240,${a * s.z})`;
      sctx.arc(px, py, s.r * s.z, 0, Math.PI * 2);
      sctx.fill();
    }
    if (!shoot && Math.random() < 0.0035) {
      shoot = { x: Math.random() * window.innerWidth * 0.7, y: Math.random() * window.innerHeight * 0.4, vx: 7, vy: 2.6, life: 1 };
    }
    if (shoot) {
      shoot.x += shoot.vx * dt;
      shoot.y += shoot.vy * dt;
      shoot.life -= 0.012 * dt;
      if (shoot.life <= 0) shoot = null;
      else {
        const g = sctx.createLinearGradient(shoot.x, shoot.y, shoot.x - 90, shoot.y - 34);
        g.addColorStop(0, `rgba(232,255,176,${shoot.life})`);
        g.addColorStop(1, "rgba(232,255,176,0)");
        sctx.strokeStyle = g;
        sctx.lineWidth = 1.6;
        sctx.beginPath();
        sctx.moveTo(shoot.x, shoot.y);
        sctx.lineTo(shoot.x - 90, shoot.y - 34);
        sctx.stroke();
      }
    }
    if (document.hidden) { spaceRaf = null; spaceLast = 0; return; }
    spaceRaf = requestAnimationFrame(spaceFrame);
  };
  const startSpace = () => {
    if (!spaceRaf && !reduce) spaceRaf = requestAnimationFrame(spaceFrame);
  };
  startSpace();
  document.addEventListener("visibilitychange", startSpace);

  /* the shuttle */
  const heroEl = document.querySelector(".hero");
  if (heroEl && !reduce) {
    const ship = document.createElement("div");
    ship.className = "shuttle";
    ship.setAttribute("role", "img");
    ship.setAttribute("aria-label", "A small spacecraft. Drag it to spin it.");
    ship.innerHTML = `
      <svg viewBox="0 0 220 150" width="100%" height="100%" aria-hidden="true">
        <defs>
          <linearGradient id="shipBody" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#f4f4f0"/><stop offset="1" stop-color="#b9b9b0"/>
          </linearGradient>
          <linearGradient id="shipGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#c8ff3d"/><stop offset="1" stop-color="rgba(200,255,61,0)"/>
          </linearGradient>
        </defs>
        <path d="M150 62 L196 40 L206 48 L176 78 Z" fill="#8e8e86"/>
        <path d="M150 88 L196 110 L206 102 L176 72 Z" fill="#6f6f68"/>
        <path d="M52 75 C52 60 86 46 126 46 C158 46 176 58 176 75 C176 92 158 104 126 104 C86 104 52 90 52 75 Z" fill="url(#shipBody)" stroke="#0a0810" stroke-width="5"/>
        <path d="M96 52 C112 46 130 46 142 50 L142 100 C130 104 112 104 96 98 Z" fill="#c8ff3d" stroke="#0a0810" stroke-width="4"/>
        <circle cx="119" cy="75" r="13" fill="#0f1118" stroke="#0a0810" stroke-width="4"/>
        <circle cx="119" cy="75" r="7" fill="#c8ff3d" opacity="0.9"/>
        <path d="M52 66 L30 56 L30 94 L52 84 Z" fill="#c8ff3d" stroke="#0a0810" stroke-width="4"/>
        <ellipse cx="26" cy="75" rx="16" ry="9" fill="url(#shipGlow)" opacity="0.85"/>
        <circle cx="158" cy="66" r="3" fill="#0a0810"/><circle cx="158" cy="84" r="3" fill="#0a0810"/>
      </svg>
      <span class="shuttle__hint">spin me</span>`;
    heroEl.appendChild(ship);

    let rx = 0, ry = 0, vrx = 0, vry = 0, held = false, px = 0, py = 0;
    let raf = null, last = 0;
    const paintShip = () => {
      ship.style.transform = `translate3d(0,0,0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    };
    const shipFrame = (t) => {
      const dt = Math.min(34, t - (last || t)) / 16.7;
      last = t;
      if (!held) {
        rx += vrx * dt;
        ry += vry * dt;
        vrx *= 0.94;
        vry *= 0.94;
        rx += (0 - rx) * 0.02 * dt;
        ry += (0 - ry) * 0.02 * dt;
        if (Math.abs(vrx) < 0.02 && Math.abs(vry) < 0.02) {
          rx += (0 - rx) * 0.05;
          ry += (0 - ry) * 0.05;
          if (Math.abs(rx) < 0.2 && Math.abs(ry) < 0.2) {
            rx = 0; ry = 0; paintShip(); raf = null; last = 0; return;
          }
        }
      }
      paintShip();
      raf = requestAnimationFrame(shipFrame);
    };
    const kickShip = () => {
      if (!raf) raf = requestAnimationFrame(shipFrame);
      last = 0;
    };
    ship.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      clearSel();
      held = true;
      ship.classList.add("is-held");
      px = e.clientX;
      py = e.clientY;
      vrx = 0;
      vry = 0;
      try { ship.setPointerCapture(e.pointerId); } catch (err) {}
      kickShip();
    });
    ship.addEventListener("pointermove", (e) => {
      if (!held) return;
      const dx = e.clientX - px;
      const dy = e.clientY - py;
      px = e.clientX;
      py = e.clientY;
      ry = Math.max(-80, Math.min(80, ry + dx * 0.6));
      rx = Math.max(-45, Math.min(45, rx - dy * 0.4));
      vry = dx * 0.5;
      vrx = -dy * 0.35;
      paintShip();
    });
    const dropShip = () => {
      if (!held) return;
      held = false;
      ship.classList.remove("is-held");
      kickShip();
    };
    ship.addEventListener("pointerup", dropShip);
    ship.addEventListener("pointercancel", dropShip);
  }

  /* the star you can catch and turn over */
  if (heroEl && !reduce) {
    const star = document.createElement("div");
    star.className = "star";
    star.setAttribute("role", "button");
    star.setAttribute("tabindex", "0");
    star.setAttribute("aria-label", "A star you can spin. Turn it over to read what is on the back.");
    star.innerHTML = `
      <div class="star__inner">
        <div class="star__face">
          <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">
            <path d="M50 4 L60 38 L96 50 L60 62 L50 96 L40 62 L4 50 L40 38 Z" fill="#c8ff3d" stroke="#0a0810" stroke-width="4" stroke-linejoin="round"/>
            <circle cx="50" cy="50" r="7" fill="#0f1118"/>
          </svg>
        </div>
        <div class="star__face star__back">
          <span><b>1+ year</b>building front-ends</span>
          <span style="display:block;margin-top:6px;color:rgba(232,255,176,.7)">Mansoura, Egypt</span>
        </div>
      </div>`;
    heroEl.appendChild(star);

    let rx = 0, ry = 0, vrx = 0, vry = 0, held = false, px = 0, py = 0, moved = 0;
    let sraf = null, slast = 0;
    const paintStar = () => {
      star.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    };
    const starFrame = (t) => {
      const dt = Math.min(34, t - (slast || t)) / 16.7;
      slast = t;
      if (!held) {
        ry += vry * dt;
        rx += vrx * dt;
        vry *= 0.94;
        vrx *= 0.94;
        if (Math.abs(vry) < 0.03 && Math.abs(vrx) < 0.03) { sraf = null; slast = 0; return; }
      }
      paintStar();
      sraf = requestAnimationFrame(starFrame);
    };
    const kickStar = () => {
      if (!sraf) sraf = requestAnimationFrame(starFrame);
      slast = 0;
    };
    star.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      clearSel();
      held = true;
      moved = 0;
      px = e.clientX;
      py = e.clientY;
      star.classList.add("is-held");
      try { star.setPointerCapture(e.pointerId); } catch (err) {}
      kickStar();
    });
    star.addEventListener("pointermove", (e) => {
      if (!held) return;
      const dx = e.clientX - px;
      const dy = e.clientY - py;
      px = e.clientX;
      py = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      ry += dx * 0.7;
      rx = Math.max(-40, Math.min(40, rx - dy * 0.5));
      vry = dx * 0.5;
      vrx = -dy * 0.35;
      paintStar();
    });
    const dropStar = () => {
      if (!held) return;
      held = false;
      star.classList.remove("is-held");
      if (moved > 40) star.classList.toggle("is-flipped");
      kickStar();
    };
    star.addEventListener("pointerup", dropStar);
    star.addEventListener("pointercancel", dropStar);
    star.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); star.classList.toggle("is-flipped"); }
    });
  }

  /* the rocket that flies you down the page */
  if (!reduce) {
    const rail = document.createElement("div");
    rail.className = "flightrail";
    const fill = document.createElement("div");
    fill.className = "flightrail__fill";
    rail.appendChild(fill);
    document.body.appendChild(rail);

    const rocket = document.createElement("div");
    rocket.className = "rocket";
    rocket.setAttribute("aria-hidden", "true");
    rocket.innerHTML = `<svg viewBox="0 0 22 34" width="100%" height="100%">
      <path d="M11 1 C16 6 18 12 18 19 L18 26 L4 26 L4 19 C4 12 6 6 11 1 Z" fill="#f4f4f0" stroke="#0a0810" stroke-width="2"/>
      <circle cx="11" cy="14" r="3.4" fill="#c8ff3d" stroke="#0a0810" stroke-width="1.6"/>
      <path d="M4 20 L0 30 L4 26 Z" fill="#c8ff3d" stroke="#0a0810" stroke-width="1.6"/>
      <path d="M18 20 L22 30 L18 26 Z" fill="#c8ff3d" stroke="#0a0810" stroke-width="1.6"/>
      <path d="M8 26 L11 34 L14 26 Z" fill="#c8ff3d"/>
    </svg>`;
    document.body.appendChild(rocket);

    let lastY = window.scrollY, tilt = 0, raf = null;
    const update = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, window.scrollY / max));
      const top = 12 * window.innerHeight / 100;
      const span = window.innerHeight * 0.76;
      const y = window.scrollY;
      const vel = y - lastY;
      lastY = y;
      tilt += (Math.max(-18, Math.min(18, vel * 0.6)) - tilt) * 0.25;
      rocket.style.transform = `translate3d(0,${(top + p * span - 17).toFixed(1)}px,0) rotate(${(-tilt).toFixed(1)}deg)`;
      fill.style.height = (p * 100).toFixed(2) + "%";
      raf = null;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();

    /* each section is a stop on the way down */
    const stops = document.querySelectorAll("main section[id]");
    if ("IntersectionObserver" in window && stops.length) {
      const seen = new WeakSet();
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting && !seen.has(en.target)) {
            seen.add(en.target);
            const r = rocket.getBoundingClientRect();
            burst(r.left + 11, r.top + 24, 10, 0.7, 2.6);
          }
        });
      }, { threshold: 0.35 });
      stops.forEach((s2) => obs.observe(s2));
    }
  }

  /* ---------------- throwable chips ---------------- */
  Array.from(document.querySelectorAll(".float-chip")).forEach((chip) => {
    let dragging = false;
    let sx = 0;
    let sy = 0;
    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let raf = null;
    let last = 0;

    const frame = (t) => {
      const dt = Math.min(32, t - (last || t));
      last = t;
      if (!dragging) {
        vx += -x * 0.014;
        vy += -y * 0.014;
        vx *= 0.9;
        vy *= 0.9;
        x += vx * (dt / 16);
        y += vy * (dt / 16);
      }
      chip.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(x * 0.12).toFixed(1)}deg)`;
      if (!dragging && Math.abs(x) < 0.4 && Math.abs(y) < 0.4 && Math.abs(vx) < 0.05 && Math.abs(vy) < 0.05) {
        chip.style.transform = "";
        raf = null;
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(frame);
      last = 0;
    };

    chip.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      clearSel();
      dragging = true;
      sx = e.clientX;
      sy = e.clientY;
      vx = 0;
      vy = 0;
      chip.classList.add("is-dragging");
      try { chip.setPointerCapture(e.pointerId); } catch (err) {}
      start();
    });
    chip.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const nx = e.clientX - sx;
      const ny = e.clientY - sy;
      vx = (nx - x) * 0.55;
      vy = (ny - y) * 0.55;
      x = nx;
      y = ny;
    });
    const release = () => {
      if (!dragging) return;
      dragging = false;
      chip.classList.remove("is-dragging");
      start();
    };
    chip.addEventListener("pointerup", release);
    chip.addEventListener("pointercancel", release);
  });

  /* ---------------- springy portrait ---------------- */
  const portrait = document.getElementById("portrait");
  if (portrait) {
    const hint = document.createElement("span");
    hint.className = "portrait__grab";
    hint.textContent = "grab me";
    portrait.appendChild(hint);

    let dragging = false;
    let sx = 0;
    let sy = 0;
    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let raf = null;
    let last = 0;

    const frame = (t) => {
      const dt = Math.min(32, t - (last || t));
      last = t;
      if (!dragging) {
        vx += -x * 0.03;
        vy += -y * 0.03;
        vx *= 0.86;
        vy *= 0.86;
        x += vx * (dt / 16);
        y += vy * (dt / 16);
      }
      const rot = x * 0.05;
      portrait.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg)`;
      if (!dragging && Math.abs(x) < 0.3 && Math.abs(y) < 0.3 && Math.abs(vx) < 0.05 && Math.abs(vy) < 0.05) {
        portrait.style.transform = "";
        raf = null;
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(frame);
      last = 0;
    };

    portrait.addEventListener("pointerdown", (e) => {
      if (e.target.closest("a, button")) return;
      e.preventDefault();
      clearSel();
      dragging = true;
      sx = e.clientX;
      sy = e.clientY;
      vx = 0;
      vy = 0;
      portrait.classList.add("is-pulling");
      try { portrait.setPointerCapture(e.pointerId); } catch (err) {}
      start();
    });
    portrait.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const nx = Math.max(-90, Math.min(90, e.clientX - sx));
      const ny = Math.max(-70, Math.min(70, e.clientY - sy));
      vx = (nx - x) * 0.6;
      vy = (ny - y) * 0.6;
      x = nx;
      y = ny;
      e.preventDefault();
    });
    const release = () => {
      if (!dragging) return;
      dragging = false;
      portrait.classList.remove("is-pulling");
      start();
    };
    portrait.addEventListener("pointerup", release);
    portrait.addEventListener("pointercancel", release);
  }

  /* ---------------- his card: drag, fling, flip ---------------- */
  const hero = document.querySelector(".hero");
  if (hero && !reduce) {
    const SKILLS = ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind", "Redux", "REST APIs", "Git"];
    const card = document.createElement("div");
    card.className = "idcard";
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", "Tarek's card. Drag it, or click it to flip and read his skills.");
    card.innerHTML = `
      <div class="idcard__inner">
        <div class="idcard__face">
          <span class="idcard__logo">TE</span>
          <span class="idcard__body">
            <b>Tarek Eltohamy</b>
            <span>Front-end developer</span>
            <em>tarekeltohamy74@gmail.com</em>
          </span>
        </div>
        <div class="idcard__face idcard__back">
          <b>what he builds with</b>
          <span class="idcard__skills">${SKILLS.map((s) => `<span>${s}</span>`).join("")}</span>
        </div>
      </div>
      <span class="idcard__hint">drag / flip</span>`;
    hero.appendChild(card);

    let x = 0, y = 0, vx = 0, vy = 0, rot = 0, held = false, raf = null, last = 0;
    let inView = true, moved = 0, downAt = 0, px = 0, py = 0;

    const dock = () => {
      const w = hero.clientWidth, h = hero.clientHeight;
      const left = w < 760 ? Math.max(14, w * 0.5 - 125) : Math.max(24, w * 0.055);
      const top = Math.min(h * 0.7, h - 150);
      card.style.left = left + "px";
      card.style.top = top + "px";
      paint();
    };
    const paint = () => {
      card.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg)`;
    };
    const frame = (t) => {
      const dt = Math.min(34, t - (last || t)) / 16.7;
      last = t;
      if (!held) {
        vx += -x * 0.075 * dt;
        vy += -y * 0.075 * dt;
        vx *= 0.86;
        vy *= 0.86;
        x += vx * dt;
        y += vy * dt;
        rot = rot * 0.9 + vx * 0.2;
        paint();
        if (Math.abs(x) < 0.4 && Math.abs(y) < 0.4 && Math.abs(vx) < 0.4 && Math.abs(vy) < 0.4) {
          x = 0; y = 0; vx = 0; vy = 0; rot = 0;
          paint();
          raf = null;
          last = 0;
          return;
        }
      }
      if (!inView || document.hidden) { raf = null; last = 0; return; }
      raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
      last = 0;
    };
    const flip = () => {
      card.classList.toggle("is-flipped");
      burst(window.innerWidth * 0.25, window.innerHeight * 0.55, 10, 1, 3);
    };

    card.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      clearSel();
      card.classList.add("is-known", "is-held");
      held = true;
      moved = 0;
      downAt = Date.now();
      px = e.clientX;
      py = e.clientY;
      vx = 0;
      vy = 0;
      try { card.setPointerCapture(e.pointerId); } catch (err) {}
      kick();
    });
    card.addEventListener("pointermove", (e) => {
      if (!held) return;
      const dx = e.clientX - px;
      const dy = e.clientY - py;
      px = e.clientX;
      py = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      x += dx;
      y += dy;
      vx = dx * 0.8;
      vy = dy * 0.8;
      rot += dx * 0.12;
      paint();
    });
    const drop = () => {
      if (!held) return;
      held = false;
      card.classList.remove("is-held");
      const flick = Math.abs(vx) > 9 || Math.abs(x) > 70;
      if (moved < 6 && Date.now() - downAt < 600) flip();
      else if (flick) flip();
      kick();
    };
    card.addEventListener("pointerup", drop);
    card.addEventListener("pointercancel", () => {
      held = false;
      card.classList.remove("is-held");
      kick();
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); }
    });

    if ("ResizeObserver" in window) new ResizeObserver(dock).observe(hero);
    dock();
    new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      if (inView) kick();
    }, { threshold: 0.1 }).observe(hero);
  }

  /* ---------------- skills ball, inside the stack section ---------------- */
  const stack = document.querySelector("#stack");
  const WORDS = ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind", "Redux", "REST APIs", "Git", "HTML5", "CSS3", "Responsive UI", "Bootstrap"];
  const buildBall = (host) => {
    const ball = document.createElement("div");
    ball.className = "skillsball";
    ball.setAttribute("role", "img");
    ball.setAttribute("aria-label", "Ball of Tarek's skills: " + WORDS.join(", "));
    host.appendChild(ball);
    const nodes = WORDS.map((w) => {
      const el = document.createElement("span");
      el.textContent = w;
      ball.appendChild(el);
      return el;
    });
    const N = nodes.length;
    const pts = nodes.map((_, i) => {
      const off = 2 / N;
      const inc = Math.PI * (3 - Math.sqrt(5));
      const y = i * off - 1 + off / 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const phi = i * inc;
      return { x: Math.cos(phi) * r, y, z: Math.sin(phi) * r };
    });

    let rx = -0.14, ry = 0.4, vrx = 0, vry = 0.0035;
    let held = false, px = 0, py = 0, raf = null, last = 0, inView = false;

    const render = () => {
      const w = ball.clientWidth, h = ball.clientHeight;
      const R = Math.min(w, h) * 0.36;
      const persp = R * 3.4;
      const cx = Math.cos(rx), sx = Math.sin(rx);
      const cy = Math.cos(ry), sy = Math.sin(ry);
      for (let i = 0; i < N; i++) {
        const p = pts[i];
        const x1 = p.x * cy - p.z * sy;
        const z1 = p.x * sy + p.z * cy;
        const y1 = p.y * cx - z1 * sx;
        const z2 = p.y * sx + z1 * cx;
        const sc = persp / (persp - z2 * R);
        const el = nodes[i];
        el.style.transform = `translate(-50%,-50%) translate3d(${(x1 * R * sc).toFixed(1)}px,${(y1 * R * sc).toFixed(1)}px,0) scale(${sc.toFixed(3)})`;
        el.style.opacity = (0.16 + 0.84 * ((z2 + 1) / 2)).toFixed(3);
        el.style.zIndex = String(100 + Math.round(z2 * 50));
      }
    };
    const frame = (t) => {
      const dt = Math.min(34, t - (last || t)) / 16.7;
      last = t;
      if (!held) {
        rx += vrx * dt;
        ry += vry * dt;
        vrx *= 0.97;
        vry *= 0.97;
        if (!reduce && Math.abs(vry) < 0.0035) vry += 0.003;
        if (Math.abs(vrx) < 0.0008) vrx = 0;
        rx = Math.max(-1.05, Math.min(1.05, rx));
      }
      render();
      if (!inView || document.hidden) { raf = null; last = 0; return; }
      raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
      last = 0;
    };

    ball.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      clearSel();
      held = true;
      ball.classList.add("is-held");
      px = e.clientX;
      py = e.clientY;
      vrx = 0;
      vry = 0;
      try { ball.setPointerCapture(e.pointerId); } catch (err) {}
      kick();
    });
    ball.addEventListener("pointermove", (e) => {
      if (!held) return;
      const dx = e.clientX - px;
      const dy = e.clientY - py;
      px = e.clientX;
      py = e.clientY;
      ry += dx * 0.008;
      rx = Math.max(-1.05, Math.min(1.05, rx + dy * 0.006));
      vry = dx * 0.008;
      vrx = dy * 0.006;
      render();
    });
    const release = () => {
      if (!held) return;
      held = false;
      ball.classList.remove("is-held");
      kick();
    };
    ball.addEventListener("pointerup", release);
    ball.addEventListener("pointercancel", release);

    render();
    new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      if (inView) kick();
    }, { threshold: 0.1 }).observe(ball);
  };

  if (stack) {
    const marquee = stack.querySelector(".stack__marquee");
    if (marquee) marquee.style.display = "none";
    const holder = document.createElement("div");
    holder.className = "stack__ball";
    holder.innerHTML = `<p class="stack__ball-note">spin it / throw it</p>`;
    const grid = stack.querySelector(".stack__grid");
    stack.insertBefore(holder, grid);
    buildBall(holder);
  }

  /* ---------------- project cards: drag to turn them over ---------------- */
  document.querySelectorAll(".project").forEach((card) => {
    const link = card.querySelector(".project__link");
    if (!link) return;
    const title = (card.querySelector(".project__body h3") || {}).textContent || "";
    const tags = Array.from(card.querySelectorAll(".tags li")).map((li) => li.textContent.trim());
    const back = document.createElement("div");
    back.className = "project__back";
    back.innerHTML = `<b>${title}</b>
      <ul class="tags">${tags.map((t) => `<li>${t}</li>`).join("")}</ul>
      <span class="project__back-cta">Open live site</span>
      <span class="project__back-note">drag the card again to turn it back</span>`;
    link.appendChild(back);
    card.classList.add("project--flip");

    let held = false, px = 0, py = 0, dx = 0, moved = 0, dragged = false;
    card.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".project__back")) return;
      held = true;
      moved = 0;
      dragged = false;
      px = e.clientX;
      py = e.clientY;
      dx = 0;
    });
    card.addEventListener("pointermove", (e) => {
      if (!held) return;
      const step = e.clientX - px;
      px = e.clientX;
      moved += Math.abs(step) + Math.abs(e.clientY - py);
      py = e.clientY;
      if (moved > 10) {
        dragged = true;
        dx += step;
        card.style.transform = `translate3d(${dx * 0.6}px,0,0) rotate(${(dx * 0.02).toFixed(2)}deg)`;
      }
    });
    const end = () => {
      if (!held) return;
      held = false;
      card.style.transform = "";
      if (Math.abs(dx) > 55) {
        card.classList.toggle("is-flipped");
        burst(window.innerWidth * 0.5, window.innerHeight * 0.4, 12, 1, 3.2);
      }
      dx = 0;
    };
    card.addEventListener("pointerup", end);
    card.addEventListener("pointercancel", end);
    card.addEventListener("click", (e) => {
      if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; return; }
      if (card.classList.contains("is-flipped") && !e.target.closest(".project__back-cta")) {
        e.preventDefault();
      }
    }, true);
    back.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.target.closest(".project__back-cta")) window.open(link.href, "_blank", "noopener");
    });
  });

  /* ---------------- hidden easter egg: type "play" ---------------- */
  let typed = "";
  window.addEventListener("keydown", (e) => {
    if (e.key.length !== 1) return;
    typed = (typed + e.key.toLowerCase()).slice(-6);
    if (typed.endsWith("play")) {
      burst(window.innerWidth / 2, window.innerHeight * 0.42, 90, 1.6, 7);
      const t = document.createElement("div");
      t.className = "toy__toast is-on";
      t.textContent = "you found the toy box";
      document.body.appendChild(t);
      setTimeout(() => {
        t.classList.remove("is-on");
        setTimeout(() => t.remove(), 400);
      }, 1800);
    }
  });
})();

