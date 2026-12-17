(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  try { if (sessionStorage.getItem("lite")) root.classList.add("lite"); } catch (e) {}
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  $("#year").textContent = new Date().getFullYear();

  /* run hero entrance after the boot intro (fx.js) finishes */
  let introDone = !document.documentElement.classList.contains("is-loading");
  const introQueue = [];
  const onIntro = (fn) => (introDone ? fn() : introQueue.push(fn));
  const finishIntro = () => {
    if (introDone) return;
    introDone = true;
    document.documentElement.classList.remove("is-loading");
    introQueue.splice(0).forEach((fn) => fn());
  };
  window.addEventListener("intro:done", finishIntro);
  setTimeout(finishIntro, 5200);

  /* ── tech marquee content ── */
  const icons = [
    ["python", "Python"], ["postgres", "PostgreSQL"], ["mysql", "MySQL"], ["sqlite", "SQLite"],
    ["sklearn", "scikit-learn"], ["laravel", "Laravel"], ["php", "PHP"], ["tailwind", "Tailwind"],
    ["js", "JavaScript"], ["html", "HTML"], ["css", "CSS"], ["git", "Git"],
    ["githubactions", "GitHub Actions"], ["vscode", "VS Code"],
  ];
  const words = ["ETL", "ELT", "dbt", "Medallion", "data-warehouse", "star-schema", "SCD2", "DuckDB", "Pandas", "Streamlit", "XGBoost",
    "Plotly", "pytest", "Jupyter", "data-quality", "BI-dashboards", "Alpine.js"];
  const iconsHTML = icons.map(([k, n]) =>
    `<span class="tech"><img src="https://skillicons.dev/icons?i=${k}" alt="" loading="lazy" width="26" height="26">${n}</span>`).join("");
  const wordsHTML = words.map((w) => `<span class="word">${w}</span>`).join("");
  $("#icons-track").innerHTML = iconsHTML + iconsHTML;
  $("#words-track").innerHTML = wordsHTML + wordsHTML;

  /* ── split hero name into letters ── */
  $$(".name .split").forEach((el) => {
    const text = el.textContent;
    el.textContent = "";
    [...text].forEach((ch, i) => {
      const s = document.createElement("span");
      s.className = "char";
      s.style.setProperty("--ci", i + (el.classList.contains("grad") ? 7 : 0));
      s.textContent = ch;
      el.appendChild(s);
    });
    el.setAttribute("aria-hidden", "true");
  });

  /* ── typing roles ── */
  const typed = $(".typed");
  if (typed) {
    const list = typed.dataset.words.split("|");
    if (reduce) typed.textContent = list[0];
    else {
      let w = 0, c = 0, del = false;
      const tick = () => {
        const word = list[w];
        typed.textContent = word.slice(0, c);
        if (!del && c < word.length) { c++; setTimeout(tick, 70); }
        else if (!del) { del = true; setTimeout(tick, 1700); }
        else if (c > 0) { c--; setTimeout(tick, 35); }
        else { del = false; w = (w + 1) % list.length; setTimeout(tick, 350); }
      };
      onIntro(() => setTimeout(tick, 1300));
    }
  }

  /* ── terminal lines appear one by one ── */
  const pre = $(".term pre");
  if (pre) {
    const lines = pre.innerHTML.split("\n");
    pre.innerHTML = lines.map((l) => `<span class="line">${l}</span>`).join("");
    const spans = $$(".line", pre);
    onIntro(() => spans.forEach((s, i) => setTimeout(() => s.classList.add("on"), reduce ? 0 : 1600 + i * 450)));
  }

  /* ── scroll reveal ── */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  onIntro(() => $$(".reveal").forEach((el) => io.observe(el)));

  /* ── nav: active section + sliding indicator ── */
  const links = $$(".pill ul a");
  const indicator = $(".pill-indicator");
  const pill = $(".pill");
  const moveIndicator = (a) => {
    if (!a) return;
    const pr = pill.getBoundingClientRect(), r = a.getBoundingClientRect();
    indicator.style.width = r.width + "px";
    indicator.style.transform = `translateX(${r.left - pr.left}px)`;
    indicator.style.opacity = 1;
  };
  let current = "home";
  const setActive = (id) => {
    current = id;
    links.forEach((a) => a.classList.toggle("active", a.dataset.link === id));
    moveIndicator(links.find((a) => a.dataset.link === id));
  };
  const sections = $$("main > section[id]");
  const spy = () => {
    const y = window.scrollY + window.innerHeight * 0.35;
    let id = sections[0].id;
    sections.forEach((s) => { if (s.offsetTop <= y) id = s.id; });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) id = sections[sections.length - 1].id;
    if (id !== current || !indicator.style.width) setActive(id);
  };
  addEventListener("scroll", spy, { passive: true });
  addEventListener("resize", () => moveIndicator(links.find((a) => a.dataset.link === current)));
  document.fonts?.ready.then(() => setActive(current));
  spy();

  /* ── timeline progress line ── */
  const tl = $(".timeline");
  if (tl) {
    const upd = () => {
      const r = tl.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / r.height));
      tl.style.setProperty("--progress", p.toFixed(3));
    };
    addEventListener("scroll", upd, { passive: true });
    upd();
  }

  onIntro(() => setTimeout(watchFrames, 1200));
  if (!finePointer || reduce) { drawNetwork(); return; }

  /* ── cursor spotlight ── */
  const spot = $(".spotlight");
  let tx = innerWidth / 2, ty = innerHeight / 3, sx = tx, sy = ty;
  let spotOn = false;
  const spotLoop = () => {
    sx += (tx - sx) * 0.12; sy += (ty - sy) * 0.12;
    spot.style.setProperty("--sx", sx + "px");
    spot.style.setProperty("--sy", sy + "px");
    if (Math.abs(tx - sx) + Math.abs(ty - sy) > 0.5) requestAnimationFrame(spotLoop); else spotOn = false; // sleep when still
  };
  const wakeSpot = () => { if (!spotOn) { spotOn = true; requestAnimationFrame(spotLoop); } };
  addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; wakeSpot(); }, { passive: true });
  wakeSpot();

  /* ── border glow follows mouse ── */
  $$(".spot").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", e.clientX - r.left + "px");
      el.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  /* ── 3D tilt ── */
  $$(".tilt").forEach((el) => {
    const max = parseFloat(el.dataset.tilt || 8);
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.classList.add("is-tilting");
      el.style.setProperty("--ry", ((px - 0.5) * max * 2).toFixed(2) + "deg");
      el.style.setProperty("--rx", ((0.5 - py) * max * 2).toFixed(2) + "deg");
      el.style.setProperty("--hx", (px * 100).toFixed(1) + "%");
      el.style.setProperty("--hy", (py * 100).toFixed(1) + "%");
    });
    el.addEventListener("pointerleave", () => {
      el.classList.remove("is-tilting");
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    });
  });

  /* ── magnetic buttons ── */
  $$(".magnetic").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.25, y = (e.clientY - r.top - r.height / 2) * 0.35;
      b.style.transform = `translate(${x}px, ${y}px)`;
    });
    b.addEventListener("pointerleave", () => { b.style.transform = ""; });
  });

  drawNetwork();

  /* ── animated data network on canvas ── */
  function drawNetwork() {
    const cv = $("#net");
    const ctx = cv.getContext("2d");
    let w, h, dpr, nodes = [];
    const mouse = { x: -9999, y: -9999 };
    const LINK = 130, MOUSE = 190;
    const BUCKETS = 6; // links are batched into a few opacity levels: one stroke per level, not one per line
    const paths = Array.from({ length: BUCKETS }, () => []);

    const resize = () => {
      dpr = 1; // a soft, slightly blurry background needs no retina resolution
      w = cv.width = Math.floor(innerWidth * dpr);
      h = cv.height = Math.floor(innerHeight * dpr);
      const count = Math.min(85, Math.round((innerWidth * innerHeight) / 15000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25 * dpr, vy: (Math.random() - 0.5) * 0.25 * dpr,
        r: (Math.random() * 1.4 + 0.6) * dpr,
        hue: Math.random() < 0.15 ? 270 : Math.random() < 0.5 ? 200 : 225,
      }));
      if (reduce) frame();
    };
    if (finePointer) {
      addEventListener("pointermove", (e) => { mouse.x = e.clientX * dpr; mouse.y = e.clientY * dpr; }, { passive: true });
      document.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
    }

    let k = 1; // movement scale, so speed stays the same at 30 or 60 draws per second
    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      const L = LINK * dpr, M = MOUSE * dpr, L2 = L * L, n = nodes.length;
      for (const b of paths) b.length = 0;
      for (let i = 0; i < n; i++) {
        const a = nodes[i];
        if (!reduce) {
          a.x += a.vx * k; a.y += a.vy * k;
          if (a.x < 0 || a.x > w) a.vx *= -1;
          if (a.y < 0 || a.y > h) a.vy *= -1;
          const dxm = mouse.x - a.x, dym = mouse.y - a.y, dm = Math.hypot(dxm, dym);
          if (dm < M && dm > 1) { a.x += (dxm / dm) * 0.35 * dpr * k; a.y += (dym / dm) * 0.35 * dpr * k; }
        }
        for (let j = i + 1; j < n; j++) {
          const b = nodes[j], dx = a.x - b.x;
          if (dx > L || dx < -L) continue;
          const dy = a.y - b.y, d = dx * dx + dy * dy;
          if (d < L2) paths[Math.min(BUCKETS - 1, ((Math.sqrt(d) / L) * BUCKETS) | 0)].push(a.x, a.y, b.x, b.y);
        }
      }
      ctx.lineWidth = dpr * 0.8;
      for (let k = 0; k < BUCKETS; k++) {
        const seg = paths[k];
        if (!seg.length) continue;
        ctx.strokeStyle = `rgba(122,162,255,${((1 - (k + 0.5) / BUCKETS) * 0.22).toFixed(3)})`;
        ctx.beginPath();
        for (let q = 0; q < seg.length; q += 4) { ctx.moveTo(seg[q], seg[q + 1]); ctx.lineTo(seg[q + 2], seg[q + 3]); }
        ctx.stroke();
      }
      for (let i = 0; i < n; i++) {
        const a = nodes[i], dm = Math.hypot(mouse.x - a.x, mouse.y - a.y), near = dm < M;
        if (near) {
          ctx.strokeStyle = `rgba(56,189,248,${((1 - dm / M) * 0.45).toFixed(3)})`;
          ctx.lineWidth = dpr;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = `hsla(${a.hue}, 95%, 72%, ${near ? 0.95 : 0.6})`;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r * (near ? 1.6 : 1), 0, Math.PI * 2); ctx.fill();
      }
    };

    // one loop at most; it sleeps while the tab is hidden
    // Draw at most 30 times a second, and not at all while the page is being scrolled:
    // the scroll gets the whole frame budget, and slow-drifting dots never look choppy.
    let running = false, lastDraw = 0, lastScroll = 0;
    addEventListener("scroll", () => { lastScroll = performance.now(); }, { passive: true });
    const loop = (now) => {
      if (document.hidden || root.classList.contains("lite")) { running = false; return; }
      if (now - lastDraw >= 32 && now - lastScroll > 160) {
        k = Math.min(4, (now - lastDraw) / 16.7);
        if (lastDraw === 0) k = 1;
        lastDraw = now;
        frame();
      }
      requestAnimationFrame(loop);
    };
    const start = () => { if (!running && !reduce && !document.hidden) { running = true; requestAnimationFrame(loop); } };
    resize();
    addEventListener("resize", resize);
    document.addEventListener("visibilitychange", start);
    frame();
    start();
  }

  /* ── lite mode: if this device keeps dropping frames, keep the look but stop the costly extras ── */
  function watchFrames() {
    if (reduce || root.classList.contains("lite")) return;
    let n = 0, slow = 0, last = 0;
    const sample = (now) => {
      if (document.hidden) { last = 0; requestAnimationFrame(sample); return; }
      if (last) { n++; if (now - last > 30) slow++; }
      last = now;
      if (n < 150) { requestAnimationFrame(sample); return; }
      if (slow / n > 0.2) {
        root.classList.add("lite");
        try { sessionStorage.setItem("lite", "1"); } catch (e) {}
      }
    };
    requestAnimationFrame(sample);
  }
})();
