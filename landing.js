/* ============================================================
   Guide/x — Landing page interactions
   ============================================================ */
(function () {
  "use strict";

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SVGNS = "http://www.w3.org/2000/svg";

  /* ----------------------------------------------------------
     1. REVEAL on scroll
     ---------------------------------------------------------- */
  (function reveal() {
    const els = $$(".reveal");
    if (reduceMotion) { els.forEach((el) => el.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });
    els.forEach((el) => io.observe(el));
    // hero is above the fold — reveal immediately so it never sits blank
    requestAnimationFrame(() => $$(".hero .reveal").forEach((el) => el.classList.add("in")));
  })();

  /* ----------------------------------------------------------
     1a. HERO chat intro — a question types itself, then the
         answer (the real copy) appears
     ---------------------------------------------------------- */
  (function heroChat() {
    const ask = $("#heroAsk");
    const answer = $("#heroAnswer");
    const textEl = $("#askText");
    if (!answer) return;
    const send = ask ? $(".askbox__send", ask) : null;
    const thinking = $("#heroThinking");
    const Q = "what's guide/x?";

    function reveal() {
      if (thinking) thinking.classList.remove("show");
      answer.classList.add("is-in");
    }
    function think() {
      if (ask) ask.classList.add("is-sent");      // chatbox fades
      answer.classList.add("show-prompt");         // >_ appears…
      if (thinking) thinking.classList.add("show"); // …with the … beside it
      setTimeout(reveal, 300);                      // then, quickly, the copy
    }

    if (!ask || !textEl || reduceMotion) {
      if (textEl) textEl.textContent = Q;
      reveal();
      return;
    }

    let i = 0;
    function type() {
      if (i < Q.length) {
        const ch = Q[i++];
        const s = document.createElement("span");
        s.className = "ch";
        s.textContent = ch === " " ? " " : ch;
        textEl.appendChild(s);
        const d = ch === " " ? 46 : 16 + (i * 13 % 20);   // quicker typing
        setTimeout(type, d);
      } else {
        if (send) send.classList.add("is-ready");
        setTimeout(think, 110);                            // >_ + "…" then the copy
      }
    }
    setTimeout(type, 140);
  })();

  /* ----------------------------------------------------------
     1b. SECTION NAV — vertical dotted scroll-spy (from explore)
     ---------------------------------------------------------- */
  (function snav() {
    const nav = $(".lp-snav");
    const items = $$(".lp-snav__i");
    const fill = $("#snavFill");
    if (!nav || !items.length) return;
    const map = {};
    const sections = [];

    function setActive(it) {
      items.forEach((x) => x.classList.remove("is-active"));
      it.classList.add("is-active");
      if (fill) {
        const navTop = nav.getBoundingClientRect().top;
        const c = (el) => { const r = el.querySelector(".lp-snav__dot").getBoundingClientRect(); return r.top + r.height / 2 - navTop; };
        const top0 = c(items[0]);
        fill.style.top = top0 + "px";
        fill.style.height = Math.max(0, c(it) - top0) + "px";
      }
    }

    items.forEach((it) => {
      const id = it.getAttribute("href").slice(1);
      const sec = document.getElementById(id);
      if (sec) { map[id] = it; sections.push(sec); }
      it.addEventListener("click", (e) => {
        e.preventDefault();
        if (id === "hero") { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting && map[e.target.id]) setActive(map[e.target.id]); });
    }, { rootMargin: "-45% 0px -45% 0px", threshold: 0 });
    sections.forEach((s) => spy.observe(s));

    requestAnimationFrame(() => setActive(items[0]));
    window.addEventListener("resize", () => {
      const cur = items.find((x) => x.classList.contains("is-active")) || items[0];
      setActive(cur);
    });
  })();

  /* ----------------------------------------------------------
     2. NAV scroll state
     ---------------------------------------------------------- */
  (function navState() {
    const nav = $("#nav");
    if (!nav) return;
    const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  })();

  /* ----------------------------------------------------------
     3. GRID REVEAL — grey graph-paper grid that forms near the
        cursor and fades, echoing the explore/home feel
     ---------------------------------------------------------- */
  (function gridReveal() {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (reduceMotion || !finePointer) return;
    const layer = $("#lpWaves");
    if (!layer) return;

    const navEl = $("#nav");
    const navH = navEl ? navEl.offsetHeight : 72;
    const CELL = 42, N = 3, SPAN = CELL * N;   // homepage lattice

    function line(g, x1, y1, x2, y2, op, delay) {
      const ln = document.createElementNS(SVGNS, "line");
      ln.setAttribute("x1", x1); ln.setAttribute("y1", y1);
      ln.setAttribute("x2", x2); ln.setAttribute("y2", y2);
      ln.setAttribute("class", "gline");
      ln.setAttribute("stroke-opacity", op.toFixed(2));
      ln.style.animationDelay = delay.toFixed(2) + "s";
      g.appendChild(ln);
    }
    function spawnGrid(cx, cy) {
      // snap to a global lattice so successive patches line up
      const x0 = Math.round((cx - SPAN / 2) / CELL) * CELL;
      const y0 = Math.round((cy - SPAN / 2) / CELL) * CELL;
      const g = document.createElementNS(SVGNS, "g");
      // inner lines only — reads like a tic-tac-toe board, never solid cells
      for (let i = 1; i < N; i++) {
        const delay = (i - 1) * 0.07;
        line(g, x0 + i * CELL, y0, x0 + i * CELL, y0 + SPAN, 0.28, delay);  // vertical
        line(g, x0, y0 + i * CELL, x0 + SPAN, y0 + i * CELL, 0.28, delay);  // horizontal
      }
      layer.appendChild(g);
      setTimeout(() => g.remove(), 850);
    }
    let lastKey = "";
    window.addEventListener("pointermove", (e) => {
      if (e.clientY < navH + 6) return;        // never under the navbar
      const x0 = Math.round((e.clientX - SPAN / 2) / CELL) * CELL;
      const y0 = Math.round((e.clientY - SPAN / 2) / CELL) * CELL;
      const key = x0 + ":" + y0;
      if (key === lastKey) return;
      lastKey = key;
      spawnGrid(e.clientX, e.clientY);
    }, { passive: true });
  })();

  /* ----------------------------------------------------------
     4. VIDEO placeholders — when real <video> clips are dropped
        in, the play button auto-plays them. Until then it just
        scrolls focus to the frame.
     ---------------------------------------------------------- */
  (function videoPlay() {
    $$(".demo__play").forEach((btn) => {
      btn.addEventListener("click", () => {
        const screen = btn.closest(".demo__screen");
        const video = screen && screen.querySelector("video");
        if (video) {
          screen.querySelectorAll(".demo__ph, .demo__wire").forEach((el) => (el.style.display = "none"));
          video.controls = true;
          video.muted = false;
          video.play();
        }
      });
    });
  })();

  /* ----------------------------------------------------------
     5. HERO 3D ISO MODEL — cycle / hover / parallax tilt
     ---------------------------------------------------------- */
  (function isoModel() {
    const model = $("#isoModel");
    const stage = $("#isoStage");
    if (!model || !stage) return;

    // floors live in the model; the captions now span the hero — grab both
    const heroSec = $("#hero") || document;
    const feats = $$("[data-feat]", heroSec);
    const N = 3;
    let active = -1;

    function setActive(f) {
      active = ((f % N) + N) % N;
      feats.forEach((el) => el.classList.toggle("is-active", +el.dataset.feat === active));
    }
    function clearActive() {            // back to neutral — no plane emphasised
      active = -1;
      feats.forEach((el) => el.classList.remove("is-active"));
    }
    const iso   = $(".iso", model);
    const focusOn  = () => { if (iso) iso.classList.add("is-focus"); };
    const focusOff = () => { if (iso) iso.classList.remove("is-focus"); };
    let locked = null;   // a clicked card pins its plane until clicked again

    // cards below the model AND the planes themselves drive the highlight.
    // card hover = full focus (dim the others); plane hover = just light up its
    // card (no dimming, so it never fights the mouse-rotation); any click locks.
    function attach(el, isCard) {
      const f = +el.dataset.feat;
      const enter = () => { setActive(f); if (isCard) focusOn(); };
      const leave = () => {
        if (locked !== null) { setActive(locked); }
        else { clearActive(); focusOff(); }
      };
      el.addEventListener("mouseenter", enter);
      el.addEventListener("focus",      enter);
      el.addEventListener("mouseleave", leave);
      el.addEventListener("blur",       leave);
      el.addEventListener("click", () => {
        if (locked === f) { locked = null; enter(); focusOff(); }   // unlock
        else { locked = f; setActive(f); focusOn(); }               // lock + full focus
      });
    }
    $$(".cap[data-feat]", heroSec).forEach((el) => attach(el, true));
    $$(".layer[data-feat]", model).forEach((el) => attach(el, false));

    /* rotate by following the mouse across the model (eased) */
    const isoEl = $(".iso", model);
    if (!reduceMotion && isoEl) {
      const BX = 50, BZ = -44;          // resting iso angle
      // horizontal swing kept close to the vertical swing so neither axis
      // travels much further than the other — wide Z made the turn lag + go edge-on.
      const SPAN_Z = 16, SPAN_X = 14;   // how far it swings (turn / tilt)
      let rotX = BX, rotZ = BZ, tX = BX, tZ = BZ;

      model.addEventListener("pointermove", (e) => {
        const r = isoEl.getBoundingClientRect();
        const px = (e.clientX - (r.left + r.width / 2))  / (r.width / 2);   // -1 … 1
        const py = (e.clientY - (r.top  + r.height / 2)) / (r.height / 2);
        const cx = Math.max(-1, Math.min(1, px));
        const cy = Math.max(-1, Math.min(1, py));
        tZ = BZ + cx * SPAN_Z;          // slide right → turns right
        tX = Math.max(30, Math.min(66, BX - cy * SPAN_X));
      }, { passive: true });
      model.addEventListener("pointerleave", () => { tZ = BZ; tX = BX; });

      (function loop() {
        // snappier follow so the turn tracks the cursor instead of trailing it
        rotX += (tX - rotX) * 0.16;
        rotZ += (tZ - rotZ) * 0.16;
        stage.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg)`;
        requestAnimationFrame(loop);
      })();
    }

    clearActive();   // start neutral — emphasis only on card hover/click
  })();

  /* ----------------------------------------------------------
     5a2. INITIAL ASSESSMENT (floor 3) — the prompt types itself,
          then the light fire-assessment sketch draws in, loops
     ---------------------------------------------------------- */
  (function apzAssess() {
    const apz  = $(".apz");
    const type = apz && $(".apz__type", apz);
    if (!apz || !type) return;
    const TEXT = "Give an initial assessment";
    if (reduceMotion) { type.textContent = TEXT; apz.classList.add("is-drawn"); return; }
    let i = 0;
    function typeStep() {
      type.textContent = TEXT.slice(0, i);
      if (i < TEXT.length) { i++; setTimeout(typeStep, i === 1 ? 110 : 14 + (i * 9 % 18)); }
      else { apz.classList.add("is-drawn"); setTimeout(reset, 2000); }   // hold the drawn sketch
    }
    function reset() {
      apz.classList.remove("is-drawn");                                  // quick clear
      setTimeout(() => { i = 0; type.textContent = ""; typeStep(); }, 360);
    }
    setTimeout(typeStep, 280);
  })();

  /* ----------------------------------------------------------
     5b. MATRIX GRID — cards form + titles "decode" on scroll-in
     ---------------------------------------------------------- */
  (function matrixGrid() {
    const grid = $("#mxgrid");
    if (!grid) return;
    if (reduceMotion) { grid.classList.add("in"); return; }
    const titles = $$(".mxcard__t", grid);
    const glyphs = "ABCDEFGHKLMNPRSTUVXZ#%&/\\<>*01";

    function decode(el, delay) {
      const text = el.getAttribute("data-text") || el.textContent;
      el.textContent = "";
      setTimeout(() => {
        let iter = 0;
        const id = setInterval(() => {
          el.textContent = text.split("").map((c, k) => {
            if (c === " ") return " ";
            return k < iter ? text[k] : glyphs[(Math.random() * glyphs.length) | 0];
          }).join("");
          if (iter >= text.length) { el.textContent = text; clearInterval(id); }
          iter += 0.5;
        }, 38);
      }, delay);
    }

    // decode the titles once, the first time the section scrolls into view
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          grid.classList.add("in");
          titles.forEach((t, idx) => decode(t, 220 + idx * 150));
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.25 });
    io.observe(grid);
  })();

  /* ----------------------------------------------------------
     6. HOW IT WORKS — circle carousel (ported from explore)
     ---------------------------------------------------------- */
  (function workbench() {
    const track = $("#wbTrack");
    if (!track) return;
    const stage = $("#wbStage");
    const circles = $$(".wb-circle", track);
    const dotsWrap = $("#wbDots");
    const n = circles.length;
    let active = 1;

    const dots = circles.map((_, i) => {
      const d = document.createElement("button");
      d.className = "wb-dot"; d.type = "button"; d.setAttribute("aria-label", "View " + (i + 1));
      d.addEventListener("click", () => setActive(i));
      dotsWrap.appendChild(d);
      return d;
    });

    const scaleFor = (ad) => ad === 0 ? 1 : ad === 1 ? 0.52 : ad === 2 ? 0.4 : 0.32;
    function layout() {
      const base = circles[0].offsetWidth || 360;
      const s = circles.map((_, i) => scaleFor(Math.abs(i - active)));
      const r = s.map((v) => (base / 2) * v);
      const gap = base * 0.05;
      const pos = new Array(n); pos[active] = 0;
      for (let i = active + 1; i < n; i++) pos[i] = pos[i - 1] + r[i - 1] + r[i] + gap;
      for (let i = active - 1; i >= 0; i--) pos[i] = pos[i + 1] - r[i + 1] - r[i] - gap;
      circles.forEach((c, i) => {
        const ad = Math.abs(i - active);
        c.style.setProperty("--x", pos[i].toFixed(1) + "px");
        c.style.setProperty("--s", s[i].toFixed(3));
        c.style.setProperty("--o", ad === 0 ? "1" : ad === 1 ? "0.8" : "0.5");
        c.style.zIndex = String(50 - ad);
        c.classList.toggle("is-active", i === active);
      });
      dots.forEach((d2, i) => d2.classList.toggle("is-on", i === active));
    }
    function setActive(i) { active = Math.max(0, Math.min(n - 1, i)); layout(); }

    // rotating orbit dots around each circle (the ring border is CSS)
    circles.forEach((c) => {
      c.insertAdjacentHTML("afterbegin",
        '<span class="wb-orbit"><span class="wb-sat"></span></span>' +
        '<span class="wb-orbit wb-orbit--2"><span class="wb-sat wb-sat--sm"></span></span>');
    });

    // hover only enlarges (CSS) — click changes the active circle
    circles.forEach((c, i) => {
      c.addEventListener("click", () => setActive(i));
    });

    let timer = null;
    const tick = () => { active = (active + 1) % n; layout(); };
    const start = () => { if (reduceMotion) return; stop(); timer = setInterval(tick, 4600); };
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
    stage.addEventListener("pointerenter", stop);
    stage.addEventListener("pointerleave", start);

    layout();
    start();
    let rt;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(layout, 120); });
  })();

  /* ----------------------------------------------------------
     7. REVIEWS wall — Next/Prev drops in fresh reviews
     ---------------------------------------------------------- */
  (function reviews() {
    const field = $("#reviewWall");
    if (!field) return;
    const quoteEl = $(".rcopy__quote", field);
    const nameEl  = $(".rcopy__name", field);
    const roleEl  = $(".rcopy__role", field);
    if (!quoteEl) return;

    /* ONE fixed grid: a staggered set of "+"s joined by thin grey lines */
    const xs = [9, 50, 91];           // vertical positions (% across)
    const ys = [11, 50, 89];          // horizontal positions (% down)
    const omit = new Set(["2,0", "0,2"]);          // the two "+"s to drop
    const has = (i, j) => i >= 0 && j >= 0 && i < xs.length && j < ys.length && !omit.has(i + "," + j);
    const crosses = [];
    (function buildGrid() {
      const rframe = field.querySelector(".rframe");
      if (!rframe) return;
      const layer = document.createElement("div");
      layer.className = "rgridlayer";
      const line = (x, y, w, h) => {
        const d = document.createElement("div");
        d.className = "gln";
        d.style.left = x + "%"; d.style.top = y + "%";
        d.style.width = w; d.style.height = h;
        layer.appendChild(d);
      };
      // connect every pair of adjacent "+"s that both exist
      for (let j = 0; j < ys.length; j++)
        for (let i = 0; i < xs.length; i++) {
          if (has(i, j) && has(i + 1, j)) line(xs[i], ys[j], (xs[i + 1] - xs[i]) + "%", "1px");
          if (has(i, j) && has(i, j + 1)) line(xs[i], ys[j], "1px", (ys[j + 1] - ys[j]) + "%");
        }
      // the "+" marks themselves
      ys.forEach((y, j) => xs.forEach((x, i) => {
        if (!has(i, j)) return;
        const c = document.createElement("div");
        c.className = "gx"; c.style.left = x + "%"; c.style.top = y + "%";
        c.dataset.i = i; c.dataset.j = j;
        layer.appendChild(c); crosses.push(c);
      }));
      rframe.insertBefore(layer, rframe.firstChild);
    })();
    // the two fully-formed cells the copy can sit in (top-left & bottom-right)
    const cells = [{ i: 0, j: 0 }, { i: 1, j: 1 }];

    // NOTE: placeholder sample reviews — replace with real, approved quotes.
    const data = [
      { meta: "Fire Engineer",          name: "James R.",  coord: "51.5072° N · 0.1276° W",
        quote: "It quotes the exact clause, not a summary — the wording holds up on review." },
      { meta: "Senior Fire Consultant", name: "Sara K.",   coord: "53.4808° N · 2.2426° W",
        quote: "Checks that used to eat a morning now take minutes, every answer tied to the figure." },
      { meta: "Principal Fire Engineer", name: "Daniel A.", coord: "55.9533° N · 3.1883° W",
        quote: "It only answers from the standards I tick. No invented guidance, no surprises." },
      { meta: "Fire Safety Associate",  name: "Priya N.",  coord: "52.4862° N · 1.8904° W",
        quote: "The first tool that actually understands a floor plan — it saved us a full day." },
      { meta: "Fire Engineer",          name: "Tom W.",    coord: "51.4545° N · 2.5879° W",
        quote: "Every citation is verbatim and re-checked. I stopped second-guessing the wording." },
      { meta: "Practice Director",      name: "Marcus B.", coord: "53.8008° N · 1.5491° W",
        quote: "Clients get an annotated strategy on day one — fewer rejects, faster sign-off." }
    ];
    const total = data.length;
    const pad = (n) => String(n).padStart(2, "0");
    const pageEl = $("#revPage");
    const box = $(".rbox", field);
    const crossAt = (i, j) => crosses.find((c) => +c.dataset.i === i && +c.dataset.j === j);

    let active = 0;   // which review
    let cell = 0;     // which grid cell is highlighted

    function render() {
      const d = data[active];
      quoteEl.textContent = "“" + d.quote + "”";
      if (nameEl)  nameEl.textContent  = d.name;
      if (roleEl)  roleEl.textContent  = d.meta;

      const c = cells[cell];
      // colour only the diagonal "+"s of the active cell (top-left & bottom-right)
      crosses.forEach((x) => x.classList.remove("is-hot"));
      [[c.i, c.j], [c.i + 1, c.j + 1]].forEach(([i, j]) => {
        const el = crossAt(i, j); if (el) el.classList.add("is-hot");
      });
      // draw the cell rectangle (corner-to-corner) + drop the copy inside it
      if (box) {
        box.style.left   = xs[c.i] + "%";
        box.style.top    = ys[c.j] + "%";
        box.style.width  = (xs[c.i + 1] - xs[c.i]) + "%";
        box.style.height = (ys[c.j + 1] - ys[c.j]) + "%";
      }
      if (pageEl) pageEl.innerHTML = "<b>" + pad(active + 1) + "</b> / " + pad(total);
    }

    // each step: the current review fades/drops out, then a NEW one rises in
    // at a different random cell (so it never feels like the same copy moving)
    let busy = false;
    const jump = (dir) => {
      if (busy) return;
      busy = true;
      active = (active + dir + total) % total;
      let n; do { n = Math.floor(Math.random() * cells.length); } while (n === cell && cells.length > 1);
      cell = n;
      if (box && !reduceMotion) {
        box.classList.add("is-leaving");
        setTimeout(() => { render(); box.classList.remove("is-leaving"); busy = false; }, 240);
      } else { render(); busy = false; }
    };
    $("#revNext").addEventListener("click", () => jump(1));
    $("#revPrev").addEventListener("click", () => jump(-1));
    render();
  })();

  /* ----------------------------------------------------------
     8. SIGN-UP stub (front-end only)
     ---------------------------------------------------------- */
  (function signup() {
    const form = $(".signup__form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const btn = $(".btn--primary", form);
        btn.textContent = "Account created ✓";
        btn.disabled = true;
        setTimeout(() => { btn.textContent = "Create account"; btn.disabled = false; form.reset(); }, 1600);
      });
    }
  })();

})();
