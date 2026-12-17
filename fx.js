/* Extra effects: boot intro, scroll progress, cursor ring, click bursts,
   letter pop, heading decode, scroll-linked big type and an interactive shell. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ── boot intro (once per visit) ── */
  if (root.classList.contains("is-loading")) {
    const steps = [
      ["connect", "sources", "raw csv · json · api"],
      ["extract", "batches", "ok"],
      ["transform", "clean + validate", "ok"],
      ["load", "star schema", "ok"],
      ["render", "portfolio", "ready"],
    ];
    const boot = el("div", "boot");
    boot.setAttribute("aria-hidden", "true");
    const box = el("div", "boot-box");
    steps.forEach(([k, v, s]) => box.appendChild(el("div", "boot-line", `<b>✓</b><span class="k">${k}</span><span>${v}</span><span style="margin-left:auto">${s}</span>`)));
    box.appendChild(el("div", "boot-bar", "<i></i>"));
    box.appendChild(el("div", "boot-meta", '<span>william@liamsdev</span><span class="pct">0%</span>'));
    boot.appendChild(box);
    document.body.appendChild(boot);

    const lines = $$(".boot-line", boot), bar = $(".boot-bar i", boot), pct = $(".pct", boot);
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      try { sessionStorage.setItem("booted", "1"); } catch (e) {}
      bar.style.width = "100%"; pct.textContent = "100%";
      setTimeout(() => {
        boot.classList.add("out");
        window.dispatchEvent(new Event("intro:done"));
        setTimeout(() => boot.parentNode && boot.parentNode.removeChild(boot), 1200);
      }, 180);
    };
    lines.forEach((l, i) => setTimeout(() => {
      l.classList.add("on");
      const p = Math.round(((i + 1) / lines.length) * 100);
      bar.style.width = p + "%"; pct.textContent = p + "%";
      if (i === lines.length - 1) setTimeout(finish, 350);
    }, 160 + i * 260));
    boot.addEventListener("click", finish);
    addEventListener("keydown", finish, { once: true });
  }

  /* ── scroll progress bar ── */
  const prog = el("div", "progress");
  document.body.appendChild(prog);
  const big = $$(".bigline");
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    if (!reduce) big.forEach((b) => {
      const r = b.parentElement.getBoundingClientRect();
      const rel = innerHeight - r.top; // grows as the block scrolls up
      b.style.transform = `translate3d(${(rel * parseFloat(b.dataset.speed) - (b.dataset.speed < 0 ? 0 : 400)).toFixed(1)}px,0,0)`;
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  /* ── heading decode effect ── */
  const glyphs = "!<>-_\\/[]{}=+*^?#01";
  const decode = (h) => {
    const nodes = [];
    const walk = (n) => n.childNodes.forEach((c) => (c.nodeType === 3 ? c.textContent.trim() && nodes.push(c) : walk(c)));
    walk(h);
    nodes.forEach((node) => {
      const final = node.textContent;
      let frame = 0;
      const total = 22;
      const tick = () => {
        frame++;
        const keep = Math.floor((frame / total) * final.length);
        node.textContent = final.split("").map((ch, i) =>
          i < keep || ch === " " ? ch : glyphs[(Math.random() * glyphs.length) | 0]).join("");
        if (frame < total) requestAnimationFrame(tick); else node.textContent = final;
      };
      tick();
    });
  };
  if (!reduce) {
    const hio = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { decode(e.target); hio.unobserve(e.target); }
    }), { threshold: 0.6 });
    $$(".kicker").forEach((h) => hio.observe(h));
  }

  /* ── hero letters pop on hover ── */
  if (fine && !reduce) {
    $$(".name .char").forEach((c) => c.addEventListener("pointerenter", () => {
      c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop");
    }));
  }

  /* ── pause looping CSS animations while their block is off-screen ── */
  if ("IntersectionObserver" in window) {
    const idle = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("offscreen", !e.isIntersecting)));
    document.querySelectorAll(".hero, .marquee, .contact-card, .term").forEach((n) => idle.observe(n));
  }

  /* ── cursor ring + click bursts ── */
  if (fine && !reduce) {
    const ring = el("div", "cursor-ring hide"), dot = el("div", "cursor-dot hide");
    document.body.append(ring, dot);
    let x = -100, y = -100, rx = x, ry = y, ringOn = false;
    const loop = () => {
      rx += (x - rx) * 0.2; ry += (y - ry) * 0.2;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      dot.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (Math.abs(x - rx) + Math.abs(y - ry) > 0.3) requestAnimationFrame(loop); else ringOn = false; // sleep when still
    };
    addEventListener("pointermove", (e) => {
      x = e.clientX; y = e.clientY;
      if (!ringOn) { ringOn = true; requestAnimationFrame(loop); }
      ring.classList.remove("hide"); dot.classList.remove("hide");
      ring.classList.toggle("big", !!e.target.closest("a, button, [role=button], .tilt, input"));
    }, { passive: true });
    document.addEventListener("pointerleave", () => { ring.classList.add("hide"); dot.classList.add("hide"); });
    addEventListener("pointerdown", () => ring.classList.add("press"));
    addEventListener("pointerup", () => ring.classList.remove("press"));

    const colors = ["#7aa2ff", "#38bdf8", "#a78bfa", "#4ade80"];
    addEventListener("click", (e) => {
      if (e.target.closest(".shell-wrap")) return;
      for (let i = 0; i < 12; i++) {
        const p = el("span", "burst");
        const a = (Math.PI * 2 * i) / 12 + Math.random() * 0.4, d = 30 + Math.random() * 40;
        p.style.left = e.clientX + "px"; p.style.top = e.clientY + "px";
        p.style.background = colors[i % colors.length];
        p.style.setProperty("--dx", Math.cos(a) * d + "px");
        p.style.setProperty("--dy", Math.sin(a) * d + "px");
        p.style.setProperty("--rot", ((Math.random() * 360) | 0) + "deg");
        document.body.appendChild(p);
        p.addEventListener("animationend", () => p.parentNode && p.parentNode.removeChild(p));
      }
    });
  }

  /* ── cinematic reveals ── */
  if (!reduce) {
    root.classList.add("cine");

    // wrap every word of the given text nodes; returns the next index
    const splitWords = (container, make) => {
      let i = 0;
      const walk = (node) => [...node.childNodes].forEach((c) => {
        if (c.nodeType === 1) { walk(c); return; }
        if (c.nodeType !== 3 || !c.textContent.trim()) return;
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          frag.appendChild(make(part, i++));
        });
        c.replaceWith(frag);
      });
      walk(container);
    };
    $$(".sec-head h2, .contact-card h2").forEach((h) => splitWords(h, (w, i) => {
      const o = el("span", "wd"), inner = el("span");
      inner.textContent = w; inner.style.setProperty("--i", i); o.appendChild(inner); return o;
    }));
    $$(".about-big").forEach((p) => splitWords(p, (w, i) => {
      const s = el("span", "bw"); s.textContent = w; s.style.setProperty("--i", i); return s;
    }));

    // stagger siblings so groups cascade in
    [".cards3 > *", ".projects > *", ".rows > li", ".timeline > li", ".certs .cert"].forEach((sel) =>
      $$(sel).forEach((e, i) => e.style.setProperty("--d", (i % 4) * 0.11 + "s")));

    // when a reveal has played, hand control back to hover / tilt
    const markDone = (e, wait) => setTimeout(() => e.classList.add("done"), wait);
    const mo = new MutationObserver((ms) => ms.forEach(({ target: t }) => {
      if (!t.classList.contains("in") || t.dataset.watched) return;
      t.dataset.watched = "1";
      markDone(t, 1500 + parseFloat(getComputedStyle(t).getPropertyValue("--d") || 0) * 1000);
      $$(".cert", t).forEach((c) => markDone(c, 1900));
    }));
    $$(".reveal").forEach((r) => mo.observe(r, { attributes: true, attributeFilter: ["class"] }));

    // hero: light flare and a quick rgb split once the name has landed
    const name = $(".name");
    const heroFx = () => setTimeout(() => {
      const f = el("span", "flare"); name.appendChild(f);
      requestAnimationFrame(() => f.classList.add("go"));
      name.classList.add("glitch");
      setTimeout(() => name.classList.remove("glitch"), 450);
    }, 1850);
    const whenIntro = (fn) => {
      if (!root.classList.contains("is-loading")) return fn();
      let fired = false;
      const go = () => { if (!fired) { fired = true; fn(); } };
      addEventListener("intro:done", go, { once: true });
      setTimeout(go, 5200);
    };
    if (name) whenIntro(heroFx);

    // masked elements report zero visible area to IntersectionObserver, so
    // trigger every reveal from its box position too; anything already
    // scrolled past (a fast fling or a nav jump) is revealed as well
    const masked = $$(".reveal");
    let ticking = false;
    const check = () => {
      ticking = false;
      masked.forEach((t) => {
        if (t.classList.contains("in")) return;
        const r = t.getBoundingClientRect();
        if (r.top < innerHeight * 0.9) t.classList.add("in");
      });
    };
    whenIntro(() => {
      addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(check); } }, { passive: true });
      addEventListener("resize", check);
      check();
    });
  }

  /* ── interactive shell ── */
  const projects = [
    ["etl", "E-commerce ETL pipeline & data warehouse", "https://github.com/liamsdev/ecommerce-etl-data-warehouse"],
    ["dbt", "SaaS revenue analytics & modern ELT platform", "https://github.com/liamsdev/saas-revenue-analytics-dbt"],
    ["scs", "PT Sari Cipta Sukses: company website & catalogue", "https://sariciptasukses.com"],
    ["gpa", "Student learning style & GPA prediction", "https://github.com/liamsdev/student-learning-style-gpa-prediction"],
    ["calc", "Printing material calculator", "https://liamsdev.github.io/printing-material-calculator/"],
  ];
  const link = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${esc(t || u)}</a>`;
  const commands = {
    help: () => [
      '<span class="acc">available commands</span>',
      "  about      who I am",
      "  skills     what I work with",
      "  projects   selected work",
      "  open &lt;id&gt;  open a project (etl, dbt, scs, gpa, calc)",
      "  journey    experience",
      "  contact    where to reach me",
      "  theme      shuffle the accent colour",
      "  clear      clear the screen",
      "  exit       close the terminal",
    ],
    about: () => [
      "William Luvianus · Informatics @ Universitas Atma Jaya Yogyakarta",
      "Data engineer & full-stack developer. I turn raw, messy data into",
      "reliable pipelines and ship web apps that real clients use.",
      '<span class="mut">status: open to internships · Yogyakarta, ID</span>',
    ],
    skills: () => [
      '<span class="acc">data</span>   Python · SQL · dbt · Pandas · DuckDB · PostgreSQL · MySQL',
      '<span class="acc">ml</span>     scikit-learn · XGBoost · Streamlit · Plotly',
      '<span class="acc">web</span>    Laravel · PHP · JavaScript · Tailwind · Alpine.js',
      '<span class="acc">tools</span>  Git · GitHub Actions · pytest · Jupyter',
    ],
    projects: () => [
      ...projects.map(([id, t]) => `  <span class="acc">${id.padEnd(5)}</span> ${esc(t)}`),
      '<span class="mut">type "open etl" (or dbt, scs, gpa, calc) to open one</span>',
    ],
    open: (arg) => {
      const p = projects.find(([id]) => id === arg);
      if (!p) return ['<span class="err">usage: open etl | dbt | scs | gpa | calc</span>'];
      window.open(p[2], "_blank", "noopener");
      return [`opening ${link(p[2], p[1])} …`];
    },
    journey: () => [
      '<span class="acc">Aug 2026 — now</span>   Information Systems Development Intern · PT Sari Cipta Sukses',
      '<span class="acc">Feb — Jul 2025</span>   Teaching Assistant, Linear Algebra · UAJY',
      '<span class="acc">Sep 2024 — Jun 2025</span>   C Programming Tutor · Kelompok Studi Pemrograman',
    ],
    contact: () => [
      `linkedin  ${link("https://www.linkedin.com/in/william-luvianus", "in/william-luvianus")}`,
      `github    ${link("https://github.com/liamsdev", "github.com/liamsdev")}`,
    ],
    theme: () => {
      const hues = [["#7aa2ff", "#38bdf8", "#a78bfa"], ["#f472b6", "#fb923c", "#facc15"], ["#34d399", "#22d3ee", "#a3e635"], ["#7aa2ff", "#38bdf8", "#a78bfa"]];
      commands._t = ((commands._t || 0) + 1) % hues.length;
      const [a, b, c] = hues[commands._t];
      root.style.setProperty("--grad", `linear-gradient(100deg, ${a} 0%, ${b} 45%, ${c} 100%)`);
      return [`accent → <span style="color:${a}">■</span><span style="color:${b}">■</span><span style="color:${c}">■</span>`];
    },
    sudo: () => ['<span class="err">nice try 😄 permission denied</span>'],
    ls: () => ["about  skills  projects  journey  contact"],
  };

  const wrap = el("div", "shell-wrap");
  wrap.innerHTML = `
    <div class="shell" role="dialog" aria-modal="true" aria-label="Interactive terminal">
      <div class="shell-bar"><i></i><i></i><i></i><span>william@liamsdev: ~</span><button type="button" data-close>esc ✕</button></div>
      <div class="shell-out" aria-live="polite"></div>
      <div class="chips">${["help", "about", "projects", "skills", "contact"].map((c) => `<button type="button" data-cmd="${c}">${c}</button>`).join("")}</div>
      <form class="shell-in"><label for="shell-input">~$</label><input id="shell-input" autocomplete="off" spellcheck="false" placeholder="type help" /></form>
    </div>`;
  document.body.appendChild(wrap);
  const out = $(".shell-out", wrap), input = $("input", wrap);
  const history = [];
  let hIdx = 0, lastFocus = null;

  const print = (html, cls) => { const p = el("p", cls || "", html); out.appendChild(p); out.scrollTop = out.scrollHeight; };
  const run = (raw) => {
    const line = raw.trim();
    print(esc(line), "cmd");
    if (!line) return;
    history.push(line); hIdx = history.length;
    const [name, ...rest] = line.toLowerCase().split(/\s+/);
    if (name === "clear") { out.innerHTML = ""; return; }
    if (name === "exit") { close(); return; }
    const fn = commands[name];
    if (!fn || name.startsWith("_")) { print(`<span class="err">command not found: ${esc(name)}</span> <span class="mut">· try help</span>`); return; }
    fn(rest.join(" ")).forEach((l) => print(l));
  };
  const open = () => {
    lastFocus = document.activeElement;
    wrap.classList.add("open");
    if (!out.childElementCount) {
      print('<span class="acc">welcome to liamsdev shell</span> <span class="mut">v1.0</span>');
      print('<span class="mut">type a command or tap one below. "help" lists everything.</span>');
    }
    setTimeout(() => input.focus(), 50);
  };
  const close = () => { wrap.classList.remove("open"); lastFocus && lastFocus.focus && lastFocus.focus(); };

  $("form", wrap).addEventListener("submit", (e) => { e.preventDefault(); run(input.value); input.value = ""; });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && hIdx > 0) { input.value = history[--hIdx]; e.preventDefault(); }
    if (e.key === "ArrowDown") { hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] || ""; e.preventDefault(); }
  });
  wrap.addEventListener("click", (e) => {
    if (e.target === wrap || e.target.closest("[data-close]")) close();
    const c = e.target.closest("[data-cmd]");
    if (c) { run(c.dataset.cmd); input.focus(); }
  });
  $$("[data-open-shell]").forEach((b) => {
    b.addEventListener("click", open);
    b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
  addEventListener("keydown", (e) => {
    const typing = /input|textarea|select/i.test(document.activeElement.tagName);
    if (e.key === "/" && !typing && !wrap.classList.contains("open")) { e.preventDefault(); open(); }
    if (e.key === "Escape" && wrap.classList.contains("open")) close();
  });
})();
