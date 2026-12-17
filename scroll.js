/* Scroll-driven animation with GSAP + ScrollTrigger:
   1. the hero drifts away as you scroll past it
   2. the "how data moves" pipeline draws itself, scrubbed to the scroll
   3. on large screens the project cards are pinned and slide sideways
   Without GSAP (CDN blocked) or with reduced motion, the page stays static. */
(() => {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  const $ = (s, r = document) => r.querySelector(s);
  const mm = gsap.matchMedia();

  mm.add(
    {
      motion: "(prefers-reduced-motion: no-preference)",
      wide: "(min-width: 961px) and (min-height: 680px)",
      narrow: "(max-width: 640px)",
    },
    (ctx) => {
      const { motion, wide, narrow } = ctx.conditions;
      if (!motion) return;

      /* 1 ── hero exit */
      gsap.timeline({
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.6 },
      })
        .to(".hero-text", { yPercent: -16, opacity: 0.1, ease: "none" }, 0)
        .to(".hero-visual", { yPercent: 12, scale: 0.88, rotate: -4, opacity: 0.25, ease: "none" }, 0)
        .to(".scroll-hint", { opacity: 0, ease: "none", duration: 0.2 }, 0);

      /* 2 ── pipeline draws with the scroll */
      const flow = $(".flow");
      let steps = [];
      if (flow) {
        steps = [...flow.querySelectorAll(".flow-step")];
        flow.classList.add("scrub");
        const light = (p) => steps.forEach((s, i) => s.classList.toggle("on", p >= i / (steps.length - 1) - 0.02));
        gsap.fromTo(flow, { "--p": 0 }, {
          "--p": 1,
          ease: "none",
          scrollTrigger: {
            trigger: flow,
            start: narrow ? "top 75%" : "top 80%",
            end: narrow ? "bottom 55%" : "bottom 45%",
            scrub: 0.5,
            onUpdate: (st) => light(st.progress),
            onRefresh: (st) => light(st.progress),
          },
        });
      }

      /* 3 ── pinned horizontal project gallery */
      const pin = $(".hpin");
      if (wide && pin) {
        const track = $(".projects", pin), bar = $(".hpin-bar i", pin);
        pin.classList.add("hpin-on");
        // slide until the last card sits at the same inset as the first one
        const dist = () => {
          const last = track.lastElementChild;
          const inset = parseFloat(getComputedStyle(track).paddingLeft) || 0;
          const view = document.documentElement.clientWidth; // visible width, without the scrollbar
          const shift = pin.getBoundingClientRect().left;     // the full-bleed row starts slightly off-screen
          return Math.max(0, last.offsetLeft + last.offsetWidth + inset + 2 * shift - view);
        };
        gsap.to(track, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: {
            trigger: pin,
            start: "center 54%",
            end: () => "+=" + dist(),
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (st) => { bar.style.transform = `scaleX(${st.progress})`; },
          },
        });
      }

      return () => {
        if (flow) { flow.classList.remove("scrub"); steps.forEach((s) => s.classList.add("on")); }
        if (pin) pin.classList.remove("hpin-on");
      };
    }
  );

  // layout shifts once fonts and images arrive
  addEventListener("load", () => ScrollTrigger.refresh());
  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
