/* ==========================================================================
   FUNDAFE — Core Interactive Scripts (Navigation, Carousels, Modals,
   Filters, Photo Gallery Upload Slots & Accessible Contact Validation)
   ========================================================================== */

(function () {
  "use strict";

  const root = document.documentElement;
  const announcer = document.getElementById("a11y-announcer");

  function announce(message) {
    if (!announcer) return;
    announcer.textContent = "";
    window.setTimeout(() => {
      announcer.textContent = message;
    }, 30);
  }

  function isMotionReduced() {
    return (
      root.classList.contains("a11y-reduce-motion") ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function isHighContrast() {
    return root.classList.contains("a11y-high-contrast");
  }

  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* 1. Current Year */
  const yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* 2. Sticky Header, Luminous Scroll Progress Bar, Back-to-Top SVG Ring & Smooth Parallax */
  const header = document.getElementById("site-header");
  const backToTop = document.getElementById("back-to-top");
  const scrollCue = document.getElementById("hero-scroll-cue");
  const heroPhoto = document.querySelector(".hero__photo");

  // Mount top luminous scroll reading progress bar
  const progressWrap = document.createElement("div");
  progressWrap.className = "scroll-progress";
  progressWrap.setAttribute("aria-hidden", "true");
  const progressBar = document.createElement("div");
  progressBar.className = "scroll-progress__bar";
  progressWrap.appendChild(progressBar);
  document.body.prepend(progressWrap);

  // Enhance Back-to-Top button with SVG circular scroll progress ring
  let ringCircle = null;
  let ringCircumference = 0;
  if (backToTop && !backToTop.querySelector(".back-to-top__ring")) {
    const svgNS = "http://www.w3.org/2000/svg";
    const ringSvg = document.createElementNS(svgNS, "svg");
    ringSvg.setAttribute("class", "back-to-top__ring");
    ringSvg.setAttribute("viewBox", "0 0 60 60");
    ringSvg.setAttribute("aria-hidden", "true");
    ringSvg.setAttribute("focusable", "false");
    ringCircle = document.createElementNS(svgNS, "circle");
    ringCircle.setAttribute("cx", "30");
    ringCircle.setAttribute("cy", "30");
    ringCircle.setAttribute("r", "27.5");
    ringCircumference = 2 * Math.PI * 27.5;
    ringCircle.style.strokeDasharray = `${ringCircumference}`;
    ringCircle.style.strokeDashoffset = `${ringCircumference}`;
    ringSvg.appendChild(ringCircle);
    backToTop.appendChild(ringSvg);
  }

  let scrollTicking = false;
  function updateScrollVisuals() {
    scrollTicking = false;
    const y = window.scrollY || window.pageYOffset;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, y / maxScroll));

    progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;

    if (ringCircle) {
      ringCircle.style.strokeDashoffset = `${(ringCircumference * (1 - ratio)).toFixed(2)}`;
    }

    if (header && !header.classList.contains("header-dark")) {
      header.classList.toggle("is-sticky", y > 80);
    }
    if (backToTop) {
      backToTop.classList.toggle("is-visible", y > 420);
    }
    if (scrollCue) {
      scrollCue.classList.toggle("is-hidden", y > 120);
    }

    // Subtle GPU parallax on hero photo (desktop + motion enabled only)
    if (heroPhoto && isFinePointer && !isMotionReduced() && y < 1100) {
      const offset = Math.min(44, Math.max(-24, y * 0.085));
      heroPhoto.style.setProperty("--hero-parallax", `${offset.toFixed(1)}px`);
    } else if (heroPhoto && isMotionReduced()) {
      heroPhoto.style.setProperty("--hero-parallax", "0px");
    }
  }

  function onScroll() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollVisuals);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  updateScrollVisuals();

  if (scrollCue) {
    scrollCue.addEventListener("click", () => {
      const target = document.querySelector(".about-section");
      if (target) {
        target.scrollIntoView({ behavior: isMotionReduced() ? "auto" : "smooth" });
      }
    });
  }

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: isMotionReduced() ? "auto" : "smooth",
      });
      announce("Regresaste al inicio de la página.");
    });
  }

  /* 3. Focus Trap */
  const FOCUSABLE_SELECTOR =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function trapFocus(container, event) {
    if (event.key !== "Tab") return;
    const focusables = Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
      (el) => el.offsetParent !== null
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* 4. Mobile Drawer */
  const drawer = document.getElementById("mobile-drawer");
  const openDrawerBtn = document.getElementById("mobile-menu-open");
  const closeDrawerBtn = document.getElementById("mobile-menu-close");

  function setDrawerOpen(open) {
    if (!drawer || !openDrawerBtn) return;
    if (open) {
      drawer.hidden = false;
      window.requestAnimationFrame(() => drawer.classList.add("is-open"));
      openDrawerBtn.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      if (closeDrawerBtn) closeDrawerBtn.focus();
      announce("Menú de navegación abierto.");
    } else {
      drawer.classList.remove("is-open");
      openDrawerBtn.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      window.setTimeout(() => {
        if (!drawer.classList.contains("is-open")) drawer.hidden = true;
      }, 300);
      openDrawerBtn.focus();
      announce("Menú de navegación cerrado.");
    }
  }

  if (openDrawerBtn && drawer) {
    openDrawerBtn.addEventListener("click", () => setDrawerOpen(true));
    if (closeDrawerBtn) closeDrawerBtn.addEventListener("click", () => setDrawerOpen(false));
    drawer.querySelectorAll("[data-close-drawer]").forEach((el) => {
      el.addEventListener("click", () => setDrawerOpen(false));
    });
    drawer.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setDrawerOpen(false);
      else trapFocus(drawer, e);
    });
  }

  /* 5. Full Live Typewriter Hero Headline ("Fundación por la Vida, la Fe y la Esperanza") */
  const typingEl = document.getElementById("hero-typing");
  const typedPrefixEl = document.getElementById("hero-typed-prefix");
  const typingCursorEl = document.getElementById("hero-typing-cursor");

  function restoreHeroHeadlineStatic() {
    if (typedPrefixEl) typedPrefixEl.textContent = typedPrefixEl.dataset.prefix || "Fundación por la Vida, la Fe y la ";
    if (typingEl) {
      const firstWord = (typingEl.dataset.words || "Esperanza").split(",")[0].trim();
      typingEl.textContent = firstWord;
      typingEl.classList.add("is-word-complete");
    }
    if (typingCursorEl) typingCursorEl.classList.remove("is-typing");
  }

  if (typingEl) {
    const prefixText = typedPrefixEl ? typedPrefixEl.dataset.prefix || "Fundación por la Vida, la Fe y la " : "";
    const words = (typingEl.dataset.words || "Esperanza")
      .split(",")
      .map((w) => w.trim())
      .filter(Boolean);

    let phase = typedPrefixEl ? "type-prefix" : "type-word";
    let prefixIdx = 0;
    let wordIdx = 0;
    let charIdx = 0;
    let wordsShownInCycle = 0;
    let heroTypeTimer = null;

    function setCursorActive(active) {
      if (typingCursorEl) typingCursorEl.classList.toggle("is-typing", active);
    }

    function scheduleNext(ms) {
      window.clearTimeout(heroTypeTimer);
      heroTypeTimer = window.setTimeout(tickHeroTypewriter, ms);
    }

    function tickHeroTypewriter() {
      if (isMotionReduced()) {
        restoreHeroHeadlineStatic();
        scheduleNext(1200);
        return;
      }

      if (phase === "type-prefix" && typedPrefixEl) {
        setCursorActive(true);
        typingEl.classList.remove("is-word-complete");
        typingEl.textContent = "";
        prefixIdx += 1;
        typedPrefixEl.textContent = prefixText.slice(0, prefixIdx);
        const justTyped = prefixText.charAt(prefixIdx - 1);
        if (prefixIdx >= prefixText.length) {
          phase = "type-word";
          charIdx = 0;
          scheduleNext(110);
        } else {
          // Subtle human writing cadence with gentle breath after comma
          const delay = justTyped === "," ? 160 : justTyped === " " ? 34 : 42;
          scheduleNext(delay);
        }
        return;
      }

      const currentWord = words[wordIdx];

      if (phase === "type-word") {
        setCursorActive(true);
        typingEl.classList.remove("is-word-complete");
        charIdx += 1;
        typingEl.textContent = currentWord.slice(0, charIdx);
        if (charIdx >= currentWord.length) {
          setCursorActive(false);
          typingEl.classList.add("is-word-complete");
          wordsShownInCycle += 1;
          phase = "delete-word";
          scheduleNext(wordIdx === 0 ? 2700 : 2100);
        } else {
          scheduleNext(72);
        }
        return;
      }

      if (phase === "delete-word") {
        setCursorActive(true);
        typingEl.classList.remove("is-word-complete");
        charIdx -= 1;
        typingEl.textContent = currentWord.slice(0, Math.max(0, charIdx));
        if (charIdx <= 0) {
          // After cycling through every closing word, smoothly re-write the full motto from scratch
          if (typedPrefixEl && wordsShownInCycle >= words.length) {
            wordsShownInCycle = 0;
            wordIdx = 0;
            phase = "delete-prefix";
            scheduleNext(90);
          } else {
            wordIdx = (wordIdx + 1) % words.length;
            phase = "type-word";
            scheduleNext(320);
          }
        } else {
          scheduleNext(44);
        }
        return;
      }

      if (phase === "delete-prefix" && typedPrefixEl) {
        setCursorActive(true);
        prefixIdx -= 2; // Crisp rapid erase before re-writing full motto live
        if (prefixIdx <= 0) {
          prefixIdx = 0;
          typedPrefixEl.textContent = "";
          phase = "type-prefix";
          setCursorActive(false);
          scheduleNext(420);
        } else {
          typedPrefixEl.textContent = prefixText.slice(0, prefixIdx);
          scheduleNext(26);
        }
      }
    }

    if (!isMotionReduced() && typedPrefixEl) {
      // Begin empty immediately so the visitor watches the full phrase being typed live
      typedPrefixEl.textContent = "";
      typingEl.textContent = "";
      scheduleNext(220);
    } else if (!isMotionReduced()) {
      charIdx = words[0].length;
      phase = "delete-word";
      typingEl.classList.add("is-word-complete");
      scheduleNext(2400);
    } else {
      restoreHeroHeadlineStatic();
    }
  }

  /* 5B. Scroll-Triggered Kinetic Typewriter for Section Accent Words Across All Pages */
  const kineticAccents = [];
  if (!isMotionReduced()) {
    document
      .querySelectorAll(".section-title .serif-accent, .section-title .serif-accent-light, .subpage-hero h1 .serif-accent-light")
      .forEach((el) => {
        if (el.id === "hero-typing" || el.closest(".hero__title-ghost")) return;
        const heading = el.closest("h1, h2");
        if (heading && !heading.dataset.ttsText) {
          heading.dataset.ttsText = heading.textContent.replace(/\s+/g, " ").trim();
        }
        const fullText = el.textContent;
        if (!fullText || fullText.trim().length < 2) return;
        el.classList.add("kinetic-accent");
        el.dataset.kineticText = fullText;
        kineticAccents.push(el);
      });

    function runKineticType(el) {
      if (el.dataset.kineticDone === "true") return;
      el.dataset.kineticDone = "true";
      const fullText = el.dataset.kineticText || el.textContent;
      if (isMotionReduced()) {
        el.textContent = fullText;
        el.classList.add("is-typed");
        return;
      }
      // Reserve minimum inline width briefly to prevent jarring line jump
      const measuredW = el.getBoundingClientRect().width;
      if (measuredW > 20) el.style.minWidth = `${Math.ceil(measuredW)}px`;
      el.textContent = "";
      const textNode = document.createTextNode("");
      const cursor = document.createElement("span");
      cursor.className = "kinetic-type-cursor";
      cursor.setAttribute("aria-hidden", "true");
      el.appendChild(textNode);
      el.appendChild(cursor);

      let i = 0;
      function step() {
        if (isMotionReduced()) {
          el.textContent = fullText;
          el.style.minWidth = "";
          el.classList.add("is-typed");
          return;
        }
        i += 1;
        textNode.nodeValue = fullText.slice(0, i);
        if (i < fullText.length) {
          window.setTimeout(step, 52);
        } else {
          el.classList.add("is-typed");
          window.setTimeout(() => {
            if (cursor.isConnected) cursor.remove();
            el.style.minWidth = "";
          }, 520);
        }
      }
      window.setTimeout(step, 160);
    }

    if (kineticAccents.length && "IntersectionObserver" in window) {
      const kineticObs = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              runKineticType(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      kineticAccents.forEach((el) => kineticObs.observe(el));
    }
  }

  /* 6. WAI-ARIA Tabs (Section 3 Showcase with Smooth Panel Transition) */
  document.querySelectorAll('[role="tablist"].showcase-tabs').forEach((list) => {
    const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
    function activateTab(tab, focusTab) {
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute("aria-selected", String(selected));
        t.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) {
          panel.hidden = !selected;
          if (selected && !isMotionReduced()) {
            panel.classList.remove("is-tab-entering");
            void panel.offsetWidth;
            panel.classList.add("is-tab-entering");
          }
        }
      });
      if (focusTab) tab.focus();
    }
    tabs.forEach((tab, idx) => {
      tab.tabIndex = tab.getAttribute("aria-selected") === "true" ? 0 : -1;
      tab.addEventListener("click", () => activateTab(tab, false));
      tab.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          activateTab(tabs[(idx + 1) % tabs.length], true);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          activateTab(tabs[(idx - 1 + tabs.length) % tabs.length], true);
        } else if (e.key === "Home") {
          e.preventDefault();
          activateTab(tabs[0], true);
        } else if (e.key === "End") {
          e.preventDefault();
          activateTab(tabs[tabs.length - 1], true);
        }
      });
    });
  });

  /* 7. Multi-Page Scroll Reveal, Stagger Choreography & Animated Counters */
  function registerAutoReveals() {
    // Auto-add reveal + stagger across homepage & all subpages cleanly
    const singleTargets = [
      { sel: ".section-header", cls: "reveal--blur" },
      { sel: ".impact-header", cls: "reveal--blur" },
      { sel: ".about-visual", cls: "reveal--left" },
      { sel: ".about-copy", cls: "reveal--right" },
      { sel: ".split-media__left .split-media__inner", cls: "reveal--left" },
      { sel: ".split-media__right .split-media__inner", cls: "reveal--right" },
      { sel: ".fin-allocation-box", cls: "" },
      { sel: ".reach-banner__grid > div:first-child", cls: "reveal--left" },
      { sel: ".reach-banner__card", cls: "reveal--right" },
      { sel: ".form-card", cls: "reveal--right" },
    ];

    singleTargets.forEach(({ sel, cls }) => {
      document.querySelectorAll(sel).forEach((el) => {
        if (el.closest("[hidden]") || el.closest(".modal")) return;
        el.classList.add("reveal");
        if (cls && !el.classList.contains("reveal--left") && !el.classList.contains("reveal--right") && !el.classList.contains("reveal--scale")) {
          el.classList.add(cls);
        }
      });
    });

    // Program detail cards alternate left / right slide on programas.html
    document.querySelectorAll(".program-detail-card").forEach((el, idx) => {
      el.classList.add("reveal", idx % 2 === 0 ? "reveal--left" : "reveal--right");
    });

    // Staggered grids across all 7 pages
    const staggerGroups = [
      { sel: ".help-circles-grid > *", cls: "reveal--scale" },
      { sel: ".programs-grid > *", cls: "" },
      { sel: ".impact-grid > *", cls: "reveal--scale" },
      { sel: ".fin-kpi-grid > *", cls: "" },
      { sel: ".fin-docs-grid > *", cls: "" },
      { sel: ".gallery-slots-grid > *", cls: "reveal--scale" },
      { sel: ".methodology-grid > *", cls: "" },
      { sel: ".three-col-grid > *", cls: "" },
      { sel: ".two-col-grid > *", cls: "" },
      { sel: ".principles-pills > li", cls: "reveal--scale" },
      { sel: ".check-list > li", cls: "" },
      { sel: ".reach-banner__list > li", cls: "" },
      { sel: ".footer-grid > div", cls: "" },
      { sel: ".blog-grid > .blog-card:not([hidden])", cls: "" },
      { sel: ".testimonials-grid > .testimonial-card:not([hidden])", cls: "" },
    ];

    staggerGroups.forEach(({ sel, cls }) => {
      const parentMap = new Map();
      document.querySelectorAll(sel).forEach((el) => {
        if (el.hidden || el.closest("[hidden]") || el.closest(".modal")) return;
        const parent = el.parentElement;
        const idx = parentMap.get(parent) || 0;
        parentMap.set(parent, idx + 1);
        el.classList.add("reveal");
        if (cls) el.classList.add(cls);
        el.style.setProperty("--stagger", String(Math.min(idx, 7)));
      });
    });
  }

  registerAutoReveals();

  const revealEls = Array.from(document.querySelectorAll(".reveal, .raised-hands-banner"));
  function revealAllImmediately() {
    root.classList.remove("anim-ready");
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  if ("IntersectionObserver" in window && !isMotionReduced()) {
    root.classList.add("anim-ready");

    // Immediately show elements already above or within the viewport
    const initialFold = window.innerHeight * 0.96;
    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < initialFold) {
        el.classList.add("is-visible");
      }
    });

    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -32px 0px" }
    );

    revealEls.forEach((el) => {
      if (!el.classList.contains("is-visible")) {
        revealObs.observe(el);
      }
    });

    // Guarantee visibility when jumping via anchor hash (e.g. #estados-financieros)
    window.addEventListener("hashchange", () => {
      window.setTimeout(() => {
        const vh = window.innerHeight;
        revealEls.forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.top < vh * 1.05) el.classList.add("is-visible");
        });
      }, 120);
    });
  } else {
    revealAllImmediately();
  }

  /* 7B. Numeric & Audited COP Currency Counters */
  const counterEls = document.querySelectorAll("[data-counter]");
  function animateCounter(el) {
    if (el.dataset.counterDone === "true") return;
    el.dataset.counterDone = "true";
    const target = Number(el.dataset.counter || 0);
    const suffix = el.dataset.suffix || "";
    if (isMotionReduced()) {
      el.textContent = `${target}${suffix}`;
      return;
    }
    const duration = 1250;
    const start = performance.now();
    function step(now) {
      if (isMotionReduced()) {
        el.textContent = `${target}${suffix}`;
        return;
      }
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      el.textContent = `${Math.round(eased * target)}${suffix}`;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = `${target}${suffix}`;
        el.classList.add("is-counted");
      }
    }
    window.requestAnimationFrame(step);
  }

  // Also animate COP currency KPI values ($11.595.400) & transparency pills (50, 3, 100%)
  function formatColombianDots(num) {
    return String(Math.round(num)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function animateFormattedStat(el) {
    if (el.dataset.statDone === "true") return;
    el.dataset.statDone = "true";
    const original = (el.dataset.statOriginal || el.textContent).trim();
    el.dataset.statOriginal = original;
    if (isMotionReduced()) {
      el.textContent = original;
      return;
    }

    const match = original.match(/^(\$|)?([\d.]+)(%|\+)?$/);
    if (!match) return;
    const prefix = match[1] || "";
    const hasDots = match[2].includes(".");
    const target = Number(match[2].replace(/\./g, ""));
    const suffix = match[3] || "";
    if (!Number.isFinite(target) || target <= 0) return;

    const duration = target > 1000 ? 1450 : 1050;
    const start = performance.now();
    function step(now) {
      if (isMotionReduced()) {
        el.textContent = original;
        return;
      }
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      const val = Math.round(eased * target);
      el.textContent = `${prefix}${hasDots ? formatColombianDots(val) : val}${suffix}`;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = original;
      }
    }
    window.requestAnimationFrame(step);
  }

  const statEls = document.querySelectorAll(".fin-kpi-card__value, .transparency-pill-list strong");

  if ("IntersectionObserver" in window) {
    const counterObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (entry.target.hasAttribute("data-counter")) {
              animateCounter(entry.target);
            } else {
              animateFormattedStat(entry.target);
            }
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    counterEls.forEach((el) => counterObs.observe(el));
    statEls.forEach((el) => counterObs.observe(el));
  }

  /* 8. Animated Directional Carousels (Blog & Testimonials + Touch Swipe) */
  function initCarousel(name, itemLabel) {
    const container = document.querySelector(`[data-carousel="${name}"]`);
    if (!container) return;
    const items = Array.from(container.children);
    const perPage = Number(container.dataset.perPage || 3);
    const totalPages = Math.ceil(items.length / perPage);
    let currentPage = 0;

    const prevBtn = document.querySelector(`[data-carousel-prev="${name}"]`);
    const nextBtn = document.querySelector(`[data-carousel-next="${name}"]`);
    const dotsWrap = document.querySelector(`[data-carousel-dots="${name}"]`);
    const statusEl = document.getElementById(`${name}-carousel-status`);

    function render(announceChange, direction) {
      const start = currentPage * perPage;
      const end = Math.min(start + perPage, items.length);
      let visibleIdx = 0;
      items.forEach((item, idx) => {
        const show = idx >= start && idx < end;
        item.hidden = !show;
        item.classList.remove("carousel-item-enter-next", "carousel-item-enter-prev");
        if (show && direction && !isMotionReduced()) {
          // Ensure reveal never hides newly paged items
          item.classList.add("is-visible");
          item.style.setProperty("--stagger", String(visibleIdx));
          void item.offsetWidth;
          item.classList.add(direction === "prev" ? "carousel-item-enter-prev" : "carousel-item-enter-next");
        }
        if (show) visibleIdx += 1;
      });
      if (dotsWrap) {
        dotsWrap.querySelectorAll(".carousel-dot").forEach((dot, idx) => {
          dot.setAttribute("aria-current", String(idx === currentPage));
        });
      }
      const statusMsg = `Mostrando ${itemLabel} ${start + 1} a ${end} de ${items.length}`;
      if (statusEl) statusEl.textContent = statusMsg;
      if (announceChange) announce(statusMsg);
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        currentPage = (currentPage - 1 + totalPages) % totalPages;
        render(true, "prev");
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        currentPage = (currentPage + 1) % totalPages;
        render(true, "next");
      });
    }
    if (dotsWrap) {
      dotsWrap.querySelectorAll(".carousel-dot").forEach((dot) => {
        dot.addEventListener("click", () => {
          const targetPage = Number(dot.dataset.page || 0);
          if (targetPage === currentPage) return;
          const dir = targetPage > currentPage ? "next" : "prev";
          currentPage = targetPage;
          render(true, dir);
        });
      });
    }

    // Smooth touch swipe support on mobile
    let touchStartX = 0;
    container.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length === 1) touchStartX = e.touches[0].clientX;
      },
      { passive: true }
    );
    container.addEventListener(
      "touchend",
      (e) => {
        if (!touchStartX || !e.changedTouches.length) return;
        const deltaX = e.changedTouches[0].clientX - touchStartX;
        touchStartX = 0;
        if (Math.abs(deltaX) > 48) {
          if (deltaX < 0) {
            currentPage = (currentPage + 1) % totalPages;
            render(true, "next");
          } else {
            currentPage = (currentPage - 1 + totalPages) % totalPages;
            render(true, "prev");
          }
        }
      },
      { passive: true }
    );

    render(false, null);
  }

  initCarousel("blog", "historias");
  initCarousel("testimonials", "testimonios");

  /* 9. Interactive User Photo Gallery Slots (Zero-404 manifest loader + Live Local Preview) */
  const photoSlots = Array.from(document.querySelectorAll(".photo-slot"));
  if (photoSlots.length) {
    fetch("assets/img/mis-fotos/galeria.json")
      .then((res) => (res.ok ? res.json() : []))
      .then((list) => {
        if (!Array.isArray(list) || !list.length) return;
        list.forEach((entry, idx) => {
          const slot = photoSlots[idx];
          if (!slot || !entry) return;
          const img = slot.querySelector(".photo-slot__preview");
          const src = typeof entry === "string" ? entry : entry.src;
          if (img && src) {
            img.src = src;
            if (typeof entry === "object" && entry.alt) img.alt = entry.alt;
            slot.classList.add("has-photo");
          }
        });
      })
      .catch(() => {});

    photoSlots.forEach((slot) => {
      const img = slot.querySelector(".photo-slot__preview");
      const input = slot.querySelector('input[type="file"]');
      const triggerBtns = slot.querySelectorAll("[data-pick-photo]");

      triggerBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          if (input) input.click();
        });
      });

      if (input && img) {
        input.addEventListener("change", () => {
          const file = input.files && input.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = (ev) => {
            img.src = ev.target.result;
            img.alt = `Fotografía cargada por FUNDAFE: ${slot.dataset.slotTitle || file.name}`;
            slot.classList.add("has-photo");
            announce(`Vista previa cargada en ${slot.dataset.slotTitle || "espacio de fotografía"}.`);
          };
          reader.readAsDataURL(file);
        });
      }
    });
  }

  /* 10. Accessible Modals (100% Privacy-Safe Community Impact Articles — Zero Personal Names or Addresses) */
  const ARTICLES = {
    "mercados-2024": {
      category: "Ayuda Humanitaria · Informe 2024",
      title: "50 mercados solidarios entregados a adultos mayores vulnerables",
      meta: "Colombia · Vigencia 2024 · Impacto Comunitario FUNDAFE",
      image: "assets/img/programa-adulto-mayor.jpg",
      alt: "Voluntarios de FUNDAFE entregando mercados frescos a una pareja de adultos mayores en su hogar",
      paragraphs: [
        "Durante el año 2024, la Fundación por la Vida, la Fe y la Esperanza (FUNDAFE) llevó a cabo 3 jornadas de entrega de ayudas alimenticias, beneficiando a 50 adultos mayores entre los 61 y 88 años de edad, así como a madres cabeza de hogar y niños en situación de vulnerabilidad.",
        "Cada jornada estuvo acompañada de visitas cálidas y respetuosas a los hogares de adultos mayores que no cuentan con pensión ni red de apoyo cercana, entregando además prendas de vestir, elementos de aseo personal y orientaciones de autocuidado.",
        "Gracias a una administración transparente, el 100% del excedente del ejercicio se destina nuevamente a la compra de mercados para sostener este programa esencial."
      ],
    },
    "seguridad-vial": {
      category: "Seguridad Vial · Gestión 2024",
      title: "Charlas gratuitas de sensibilización en seguridad vial para niños y adultos",
      meta: "Colombia · Prevención y Cultura Vial · FUNDAFE",
      image: "assets/img/programa-seguridad-vial.jpg",
      alt: "Instructor capacitando a niños escolares en cruce peatonal y señales de tránsito",
      paragraphs: [
        "Fieles a nuestro objeto social fundacional de disminuir las cifras de accidentalidad y mortalidad en las vías del territorio nacional, desarrollamos charlas educativas de sensibilización en seguridad vial dirigidas tanto a niños como a adultos.",
        "Estas jornadas se realizan con metodologías pedagógicas participativas y en articulación con organizaciones aliadas comprometidas con el respeto a la vida en las carreteras y espacios urbanos.",
        "A través de dinámicas claras e inclusivas, fortalecemos el respeto por las señales de tránsito, el cuidado del peatón y la corresponsabilidad ciudadana."
      ],
    },
    agropecuario: {
      category: "Formación Técnica · Programas",
      title: "Capacitación agropecuaria y apoyo al microemprendimiento familiar",
      meta: "Colombia · Inclusión Productiva Rural · FUNDAFE",
      image: "assets/img/programa-agropecuario.jpg",
      alt: "Familias rurales aprendiendo cultivo sostenible de plántulas en vivero comunitario",
      paragraphs: [
        "FUNDAFE promueve la autonomía económica de familias vulnerables, campesinas y víctimas de desplazamiento forzoso mediante talleres de capacitación técnica en porcicultura, avicultura, ganadería de ceba y de leche, piscicultura, usos de la caña de azúcar y cultivos agrícolas.",
        "La fundación dispone de equipos y maquinaria agrícola destinados a los procesos formativos prácticos y brinda impulso a microemprendimientos familiares que fortalecen la seguridad alimentaria comunitaria.",
        "Si deseas conocer cómo participar o apoyar nuestras jornadas productivas, puedes escribirnos a través del formulario institucional."
      ],
    },
    "hogar-adulto-mayor-2024": {
      category: "Comunidad · Bienestar del Adulto Mayor",
      title: "Jornada solidaria en hogar de adultos mayores llena de frutas y alegría",
      meta: "Colombia · Abril 2024 · Programa Adulto Mayor FUNDAFE",
      image: "assets/img/sobre-nosotros.jpg",
      alt: "Encuentro afectivo con adultos mayores compartiendo frutas y conversación",
      paragraphs: [
        "En abril de 2024, FUNDAFE desarrolló una emotiva jornada comunitaria en un hogar de adultos mayores, llevando frutas frescas, refrigerios y actividades recreativas para sus residentes.",
        "Estos encuentros intergeneracionales combaten la soledad en la tercera edad y materializan nuestra convicción de que el bienestar emocional es tan importante como el sustento alimentario.",
        "Agradecemos a todas las personas y aliados solidarios que hicieron posible esta jornada llena de respeto y esperanza."
      ],
    },
    "ninez-campana": {
      category: "Niñez y Educación · Campaña Anual",
      title: "Campaña de juguetes, útiles escolares y anchetas para la niñez",
      meta: "Colombia · Solidaridad en Especie · FUNDAFE",
      image: "assets/img/donaciones-hero.jpg",
      alt: "Niños y familias compartiendo libros y frutas en jornada educativa",
      paragraphs: [
        "Cada año convocamos a donantes particulares y aliados solidarios para recolectar juguetes, útiles escolares, libros y anchetas dirigidos a niños y niñas de familias vulnerables.",
        "Estas donaciones en especie apoyan la permanencia escolar, estimulan la creatividad y fortalecen los vínculos afectivos dentro del hogar.",
        "Todas las entregas son documentadas y reportadas públicamente en nuestros informes anuales de gestión ESAL."
      ],
    },
    "legado-2025": {
      category: "Visión 2030 · Fortalecimiento Comunitario",
      title: "Compromiso renovado con las comunidades rumbo a nuestra Visión 2030",
      meta: "Colombia · Gestión Institucional · FUNDAFE",
      image: "assets/img/programa-victimas.jpg",
      alt: "Círculo comunitario de acompañamiento familiar y fortalecimiento social",
      paragraphs: [
        "Con casi dos décadas de servicio social ininterrumpido desde 2006, FUNDAFE renueva su compromiso de ampliar la cobertura de sus cuatro ejes de acción: educación en seguridad vial, atención al adulto mayor y la niñez, capacitación técnica agropecuaria y apoyo a familias víctimas del conflicto.",
        "El 100% del excedente financiero anual continúa destinándose íntegramente a la adquisición de mercados y ayudas directas para las comunidades más vulnerables.",
        "De cara a nuestra Visión 2030, seguimos trabajando bajo los principios de igualdad, inclusión, libertad, solidaridad y democracia."
      ],
    },
  };

  let activeModal = null;
  let lastFocusedTrigger = null;

  function openModal(modalId, triggerEl) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    lastFocusedTrigger = triggerEl || document.activeElement;
    activeModal = modal;
    modal.hidden = false;
    window.requestAnimationFrame(() => modal.classList.add("is-open"));
    document.body.style.overflow = "hidden";
    const closeBtn = modal.querySelector(".modal__close");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal(modalId) {
    const modal = modalId ? document.getElementById(modalId) : activeModal;
    if (!modal) return;
    modal.classList.remove("is-open");
    document.body.style.overflow = "";
    window.setTimeout(() => {
      if (!modal.classList.contains("is-open")) modal.hidden = true;
    }, 240);
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
    activeModal = null;
  }

  const storyModalBtn = document.getElementById("open-story-modal");
  if (storyModalBtn) {
    storyModalBtn.addEventListener("click", () => openModal("story-modal", storyModalBtn));
  }

  document.querySelectorAll("[data-open-article]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const article = ARTICLES[btn.dataset.openArticle];
      if (!article) return;
      const catEl = document.getElementById("article-modal-cat");
      const titleEl = document.getElementById("article-modal-title");
      const metaEl = document.getElementById("article-modal-meta");
      const imgEl = document.getElementById("article-modal-img");
      const contentEl = document.getElementById("article-modal-content");
      if (catEl) catEl.textContent = article.category;
      if (titleEl) titleEl.textContent = article.title;
      if (metaEl) metaEl.textContent = article.meta;
      if (imgEl) {
        imgEl.src = article.image;
        imgEl.alt = article.alt;
      }
      if (contentEl) {
        contentEl.innerHTML = article.paragraphs.map((p) => `<p>${p}</p>`).join("");
      }
      openModal("article-modal", btn);
    });
  });

  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", () => closeModal(el.dataset.closeModal));
  });

  document.addEventListener("keydown", (e) => {
    if (!activeModal) return;
    if (e.key === "Escape") closeModal(activeModal.id);
    else trapFocus(activeModal, e);
  });

  /* 11. Filters with Smooth Staggered Entrance (sociedad-civil.html & noticias.html) */
  document.querySelectorAll("[data-filter-group]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const group = btn.dataset.filterGroup;
      const value = btn.dataset.filterValue;
      document
        .querySelectorAll(`[data-filter-group="${group}"]`)
        .forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));

      let visibleCount = 0;
      document.querySelectorAll(`[data-filter-item="${group}"]`).forEach((item) => {
        const cats = (item.dataset.category || "").split(/\s+/).filter(Boolean);
        const match = value === "all" || cats.includes(value);
        item.hidden = !match;
        item.classList.remove("filter-item-enter");
        if (match) {
          item.classList.add("is-visible");
          if (!isMotionReduced()) {
            item.style.setProperty("--stagger", String(Math.min(visibleCount, 12)));
            void item.offsetWidth;
            item.classList.add("filter-item-enter");
          }
          visibleCount += 1;
        }
      });

      const status = document.getElementById(`${group}-filter-status`);
      const msg = `Filtro aplicado: ${visibleCount} elementos visibles.`;
      if (status) status.textContent = msg;
      announce(msg);
    });
  });

  /* 12. Accessible Contact & PQRSF Form Validation */
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    const params = new URLSearchParams(window.location.search);
    const asuntoParam = params.get("asunto");
    const asuntoSelect = document.getElementById("cf-asunto");
    if (asuntoParam && asuntoSelect) {
      if (Array.from(asuntoSelect.options).some((opt) => opt.value === asuntoParam)) {
        asuntoSelect.value = asuntoParam;
      }
    }

    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nombre = document.getElementById("cf-nombre");
      const email = document.getElementById("cf-email");
      const asunto = document.getElementById("cf-asunto");
      const mensaje = document.getElementById("cf-mensaje");
      const privacidad = document.getElementById("cf-privacidad");
      const statusBox = document.getElementById("contact-form-status");

      const fields = [
        {
          el: nombre,
          errId: "err-nombre",
          valid: () => nombre.value.trim().length >= 3,
          msg: "Por favor ingresa tu nombre completo (mínimo 3 caracteres).",
        },
        {
          el: email,
          errId: "err-email",
          valid: () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()),
          msg: "Por favor ingresa un correo electrónico válido.",
        },
        {
          el: mensaje,
          errId: "err-mensaje",
          valid: () => mensaje.value.trim().length >= 12,
          msg: "Por favor escribe un mensaje de al menos 12 caracteres.",
        },
        {
          el: privacidad,
          errId: "err-privacidad",
          valid: () => privacidad.checked,
          msg: "Debes autorizar el tratamiento de datos para poder responderte.",
        },
      ];

      let firstInvalid = null;
      fields.forEach((f) => {
        const errEl = document.getElementById(f.errId);
        const groupEl = f.el.closest(".form-group, .checkbox-row");
        if (!f.valid()) {
          f.el.setAttribute("aria-invalid", "true");
          if (errEl) errEl.textContent = f.msg;
          if (groupEl && !isMotionReduced()) {
            groupEl.classList.remove("is-shaking");
            void groupEl.offsetWidth;
            groupEl.classList.add("is-shaking");
          }
          if (!firstInvalid) firstInvalid = f.el;
        } else {
          f.el.removeAttribute("aria-invalid");
          if (errEl) errEl.textContent = "";
          if (groupEl) groupEl.classList.remove("is-shaking");
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        if (statusBox) {
          statusBox.hidden = false;
          statusBox.className = "form-status form-status--error";
          statusBox.textContent = "Por favor revisa los campos marcados antes de enviar tu mensaje.";
        }
        announce("El formulario tiene campos pendientes por corregir.");
        return;
      }

      const subjectLabel = asunto.options[asunto.selectedIndex].text;
      const mailtoHref = `mailto:contacto@fundafe.org?subject=${encodeURIComponent(
        `[FUNDAFE Web] ${subjectLabel} — ${nombre.value.trim()}`
      )}&body=${encodeURIComponent(
        `Nombre: ${nombre.value.trim()}\nCorreo: ${email.value.trim()}\nTipo: ${subjectLabel}\n\nMensaje:\n${mensaje.value.trim()}`
      )}`;

      if (statusBox) {
        statusBox.hidden = false;
        statusBox.className = "form-status form-status--success";
        statusBox.innerHTML = `
          <strong>¡Gracias, ${nombre.value.trim()}!</strong> Tu solicitud sobre <em>${subjectLabel}</em> ha sido validada correctamente.
          <div style="margin-top: 12px;">
            <a class="btn btn--primary" href="${mailtoHref}" style="min-height: 44px; padding: 10px 20px; font-size: 0.88rem;">
              Enviar al canal institucional (contacto@fundafe.org)
            </a>
          </div>
        `;
      }
      announce("Solicitud validada correctamente.");
      contactForm.reset();
    });
  }

  /* 13. Interactive Iridescent Morpho Spotlight, 3D Micro-Tilt & Magnetic CTA Buttons */
  if (isFinePointer) {
    // Iridescent specular reflection + gentle 3D perspective tilt on signature circular cards
    document.querySelectorAll(".help-circle-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        if (isMotionReduced() || isHighContrast()) return;
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        card.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
        const rotY = (x - 0.5) * 9;
        const rotX = (0.5 - y) * 9;
        card.style.transform = `perspective(720px) translateY(-10px) scale(1.035) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
        card.style.setProperty("--mx", "24%");
        card.style.setProperty("--my", "18%");
      });
    });

    // Subtle 3D lift tilt on key transparency/KPI cards
    document.querySelectorAll(".transparency-card, .fin-kpi-card--indigo").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        if (isMotionReduced() || isHighContrast()) return;
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotY = (x - 0.5) * 4.5;
        const rotX = (0.5 - y) * 4.5;
        card.style.transform = `perspective(900px) translateY(-5px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });

    // Whisper-subtle magnetic nudge on Hero & Banner primary buttons
    document.querySelectorAll(".hero__actions .btn, .subpage-hero .btn, .reach-banner .btn").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        if (isMotionReduced() || isHighContrast()) return;
        const rect = btn.getBoundingClientRect();
        const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
        const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${(dy - 3).toFixed(1)}px, 0)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* 14. Ambient Morpho Butterfly Luminous Particle Canvas (Viewport-Only & Battery-Smart) */
  const particleSystems = [];

  function drawMorphoButterfly(ctx, x, y, size, flap, angle, alpha, isLightBg) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = alpha;
    const wingW = size * (0.42 + 0.58 * Math.abs(Math.cos(flap)));

    const grad = ctx.createLinearGradient(-wingW, -size, wingW, size);
    if (isLightBg) {
      grad.addColorStop(0, "#00a4c2");
      grad.addColorStop(0.55, "#006b94");
      grad.addColorStop(1, "#002065");
    } else {
      grad.addColorStop(0, "#6ef0ff");
      grad.addColorStop(0.55, "#00d2eb");
      grad.addColorStop(1, "#0076a3");
    }
    ctx.fillStyle = grad;

    // Left upper & lower wings
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-wingW * 0.9, -size * 0.95, -wingW * 1.25, -size * 0.1, -wingW * 0.18, size * 0.12);
    ctx.bezierCurveTo(-wingW * 0.9, size * 0.28, -wingW * 0.65, size * 0.85, 0, size * 0.34);
    ctx.closePath();
    ctx.fill();

    // Right upper & lower wings
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(wingW * 0.9, -size * 0.95, wingW * 1.25, -size * 0.1, wingW * 0.18, size * 0.12);
    ctx.bezierCurveTo(wingW * 0.9, size * 0.28, wingW * 0.65, size * 0.85, 0, size * 0.34);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function mountMorphoCanvas(host, options) {
    if (!host) return;
    const canvas = document.createElement("canvas");
    canvas.className = "morpho-particles";
    canvas.setAttribute("aria-hidden", "true");
    host.prepend(canvas);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isLight = Boolean(options.light);
    const moteCount = options.motes || 22;
    const butterflyCount = options.butterflies || 2;
    let width = 0;
    let height = 0;
    let rafId = null;
    let inView = false;

    const motes = [];
    const butterflies = [];

    function resize() {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seed() {
      motes.length = 0;
      butterflies.length = 0;
      for (let i = 0; i < moteCount; i += 1) {
        motes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.2 + Math.random() * (isLight ? 2.4 : 2.8),
          vx: (Math.random() - 0.5) * 0.28,
          vy: -(0.14 + Math.random() * 0.36),
          phase: Math.random() * Math.PI * 2,
          alpha: isLight ? 0.12 + Math.random() * 0.2 : 0.18 + Math.random() * 0.42,
        });
      }
      for (let i = 0; i < butterflyCount; i += 1) {
        butterflies.push({
          x: (0.12 + Math.random() * 0.76) * width,
          y: (0.15 + Math.random() * 0.75) * height,
          size: 9.5 + Math.random() * 7.5,
          vx: (Math.random() < 0.5 ? -1 : 1) * (0.28 + Math.random() * 0.28),
          vy: -(0.2 + Math.random() * 0.26),
          flap: Math.random() * Math.PI * 2,
          flapSpeed: 0.065 + Math.random() * 0.035,
          wobble: Math.random() * Math.PI * 2,
          alpha: isLight ? 0.22 + Math.random() * 0.14 : 0.24 + Math.random() * 0.2,
        });
      }
    }

    resize();
    seed();

    let lastDraw = 0;

    function frame(time) {
      if (!inView || document.hidden || isMotionReduced() || isHighContrast()) {
        rafId = null;
        if (isMotionReduced() || isHighContrast()) {
          ctx.clearRect(0, 0, width, height);
        }
        return;
      }

      if (time - lastDraw < 33) {
        rafId = window.requestAnimationFrame(frame);
        return;
      }
      lastDraw = time;

      ctx.clearRect(0, 0, width, height);

      // Luminous Morpho stardust motes
      for (let i = 0; i < motes.length; i += 1) {
        const m = motes[i];
        m.x += m.vx + Math.sin(time * 0.0008 + m.phase) * 0.16;
        m.y += m.vy;
        if (m.y < -12) {
          m.y = height + 12;
          m.x = Math.random() * width;
        }
        if (m.x < -12) m.x = width + 12;
        if (m.x > width + 12) m.x = -12;

        const twinkle = 0.65 + 0.35 * Math.sin(time * 0.0022 + m.phase);
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = isLight
          ? `rgba(0, 164, 194, ${(m.alpha * twinkle).toFixed(3)})`
          : `rgba(110, 240, 255, ${(m.alpha * twinkle).toFixed(3)})`;
        ctx.fill();
      }

      // Delicate drifting Morpho butterflies
      for (let i = 0; i < butterflies.length; i += 1) {
        const b = butterflies[i];
        b.flap += b.flapSpeed;
        b.wobble += 0.015;
        b.x += b.vx + Math.sin(b.wobble) * 0.25;
        b.y += b.vy + Math.cos(b.wobble * 0.8) * 0.15;

        if (b.y < -28) {
          b.y = height + 24;
          b.x = (0.1 + Math.random() * 0.8) * width;
        }
        if (b.x < -28) b.x = width + 24;
        if (b.x > width + 28) b.x = -24;

        const angle = Math.atan2(b.vy, b.vx) * 0.25 + Math.sin(b.wobble) * 0.14;
        drawMorphoButterfly(ctx, b.x, b.y, b.size, b.flap, angle, b.alpha, isLight);
      }

      rafId = window.requestAnimationFrame(frame);
    }

    function start() {
      if (rafId || !inView || document.hidden || isMotionReduced() || isHighContrast()) return;
      rafId = window.requestAnimationFrame(frame);
    }

    function stop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      ctx.clearRect(0, 0, width, height);
    }

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          inView = Boolean(entries[0] && entries[0].isIntersecting);
          if (inView) start();
        },
        { threshold: 0.02 }
      );
      obs.observe(host);
    } else {
      inView = true;
      start();
    }

    let resizeTimer = null;
    window.addEventListener(
      "resize",
      () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          resize();
          if (motes.length === 0) seed();
        }, 180);
      },
      { passive: true }
    );

    particleSystems.push({ start, stop });
  }

  // Mount ambient Morpho canvases on dark impact surfaces & light hero/program sections
  if (!window.matchMedia("(max-width: 768px)").matches) {
    mountMorphoCanvas(document.querySelector(".hero__content"), { light: true, motes: 16, butterflies: 3 });
    mountMorphoCanvas(document.querySelector(".help-section"), { light: true, motes: 12, butterflies: 2 });
    mountMorphoCanvas(document.querySelector(".programs-section"), { light: true, motes: 12, butterflies: 2 });
  }
  mountMorphoCanvas(document.querySelector(".split-media__right"), { light: false, motes: 18, butterflies: 3 });
  mountMorphoCanvas(document.querySelector(".reach-banner"), { light: false, motes: 20, butterflies: 3 });
  mountMorphoCanvas(document.querySelector(".subpage-hero"), { light: false, motes: 18, butterflies: 2 });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      particleSystems.forEach((sys) => sys.start());
    }
  });

  // React instantly when Accessibility Panel toggles "Pausar Animaciones" or "Alto Contraste"
  if ("MutationObserver" in window) {
    const a11yObs = new MutationObserver(() => {
      if (isMotionReduced()) {
        revealAllImmediately();
        restoreHeroHeadlineStatic();
        kineticAccents.forEach((el) => {
          el.textContent = el.dataset.kineticText || el.textContent;
          el.style.minWidth = "";
          el.classList.add("is-typed");
        });
        particleSystems.forEach((sys) => sys.stop());
        if (heroPhoto) heroPhoto.style.setProperty("--hero-parallax", "0px");
      } else if (isHighContrast()) {
        particleSystems.forEach((sys) => sys.stop());
      } else {
        particleSystems.forEach((sys) => sys.start());
      }
    });
    a11yObs.observe(root, { attributes: true, attributeFilter: ["class"] });
  }
})();
