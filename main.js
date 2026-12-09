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

/* toys.js - playful mouse toys: his own card, throwable chips, springy portrait,
   click bursts, a scored mini game and a hidden easter egg.
   Vanilla only. Respects reduced motion. Pauses when the tab is hidden. */
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;

  /* ---------------- styles ---------------- */
  const css = document.createElement("style");
  css.textContent = `
  .float-chip{ cursor:grab; touch-action:none; will-change:transform; }
  .float-chip.is-dragging{ cursor:grabbing; z-index:6; }
  .portrait{ touch-action:pan-y; }
  .portrait.is-pulling{ cursor:grabbing; }
  .portrait__grab{ position:absolute; inset:auto 8% 6% auto; font-family:"JetBrains Mono",monospace;
    font-size:10px; letter-spacing:.14em; text-transform:uppercase; color:rgba(244,244,240,.55);
    border:1px solid rgba(244,244,240,.18); border-radius:999px; padding:6px 10px; pointer-events:none;
    opacity:0; transition:opacity .3s ease; }
  .portrait:hover .portrait__grab{ opacity:1; }

  /* nothing here should ever paint a selection highlight */
  .portrait, .portrait *, .float-chip, .float-chip *, .idcard, .idcard *, .toy, .toy *,
  .portrait img, .float-chip img, .idcard img {
    -webkit-user-select:none; user-select:none; -webkit-user-drag:none; user-drag:none;
  }
  .portrait img{ pointer-events:none; }

  .idcard{ position:absolute; top:0; left:0; width:236px; padding:14px 16px 15px; border-radius:16px;
    background:linear-gradient(150deg,rgba(24,26,20,.96),rgba(14,15,12,.96));
    border:1px solid rgba(200,255,61,.35); box-shadow:0 18px 40px rgba(0,0,0,.55), 0 0 0 1px rgba(0,0,0,.4) inset;
    cursor:grab; touch-action:none; z-index:5; will-change:transform;
    display:flex; gap:12px; align-items:center; }
  .idcard.is-held{ cursor:grabbing; border-color:rgba(200,255,61,.75); box-shadow:0 26px 54px rgba(0,0,0,.6), 0 0 30px rgba(200,255,61,.22); }
  .idcard__logo{ flex:0 0 34px; height:34px; border-radius:10px; display:grid; place-items:center;
    background:#c8ff3d; color:#0e1406; font-family:"JetBrains Mono",monospace; font-size:12px; font-weight:700; }
  .idcard__body{ display:flex; flex-direction:column; gap:2px; min-width:0; }
  .idcard__body b{ font-size:14px; letter-spacing:-.01em; color:#f4f4f0; }
  .idcard__body span{ font-size:10.5px; letter-spacing:.08em; text-transform:uppercase; color:rgba(244,244,240,.55);
    font-family:"JetBrains Mono",monospace; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .idcard__body em{ font-style:normal; font-size:11px; color:rgba(200,255,61,.85); font-family:"JetBrains Mono",monospace;
    white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .idcard__hint{ position:absolute; right:10px; bottom:8px; font-family:"JetBrains Mono",monospace;
    font-size:8px; letter-spacing:.12em; text-transform:uppercase; color:rgba(244,244,240,.4); }
  .idcard.is-known .idcard__hint{ display:none; }

  .toyfx{ position:fixed; inset:0; width:100%; height:100%; pointer-events:none; z-index:60; }

  .toy{ max-width:1040px; margin:0 auto; padding:0 6vw 96px; opacity:0; transform:translateY(26px);
    transition:opacity .9s cubic-bezier(.2,.8,.2,1), transform .9s cubic-bezier(.2,.8,.2,1); }
  .toy.is-in{ opacity:1; transform:none; }
  .toy__card{ border:1px solid rgba(244,244,240,.12); border-radius:22px; padding:26px;
    background:linear-gradient(160deg,rgba(255,255,255,.045),rgba(255,255,255,.012));
    display:flex; gap:24px; align-items:center; flex-wrap:wrap; }
  .toy__copy{ flex:1 1 240px; }
  .toy__copy h3{ font-size:22px; margin:0 0 8px; letter-spacing:-.01em; }
  .toy__copy p{ margin:0; color:var(--muted,#a9a9a2); font-size:14.5px; line-height:1.6; }
  .toy__copy .toy__best{ margin-top:12px; font-family:"JetBrains Mono",monospace; font-size:11px;
    letter-spacing:.12em; text-transform:uppercase; color:rgba(244,244,240,.5); }
  .toy__pad{ position:relative; flex:0 0 300px; height:190px; border-radius:16px;
    background:radial-gradient(circle at 50% 45%,rgba(200,255,61,.10),transparent 70%);
    border:1px dashed rgba(200,255,61,.25); overflow:hidden; touch-action:none; cursor:crosshair; }
  .toy__dot{ position:absolute; width:26px; height:26px; margin:-13px 0 0 -13px; border-radius:50%;
    background:var(--lime,#c8ff3d); box-shadow:0 0 18px rgba(200,255,61,.6); cursor:pointer;
    transition:width .2s ease,height .2s ease,margin .2s ease; }
  .toy__hud{ position:absolute; left:12px; top:10px; font-family:"JetBrains Mono",monospace;
    font-size:11px; letter-spacing:.12em; text-transform:uppercase; color:rgba(244,244,240,.6); }
  .toy__hud b{ color:var(--lime,#c8ff3d); }
  .toy__again{ position:absolute; inset:0; display:grid; place-items:center; cursor:pointer;
    font-family:"JetBrains Mono",monospace; font-size:11px; letter-spacing:.14em; text-transform:uppercase;
    color:#0e1406; background:rgba(200,255,61,.92); }
  .toy__toast{ position:fixed; left:50%; bottom:28px; transform:translate(-50%,16px); z-index:70;
    background:rgba(200,255,61,.96); color:#0e1406; font-family:"JetBrains Mono",monospace;
    font-size:11px; letter-spacing:.12em; text-transform:uppercase; padding:10px 16px; border-radius:999px;
    opacity:0; transition:opacity .3s ease, transform .3s ease; pointer-events:none; }
  .toy__toast.is-on{ opacity:1; transform:translate(-50%,0); }
  @media (max-width:720px){ .toy__pad{ flex:1 1 100%; } .idcard{ width:206px; padding:12px 14px; } }
  @media (prefers-reduced-motion:reduce){ .toy{ opacity:1; transform:none; } }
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
    if (e.target.closest && e.target.closest(".portrait, .float-chip, .idcard, .toy")) e.preventDefault();
  });
  document.addEventListener("dragstart", (e) => {
    if (e.target.closest && e.target.closest(".portrait, .float-chip, .idcard, .toy")) e.preventDefault();
  });
  document.querySelectorAll(".portrait img, .hero img").forEach((img) => {
    img.setAttribute("draggable", "false");
    img.style.webkitUserDrag = "none";
  });

  /* click bursts on anything the page treats as interactive */
  document.addEventListener("pointerdown", (e) => {
    const t = e.target.closest("a, button, [data-cursor], .skill, .project, .float-chip, .idcard, .toy__pad");
    if (!t) return;
    burst(e.clientX, e.clientY, 12, 1, 3.4);
  }, { passive: true });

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
      e.preventDefault();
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

  /* ---------------- his card: grab it, throw it, click to copy ---------------- */
  const hero = document.querySelector(".hero");
  if (hero && !reduce) {
    const card = document.createElement("div");
    card.className = "idcard";
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", "Tarek's card. Drag it to move it, click it to copy his email.");
    card.innerHTML = `
      <span class="idcard__logo">TE</span>
      <span class="idcard__body">
        <b>Tarek Eltohamy</b>
        <span>Front-end developer</span>
        <em>tarekeltohamy74@gmail.com</em>
      </span>
      <span class="idcard__hint">drag me</span>`;
    hero.appendChild(card);

    const EMAIL = "tarekeltohamy74@gmail.com";
    let x = 0, y = 0, vx = 0, vy = 0, rot = 0, held = false, raf = null, last = 0;
    let inView = true, moved = 0, downAt = 0, px = 0, py = 0;

    const dock = () => {
      const w = hero.clientWidth, h = hero.clientHeight;
      const left = w < 760 ? Math.max(14, w * 0.5 - 103) : Math.max(24, w * 0.52);
      const top = Math.min(h * 0.58, h - 160);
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
      if (moved < 6 && Date.now() - downAt < 600) copyEmail();
      kick();
    };
    card.addEventListener("pointerup", drop);
    card.addEventListener("pointercancel", () => {
      held = false;
      card.classList.remove("is-held");
      kick();
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); copyEmail(); }
    });

    const copyEmail = () => {
      const done = () => {
        const t = document.createElement("div");
        t.className = "toy__toast is-on";
        t.textContent = "email copied";
        document.body.appendChild(t);
        setTimeout(() => { t.classList.remove("is-on"); setTimeout(() => t.remove(), 400); }, 1500);
        burst(window.innerWidth * 0.5, window.innerHeight * 0.45, 18, 1, 4);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(EMAIL).then(done).catch(done);
      } else {
        const ta = document.createElement("textarea");
        ta.value = EMAIL;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (err) {}
        ta.remove();
        done();
      }
    };

    if ("ResizeObserver" in window) new ResizeObserver(dock).observe(hero);
    dock();
    new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      if (inView) kick();
    }, { threshold: 0.1 }).observe(hero);
  }

  /* ---------------- catch the dot mini game ---------------- */
  const footer = document.querySelector("footer.footer");
  if (footer && !document.querySelector(".toy")) {
    const section = document.createElement("section");
    section.className = "toy";
    section.innerHTML = `
      <div class="toy__card">
        <div class="toy__copy">
          <h3>Catch the dot</h3>
          <p>Fifteen seconds. Every catch makes the next one smaller, and a clean streak scores double.
             It is the only thing on this page that keeps score.</p>
          <div class="toy__best">best run <b id="toyBest">0</b></div>
        </div>
        <div class="toy__pad" id="toyPad" role="application" aria-label="Catch the dot mini game">
          <span class="toy__hud">score <b id="toyScore">0</b> / <span id="toyTime">15</span>s / x<span id="toyStreak">1</span></span>
        </div>
      </div>`;
    footer.parentNode.insertBefore(section, footer);

    new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) { section.classList.add("is-in"); obs.disconnect(); }
    }, { threshold: 0.15 }).observe(section);

    const pad = section.querySelector("#toyPad");
    const scoreEl = section.querySelector("#toyScore");
    const timeEl = section.querySelector("#toyTime");
    const streakEl = section.querySelector("#toyStreak");
    const bestEl = section.querySelector("#toyBest");

    const BEST = "tarekToyBest";
    let best = 0;
    try { best = parseInt(localStorage.getItem(BEST) || "0", 10) || 0; } catch (err) { best = 0; }
    bestEl.textContent = String(best);

    let score = 0;
    let streak = 0;
    let left = 15;
    let running = false;
    let timer = null;
    let dot = null;
    let started = false;

    const move = () => {
      if (!dot) return;
      const w = pad.clientWidth;
      const h = pad.clientHeight;
      dot.style.left = `${30 + Math.random() * (w - 60)}px`;
      dot.style.top = `${38 + Math.random() * (h - 76)}px`;
    };

    const stop = () => {
      running = false;
      clearInterval(timer);
      if (dot) { dot.remove(); dot = null; }
      const again = document.createElement("div");
      again.className = "toy__again";
      again.textContent = `again / score ${score}`;
      again.addEventListener("pointerdown", (e) => { e.stopPropagation(); again.remove(); start(); });
      pad.appendChild(again);
    };

    const start = () => {
      if (running) return;
      started = true;
      score = 0;
      streak = 0;
      left = 15;
      scoreEl.textContent = "0";
      streakEl.textContent = "1";
      timeEl.textContent = "15";
      pad.querySelector(".toy__again")?.remove();
      dot = document.createElement("div");
      dot.className = "toy__dot";
      pad.appendChild(dot);
      move();
      running = true;
      timer = setInterval(() => {
        left -= 1;
        timeEl.textContent = String(left);
        if (left <= 0) stop();
      }, 1000);
    };

    pad.addEventListener("pointerdown", (e) => {
      if (!started || (!running && !pad.querySelector(".toy__dot"))) { start(); return; }
      if (!running) return;
      const d = e.target.closest(".toy__dot");
      if (!d) { streak = 0; streakEl.textContent = "1"; return; }
      streak += 1;
      const mult = streak >= 6 ? 3 : streak >= 3 ? 2 : 1;
      score += mult;
      scoreEl.textContent = String(score);
      streakEl.textContent = String(mult);
      const r = d.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 10, 1, 3);
      const shrink = Math.max(12, 26 - score * 0.9);
      d.style.width = shrink + "px";
      d.style.height = shrink + "px";
      d.style.margin = `${-shrink / 2}px 0 0 ${-shrink / 2}px`;
      move();
      if (score > best) {
        best = score;
        bestEl.textContent = String(best);
        try { localStorage.setItem(BEST, String(best)); } catch (err) {}
      }
    });
  }

  /* ---------------- hidden easter egg: type "play" ---------------- */
  let typed = "";
  let toastTimer = null;
  window.addEventListener("keydown", (e) => {
    if (e.key.length !== 1) return;
    typed = (typed + e.key.toLowerCase()).slice(-6);
    if (typed.endsWith("play")) {
      burst(window.innerWidth / 2, window.innerHeight * 0.42, 90, 1.6, 7);
      const t = document.createElement("div");
      t.className = "toy__toast is-on";
      t.textContent = "you found the toy box";
      document.body.appendChild(t);
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        t.classList.remove("is-on");
        setTimeout(() => t.remove(), 400);
      }, 1800);
    }
  });
})();

