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
          const runSplit = () => {
            el.querySelectorAll(".word").forEach((w, i) => {
              w.style.setProperty("--d", i * 70 + "ms");
              requestAnimationFrame(() => w.classList.add("is-in"));
            });
          };
          /* the hero name waits for Fraunces, so it cannot swap mid-reveal */
          if (el.closest("#heroTitle")) {
            const fontsDone = document.fonts ? document.fonts.ready : Promise.resolve();
            const cap = new Promise((r) => setTimeout(r, 900));
            Promise.race([fontsDone, cap]).then(runSplit);
          } else {
            runSplit();
          }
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
  const showToast = (msg, anchor) => {
    if (!toast) return;
    toast.textContent = msg;
    if (anchor && anchor.getBoundingClientRect) {
      const r = anchor.getBoundingClientRect();
      const above = window.innerWidth > 560;
      toast.style.left = Math.round(r.left + r.width / 2) + "px";
      toast.style.top = Math.round(above ? r.top - 8 : r.bottom + 8) + "px";
      toast.style.transform = above ? "" : "translate(-50%, 0)";
      toast.style.bottom = "auto";
    }
    toast.classList.add("is-visible");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove("is-visible"), 1800);
  };
  copyBtn?.addEventListener("click", async () => {
    showToast("Email copied", copyBtn);
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = email;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast("Email copied", copyBtn);
      } catch {
        showToast(email, copyBtn);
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
      ctx.strokeStyle = `rgba(244,184,96,${0.1 - i * 0.025})`;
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
          ? `rgb(142, 174, 186,${alpha * 0.9})`
          : `rgba(244,184,96,${alpha})`;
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
      grad.addColorStop(0, "rgba(244,184,96,0.0)");
      grad.addColorStop(0.5, "rgba(244,184,96,0.22)");
      grad.addColorStop(1, "rgb(142, 174, 186,0.0)");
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
        ctx.fillStyle = "rgba(244,184,96,0.95)";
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
  /* the beam copy carries the whole name at full opacity, so it may only fade in
     once the real letters have arrived, or the name reads as popping in twice. */
  const beamIn = () => title.classList.add("beam-on");
  if (reduce) {
    beamIn();
  } else {
    const fontsDone = document.fonts ? document.fonts.ready : Promise.resolve();
    const cap = new Promise((r) => setTimeout(r, 900));
    Promise.race([fontsDone, cap]).then(() => setTimeout(beamIn, 950));
  }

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
    background:linear-gradient(150deg,rgb(30, 35, 36,.97),rgb(30, 35, 36,.97));
    border:1px solid rgb(244, 200, 144,.35); box-shadow:0 18px 40px rgba(0,0,0,.55);
    -webkit-backface-visibility:hidden; backface-visibility:hidden;
    display:flex; gap:12px; align-items:center; overflow:hidden; }
  .idcard.is-held .idcard__face{ border-color:rgb(244, 200, 144,.8); box-shadow:0 26px 54px rgba(0,0,0,.6), 0 0 30px rgb(244, 200, 144,.2); }
  .idcard__back{ transform:rotateY(180deg); display:block; padding:12px 14px; }
  .idcard__logo{ flex:0 0 34px; height:34px; border-radius:10px; display:grid; place-items:center;
    background:#f4b860; color:#14100b; font-family:"JetBrains Mono",monospace; font-size:12px; font-weight:700; }
  .idcard__body{ display:flex; flex-direction:column; gap:2px; min-width:0; }
  .idcard__body b{ font-size:14px; letter-spacing:-.01em; color:#f8f3e8; }
  .idcard__body span{ font-size:10.5px; letter-spacing:.08em; text-transform:uppercase; color:rgba(244,244,240,.55);
    font-family:"JetBrains Mono",monospace; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .idcard__body em{ font-style:normal; font-size:10.5px; color:rgb(244, 200, 144,.85); font-family:"JetBrains Mono",monospace;
    white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .idcard__hint{ position:absolute; right:10px; top:8px; font-family:"JetBrains Mono",monospace;
    font-size:8px; letter-spacing:.12em; text-transform:uppercase; color:rgba(244,244,240,.4); }
  .idcard.is-known .idcard__hint{ display:none; }
  .idcard__back b{ display:block; font-family:"JetBrains Mono",monospace; font-size:9px; letter-spacing:.14em;
    text-transform:uppercase; color:rgb(244, 200, 144,.8); margin-bottom:7px; }
  .idcard__skills{ display:flex; flex-wrap:wrap; gap:5px; }
  .idcard__skills span{ font-family:"JetBrains Mono",monospace; font-size:9.5px; letter-spacing:.04em;
    color:rgba(244,244,240,.86); border:1px solid rgba(244,244,240,.16); border-radius:999px; padding:2px 7px; }

  /* ---- space ---- */
  .portrait__blob{ opacity:0 !important; }
  .portrait__halo{ opacity:0 !important; }
  .portrait__sticker{ display:none !important; }
  .portrait__img{ filter:drop-shadow(0 26px 40px rgba(0,0,0,.55)); }
  .spacefx{ position:fixed; inset:0; width:100%; height:100%; z-index:0; pointer-events:none; }
  .nebula{ position:fixed; inset:-12%; z-index:-1; pointer-events:none; opacity:.95;
    background:
      radial-gradient(38% 30% at 20% 16%, rgb(217, 163, 93,.34), transparent 70%),
      radial-gradient(34% 28% at 78% 26%, rgb(90, 148, 170,.22), transparent 72%),
      radial-gradient(28% 22% at 64% 80%, rgb(244, 200, 144,.09), transparent 70%),
      radial-gradient(42% 32% at 10% 84%, rgb(183, 136, 75,.22), transparent 72%);
    filter:blur(26px) saturate(112%); }
  .nebula::after{ content:""; position:absolute; inset:0;
    background:linear-gradient(114deg, transparent 30%, rgb(244, 200, 144,.10) 44%, rgba(255,255,255,.055) 50%, rgb(244, 200, 144,.09) 56%, transparent 70%);
    filter:blur(30px); }
  @media (max-width:720px){ .nebula{ opacity:.8; } }

  /* one hero planet with volume */
  .hero{ isolation:isolate; }
  .bigplanet{ position:absolute; z-index:-1; width:min(48vw,540px); aspect-ratio:1; right:-6%; top:-14%;
    border-radius:50%; pointer-events:none; opacity:.8;
    background:
      radial-gradient(circle at 30% 26%, rgba(255,255,255,.20), rgba(255,255,255,0) 40%),
      repeating-linear-gradient(-14deg, rgba(255,255,255,.07) 0 6px, rgba(0,0,0,.05) 6px 17px, rgba(255,255,255,.035) 17px 29px),
      radial-gradient(circle at 31% 27%, #f4c890 0%, #ddae71 34%, #7e5f37 62%, #352817 84%, #302312 100%);
    box-shadow:
      inset -70px -46px 150px rgba(0,0,0,.88),
      inset -20px -14px 60px rgb(51, 35, 16,.7),
      inset 34px 24px 90px rgba(255,255,255,.10),
      0 0 160px rgb(219, 165, 95,.24); }
  @media (max-width:900px){ .bigplanet{ width:70vw; right:-18%; top:-8%; opacity:.6; } }
  main{ position:relative; z-index:1; }
  .shuttle{ position:absolute; top:9%; right:5%; width:196px; height:134px; z-index:4;
    cursor:grab; touch-action:none; transform-style:preserve-3d; will-change:transform;
    filter:drop-shadow(0 18px 34px rgba(0,0,0,.65)); }
  .shuttle.is-held{ cursor:grabbing; filter:drop-shadow(0 22px 40px rgb(244, 200, 144,.25)); }
  .shuttle__hint{ position:absolute; left:50%; bottom:-6px; transform:translateX(-50%);
    font-family:"JetBrains Mono",monospace; font-size:9px; letter-spacing:.14em; text-transform:uppercase;
    color:rgba(244,244,240,.42); pointer-events:none; }
  @media (max-width:900px){ .shuttle{ width:132px; height:92px; top:6%; right:4%; } }
  .star{ position:absolute; left:40%; top:13%; width:118px; height:118px; z-index:4; cursor:grab;
    touch-action:none; transform-style:preserve-3d; will-change:transform;
    filter:drop-shadow(0 0 22px rgb(244, 200, 144,.35)); }
  .star.is-held{ cursor:grabbing; }
  .star__inner{ position:relative; width:100%; height:100%; transform-style:preserve-3d;
    transition:transform .7s cubic-bezier(.2,.8,.2,1); }
  .star.is-flipped .star__inner{ transform:rotateY(180deg); }
  .star__face{ position:absolute; inset:0; display:grid; place-items:center;
    -webkit-backface-visibility:hidden; backface-visibility:hidden; }
  .star__back{ transform:rotateY(180deg); text-align:center; font-family:"JetBrains Mono",monospace;
    font-size:12px; line-height:1.45; letter-spacing:.02em; color:#ffe9c2; padding:12px 14px;
    background:rgb(30, 35, 36,.94); border:1px solid rgb(244, 200, 144,.42); border-radius:16px;
    box-shadow:0 10px 34px rgba(0,0,0,.6); }
  .star__back b{ display:block; color:#fff3e0; font-size:15px; letter-spacing:0; margin-bottom:3px; }
  .star__back-sub{ display:block; margin-top:7px; color:rgb(244, 200, 144,.72); font-size:11px; letter-spacing:.08em; text-transform:uppercase; }
  .star.is-flipped{ width:158px; height:158px; margin-left:-20px; margin-top:-20px; filter:none; }
  .star{ transition:width .35s ease, height .35s ease, margin .35s ease; }
  @media (max-width:900px){ .star{ width:86px; height:86px; left:6%; top:34%; } }
  .flightrail, .rocket{ display:none !important; }
  .flightrail-unused{ position:fixed; right:14px; top:12vh; bottom:12vh; width:2px; z-index:2; pointer-events:none;
    background:linear-gradient(to bottom, rgb(244, 200, 144,.06), rgb(244, 200, 144,.22), rgb(244, 200, 144,.06)); }
  .flightrail__fill{ position:absolute; left:0; top:0; width:100%; height:0%;
    background:linear-gradient(to bottom, rgb(244, 200, 144,.1), rgb(244, 200, 144,.85)); }
  .rocket{ position:fixed; right:2px; top:0; width:36px; height:54px; z-index:3; pointer-events:none;
    will-change:transform; filter:drop-shadow(0 0 10px rgb(244, 200, 144,.55)); }
  @media (max-width:720px){ .flightrail{ right:8px; } .rocket{ right:2px; width:18px; height:28px; } }

  /* ---- skills ball inside the stack section ---- */
  .stack__ball{ position:relative; margin:0 auto 34px; width:min(100%,600px); }
  .stack__ball-note{ position:absolute; left:50%; transform:translateX(-50%); bottom:6px; margin:0;
    font-family:"JetBrains Mono",monospace; font-size:10px; letter-spacing:.14em; text-transform:uppercase;
    color:rgba(244,244,240,.35); pointer-events:none; }
  .skillsball{ position:relative; width:100%; height:340px; border-radius:22px; overflow:hidden;
    background:radial-gradient(circle at 50% 46%,rgb(244, 200, 144,.16),rgb(244, 200, 144,.04) 46%,transparent 70%),#1e2324;
    border:1px dashed rgb(244, 200, 144,.22); cursor:grab; touch-action:none; }
  .skillsball.is-held{ cursor:grabbing; }
  .skillsball span{ position:absolute; left:50%; top:50%; font-family:"JetBrains Mono",monospace;
    font-size:13.5px; letter-spacing:.03em; color:#fff3e0; white-space:nowrap; will-change:transform,opacity;
    text-shadow:0 1px 12px rgba(0,0,0,.95),0 0 2px rgba(0,0,0,.9); }
  .skillsball__globe{ position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); border-radius:50%;
    border:1px solid rgb(244, 200, 144,.32); pointer-events:none;
    background:radial-gradient(circle at 36% 30%,rgb(244, 200, 144,.13),rgb(244, 200, 144,.045) 52%,rgb(29, 35, 37,.55) 78%,rgb(29, 35, 37,.75) 100%);
    box-shadow:inset 0 0 46px rgb(244, 200, 144,.10),inset -18px -22px 60px rgba(0,0,0,.55),0 0 46px rgb(244, 200, 144,.10); }
  .skillsball__globe svg{ display:block; width:100%; height:100%; opacity:.55; }

  /* ---- idle life: nothing on the page sits dead ---- */
  @keyframes idleFloat{ 0%,100%{ translate:0 0; } 50%{ translate:0 -9px; } }
  @keyframes idleBob{ 0%,100%{ translate:0 0; rotate:0deg; } 50%{ translate:0 -7px; rotate:-2.5deg; } }
  @keyframes idlePulse{ 0%,100%{ scale:1; } 50%{ scale:1.045; } }
  #portrait{ animation:idleFloat 6.4s ease-in-out infinite; }
  .shuttle{ animation:idleBob 7.6s ease-in-out infinite; }
  .star{ animation:idlePulse 5.2s ease-in-out infinite; }

  /* ---- phone: the sky objects step back so the copy owns the screen ---- */
  /* phones: decorative objects leave the screen; text and controls own it */
  @media (max-width:1099px){
    .astroside{ display:none !important; }
  }
  /* phones: the card sits in the flow at the end of the hero, nothing floats over it */
  @media (max-width:900px){
    .idcard{ position:relative !important; left:auto !important; top:auto !important;
      width:min(100%,320px) !important; height:132px !important;
      margin:26px auto 30px !important; align-self:center; z-index:3; touch-action:pan-y; }
  }
  @media (max-width:720px){
    .shuttle, .star{ display:none !important; }
    .shuttle__hint{ display:none !important; }
    .bigplanet{ opacity:.28; top:-26%; right:-32%; }
    .hero{ padding-bottom: 18px; }
  }

  /* ---- short viewports: nothing may sit on the copy ---- */
  @media (max-height: 780px) and (min-width: 901px){
    .idcard{ display:none !important; }
  }
  @media (max-height: 700px){
    .marquee--hero{ margin-top: clamp(20px, 3vw, 34px); padding: 10px 0; }
    .hero{ padding-bottom: 24px; }
  }

  /* ---- nav: every item reads at full contrast ---- */
  .nav__links, .nav__links a{ color:var(--ink); }
  .nav__links a{ opacity:.92; }
  .nav__links a.is-active{ opacity:1; }

  /* ---- sections arrive as the rocket reaches them ---- */
  html.reveal-on .section{ opacity:.001; transition:opacity .8s ease; }
  html.reveal-on .section.sec-in{ opacity:1; }
  .astroside{ position:fixed; left:14px; top:0; width:64px; z-index:2; pointer-events:none;
    opacity:0; transition:opacity .5s ease; will-change:transform; }
  .astroside.is-on{ opacity:.82; }
  .astroside img{ width:100%; display:block; filter:drop-shadow(0 8px 20px rgba(0,0,0,.55)); }
  .astroside img{ transition:opacity .18s ease; }
  @media (min-width:1180px){
    .section{ padding-left:168px; }
    .astroside{ width:122px; left:22px; }
  }
  @media (prefers-reduced-motion:reduce){
    html.reveal-on .section{ opacity:1 !important; transform:none !important; }
    .astroside{ display:none; }
  }


  /* ---- one discovery per section: a single space object arrives as he reaches it ---- */
  .section, .contact{ isolation: isolate; }
  .disc{ position:absolute; z-index:-1; pointer-events:none; opacity:0;
    transform: translate3d(0,26px,0) scale(.96);
    transition: opacity .9s var(--ease), transform .9s var(--ease); }
  .disc.disc-on{ opacity:.92; transform:none; }
  .disc svg{ display:block; width:100%; height:auto; overflow:visible; }
  .disc__in{ display:block; animation: discFloat 18s ease-in-out infinite; }
  @keyframes discFloat{ 0%,100%{ transform:translateY(0) rotate(0deg); } 50%{ transform:translateY(-9px) rotate(.7deg); } }
  @media (max-width:1099px){
    .disc{ width:124px !important; right:-5% !important; top:1.5% !important; }
    .disc.disc-on{ opacity:.5; }
  }
  @media (prefers-reduced-motion:reduce){ .disc{ display:none !important; } }
  /* ---- the single warm emphasis: the small section label ---- */
  .section__head .label, .section__head .label span{ color:var(--warm) !important; }

  /* ---- one big soft star behind each section's copy ---- */
  .section{ isolation:isolate; }
  .bigstar{ position:absolute; z-index:-1; pointer-events:none; opacity:.3;
    background:radial-gradient(circle,rgb(244, 200, 144,.85),rgb(244, 200, 144,.30) 46%,transparent 72%);
    clip-path:polygon(50% 2%,56% 44%,98% 50%,56% 56%,50% 98%,44% 56%,2% 50%,44% 44%);
    filter:blur(1.6px) drop-shadow(0 0 70px rgb(244, 200, 144,.22)); }
  @media (prefers-reduced-motion:reduce){ #portrait,.shuttle,.star{ animation:none; } }

  /* ---- project cards that turn over ---- */
  .project--flip{ perspective:1400px; }
  .project--flip .project__link{ position:relative; transform-style:preserve-3d;
    transition:transform .7s cubic-bezier(.2,.8,.2,1); }
  .project--flip .project__link > *:not(.project__back){ -webkit-backface-visibility:hidden; backface-visibility:hidden; }
  .project--flip.is-flipped .project__link{ transform:rotateY(180deg); }
  .project__back{ position:absolute; inset:0; transform:rotateY(180deg); -webkit-backface-visibility:hidden;
    backface-visibility:hidden; border-radius:var(--radius,18px); padding:26px 24px;
    border:1px solid rgb(244, 200, 144,.3); background:linear-gradient(155deg,rgb(29, 35, 37,.98),rgb(30, 35, 36,.98));
    display:flex; flex-direction:column; justify-content:center; gap:12px; cursor:pointer; }
  .project__back b{ font-size:20px; letter-spacing:-.01em; color:#f8f3e8; }
  .project__back .tags{ display:flex; flex-wrap:wrap; gap:6px; list-style:none; margin:0; padding:0; }
  .project__back .tags li{ font-family:"JetBrains Mono",monospace; font-size:10px; letter-spacing:.08em;
    text-transform:uppercase; color:rgba(244,244,240,.8); border:1px solid rgba(244,244,240,.18);
    border-radius:999px; padding:3px 9px; }
  .project__back-cta{ align-self:flex-start; margin-top:6px; font-family:"JetBrains Mono",monospace; font-size:11px;
    letter-spacing:.1em; text-transform:uppercase; color:#14100b; background:#f4b860; border-radius:999px; padding:8px 14px; }
  .project__back-note{ font-family:"JetBrains Mono",monospace; font-size:9px; letter-spacing:.1em;
    text-transform:uppercase; color:rgba(244,244,240,.35); }
  @media (max-width:720px){ .idcard{ width:250px; height:124px; } .skillsball{ height:210px; } }

  /* ---- borrowed from the TravelX reference: one gradient line, one gradient pill ---- */
  @supports ((-webkit-background-clip:text) or (background-clip:text)){
    .hero__title-line--outline{
      -webkit-text-stroke:0;
      background-image:linear-gradient(96deg,#f7c98a 0%,#f4b860 32%,#ffcf9a 66%,#ffc773 100%);
      -webkit-background-clip:text; background-clip:text; color:transparent;
      filter:drop-shadow(0 0 30px rgb(244, 200, 144,.24));
    }
  }
  .eyebrow{ border-color:rgb(244, 200, 144,.34) !important;
    background-image:linear-gradient(96deg,rgb(244, 200, 144,.16),rgba(255,209,102,.10)); }
  .eyebrow::before{ content:"✦"; margin-right:7px; color:#ffc773; }

  /* ---- hero portrait: a slow float, never a shape change ---- */
  #portrait{ transform:none !important; animation:portraitFloat 13s ease-in-out infinite; }
  @keyframes portraitFloat{ 0%,100%{ transform:translateY(0) } 50%{ transform:translateY(-6px) } }
  @media (prefers-reduced-motion:reduce){ #portrait{ animation:none; } }

  /* ---- travel meter: how far down the page you are ---- */
  .navprogress{ position:fixed; left:0; top:0; width:100%; height:2px; z-index:80;
    background:rgb(244, 200, 144,.10); pointer-events:none; }
  .navprogress i{ display:block; height:100%; width:0;
    background:linear-gradient(90deg,#f4b860,#ffcf9a 58%,#ffc773);
    box-shadow:0 0 14px rgb(244, 200, 144,.55); }

  /* ---- the nav contracts to the logo as he travels down, and opens back up on the way up ---- */
  .nav.is-hidden{ transform:none !important; }
  .nav{ transition:background .4s ease, border-color .4s ease, width .55s var(--ease), right .55s var(--ease),
    padding .45s var(--ease), gap .45s var(--ease), border-radius .55s var(--ease), box-shadow .45s var(--ease); }
  .nav.is-compact{ left:auto; right:clamp(12px,3vw,26px); width:74px; padding:0; gap:0;
    justify-content:center; overflow:hidden; border-radius:18px;
    background:rgb(47, 35, 19,.86); border:1px solid rgb(244, 200, 144,.26);
    box-shadow:0 12px 34px rgba(0,0,0,.5); backdrop-filter:blur(18px) saturate(140%); }
  .nav.is-compact > *:not(.nav__logo){ display:none !important; }
  .nav.is-compact{ overflow:hidden !important; }
  .nav.is-compact .nav__logo{ margin:0 auto; }
  .nav.is-compact .nav__logo-dot{ opacity:0; }
  @media (max-width:1100px){
    .nav.is-compact{ width:116px; }
    .nav.is-compact .nav__burger{ opacity:1; visibility:visible; pointer-events:auto; }
  }

  /* ---- projects as planets: the name at rest, the full card one move away ---- */
  .planets-stage{ margin-top:34px; }
  .planets{ display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:22px; }
  @media (max-width:900px){ .planets{ grid-template-columns:repeat(2,minmax(0,1fr)); gap:14px; } }
  @media (max-width:430px){ .planets{ grid-template-columns:1fr; } }
  .planet{ appearance:none; -webkit-appearance:none; font:inherit; color:inherit; text-align:center;
    display:flex; flex-direction:column; align-items:center; gap:14px; padding:26px 18px 22px;
    border-radius:20px; border:1px solid rgb(244, 200, 144,.16); background:rgb(46, 35, 20,.42);
    cursor:pointer; transition:transform .45s var(--ease), border-color .35s ease, background .35s ease, box-shadow .45s var(--ease); }
  .planet:hover{ transform:translateY(-4px); border-color:rgb(244, 200, 144,.42); }
  .planet:focus-visible{ outline:2px solid var(--acc-soft); outline-offset:3px; }
  .planet.is-active{ border-color:rgb(244, 200, 144,.6); background:rgb(46, 35, 20,.66); box-shadow:0 18px 44px rgb(217, 161, 89,.18); }
  .planet__ball{ position:relative; width:var(--p-size,92px); height:var(--p-size,92px); border-radius:50%; flex:0 0 auto;
    background:radial-gradient(circle at 30% 24%, var(--p-hi), var(--p-mid) 46%, var(--p-lo) 100%);
    box-shadow:inset -16px -14px 30px rgb(54, 36, 12,.86), inset 8px 8px 22px rgba(255,255,255,.14),
      inset 0 0 0 1px rgba(255,255,255,.07), 0 14px 30px rgba(0,0,0,.55);
    transition:transform .5s var(--ease), filter .5s var(--ease); animation:planetBob 7s ease-in-out infinite; }
  .planet__ball::before{ content:""; position:absolute; inset:0; border-radius:50%; pointer-events:none;
    background:repeating-linear-gradient(177deg, rgba(255,255,255,.12) 0 var(--p-ba,2px),
      rgba(255,255,255,0) var(--p-ba,2px) var(--p-bb,8px), rgba(0,0,0,.14) var(--p-bb,8px) var(--p-bc,10px));
    mix-blend-mode:overlay; opacity:var(--p-bo,.55); }
  .planet:nth-child(2n) .planet__ball{ animation-delay:-2.4s; }
  .planet:nth-child(3n) .planet__ball{ animation-delay:-4.1s; }
  .planet__ball::after{ content:""; position:absolute; left:-32px; right:-32px; top:50%; height:66px; margin-top:-33px;
    border-radius:50%; border:1px solid rgb(244, 200, 144,.36); transform:rotate(var(--p-tilt,-17deg)) scaleY(var(--p-squash,.3)); pointer-events:none;
    box-shadow:0 0 0 4px rgb(244, 200, 144,.10), 0 0 0 9px rgb(244, 200, 144,.15), 0 0 0 13px rgb(244, 200, 144,.06); }
  .planet.is-active .planet__ball{ transform:scale(1.1); }
  .planet__name{ font-size:14px; font-weight:600; letter-spacing:.01em; color:#f6f1e7; }
  .planet.is-active .planet__name{ color:#fff; }
  .planet__moon{ position:absolute; width:var(--m,10px); height:var(--m,10px); border-radius:50%; pointer-events:none;
    background:radial-gradient(circle at 34% 30%, #fff3e0, #d4b58c 62%, #7b613f 100%);
    box-shadow:0 3px 8px rgba(0,0,0,.55); animation:moonDrift 9s ease-in-out infinite; }
  @keyframes moonDrift{ 0%,100%{ transform:translate(0,0) } 50%{ transform:translate(3px,-5px) } }
  @media (prefers-reduced-motion:reduce){ .planet__moon{ animation:none; } }
  @keyframes planetBob{ 0%,100%{ transform:translateY(0) } 50%{ transform:translateY(-7px) } }
  .planet-panel{ margin-top:24px; display:grid; grid-template-columns:minmax(0,320px) minmax(0,1fr); gap:24px; align-items:start;
    padding:22px; border-radius:22px; border:1px solid rgb(244, 200, 144,.2); background:rgb(47, 35, 20,.56); transition:opacity .3s ease; }
  .planet-panel.is-swapping{ opacity:.35; }
  .planet-panel__shot{ width:100%; aspect-ratio:16/10; object-fit:cover; object-position:top center; border-radius:14px;
    border:1px solid rgb(244, 200, 144,.18); background:#2e2315; }
  .planet-panel__body h3{ margin:0 0 10px; font-size:clamp(20px,2.2vw,27px); color:#fff3e0; }
  .planet-panel__body p{ margin:0 0 14px; color:rgba(243,241,233,.82); max-width:52ch; }
  .planet-panel__tags{ display:flex; flex-wrap:wrap; gap:6px; list-style:none; margin:0; padding:0; }
  .planet-panel__tags li{ font-family:"JetBrains Mono",monospace; font-size:10px; letter-spacing:.08em; text-transform:uppercase;
    color:rgba(243,241,233,.8); border:1px solid rgb(244, 200, 144,.26); border-radius:999px; padding:4px 10px; }
  .planet-panel__cta{ display:inline-flex; align-items:center; gap:9px; margin-top:18px; padding:11px 20px; border-radius:999px;
    background:var(--acc); color:#14100b; font-weight:600; text-decoration:none; font-size:14px;
    transition:transform .35s var(--ease), background .3s ease; }
  .planet-panel__cta:hover{ transform:translateY(-2px); background:var(--acc-soft); }
  @media (max-width:760px){ .planet-panel{ grid-template-columns:1fr; padding:16px; gap:16px; } .planet-panel__shot{ order:-1; } }
  @media (prefers-reduced-motion:reduce){ .planet__ball{ animation:none; } }

  .toyfx{ position:fixed; inset:0; width:100%; height:100%; pointer-events:none; z-index:60; }
  .toy__toast{ position:fixed; left:50%; bottom:28px; transform:translate(-50%,16px); z-index:70;
    background:rgb(244, 200, 144,.96); color:#14100b; font-family:"JetBrains Mono",monospace;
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

  let bodies = [];
  const sizeBodies = () => {
    const w = window.innerWidth, h = window.innerHeight;
    const unit = Math.min(w, h);
    bodies = [
      { k: "planet", fx: 0.84, fy: 0.20, r: unit * 0.16, z: 0.10, hue: ["#49646e", "#1a2428"] },
      { k: "planet", fx: 0.10, fy: 0.72, r: unit * 0.055, z: 0.16, hue: ["#4a5b7a", "#0f1725"] },
      { k: "moon", fx: 0.62, fy: 0.10, r: unit * 0.022, z: 0.24 },
      { k: "moon", fx: 0.26, fy: 0.34, r: unit * 0.016, z: 0.30 },
      { k: "sat", fx: 0.18, fy: 0.16, s: unit * 0.030, z: 0.22, rot: -0.5 },
      { k: "sat", fx: 0.74, fy: 0.62, s: unit * 0.026, z: 0.34, rot: 0.7 },
      { k: "station", fx: 0.46, fy: 0.86, s: unit * 0.040, z: 0.18, rot: 0.25 },
    ];
  };
  sizeBodies();
  window.addEventListener("resize", sizeBodies);

  const drawBodies = (sy, mxv, myv) => {
    const w = window.innerWidth, h = window.innerHeight, span = h * 2.4;
    for (const b of bodies) {
      const px = b.fx * w + mxv * 26 * b.z;
      let py = b.fy * h + myv * 18 * b.z - sy * b.z * 0.55;
      py = ((py % span) + span) % span - h * 0.7;
      if (py < -h * 0.35 || py > h * 1.35) continue;
      if (b.k === "planet") {
        const g = sctx.createRadialGradient(px - b.r * 0.35, py - b.r * 0.38, b.r * 0.1, px, py, b.r);
        g.addColorStop(0, b.hue[0]);
        g.addColorStop(1, b.hue[1]);
        sctx.globalAlpha = 0.5;
        sctx.beginPath(); sctx.arc(px, py, b.r, 0, Math.PI * 2); sctx.fillStyle = g; sctx.fill();
        sctx.globalAlpha = 0.32;
        sctx.beginPath(); sctx.ellipse(px, py, b.r * 1.6, b.r * 0.4, -0.32, 0, Math.PI * 2);
        sctx.strokeStyle = "rgb(244, 200, 144,.5)"; sctx.lineWidth = Math.max(1, b.r * 0.05); sctx.stroke();
        sctx.globalAlpha = 1;
      } else if (b.k === "moon") {
        sctx.globalAlpha = 0.42;
        const g = sctx.createRadialGradient(px - b.r * 0.3, py - b.r * 0.3, 1, px, py, b.r);
        g.addColorStop(0, "#bcc5c8"); g.addColorStop(1, "#4b5348");
        sctx.beginPath(); sctx.arc(px, py, b.r, 0, Math.PI * 2); sctx.fillStyle = g; sctx.fill();
        sctx.globalAlpha = 1;
      } else if (b.k === "sat") {
        sctx.save(); sctx.translate(px, py); sctx.rotate(b.rot);
        sctx.globalAlpha = 0.4;
        sctx.fillStyle = "#9daaaf";
        sctx.fillRect(-b.s * 1.5, -b.s * 0.34, b.s, b.s * 0.68);
        sctx.fillRect(b.s * 0.5, -b.s * 0.34, b.s, b.s * 0.68);
        sctx.fillStyle = "#f4b860"; sctx.globalAlpha = 0.5;
        sctx.fillRect(-b.s * 0.36, -b.s * 0.3, b.s * 0.72, b.s * 0.6);
        sctx.restore(); sctx.globalAlpha = 1;
      } else {
        sctx.save(); sctx.translate(px, py); sctx.rotate(b.rot);
        sctx.globalAlpha = 0.36;
        sctx.fillStyle = "#aab4c0";
        sctx.fillRect(-b.s * 1.9, -b.s * 0.18, b.s * 1.3, b.s * 0.36);
        sctx.fillRect(b.s * 0.6, -b.s * 0.18, b.s * 1.3, b.s * 0.36);
        sctx.beginPath(); sctx.arc(0, 0, b.s * 0.42, 0, Math.PI * 2); sctx.fillStyle = "#dfe6ee"; sctx.fill();
        sctx.fillStyle = "rgb(244, 200, 144,.55)";
        sctx.fillRect(-b.s * 0.42, -b.s * 0.1, b.s * 0.84, b.s * 0.2);
        sctx.restore(); sctx.globalAlpha = 1;
      }
    }
  };

  let spaceRaf = null;
  let spaceLast = 0;
  const spaceFrame = (t) => {
    const dt = Math.min(40, t - (spaceLast || t)) / 16.7;
    spaceLast = t;
    mx += (tmx - mx) * 0.05;
    my += (tmy - my) * 0.05;
    sctx.setTransform(sdpr, 0, 0, sdpr, 0, 0);
    sctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    drawBodies(window.scrollY || 0, mx, my);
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
        g.addColorStop(0, `rgb(244, 200, 144,${shoot.life})`);
        g.addColorStop(1, "rgb(244, 200, 144,0)");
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
            <stop offset="0" stop-color="#f8f3e8"/><stop offset="1" stop-color="#b9b9b0"/>
          </linearGradient>
          <linearGradient id="shipGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#f4b860"/><stop offset="1" stop-color="rgb(244, 200, 144,0)"/>
          </linearGradient>
        </defs>
        <path d="M150 62 L196 40 L206 48 L176 78 Z" fill="#8e8e86"/>
        <path d="M150 88 L196 110 L206 102 L176 72 Z" fill="#6f6f68"/>
        <path d="M52 75 C52 60 86 46 126 46 C158 46 176 58 176 75 C176 92 158 104 126 104 C86 104 52 90 52 75 Z" fill="url(#shipBody)" stroke="#0d0a07" stroke-width="5"/>
        <path d="M96 52 C112 46 130 46 142 50 L142 100 C130 104 112 104 96 98 Z" fill="#f4b860" stroke="#0d0a07" stroke-width="4"/>
        <circle cx="119" cy="75" r="13" fill="#0f1118" stroke="#0d0a07" stroke-width="4"/>
        <circle cx="119" cy="75" r="7" fill="#f4b860" opacity="0.9"/>
        <path d="M52 66 L30 56 L30 94 L52 84 Z" fill="#f4b860" stroke="#0d0a07" stroke-width="4"/>
        <ellipse cx="26" cy="75" rx="16" ry="9" fill="url(#shipGlow)" opacity="0.85"/>
        <circle cx="158" cy="66" r="3" fill="#0d0a07"/><circle cx="158" cy="84" r="3" fill="#0d0a07"/>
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

  /* ---------------- nebula backdrop + the hero planet ---------------- */
  (function deepSpace() {
    const neb = document.createElement("div");
    neb.className = "nebula";
    neb.setAttribute("aria-hidden", "true");
    document.body.insertBefore(neb, document.body.firstChild);
    const hero = document.querySelector(".hero");
    if (hero) {
      const pl = document.createElement("div");
      pl.className = "bigplanet";
      pl.setAttribute("aria-hidden", "true");
      hero.insertBefore(pl, hero.firstChild);
    }
  })();

  /* the star you can catch and turn over */
  if (heroEl && !reduce) {
    const star = document.createElement("div");
    star.className = "star";
    star.setAttribute("role", "button");
    star.setAttribute("tabindex", "0");
    star.setAttribute("aria-label", "A small ringed planet. Grab it to spin it, or flip it to read about him.");
    star.innerHTML = `
      <div class="star__inner">
        <div class="star__face">
          <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">
            <ellipse cx="50" cy="52" rx="47" ry="15" fill="none" stroke="rgb(244, 200, 144,.55)" stroke-width="3.2" transform="rotate(-16 50 52)"/>
            <circle cx="50" cy="50" r="31" fill="url(#pg)"/>
            <circle cx="40" cy="41" r="6" fill="#100c08" opacity=".25"/>
            <circle cx="58" cy="58" r="9" fill="#100c08" opacity=".2"/>
            <circle cx="62" cy="38" r="4" fill="#100c08" opacity=".22"/>
            <defs>
              <radialGradient id="pg" cx="36%" cy="30%" r="76%">
                <stop offset="0" stop-color="#ffd9a0"/>
                <stop offset=".5" stop-color="#f4c890"/>
                <stop offset="1" stop-color="#694f2c"/>
              </radialGradient>
            </defs>
          </svg>
        </div>
        <div class="star__face star__back">
          <span><b>1+ year</b>building front-ends</span>
          <span class="star__back-sub">Mansoura, Egypt</span>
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
      if (moved > 40) {
        star.classList.toggle("is-flipped");
        rx = 0; ry = 0; vrx = 0; vry = 0;
        paintStar();
      }
      kickStar();
    };
    star.addEventListener("pointerup", dropStar);
    star.addEventListener("pointercancel", dropStar);
    star.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        star.classList.toggle("is-flipped");
        rx = 0; ry = 0; vrx = 0; vry = 0;
        paintStar();
      }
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
      <path d="M11 1 C16 6 18 12 18 19 L18 26 L4 26 L4 19 C4 12 6 6 11 1 Z" fill="#f8f3e8" stroke="#0d0a07" stroke-width="2"/>
      <circle cx="11" cy="14" r="3.4" fill="#f4b860" stroke="#0d0a07" stroke-width="1.6"/>
      <path d="M4 20 L0 30 L4 26 Z" fill="#f4b860" stroke="#0d0a07" stroke-width="1.6"/>
      <path d="M18 20 L22 30 L18 26 Z" fill="#f4b860" stroke="#0d0a07" stroke-width="1.6"/>
      <path d="M8 26 L11 34 L14 26 Z" fill="#f4b860"/>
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
      const mar = document.querySelector(".marquee--hero") || document.querySelector(".marquee");
      let maxTop = h - 148;
      if (mar) {
        const hr = hero.getBoundingClientRect(), mr = mar.getBoundingClientRect();
        maxTop = Math.min(maxTop, mr.top - hr.top - (card.offsetHeight || 132) - 16);
      }
      const top = Math.max(12, maxTop);
      card.style.left = left + "px";
      card.style.top = top + "px";
      paint();
    };
    const paint = () => {
      if (hero.clientWidth <= 900) {
        const M = 22;
        x = Math.max(-M, Math.min(M, x));
        y = Math.max(-M, Math.min(M, y));
        rot = Math.max(-5, Math.min(5, rot));
      }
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

  /* ---------------- the astronaut who travels down with him ---------------- */
  (function travellingAstronaut() {
    const heroEl = document.querySelector(".hero");
    if (!heroEl || reduce) return;
    const posesNow = function () { return window.__astroPoses || {}; };
    const shell = document.createElement("div");
    shell.className = "astroside";
    shell.setAttribute("aria-hidden", "true");
    const img = document.createElement("img");
    img.alt = "";
    img.setAttribute("draggable", "false");
    img.src = (posesNow().stand) || "";
    shell.appendChild(img);
    document.body.appendChild(shell);
    const secs = [].slice.call(document.querySelectorAll(".section"));
    const order = ["stand", "visor", "float"];
    let active = -1, parkY = 0, y = 0, drift = 0, lastY = window.scrollY, raf = null;
    const parkFor = (sec) => {
      const r = sec.getBoundingClientRect();
      const vh = window.innerHeight;
      return Math.max(110, Math.min(vh - 190, r.top + Math.min(160, r.height * 0.32)));
    };
    const setPose = (i) => {
      const key = order[((i % order.length) + order.length) % order.length];
      const src = posesNow()[key];
      if (!src) return;
      img.style.opacity = "0";
      setTimeout(function () { img.src = src; img.style.opacity = "1"; }, 180);
    };
    const paint = () => {
      raf = null;
      const vh = window.innerHeight;
      const mid = vh * 0.55;
      let idx = -1;
      for (let i = 0; i < secs.length; i++) {
        if (secs[i].getBoundingClientRect().top <= mid) idx = i;
      }
      shell.classList.toggle("is-on", window.scrollY > heroEl.clientHeight * 0.55);
      if (idx !== active && idx >= 0) {
        active = idx;
        setPose(idx);
        parkY = parkFor(secs[idx]);
      }
      if (idx >= 0) parkY += (parkFor(secs[idx]) - parkY) * 0.12;
      const v = Math.max(-120, Math.min(120, window.scrollY - lastY));
      lastY = window.scrollY;
      drift = Math.max(-46, Math.min(46, drift * 0.82 + v * 0.55));
      y += (parkY - y) * 0.08;
      shell.style.transform = `translate3d(0,${(y + drift).toFixed(1)}px,0) rotate(${(drift * 0.16).toFixed(1)}deg)`;
      if (Math.abs(drift) > 0.6 || Math.abs(parkY - y) > 0.6) kick();
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(paint); };
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    setTimeout(function () {
      const first = secs[1] || secs[0];
      if (first) { parkY = parkFor(first); y = parkY; }
      paint();
    }, 400);
  })();

  /* ---------------- skills ball, inside the stack section ---------------- */
  const stack = document.querySelector("#stack");
  const WORDS = ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind", "Redux", "REST APIs", "Git"];
  const buildBall = (host) => {
    const ball = document.createElement("div");
    ball.className = "skillsball";
    ball.setAttribute("role", "img");
    ball.setAttribute("aria-label", "Ball of Tarek's skills: " + WORDS.join(", "));
    host.appendChild(ball);
    const globe = document.createElement("div");
    globe.className = "skillsball__globe";
    globe.setAttribute("aria-hidden", "true");
    globe.innerHTML = '<svg viewBox="0 0 100 100" fill="none" stroke="rgb(244, 200, 144,.42)" stroke-width=".6">'
      + '<path d="M50 4 L96 90 L4 90 Z"/>'
      + '<path d="M50 4 L50 90"/>'
      + '<path d="M50 4 L24 58"/><path d="M50 4 L76 58"/>'
      + '<path d="M15 74 L85 74"/><path d="M32 44 L68 44"/>'
      + '<path d="M4 90 L96 90"/>'
      + '</svg>';
    ball.appendChild(globe);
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

    let lastR = 0;
    const render = () => {
      const w = ball.clientWidth, h = ball.clientHeight;
      const narrow = w < 480;
      const R = Math.min(w, h) * (narrow ? 0.33 : 0.40);
      if (Math.abs(R - lastR) > 0.5) {
        lastR = R;
        globe.style.width = (R * 1.5).toFixed(0) + "px";
        globe.style.height = (R * 1.5).toFixed(0) + "px";
      }
      const persp = R * 3.4;
      const cx = Math.cos(rx), sx = Math.sin(rx);
      const cy = Math.cos(ry), sy = Math.sin(ry);
      const out = [];
      for (let i = 0; i < N; i++) {
        const p = pts[i];
        const x1 = p.x * cy - p.z * sy;
        const z1 = p.x * sy + p.z * cy;
        const y1 = p.y * cx - z1 * sx;
        const z2 = p.y * sx + z1 * cx;
        const sc = persp / (persp - z2 * R);
        out.push({ el: nodes[i], x: x1 * R * sc, y: y1 * R * sc, sc, z: z2 });
      }
      out.sort((a, b) => b.z - a.z);
      const placed = [];
      for (const o of out) {
        const bw = o.el.offsetWidth * o.sc, bh = o.el.offsetHeight * o.sc;
        const padX = narrow ? 14 : 6, padY = narrow ? 11 : 5;
        const box = { x: o.x - bw / 2 - padX, y: o.y - bh / 2 - padY, w: bw + padX * 2, h: bh + padY * 2 };
        let hit = false;
        for (const q of placed) {
          if (box.x < q.x + q.w && box.x + box.w > q.x && box.y < q.y + q.h && box.y + box.h > q.y) { hit = true; break; }
        }
        const back = o.z < 0.12;
        const clips = Math.abs(o.x) + bw / 2 > w / 2 - 10 || Math.abs(o.y) + bh / 2 > h / 2 - 10;
        const crowded = narrow && placed.length >= 5;
        const triTop = -R * 1.07, triBot = R * 1.07;
        const bandTop = Math.max(box.y, triTop), bandBot = Math.min(box.y + box.h, triBot);
        let crosses = false;
        if (bandBot > bandTop) {
          const hw = R * 1.07 * (((bandTop + bandBot) / 2 - triTop) / (2.14 * R));
          const near = box.x > 0 ? box.x : (box.x + box.w < 0 ? -(box.x + box.w) : 0);
          crosses = near < hw + 2;
        }
        if (hit || clips || crowded || crosses || (back && placed.length > (narrow ? 2 : 4))) { o.el.style.opacity = "0"; continue; }
        placed.push(box);
        o.el.style.transform = `translate(-50%,-50%) translate3d(${(o.x * 1.28).toFixed(1)}px,${(o.y * 1.28).toFixed(1)}px,0) scale(${o.sc.toFixed(3)})`;
        o.el.style.opacity = back ? (0.52 + 0.24 * o.z).toFixed(2) : "1";
        o.el.style.zIndex = String(100 + Math.round(o.z * 50));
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
    const tags = Array.from(card.querySelectorAll(".project__body .tags li")).map((li) => li.textContent.trim());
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


  /* ---------------- the astronaut: stands, opens the visor, floats ---------------- */
  const astro = document.getElementById("portrait");
  if (astro) {
    const STAND = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2MjAgNjIwIiB3aWR0aD0iNjIwIiBoZWlnaHQ9IjYyMCI+PGRlZnM+CjxsaW5lYXJHcmFkaWVudCBpZD0ic2hlbGwiIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIxIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNmNmY4ZmEiLz48c3RvcCBvZmZzZXQ9Ii41NSIgc3RvcC1jb2xvcj0iI2Q4ZGRlMyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzllYTdiMyIvPjwvbGluZWFyR3JhZGllbnQ+CjxsaW5lYXJHcmFkaWVudCBpZD0ic3VpdCIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjAiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzI2MmEzNCIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiMzNjNiNDgiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMyMzI3MzAiLz48L2xpbmVhckdyYWRpZW50Pgo8bGluZWFyR3JhZGllbnQgaWQ9InBhY2siIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIwIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNjOWNlZDYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM4Zjk4YTUiLz48L2xpbmVhckdyYWRpZW50Pgo8bGluZWFyR3JhZGllbnQgaWQ9ImdsYXNzIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjMmEzYTUyIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMTIxNzIyIi8+PC9saW5lYXJHcmFkaWVudD4KPGNsaXBQYXRoIGlkPSJ2aXMiPjxyZWN0IHg9IjI0MCIgeT0iMTIwIiB3aWR0aD0iMTQwIiBoZWlnaHQ9IjExMCIgcng9IjQ2Ii8+PC9jbGlwUGF0aD4KPC9kZWZzPjxlbGxpcHNlIGN4PSIzMTAiIGN5PSI1ODAiIHJ4PSIxMzAiIHJ5PSIxNCIgZmlsbD0iIzAwMCIgb3BhY2l0eT0iLjI1Ii8+PHJlY3QgeD0iMjEyIiB5PSIyOTIiIHdpZHRoPSIxOTYiIGhlaWdodD0iMTUwIiByeD0iMzQiIGZpbGw9InVybCgjcGFjaykiLz48cGF0aCBkPSJNMjY4LDQ1MCBMMjYyLDU0MCIgc3Ryb2tlPSJ1cmwoI3N1aXQpIiBzdHJva2Utd2lkdGg9IjQ0IiBzdHJva2UtbGluZWNhcD0icm91bmQiIGZpbGw9Im5vbmUiLz48cGF0aCBkPSJNMzUyLDQ1MCBMMzU4LDU0MCIgc3Ryb2tlPSJ1cmwoI3N1aXQpIiBzdHJva2Utd2lkdGg9IjQ0IiBzdHJva2UtbGluZWNhcD0icm91bmQiIGZpbGw9Im5vbmUiLz48ZyB0cmFuc2Zvcm09InJvdGF0ZSgwIDI1OCA1NDgpIj48cmVjdCB4PSIyMzEiIHk9IjU0MiIgd2lkdGg9IjU0IiBoZWlnaHQ9IjM0IiByeD0iMTQiIGZpbGw9IiNlOGVjZjAiLz48cmVjdCB4PSIyMzEiIHk9IjU2MiIgd2lkdGg9IjU0IiBoZWlnaHQ9IjkiIHJ4PSI0LjUiIGZpbGw9IiM4YjZjZTgiLz48L2c+PGcgdHJhbnNmb3JtPSJyb3RhdGUoMCAzNjIgNTQ4KSI+PHJlY3QgeD0iMzM1IiB5PSI1NDIiIHdpZHRoPSI1NCIgaGVpZ2h0PSIzNCIgcng9IjE0IiBmaWxsPSIjZThlY2YwIi8+PHJlY3QgeD0iMzM1IiB5PSI1NjIiIHdpZHRoPSI1NCIgaGVpZ2h0PSI5IiByeD0iNC41IiBmaWxsPSIjOGI2Y2U4Ii8+PC9nPjxwYXRoIGQ9Ik0yNDYsMjc4IEwzNzQsMjc4IEM0MDAsMjc4IDQwNCwzMDAgNDAwLDMzMCBMMzk0LDQzMCBDMzkyLDQ1MiAzODAsNDYyIDM2MCw0NjIgTDI2MCw0NjIgQzI0MCw0NjIgMjI4LDQ1MiAyMjYsNDMwIEwyMjAsMzMwIEMyMTYsMzAwIDIyMCwyNzggMjQ2LDI3OFoiIGZpbGw9InVybCgjc3VpdCkiLz48cmVjdCB4PSIyNzIiIHk9IjMzMiIgd2lkdGg9Ijc2IiBoZWlnaHQ9IjQ2IiByeD0iMTAiIGZpbGw9IiM4YjZjZTgiLz48cmVjdCB4PSIyODQiIHk9IjM0NiIgd2lkdGg9IjUyIiBoZWlnaHQ9IjUiIHJ4PSIyLjUiIGZpbGw9IiMwYjBlMDgiIG9wYWNpdHk9Ii42Ii8+PHJlY3QgeD0iMjg0IiB5PSIzNTgiIHdpZHRoPSIzNCIgaGVpZ2h0PSI1IiByeD0iMi41IiBmaWxsPSIjMGIwZTA4IiBvcGFjaXR5PSIuNiIvPjxyZWN0IHg9IjIyOCIgeT0iNDQwIiB3aWR0aD0iMTY0IiBoZWlnaHQ9IjE0IiByeD0iNyIgZmlsbD0iIzhiNmNlOCIvPjxwYXRoIGQ9Ik0yNTAsMjc2IEMyNzAsMzAwIDM1MCwzMDAgMzcwLDI3NiBMMzcwLDI2MiBMMjUwLDI2MloiIGZpbGw9IiNkOGRkZTMiLz48cGF0aCBkPSJNMjM2LDMwNSBMMjA0LDQwMCIgc3Ryb2tlPSJ1cmwoI3N1aXQpIiBzdHJva2Utd2lkdGg9IjM4IiBzdHJva2UtbGluZWNhcD0icm91bmQiIGZpbGw9Im5vbmUiLz48Y2lyY2xlIGN4PSIyMDAiIGN5PSI0MjAiIHI9IjIxIiBmaWxsPSIjZThlY2YwIi8+PHBhdGggZD0iTTE4Myw0MTEgQTIxLDIxIDAgMCAxIDIxNyw0MTEiIHN0cm9rZT0iIzhiNmNlOCIgc3Ryb2tlLXdpZHRoPSI2IiBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48cGF0aCBkPSJNMzg0LDMwNSBMNDE2LDQwMCIgc3Ryb2tlPSJ1cmwoI3N1aXQpIiBzdHJva2Utd2lkdGg9IjM4IiBzdHJva2UtbGluZWNhcD0icm91bmQiIGZpbGw9Im5vbmUiLz48Y2lyY2xlIGN4PSI0MjAiIGN5PSI0MjAiIHI9IjIxIiBmaWxsPSIjZThlY2YwIi8+PHBhdGggZD0iTTQwMyw0MTEgQTIxLDIxIDAgMCAxIDQzNyw0MTEiIHN0cm9rZT0iIzhiNmNlOCIgc3Ryb2tlLXdpZHRoPSI2IiBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48ZWxsaXBzZSBjeD0iMzEwIiBjeT0iMTc4IiByeD0iMTE2IiByeT0iMTI0IiBmaWxsPSIjOGM5NWEyIi8+PGVsbGlwc2UgY3g9IjMxMCIgY3k9IjE3MiIgcng9IjExNiIgcnk9IjEyNCIgZmlsbD0idXJsKCNzaGVsbCkiLz48cGF0aCBkPSJNMjUwLDY0IEMyODUsNTIgMzM1LDUyIDM3MCw2NCBMMzYyLDg2IEMzMzUsNzggMjg1LDc4IDI1OCw4NloiIGZpbGw9IiM4YjZjZTgiLz48cmVjdCB4PSIxOTAiIHk9IjE1MCIgd2lkdGg9IjIwIiBoZWlnaHQ9IjU0IiByeD0iOSIgZmlsbD0iIzhiNmNlOCIvPjxyZWN0IHg9IjQxMCIgeT0iMTUwIiB3aWR0aD0iMjAiIGhlaWdodD0iNTQiIHJ4PSI5IiBmaWxsPSIjOGI2Y2U4Ii8+PHJlY3QgeD0iMjMyIiB5PSIxMTIiIHdpZHRoPSIxNTYiIGhlaWdodD0iMTI2IiByeD0iNTgiIGZpbGw9IiMxMjE2MWYiLz48ZyBjbGlwLXBhdGg9InVybCgjdmlzKSI+PHJlY3QgeD0iMjQwIiB5PSIxMjAiIHdpZHRoPSIxNDAiIGhlaWdodD0iMTEwIiBmaWxsPSIjZDk5YzZkIiBvcGFjaXR5PSIwIi8+PC9nPjxyZWN0IHg9IjI0MCIgeT0iMTIwIiB3aWR0aD0iMTQwIiBoZWlnaHQ9IjExMCIgcng9IjQ2IiBmaWxsPSIjMWEyMjMyIi8+PGcgY2xpcC1wYXRoPSJ1cmwoI3ZpcykiPjxwYXRoIGQ9Ik0yNTAsMTcyIEMyNTAsMTM4IDI3NiwxMjYgMzEwLDEyNiBDMzQ0LDEyNiAzNzAsMTM4IDM3MCwxNzIgQzM3MCwyMDYgMzQ2LDIyOCAzMTAsMjI4IEMyNzQsMjI4IDI1MCwyMDYgMjUwLDE3MloiIGZpbGw9IiNkOTljNmQiLz48cGF0aCBkPSJNMjU4LDE5NiBDMjc1LDIyMiAzNDUsMjIyIDM2MiwxOTYgQzM1MCwyMjYgMjcwLDIyNiAyNTgsMTk2WiIgZmlsbD0iI2I5N2I1MiIgb3BhY2l0eT0iLjUiLz48ZWxsaXBzZSBjeD0iMjg2IiBjeT0iMTcyIiByeD0iNS4yIiByeT0iNi40IiBmaWxsPSIjMWQxMjBiIi8+PGVsbGlwc2UgY3g9IjMzNCIgY3k9IjE3MiIgcng9IjUuMiIgcnk9IjYuNCIgZmlsbD0iIzFkMTIwYiIvPjxjaXJjbGUgY3g9IjI4OCIgY3k9IjE2OS41IiByPSIxLjgiIGZpbGw9IiNmZmYiLz48Y2lyY2xlIGN4PSIzMzYiIGN5PSIxNjkuNSIgcj0iMS44IiBmaWxsPSIjZmZmIi8+PHBhdGggZD0iTTI3MiwxNTYgUTI4NiwxNTAgMjk4LDE1NSBNMzIyLDE1NSBRMzM0LDE1MCAzNDgsMTU2IiBzdHJva2U9IiMyYTFhMTEiIHN0cm9rZS13aWR0aD0iNSIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHBhdGggZD0iTTMxMCwxNzYgUTMwNiwxOTAgMzEzLDE5MiIgc3Ryb2tlPSIjYjk3YjUyIiBzdHJva2Utd2lkdGg9IjMiIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxwYXRoIGQ9Ik0yOTYsMjA1IFEzMTAsMjEzIDMyNCwyMDUiIHN0cm9rZT0iIzZiM2EyYSIgc3Ryb2tlLXdpZHRoPSIzLjQiIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjwvZz48cmVjdCB4PSIyNDAiIHk9IjEyMCIgd2lkdGg9IjE0MCIgaGVpZ2h0PSIxMTAiIHJ4PSI0NiIgZmlsbD0idXJsKCNnbGFzcykiIG9wYWNpdHk9Ii4xOCIvPjxwYXRoIGQ9Ik0yNTYsMTM0IEwzMDAsMTIyIEwyNjgsMjI2IEwyNDgsMjE0WiIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjEyIi8+PHJlY3QgeD0iMjMyIiB5PSIxMTIiIHdpZHRoPSIxNTYiIGhlaWdodD0iMTI2IiByeD0iNTgiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzEwMTMxYSIgc3Ryb2tlLXdpZHRoPSI4Ii8+PHJlY3QgeD0iMjI2IiB5PSIxMDYiIHdpZHRoPSIxNjgiIGhlaWdodD0iMTM4IiByeD0iNjQiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzhiNmNlOCIgc3Ryb2tlLXdpZHRoPSIzIiBvcGFjaXR5PSIuOSIvPjwvc3ZnPg==";
    const FLOAT = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2MjAgNjIwIiB3aWR0aD0iNjIwIiBoZWlnaHQ9IjYyMCI+PGRlZnM+CjxsaW5lYXJHcmFkaWVudCBpZD0ic2hlbGwiIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIxIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNmNmY4ZmEiLz48c3RvcCBvZmZzZXQ9Ii41NSIgc3RvcC1jb2xvcj0iI2Q4ZGRlMyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzllYTdiMyIvPjwvbGluZWFyR3JhZGllbnQ+CjxsaW5lYXJHcmFkaWVudCBpZD0ic3VpdCIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjAiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzI2MmEzNCIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiMzNjNiNDgiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMyMzI3MzAiLz48L2xpbmVhckdyYWRpZW50Pgo8bGluZWFyR3JhZGllbnQgaWQ9InBhY2siIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIwIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNjOWNlZDYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM4Zjk4YTUiLz48L2xpbmVhckdyYWRpZW50Pgo8bGluZWFyR3JhZGllbnQgaWQ9ImdsYXNzIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjMmEzYTUyIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMTIxNzIyIi8+PC9saW5lYXJHcmFkaWVudD4KPGNsaXBQYXRoIGlkPSJ2aXMiPjxyZWN0IHg9IjI0MCIgeT0iMTIwIiB3aWR0aD0iMTQwIiBoZWlnaHQ9IjExMCIgcng9IjQ2Ii8+PC9jbGlwUGF0aD4KPC9kZWZzPjxnIHRyYW5zZm9ybT0icm90YXRlKC0xMSAzMTAgMzMwKSB0cmFuc2xhdGUoMCwtMjIpIHNjYWxlKC45NCkgdHJhbnNsYXRlKDEwLDIwKSI+PHJlY3QgeD0iMjEyIiB5PSIyOTIiIHdpZHRoPSIxOTYiIGhlaWdodD0iMTUwIiByeD0iMzQiIGZpbGw9InVybCgjcGFjaykiLz48cGF0aCBkPSJNMjM1LDQ0MCBDMjI4LDQ3OCAyNDQsNTAwIDI1MCw1MjAgQzI2Miw0OTUgMjcwLDQ3MCAyNjIsNDQwWiBNMzU4LDQ0MCBDMzUxLDQ3OCAzNjcsNTAwIDM3Myw1MjAgQzM4NSw0OTUgMzkzLDQ3MCAzODUsNDQwWiIgZmlsbD0iIzhiNmNlOCIgb3BhY2l0eT0iLjkiLz48cGF0aCBkPSJNMjQzLDQ0MCBDMjQwLDQ2MiAyNDgsNDc2IDI1MCw0ODYgQzI1NSw0NzIgMjU4LDQ1OCAyNTUsNDQwWiBNMzY2LDQ0MCBDMzYzLDQ2MiAzNzEsNDc2IDM3Myw0ODYgQzM3OCw0NzIgMzgxLDQ1OCAzNzgsNDQwWiIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjgiLz48cGF0aCBkPSJNMjY4LDQ1MCBMMjM2LDUyMCIgc3Ryb2tlPSJ1cmwoI3N1aXQpIiBzdHJva2Utd2lkdGg9IjQ0IiBzdHJva2UtbGluZWNhcD0icm91bmQiIGZpbGw9Im5vbmUiLz48cGF0aCBkPSJNMjM2LDUyMCBMMjYyLDU3MCIgc3Ryb2tlPSJ1cmwoI3N1aXQpIiBzdHJva2Utd2lkdGg9IjQwIiBzdHJva2UtbGluZWNhcD0icm91bmQiIGZpbGw9Im5vbmUiLz48cGF0aCBkPSJNMzUyLDQ1MCBMMzkyLDUwNSIgc3Ryb2tlPSJ1cmwoI3N1aXQpIiBzdHJva2Utd2lkdGg9IjQ0IiBzdHJva2UtbGluZWNhcD0icm91bmQiIGZpbGw9Im5vbmUiLz48cGF0aCBkPSJNMzkyLDUwNSBMMzcyLDU2MCIgc3Ryb2tlPSJ1cmwoI3N1aXQpIiBzdHJva2Utd2lkdGg9IjQwIiBzdHJva2UtbGluZWNhcD0icm91bmQiIGZpbGw9Im5vbmUiLz48ZyB0cmFuc2Zvcm09InJvdGF0ZSgtMzAgMjY4IDU3NCkiPjxyZWN0IHg9IjI0MSIgeT0iNTY4IiB3aWR0aD0iNTQiIGhlaWdodD0iMzQiIHJ4PSIxNCIgZmlsbD0iI2U4ZWNmMCIvPjxyZWN0IHg9IjI0MSIgeT0iNTg4IiB3aWR0aD0iNTQiIGhlaWdodD0iOSIgcng9IjQuNSIgZmlsbD0iIzhiNmNlOCIvPjwvZz48ZyB0cmFuc2Zvcm09InJvdGF0ZSgyNSAzNzAgNTY2KSI+PHJlY3QgeD0iMzQzIiB5PSI1NjAiIHdpZHRoPSI1NCIgaGVpZ2h0PSIzNCIgcng9IjE0IiBmaWxsPSIjZThlY2YwIi8+PHJlY3QgeD0iMzQzIiB5PSI1ODAiIHdpZHRoPSI1NCIgaGVpZ2h0PSI5IiByeD0iNC41IiBmaWxsPSIjOGI2Y2U4Ii8+PC9nPjxwYXRoIGQ9Ik0yNDYsMjc4IEwzNzQsMjc4IEM0MDAsMjc4IDQwNCwzMDAgNDAwLDMzMCBMMzk0LDQzMCBDMzkyLDQ1MiAzODAsNDYyIDM2MCw0NjIgTDI2MCw0NjIgQzI0MCw0NjIgMjI4LDQ1MiAyMjYsNDMwIEwyMjAsMzMwIEMyMTYsMzAwIDIyMCwyNzggMjQ2LDI3OFoiIGZpbGw9InVybCgjc3VpdCkiLz48cmVjdCB4PSIyNzIiIHk9IjMzMiIgd2lkdGg9Ijc2IiBoZWlnaHQ9IjQ2IiByeD0iMTAiIGZpbGw9IiM4YjZjZTgiLz48cmVjdCB4PSIyODQiIHk9IjM0NiIgd2lkdGg9IjUyIiBoZWlnaHQ9IjUiIHJ4PSIyLjUiIGZpbGw9IiMwYjBlMDgiIG9wYWNpdHk9Ii42Ii8+PHJlY3QgeD0iMjg0IiB5PSIzNTgiIHdpZHRoPSIzNCIgaGVpZ2h0PSI1IiByeD0iMi41IiBmaWxsPSIjMGIwZTA4IiBvcGFjaXR5PSIuNiIvPjxyZWN0IHg9IjIyOCIgeT0iNDQwIiB3aWR0aD0iMTY0IiBoZWlnaHQ9IjE0IiByeD0iNyIgZmlsbD0iIzhiNmNlOCIvPjxwYXRoIGQ9Ik0yNTAsMjc2IEMyNzAsMzAwIDM1MCwzMDAgMzcwLDI3NiBMMzcwLDI2MiBMMjUwLDI2MloiIGZpbGw9IiNkOGRkZTMiLz48cGF0aCBkPSJNMjM2LDMwNSBMMTcwLDI2MiIgc3Ryb2tlPSJ1cmwoI3N1aXQpIiBzdHJva2Utd2lkdGg9IjM4IiBzdHJva2UtbGluZWNhcD0icm91bmQiIGZpbGw9Im5vbmUiLz48Y2lyY2xlIGN4PSIxNTAiIGN5PSIyNTAiIHI9IjIxIiBmaWxsPSIjZThlY2YwIi8+PHBhdGggZD0iTTEzMywyNDEgQTIxLDIxIDAgMCAxIDE2NywyNDEiIHN0cm9rZT0iIzhiNmNlOCIgc3Ryb2tlLXdpZHRoPSI2IiBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48cGF0aCBkPSJNMzg0LDMwNSBMNDUyLDM1MCIgc3Ryb2tlPSJ1cmwoI3N1aXQpIiBzdHJva2Utd2lkdGg9IjM4IiBzdHJva2UtbGluZWNhcD0icm91bmQiIGZpbGw9Im5vbmUiLz48Y2lyY2xlIGN4PSI0NzQiIGN5PSIzNjQiIHI9IjIxIiBmaWxsPSIjZThlY2YwIi8+PHBhdGggZD0iTTQ1NywzNTUgQTIxLDIxIDAgMCAxIDQ5MSwzNTUiIHN0cm9rZT0iIzhiNmNlOCIgc3Ryb2tlLXdpZHRoPSI2IiBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48ZWxsaXBzZSBjeD0iMzEwIiBjeT0iMTc4IiByeD0iMTE2IiByeT0iMTI0IiBmaWxsPSIjOGM5NWEyIi8+PGVsbGlwc2UgY3g9IjMxMCIgY3k9IjE3MiIgcng9IjExNiIgcnk9IjEyNCIgZmlsbD0idXJsKCNzaGVsbCkiLz48cGF0aCBkPSJNMjUwLDY0IEMyODUsNTIgMzM1LDUyIDM3MCw2NCBMMzYyLDg2IEMzMzUsNzggMjg1LDc4IDI1OCw4NloiIGZpbGw9IiM4YjZjZTgiLz48cmVjdCB4PSIxOTAiIHk9IjE1MCIgd2lkdGg9IjIwIiBoZWlnaHQ9IjU0IiByeD0iOSIgZmlsbD0iIzhiNmNlOCIvPjxyZWN0IHg9IjQxMCIgeT0iMTUwIiB3aWR0aD0iMjAiIGhlaWdodD0iNTQiIHJ4PSI5IiBmaWxsPSIjOGI2Y2U4Ii8+PHJlY3QgeD0iMjMyIiB5PSIxMTIiIHdpZHRoPSIxNTYiIGhlaWdodD0iMTI2IiByeD0iNTgiIGZpbGw9IiMxMjE2MWYiLz48ZyBjbGlwLXBhdGg9InVybCgjdmlzKSI+PHJlY3QgeD0iMjQwIiB5PSIxMjAiIHdpZHRoPSIxNDAiIGhlaWdodD0iMTEwIiBmaWxsPSIjZDk5YzZkIiBvcGFjaXR5PSIwIi8+PC9nPjxyZWN0IHg9IjI0MCIgeT0iMTIwIiB3aWR0aD0iMTQwIiBoZWlnaHQ9IjExMCIgcng9IjQ2IiBmaWxsPSIjMWEyMjMyIi8+PGcgY2xpcC1wYXRoPSJ1cmwoI3ZpcykiPjxwYXRoIGQ9Ik0yNTAsMTcyIEMyNTAsMTM4IDI3NiwxMjYgMzEwLDEyNiBDMzQ0LDEyNiAzNzAsMTM4IDM3MCwxNzIgQzM3MCwyMDYgMzQ2LDIyOCAzMTAsMjI4IEMyNzQsMjI4IDI1MCwyMDYgMjUwLDE3MloiIGZpbGw9IiNkOTljNmQiLz48cGF0aCBkPSJNMjU4LDE5NiBDMjc1LDIyMiAzNDUsMjIyIDM2MiwxOTYgQzM1MCwyMjYgMjcwLDIyNiAyNTgsMTk2WiIgZmlsbD0iI2I5N2I1MiIgb3BhY2l0eT0iLjUiLz48ZWxsaXBzZSBjeD0iMjg2IiBjeT0iMTcyIiByeD0iNS4yIiByeT0iNi40IiBmaWxsPSIjMWQxMjBiIi8+PGVsbGlwc2UgY3g9IjMzNCIgY3k9IjE3MiIgcng9IjUuMiIgcnk9IjYuNCIgZmlsbD0iIzFkMTIwYiIvPjxjaXJjbGUgY3g9IjI4OCIgY3k9IjE2OS41IiByPSIxLjgiIGZpbGw9IiNmZmYiLz48Y2lyY2xlIGN4PSIzMzYiIGN5PSIxNjkuNSIgcj0iMS44IiBmaWxsPSIjZmZmIi8+PHBhdGggZD0iTTI3MiwxNTYgUTI4NiwxNTAgMjk4LDE1NSBNMzIyLDE1NSBRMzM0LDE1MCAzNDgsMTU2IiBzdHJva2U9IiMyYTFhMTEiIHN0cm9rZS13aWR0aD0iNSIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHBhdGggZD0iTTMxMCwxNzYgUTMwNiwxOTAgMzEzLDE5MiIgc3Ryb2tlPSIjYjk3YjUyIiBzdHJva2Utd2lkdGg9IjMiIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxwYXRoIGQ9Ik0yOTYsMjA1IFEzMTAsMjEzIDMyNCwyMDUiIHN0cm9rZT0iIzZiM2EyYSIgc3Ryb2tlLXdpZHRoPSIzLjQiIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjwvZz48cmVjdCB4PSIyNDAiIHk9IjEyMCIgd2lkdGg9IjE0MCIgaGVpZ2h0PSIxMTAiIHJ4PSI0NiIgZmlsbD0idXJsKCNnbGFzcykiIG9wYWNpdHk9Ii4xOCIvPjxwYXRoIGQ9Ik0yNTYsMTM0IEwzMDAsMTIyIEwyNjgsMjI2IEwyNDgsMjE0WiIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjEyIi8+PHJlY3QgeD0iMjMyIiB5PSIxMTIiIHdpZHRoPSIxNTYiIGhlaWdodD0iMTI2IiByeD0iNTgiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzEwMTMxYSIgc3Ryb2tlLXdpZHRoPSI4Ii8+PHJlY3QgeD0iMjI2IiB5PSIxMDYiIHdpZHRoPSIxNjgiIGhlaWdodD0iMTM4IiByeD0iNjQiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzhiNmNlOCIgc3Ryb2tlLXdpZHRoPSIzIiBvcGFjaXR5PSIuOSIvPjwvZz48L3N2Zz4=";
    const VISOR = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2MjAgNjIwIiB3aWR0aD0iNjIwIiBoZWlnaHQ9IjYyMCI+PGRlZnM+CjxsaW5lYXJHcmFkaWVudCBpZD0ic2hlbGwiIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIxIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNmNmY4ZmEiLz48c3RvcCBvZmZzZXQ9Ii41NSIgc3RvcC1jb2xvcj0iI2Q4ZGRlMyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzllYTdiMyIvPjwvbGluZWFyR3JhZGllbnQ+CjxsaW5lYXJHcmFkaWVudCBpZD0ic3VpdCIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjAiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzI2MmEzNCIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiMzNjNiNDgiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMyMzI3MzAiLz48L2xpbmVhckdyYWRpZW50Pgo8bGluZWFyR3JhZGllbnQgaWQ9InBhY2siIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIwIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNjOWNlZDYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM4Zjk4YTUiLz48L2xpbmVhckdyYWRpZW50Pgo8bGluZWFyR3JhZGllbnQgaWQ9ImdsYXNzIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjMmEzYTUyIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMTIxNzIyIi8+PC9saW5lYXJHcmFkaWVudD4KPGNsaXBQYXRoIGlkPSJ2aXMiPjxyZWN0IHg9IjI0MCIgeT0iMTIwIiB3aWR0aD0iMTQwIiBoZWlnaHQ9IjExMCIgcng9IjQ2Ii8+PC9jbGlwUGF0aD4KPC9kZWZzPjxlbGxpcHNlIGN4PSIzMTAiIGN5PSI1ODAiIHJ4PSIxMzAiIHJ5PSIxNCIgZmlsbD0iIzAwMCIgb3BhY2l0eT0iLjI1Ii8+PHJlY3QgeD0iMjEyIiB5PSIyOTIiIHdpZHRoPSIxOTYiIGhlaWdodD0iMTUwIiByeD0iMzQiIGZpbGw9InVybCgjcGFjaykiLz48cGF0aCBkPSJNMjY4LDQ1MCBMMjYyLDU0MCIgc3Ryb2tlPSJ1cmwoI3N1aXQpIiBzdHJva2Utd2lkdGg9IjQ0IiBzdHJva2UtbGluZWNhcD0icm91bmQiIGZpbGw9Im5vbmUiLz48cGF0aCBkPSJNMzUyLDQ1MCBMMzU4LDU0MCIgc3Ryb2tlPSJ1cmwoI3N1aXQpIiBzdHJva2Utd2lkdGg9IjQ0IiBzdHJva2UtbGluZWNhcD0icm91bmQiIGZpbGw9Im5vbmUiLz48ZyB0cmFuc2Zvcm09InJvdGF0ZSgwIDI1OCA1NDgpIj48cmVjdCB4PSIyMzEiIHk9IjU0MiIgd2lkdGg9IjU0IiBoZWlnaHQ9IjM0IiByeD0iMTQiIGZpbGw9IiNlOGVjZjAiLz48cmVjdCB4PSIyMzEiIHk9IjU2MiIgd2lkdGg9IjU0IiBoZWlnaHQ9IjkiIHJ4PSI0LjUiIGZpbGw9IiM4YjZjZTgiLz48L2c+PGcgdHJhbnNmb3JtPSJyb3RhdGUoMCAzNjIgNTQ4KSI+PHJlY3QgeD0iMzM1IiB5PSI1NDIiIHdpZHRoPSI1NCIgaGVpZ2h0PSIzNCIgcng9IjE0IiBmaWxsPSIjZThlY2YwIi8+PHJlY3QgeD0iMzM1IiB5PSI1NjIiIHdpZHRoPSI1NCIgaGVpZ2h0PSI5IiByeD0iNC41IiBmaWxsPSIjOGI2Y2U4Ii8+PC9nPjxwYXRoIGQ9Ik0yNDYsMjc4IEwzNzQsMjc4IEM0MDAsMjc4IDQwNCwzMDAgNDAwLDMzMCBMMzk0LDQzMCBDMzkyLDQ1MiAzODAsNDYyIDM2MCw0NjIgTDI2MCw0NjIgQzI0MCw0NjIgMjI4LDQ1MiAyMjYsNDMwIEwyMjAsMzMwIEMyMTYsMzAwIDIyMCwyNzggMjQ2LDI3OFoiIGZpbGw9InVybCgjc3VpdCkiLz48cmVjdCB4PSIyNzIiIHk9IjMzMiIgd2lkdGg9Ijc2IiBoZWlnaHQ9IjQ2IiByeD0iMTAiIGZpbGw9IiM4YjZjZTgiLz48cmVjdCB4PSIyODQiIHk9IjM0NiIgd2lkdGg9IjUyIiBoZWlnaHQ9IjUiIHJ4PSIyLjUiIGZpbGw9IiMwYjBlMDgiIG9wYWNpdHk9Ii42Ii8+PHJlY3QgeD0iMjg0IiB5PSIzNTgiIHdpZHRoPSIzNCIgaGVpZ2h0PSI1IiByeD0iMi41IiBmaWxsPSIjMGIwZTA4IiBvcGFjaXR5PSIuNiIvPjxyZWN0IHg9IjIyOCIgeT0iNDQwIiB3aWR0aD0iMTY0IiBoZWlnaHQ9IjE0IiByeD0iNyIgZmlsbD0iIzhiNmNlOCIvPjxwYXRoIGQ9Ik0yNTAsMjc2IEMyNzAsMzAwIDM1MCwzMDAgMzcwLDI3NiBMMzcwLDI2MiBMMjUwLDI2MloiIGZpbGw9IiNkOGRkZTMiLz48cGF0aCBkPSJNMjM2LDMwNSBMMjA0LDQwMCIgc3Ryb2tlPSJ1cmwoI3N1aXQpIiBzdHJva2Utd2lkdGg9IjM4IiBzdHJva2UtbGluZWNhcD0icm91bmQiIGZpbGw9Im5vbmUiLz48Y2lyY2xlIGN4PSIyMDAiIGN5PSI0MjAiIHI9IjIxIiBmaWxsPSIjZThlY2YwIi8+PHBhdGggZD0iTTE4Myw0MTEgQTIxLDIxIDAgMCAxIDIxNyw0MTEiIHN0cm9rZT0iIzhiNmNlOCIgc3Ryb2tlLXdpZHRoPSI2IiBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48cGF0aCBkPSJNMzg0LDMwNSBMNDMyLDI1MCIgc3Ryb2tlPSJ1cmwoI3N1aXQpIiBzdHJva2Utd2lkdGg9IjM4IiBzdHJva2UtbGluZWNhcD0icm91bmQiIGZpbGw9Im5vbmUiLz48Y2lyY2xlIGN4PSI0NDAiIGN5PSIyMjYiIHI9IjIxIiBmaWxsPSIjZThlY2YwIi8+PHBhdGggZD0iTTQyMywyMTcgQTIxLDIxIDAgMCAxIDQ1NywyMTciIHN0cm9rZT0iIzhiNmNlOCIgc3Ryb2tlLXdpZHRoPSI2IiBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48ZWxsaXBzZSBjeD0iMzEwIiBjeT0iMTc4IiByeD0iMTE2IiByeT0iMTI0IiBmaWxsPSIjOGM5NWEyIi8+PGVsbGlwc2UgY3g9IjMxMCIgY3k9IjE3MiIgcng9IjExNiIgcnk9IjEyNCIgZmlsbD0idXJsKCNzaGVsbCkiLz48cGF0aCBkPSJNMjUwLDY0IEMyODUsNTIgMzM1LDUyIDM3MCw2NCBMMzYyLDg2IEMzMzUsNzggMjg1LDc4IDI1OCw4NloiIGZpbGw9IiM4YjZjZTgiLz48cmVjdCB4PSIxOTAiIHk9IjE1MCIgd2lkdGg9IjIwIiBoZWlnaHQ9IjU0IiByeD0iOSIgZmlsbD0iIzhiNmNlOCIvPjxyZWN0IHg9IjQxMCIgeT0iMTUwIiB3aWR0aD0iMjAiIGhlaWdodD0iNTQiIHJ4PSI5IiBmaWxsPSIjOGI2Y2U4Ii8+PHJlY3QgeD0iMjMyIiB5PSIxMTIiIHdpZHRoPSIxNTYiIGhlaWdodD0iMTI2IiByeD0iNTgiIGZpbGw9IiMxMjE2MWYiLz48ZyBjbGlwLXBhdGg9InVybCgjdmlzKSI+PHJlY3QgeD0iMjQwIiB5PSIxMjAiIHdpZHRoPSIxNDAiIGhlaWdodD0iMTEwIiBmaWxsPSIjZDk5YzZkIiBvcGFjaXR5PSIwIi8+PC9nPjxyZWN0IHg9IjI0MCIgeT0iMTIwIiB3aWR0aD0iMTQwIiBoZWlnaHQ9IjExMCIgcng9IjQ2IiBmaWxsPSIjZThlZGYyIi8+PHBhdGggZD0iTTI1MCwxNzIgQzI1MCwxMzggMjc2LDEyNiAzMTAsMTI2IEMzNDQsMTI2IDM3MCwxMzggMzcwLDE3MiBDMzcwLDIwNiAzNDYsMjI4IDMxMCwyMjggQzI3NCwyMjggMjUwLDIwNiAyNTAsMTcyWiIgZmlsbD0iI2Q5OWM2ZCIvPjxwYXRoIGQ9Ik0yNTgsMTk2IEMyNzUsMjIyIDM0NSwyMjIgMzYyLDE5NiBDMzUwLDIyNiAyNzAsMjI2IDI1OCwxOTZaIiBmaWxsPSIjYjk3YjUyIiBvcGFjaXR5PSIuNSIvPjxlbGxpcHNlIGN4PSIyODYiIGN5PSIxNzIiIHJ4PSI1LjIiIHJ5PSI2LjQiIGZpbGw9IiMxZDEyMGIiLz48ZWxsaXBzZSBjeD0iMzM0IiBjeT0iMTcyIiByeD0iNS4yIiByeT0iNi40IiBmaWxsPSIjMWQxMjBiIi8+PGNpcmNsZSBjeD0iMjg4IiBjeT0iMTY5LjUiIHI9IjEuOCIgZmlsbD0iI2ZmZiIvPjxjaXJjbGUgY3g9IjMzNiIgY3k9IjE2OS41IiByPSIxLjgiIGZpbGw9IiNmZmYiLz48cGF0aCBkPSJNMjcyLDE1NiBRMjg2LDE1MCAyOTgsMTU1IE0zMjIsMTU1IFEzMzQsMTUwIDM0OCwxNTYiIHN0cm9rZT0iIzJhMWExMSIgc3Ryb2tlLXdpZHRoPSI1IiBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48cGF0aCBkPSJNMzEwLDE3NiBRMzA2LDE5MCAzMTMsMTkyIiBzdHJva2U9IiNiOTdiNTIiIHN0cm9rZS13aWR0aD0iMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHBhdGggZD0iTTI5NiwyMDUgUTMxMCwyMTMgMzI0LDIwNSIgc3Ryb2tlPSIjNmIzYTJhIiBzdHJva2Utd2lkdGg9IjMuNCIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHBhdGggZD0iTTIzNiwxMDAgQzIzNiw2MCAzODQsNjAgMzg0LDEwMCBMMzg0LDExOCBDMzYwLDEwMCAyNjAsMTAwIDIzNiwxMThaIiBmaWxsPSJ1cmwoI2dsYXNzKSIgc3Ryb2tlPSIjMTAxMzFhIiBzdHJva2Utd2lkdGg9IjUiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz48cGF0aCBkPSJNMjYyLDg0IEwzMDAsNzAiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLW9wYWNpdHk9Ii4zNSIgc3Ryb2tlLXdpZHRoPSI1IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48cmVjdCB4PSIyMzIiIHk9IjExMiIgd2lkdGg9IjE1NiIgaGVpZ2h0PSIxMjYiIHJ4PSI1OCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMTAxMzFhIiBzdHJva2Utd2lkdGg9IjgiLz48cmVjdCB4PSIyMjYiIHk9IjEwNiIgd2lkdGg9IjE2OCIgaGVpZ2h0PSIxMzgiIHJ4PSI2NCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOGI2Y2U4IiBzdHJva2Utd2lkdGg9IjMiIG9wYWNpdHk9Ii45Ii8+PC9zdmc+";
    const base = astro.querySelector("img");
    if (base) {
      base.src = STAND;
      base.setAttribute("draggable", "false");
      window.__astroPoses = { stand: STAND, float: FLOAT, visor: VISOR };
      const open = document.createElement("img");
      open.src = VISOR;
      open.alt = "";
      open.setAttribute("aria-hidden", "true");
      open.setAttribute("draggable", "false");
      open.style.position = "absolute";
      open.style.inset = "0";
      open.style.width = "100%";
      open.style.height = "100%";
      open.style.objectFit = "contain";
      open.style.opacity = "0";
      open.style.transition = "opacity .45s ease";
      open.style.pointerEvents = "none";
      base.parentNode.appendChild(open);

      const heroBox = document.querySelector(".hero");
      let flying = false;
      let swapTimer = null;
      let lastY = window.scrollY;
      window.addEventListener("scroll", () => {
        const y = window.scrollY;
        const h = heroBox ? heroBox.clientHeight : window.innerHeight;
        open.style.opacity = Math.max(0, Math.min(1, y / (h * 0.55))).toFixed(3);
        const v = Math.abs(y - lastY);
        lastY = y;
        if (v > 3 && !flying) { flying = true; base.src = FLOAT; open.style.opacity = "0"; }
        clearTimeout(swapTimer);
        swapTimer = setTimeout(() => { if (flying) { flying = false; base.src = STAND; } }, 420);
      }, { passive: true });
    }
  }

  /* ---------------- projects as planets ---------------- */
  (function planets() {
    const grid = document.querySelector(".work .work__grid");
    if (!grid) return;
    const cards = [].slice.call(grid.querySelectorAll(".project"));
    if (!cards.length) return;
    const PALETTE = [
      { hi: "#fff3e0", mid: "#f4b860", lo: "#845f2e", size: 108, tilt: -20, squash: 0.28, band: [2, 7, 9], bo: 0.55,
        moons: [{ s: 11, x: 78, y: 20 }] },
      { hi: "#ffd9a0", mid: "#edbe81", lo: "#5d4322", size: 84, tilt: -8, squash: 0.36, band: [3, 11, 13], bo: 0.42,
        moons: [] },
      { hi: "#f4c890", mid: "#f2c78f", lo: "#6e4f26", size: 96, tilt: 13, squash: 0.26, band: [2, 5, 7], bo: 0.62,
        moons: [{ s: 9, x: 14, y: 72 }, { s: 6, x: 84, y: 34 }] },
      { hi: "#fff3e0", mid: "#f7c98a", lo: "#a06a1f", size: 78, tilt: -26, squash: 0.4, band: [2, 9, 11], bo: 0.38,
        moons: [] },
      { hi: "#f4c890", mid: "#e5b577", lo: "#3a2410", size: 100, tilt: 6, squash: 0.3, band: [4, 13, 16], bo: 0.5,
        moons: [{ s: 10, x: 18, y: 24 }] },
      { hi: "#f4c890", mid: "#edc48f", lo: "#76562c", size: 90, tilt: -14, squash: 0.32, band: [2, 6, 8], bo: 0.58,
        moons: [] }
    ];
    const data = cards.map(function (card, i) {
      const link = card.querySelector(".project__link");
      const img = card.querySelector(".project__media img");
      const tags = [].slice.call(card.querySelectorAll(".project__body .tags li")).map(function (t) { return t.textContent.trim(); });
      const h = card.querySelector(".project__body h3");
      const para = card.querySelector(".project__body p");
      return {
        name: h ? h.textContent.trim() : "Project " + (i + 1),
        desc: para ? para.textContent.replace(/\s+/g, " ").trim() : "",
        tags: tags,
        href: link ? link.getAttribute("href") : "#",
        img: img ? img.getAttribute("src") : "",
        alt: img ? (img.getAttribute("alt") || "") : ""
      };
    });
    const stage = document.createElement("div");
    stage.className = "planets-stage";
    const row = document.createElement("div");
    row.className = "planets";
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", "Projects, each shown as a planet");
    const panel = document.createElement("div");
    panel.className = "planet-panel";
    panel.setAttribute("aria-live", "polite");
    const shot = document.createElement("img");
    shot.className = "planet-panel__shot";
    const body = document.createElement("div");
    body.className = "planet-panel__body";
    const h3 = document.createElement("h3");
    const para = document.createElement("p");
    const ul = document.createElement("ul");
    ul.className = "planet-panel__tags";
    const cta = document.createElement("a");
    cta.className = "planet-panel__cta";
    cta.target = "_blank";
    cta.rel = "noopener";
    cta.innerHTML = 'Open live site <i aria-hidden="true">\u2197</i>';
    body.appendChild(h3); body.appendChild(para); body.appendChild(ul); body.appendChild(cta);
    panel.appendChild(shot); panel.appendChild(body);
    let active = -1;
    const buttons = [];
    const show = function (i) {
      if (i === active || !data[i]) return;
      active = i;
      const d = data[i];
      panel.classList.add("is-swapping");
      setTimeout(function () {
        shot.src = d.img;
        shot.alt = d.alt;
        h3.textContent = d.name;
        para.textContent = d.desc;
        ul.textContent = "";
        while (ul.firstChild) ul.removeChild(ul.firstChild);
        d.tags.forEach(function (t) { const li = document.createElement("li"); li.textContent = t; ul.appendChild(li); });
        cta.href = d.href;
        cta.setAttribute("aria-label", "Open " + d.name + " live site in a new tab");
        panel.classList.remove("is-swapping");
      }, 140);
      buttons.forEach(function (b, k) {
        b.classList.toggle("is-active", k === i);
        b.setAttribute("aria-pressed", k === i ? "true" : "false");
      });
    };
    data.forEach(function (d, i) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "planet";
      b.setAttribute("aria-pressed", "false");
      const pal = PALETTE[i % PALETTE.length];
      b.style.setProperty("--p-hi", pal.hi);
      b.style.setProperty("--p-mid", pal.mid);
      b.style.setProperty("--p-lo", pal.lo);
      b.style.setProperty("--p-size", pal.size + "px");
      b.style.setProperty("--p-tilt", pal.tilt + "deg");
      b.style.setProperty("--p-squash", String(pal.squash));
      b.style.setProperty("--p-ba", pal.band[0] + "px");
      b.style.setProperty("--p-bb", pal.band[1] + "px");
      b.style.setProperty("--p-bc", pal.band[2] + "px");
      b.style.setProperty("--p-bo", String(pal.bo));
      const ball = document.createElement("span");
      ball.className = "planet__ball";
      ball.setAttribute("aria-hidden", "true");
      pal.moons.forEach(function (m, mi) {
        const mo = document.createElement("span");
        mo.className = "planet__moon";
        mo.style.setProperty("--m", m.s + "px");
        mo.style.left = m.x + "%";
        mo.style.top = m.y + "%";
        mo.style.animationDelay = (-2.6 * (mi + 1)) + "s";
        ball.appendChild(mo);
      });
      const name = document.createElement("span");
      name.className = "planet__name";
      name.textContent = d.name;
      b.appendChild(ball); b.appendChild(name);
      b.addEventListener("click", function () { show(i); });
      b.addEventListener("focus", function () { show(i); });
      b.addEventListener("mouseenter", function () { show(i); });
      b.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); buttons[(i + 1) % buttons.length].focus(); }
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); buttons[(i - 1 + buttons.length) % buttons.length].focus(); }
      });
      row.appendChild(b);
      buttons.push(b);
    });
    stage.appendChild(row);
    stage.appendChild(panel);
    grid.parentNode.insertBefore(stage, grid);
    grid.setAttribute("hidden", "");
    grid.setAttribute("aria-hidden", "true");
    grid.style.display = "none";
    show(0);
  })();

  /* ---------------- travel meter under the nav ---------------- */
  (function travelMeter() {
    const bar = document.createElement("div");
    bar.className = "navprogress";
    bar.setAttribute("aria-hidden", "true");
    const fill = document.createElement("i");
    bar.appendChild(fill);
    document.body.appendChild(bar);
    let raf = null;
    const paint = function () {
      raf = null;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      fill.style.width = (p * 100).toFixed(2) + "%";
    };
    const kick = function () { if (!raf) raf = requestAnimationFrame(paint); };
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    paint();
  })();

  /* ---------------- the nav that contracts to the logo ---------------- */
  (function compactNav() {
    const nav = document.getElementById("nav");
    if (!nav) return;
    let last = window.scrollY, raf = null;
    const paint = function () {
      raf = null;
      const y = window.scrollY;
      const goingDown = y > last;
      last = y;
      if (y < 120) nav.classList.remove("is-compact");
      else if (goingDown && y > 200) nav.classList.add("is-compact");
      else if (!goingDown) nav.classList.remove("is-compact");
    };
    const kick = function () { if (!raf) raf = requestAnimationFrame(paint); };
    window.addEventListener("scroll", kick, { passive: true });
    nav.addEventListener("focusin", function () { nav.classList.remove("is-compact"); });
    paint();
  })();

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
  /* ---------------- one discovery per section ---------------- */
  (function sectionDiscoveries() {
    if (reduce) return;
    const ART = {
      comet: '<svg viewBox="0 0 200 130"><defs><linearGradient id="dc1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4b860" stop-opacity="0"/><stop offset=".6" stop-color="#f4b860" stop-opacity=".55"/><stop offset="1" stop-color="#fff3e0"/></linearGradient></defs><path d="M12 112 L142 46" stroke="url(#dc1)" stroke-width="2.4" stroke-linecap="round"/><path d="M44 124 L156 70" stroke="url(#dc1)" stroke-width="1.1" stroke-linecap="round" opacity=".5"/><circle cx="148" cy="43" r="17" fill="#f4b860" opacity=".15"/><circle cx="148" cy="43" r="7.5" fill="#fff3e0"/></svg>',
      nebula: '<svg viewBox="0 0 220 170"><defs><radialGradient id="dn1"><stop offset="0" stop-color="#f4c890" stop-opacity=".5"/><stop offset=".5" stop-color="#c8811f" stop-opacity=".17"/><stop offset="1" stop-color="#c8811f" stop-opacity="0"/></radialGradient></defs><ellipse cx="110" cy="85" rx="104" ry="70" fill="url(#dn1)"/><circle cx="80" cy="64" r="2" fill="#fff"/><circle cx="128" cy="94" r="1.4" fill="#fff" opacity=".8"/><circle cx="112" cy="52" r="1.1" fill="#fff" opacity=".65"/><circle cx="94" cy="112" r="1.2" fill="#ffe9c2" opacity=".7"/><circle cx="146" cy="64" r="1" fill="#fff" opacity=".5"/></svg>',
      moon: '<svg viewBox="0 0 170 170"><ellipse cx="85" cy="96" rx="72" ry="27" fill="none" stroke="#f4b860" stroke-opacity=".22" stroke-width="1" transform="rotate(-16 85 96)"/><circle cx="78" cy="82" r="40" fill="#ffeccd" opacity=".95"/><circle cx="94" cy="70" r="38" fill="#2e2314" opacity=".92"/><circle cx="132" cy="52" r="2.6" fill="#ffc773" opacity=".9"/></svg>',
      ringed: '<svg viewBox="0 0 190 150"><ellipse cx="95" cy="78" rx="74" ry="19" fill="none" stroke="#f4b860" stroke-opacity=".45" stroke-width="1.4" transform="rotate(-13 95 78)"/><circle cx="95" cy="74" r="33" fill="#c8811f" opacity=".5"/><circle cx="95" cy="74" r="33" fill="none" stroke="#ffe9c2" stroke-opacity=".28" stroke-width="1"/><path d="M22 96a74 19 0 0 1 74-30" fill="none" stroke="#ffe9c2" stroke-opacity=".3" stroke-width="1.4" transform="rotate(-13 95 78)"/></svg>',
      signal: '<svg viewBox="0 0 170 170"><circle cx="34" cy="136" r="4.5" fill="#ffc773"/><path d="M34 106a30 30 0 0 1 30 30" fill="none" stroke="#f4b860" stroke-opacity=".55" stroke-width="1.8" stroke-linecap="round"/><path d="M34 82a54 54 0 0 1 54 54" fill="none" stroke="#f4b860" stroke-opacity=".34" stroke-width="1.8" stroke-linecap="round"/><path d="M34 58a78 78 0 0 1 78 78" fill="none" stroke="#f4b860" stroke-opacity=".2" stroke-width="1.8" stroke-linecap="round"/></svg>'
    };
    const PLAN = [
      ['#about', 'comet', 186, '3%', '6%'],
      ['#stack', 'nebula', 226, '1%', '9%'],
      ['#work', 'moon', 168, '5%', '4%'],
      ['#experience', 'ringed', 186, '6%', '8%'],
      ['#contact', 'signal', 158, '8%', '10%']
    ];
    PLAN.forEach(function (row) {
      const host = document.querySelector(row[0]);
      if (!host) return;
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      const disc = document.createElement('div');
      disc.className = 'disc';
      disc.setAttribute('aria-hidden', 'true');
      disc.style.width = row[2] + 'px';
      disc.style.right = row[3];
      disc.style.top = row[4];
      disc.innerHTML = '<span class="disc__in">' + ART[row[1]] + '</span>';
      host.appendChild(disc);
      if (!('IntersectionObserver' in window)) { disc.classList.add('disc-on'); return; }
      const io = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) {
          if (en.isIntersecting) { disc.classList.add('disc-on'); io.disconnect(); }
        });
      }, { threshold: 0.12 });
      io.observe(host);
    });
  })();

})();

/* ---------------- one bar that shrinks with the scroll, logo stays put ---------------- */
(() => {
  const nav = document.getElementById("nav");
  if (!nav) return;
  let inner = nav.querySelector(".nav__inner");
  if (!inner) {
    inner = document.createElement("div");
    inner.className = "nav__inner";
    while (nav.firstChild) inner.appendChild(nav.firstChild);
    nav.appendChild(inner);
  }
  const logo = nav.querySelector(".nav__logo");
  const wide = window.matchMedia("(min-width: 721px)");
  const SPAN = 260;
  let pinned = false;
  let raf = 0;

  const progress = () => {
    const y = window.scrollY || window.pageYOffset || 0;
    if (!wide.matches) return 0;
    return Math.min(1, Math.max(0, y / SPAN));
  };

  const paint = () => {
    raf = 0;
    const p = pinned ? 0 : progress();
    nav.style.setProperty("--navp", p.toFixed(4));
    nav.classList.toggle("is-scrolled", (window.scrollY || 0) > 24);
    nav.classList.toggle("is-tight", p > 0.5);
    nav.classList.toggle("is-pinned", pinned);
  };

  const onScroll = () => {
    if (pinned) pinned = false;
    if (!raf) raf = requestAnimationFrame(paint);
  };

  const expandHere = (e) => {
    if (!wide.matches) return;
    if (progress() < 0.3) return;
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    pinned = true;
    nav.classList.remove("is-tight");
    nav.classList.add("is-pinned");
    nav.style.setProperty("--navp", "0");
  };

  logo && logo.addEventListener("click", expandHere, true);
  nav.addEventListener("click", (e) => {
    if (e.target.closest(".nav__links") || e.target.closest(".btn")) return;
    if (progress() >= 0.3) expandHere(e);
  });

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", paint, { passive: true });
  wide.addEventListener("change", () => {
    pinned = false;
    paint();
  });
  paint();
})();

/* ---------------- projects: a stage that keeps up as the list grows ---------------- */
(() => {
  const work = document.getElementById("work");
  if (!work) return;
  const stage = work.querySelector(".planets-stage");
  const planets = stage ? Array.from(stage.querySelectorAll(".planet")) : [];
  const cards = Array.from(work.querySelectorAll(".project"));
  if (!planets.length || !cards.length) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clean = (s) => (s || "").replace(/\s+/g, " ").trim();

  const data = planets.map((p, i) => {
    const name = clean((p.querySelector(".planet__name") || {}).textContent);
    const card =
      cards.find((c) => clean((c.querySelector("h3") || {}).textContent).toLowerCase() === name.toLowerCase()) ||
      cards[i];
    const img = card && card.querySelector("img");
    const link = card && card.querySelector("a[href]");
    const desc = card && (card.querySelector(".project__body p") || card.querySelector("p"));
    const tags = card ? Array.from(card.querySelectorAll(".tags li")).map((li) => clean(li.textContent)) : [];
    return {
      name: name || "Project",
      img: img ? img.getAttribute("src") : "",
      href: link ? link.href : "",
      desc: clean(desc ? desc.textContent : ""),
      tags: Array.from(new Set(tags.filter(Boolean))).slice(0, 4),
    };
  });

  work.classList.add("work--stage");

  const box = document.createElement("div");
  box.className = "pstage";
  box.innerHTML =
    '<div class="pstage__shot"><img alt="" /></div>' +
    '<div class="pstage__meta">' +
    '<p class="pstage__label">Selected work</p>' +
    '<h3 class="pstage__name"></h3>' +
    '<p class="pstage__desc"></p>' +
    '<ul class="pstage__tags"></ul>' +
    '<a class="pstage__visit" target="_blank" rel="noopener"><span>Visit site</span><i>&rarr;</i></a>' +
    '<p class="pstage__count"></p>' +
    "</div>";
  stage.parentNode.insertBefore(box, stage);

  const wrap = document.createElement("div");
  wrap.className = "pstage__railwrap";
  const prev = document.createElement("button");
  prev.type = "button";
  prev.className = "pstage__arrow pstage__arrow--prev";
  prev.setAttribute("aria-label", "Previous projects");
  prev.textContent = "\u2190";
  const next = document.createElement("button");
  next.type = "button";
  next.className = "pstage__arrow pstage__arrow--next";
  next.setAttribute("aria-label", "More projects");
  next.textContent = "\u2192";
  stage.parentNode.insertBefore(wrap, stage);
  wrap.appendChild(prev);
  wrap.appendChild(stage);
  wrap.appendChild(next);

  const imgEl = box.querySelector(".pstage__shot img");
  const nameEl = box.querySelector(".pstage__name");
  const descEl = box.querySelector(".pstage__desc");
  const tagsEl = box.querySelector(".pstage__tags");
  const visitEl = box.querySelector(".pstage__visit");
  const countEl = box.querySelector(".pstage__count");
  const rail = stage.querySelector(".planets") || stage;

  const pad = (n) => (n < 10 ? "0" + n : String(n));

  const select = (i) => {
    const d = data[i];
    if (!d) return;
    nameEl.textContent = d.name;
    descEl.textContent = d.desc;
    tagsEl.innerHTML = d.tags.map((t) => "<li>" + t + "</li>").join("");
    if (d.img) {
      imgEl.src = d.img;
      imgEl.style.display = "block";
    } else {
      imgEl.removeAttribute("src");
      imgEl.style.display = "none";
    }
    visitEl.href = d.href || "#";
    visitEl.style.display = d.href ? "inline-flex" : "none";
    countEl.textContent = pad(i + 1) + " / " + pad(data.length);
    planets.forEach((p, j) => {
      const on = j === i;
      p.classList.toggle("is-active", on);
      p.setAttribute("aria-pressed", String(on));
    });
    const tile = planets[i];
    if (tile && rail.scrollTo) {
      const target = tile.offsetLeft - (rail.clientWidth - tile.offsetWidth) / 2;
      rail.scrollTo({ left: Math.max(0, target), behavior: reduce ? "auto" : "smooth" });
    }
  };

  stage.addEventListener(
    "click",
    (e) => {
      const p = e.target.closest(".planet");
      if (!p) return;
      e.preventDefault();
      e.stopPropagation();
      select(planets.indexOf(p));
    },
    true
  );

  const step = () => Math.max(200, Math.round(rail.clientWidth * 0.7));
  prev.addEventListener("click", () => rail.scrollBy({ left: -step(), behavior: reduce ? "auto" : "smooth" }));
  next.addEventListener("click", () => rail.scrollBy({ left: step(), behavior: reduce ? "auto" : "smooth" }));

  rail.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const cur = planets.findIndex((p) => p.classList.contains("is-active"));
    const nxt = Math.min(data.length - 1, Math.max(0, cur + (e.key === "ArrowRight" ? 1 : -1)));
    select(nxt);
    planets[nxt].focus({ preventScroll: true });
    e.preventDefault();
  });

  select(planets.findIndex((p) => p.classList.contains("is-active")) || 0);
})();

/* ---------------- one carved plate per section, plus a calm staggered reveal ---------------- */
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const sky =
    '<defs>' +
    '<linearGradient id="rlSky" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#0b0805"/><stop offset="0.5" stop-color="#221809"/><stop offset="1" stop-color="#3a2a16"/></linearGradient>' +
    '<radialGradient id="rlSun"><stop offset="0" stop-color="#ffe9c2"/><stop offset="0.5" stop-color="#f4b860" stop-opacity="0.85"/><stop offset="1" stop-color="#f4b860" stop-opacity="0"/></radialGradient>' +
    "</defs>";

  const stars = Array.from({ length: 26 }, (_, i) => {
    const x = 30 + ((i * 137) % 1140);
    const y = 14 + ((i * 53) % 92);
    const r = 1 + (i % 3) * 0.5;
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>';
  }).join("");

  const columns = Array.from({ length: 9 }, (_, i) => {
    const x = 40 + i * 130;
    return (
      '<g transform="translate(' + x + ',0)">' +
      '<rect x="0" y="58" width="34" height="92" fill="#f4b860" fill-opacity="0.13"/>' +
      '<path d="M-6 58 L40 58 L34 46 L0 46 Z" fill="#f4b860" fill-opacity="0.26"/>' +
      '<rect x="-2" y="44" width="38" height="4" fill="#f4b860" fill-opacity="0.3"/>' +
      '<rect x="6" y="76" width="22" height="2" fill="#f6f1e7" fill-opacity="0.18"/>' +
      '<rect x="6" y="90" width="14" height="2" fill="#f6f1e7" fill-opacity="0.16"/>' +
      '<rect x="6" y="104" width="18" height="2" fill="#f6f1e7" fill-opacity="0.14"/>' +
      "</g>"
    );
  }).join("");

  const art = {
    about:
      '<svg viewBox="0 0 1200 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      sky +
      '<rect width="1200" height="180" fill="url(#rlSky)"/>' +
      '<circle class="rl-sun" cx="900" cy="152" r="70" fill="url(#rlSun)"/>' +
      '<g class="rl-stars" fill="#f6f1e7">' + stars + "</g>" +
      '<path d="M0 150 C 180 116 300 128 430 150 C 560 172 700 136 860 146 C 980 154 1100 138 1200 150 L1200 180 L0 180 Z" fill="#150f08"/>' +
      '<path d="M0 162 C 220 142 360 156 520 166 C 700 176 900 158 1200 168 L1200 180 L0 180 Z" fill="#0d0a06"/>' +
      "</svg>",
    experience:
      '<svg viewBox="0 0 1200 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<rect width="1200" height="180" fill="#0e0a06"/>' +
      '<g stroke="#f4b860" stroke-opacity="0.28" fill="none"><path d="M0 40 H1200"/><path d="M0 152 H1200"/></g>' +
      columns +
      '<rect y="150" width="1200" height="30" fill="#0d0a06"/>' +
      "</svg>",
    contact:
      '<svg viewBox="0 0 1200 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      sky +
      '<rect width="1200" height="180" fill="#0b0805"/>' +
      '<circle class="rl-sun" cx="330" cy="140" r="86" fill="url(#rlSun)"/>' +
      '<path d="M110 160 L330 34 L550 160 Z" fill="#2a1f12"/>' +
      '<path d="M330 34 L550 160 L392 160 Z" fill="#0d0a06" fill-opacity="0.55"/>' +
      '<path d="M600 160 L730 78 L860 160 Z" fill="#221a10"/>' +
      '<path d="M730 78 L860 160 L784 160 Z" fill="#0d0a06" fill-opacity="0.5"/>' +
      '<path d="M900 160 L1000 108 L1100 160 Z" fill="#1a140c"/>' +
      '<rect y="158" width="1200" height="22" fill="#0d0a06"/>' +
      "</svg>",
  };

  const place = (sec, key, before) => {
    if (!sec || sec.querySelector(".relief")) return;
    const fig = document.createElement("figure");
    fig.className = "relief relief--" + key;
    fig.innerHTML = art[key];
    if (before && before.parentNode) before.parentNode.insertBefore(fig, before);
    else sec.appendChild(fig);
  };

  const about = document.getElementById("about");
  const exp = document.getElementById("experience");
  const contact = document.getElementById("contact");
  if (about) place(about, "about", about.querySelector(".section__head") ? about.querySelector(".section__head").nextSibling : null);
  if (exp) place(exp, "experience", exp.querySelector(".section__head") ? exp.querySelector(".section__head").nextSibling : null);
  if (contact) place(contact, "contact", null);

  /* stagger: heading, then copy, then content */
  const targets = [];
  document.querySelectorAll("section").forEach((sec) => {
    const head = sec.querySelector(":scope > .section__head");
    const headKids = head ? Array.from(head.children) : [];
    headKids.forEach((el, i) => {
      if (!el.hasAttribute("data-reveal")) el.setAttribute("data-reveal", "");
      el.style.setProperty("--d", i * 70 + "ms");
      targets.push(el);
    });
    Array.from(sec.children).forEach((el, i) => {
      if (el === head || el.tagName === "FIGURE") return;
      if (el.hasAttribute("data-reveal") && targets.indexOf(el) > -1) return;
      el.setAttribute("data-reveal", "");
      el.style.setProperty("--d", 140 + i * 90 + "ms");
      targets.push(el);
    });
  });

  const pending = targets.filter((el) => !el.classList.contains("is-in"));
  if (reduce) {
    pending.forEach((el) => el.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        io.unobserve(en.target);
      });
    },
    { threshold: 0, rootMargin: "0px 0px -6% 0px" }
  );
  pending.forEach((el) => io.observe(el));
  setTimeout(() => {
    pending.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("is-in");
    });
  }, 2200);
})();

