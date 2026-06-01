/* ============================================================
   GabTech - interactions + motion
   MOTION_INTENSITY 5: scroll-reveal, hero entrance, counters, hover.
   All motion honors prefers-reduced-motion (collapses to static).
   No window scroll listeners for animation - GSAP ScrollTrigger only.
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) document.documentElement.classList.add("no-motion");

  /* ---------- Year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Navbar: scrolled state (rAF-throttled, passive) ---------- */
  var nav = document.querySelector(".nav-x");
  if (nav) {
    var ticking = false;
    var onScroll = function () {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          nav.classList.toggle("scrolled", window.scrollY > 24);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Mobile drawer ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var drawer = document.querySelector(".mobile-drawer");
  if (toggle && drawer) {
    var setOpen = function (open) {
      drawer.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    };
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    drawer.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { setOpen(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
  }

  /* ---------- Accordion ---------- */
  document.querySelectorAll(".accordion-x .ac-head").forEach(function (head) {
    head.addEventListener("click", function () {
      var body = head.nextElementSibling;
      var open = head.getAttribute("aria-expanded") === "true";
      // close siblings in same accordion
      var group = head.closest(".accordion-x");
      if (group) {
        group.querySelectorAll(".ac-head").forEach(function (h) {
          h.setAttribute("aria-expanded", "false");
          if (h.nextElementSibling) h.nextElementSibling.style.maxHeight = "0px";
        });
      }
      if (!open) {
        head.setAttribute("aria-expanded", "true");
        body.style.maxHeight = body.scrollWidth ? body.firstElementChild.offsetHeight + 48 + "px" : "600px";
        body.style.maxHeight = body.firstElementChild.scrollHeight + 24 + "px";
      }
    });
  });

  /* ---------- GSAP scroll reveals + counters ---------- */
  if (reduceMotion || typeof window.gsap === "undefined") {
    // static fallback: ensure everything is visible, set final counter values
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      el.style.opacity = "1"; el.style.transform = "none";
    });
    document.querySelectorAll("[data-count]").forEach(function (el) {
      el.textContent = el.getAttribute("data-count");
    });
    return;
  }

  var gsap = window.gsap;
  gsap.registerPlugin(window.ScrollTrigger);

  /* Hero entrance */
  var heroBits = gsap.utils.toArray("[data-hero]");
  if (heroBits.length) {
    gsap.set(heroBits, { opacity: 0, y: 28 });
    gsap.to(heroBits, {
      opacity: 1, y: 0, duration: 0.9, ease: "power3.out",
      stagger: 0.09, delay: 0.15
    });
  }

  /* Generic reveals */
  gsap.utils.toArray("[data-reveal]").forEach(function (el) {
    var delay = parseFloat(el.getAttribute("data-delay")) || 0;
    gsap.to(el, {
      opacity: 1, y: 0, duration: 0.8, ease: "power3.out", delay: delay,
      scrollTrigger: { trigger: el, start: "top 85%", once: true }
    });
  });

  /* Staggered groups */
  gsap.utils.toArray("[data-reveal-group]").forEach(function (group) {
    var kids = group.querySelectorAll("[data-reveal-item]");
    gsap.set(kids, { opacity: 0, y: 26 });
    gsap.to(kids, {
      opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.08,
      scrollTrigger: { trigger: group, start: "top 80%", once: true }
    });
  });

  /* Counters */
  gsap.utils.toArray("[data-count]").forEach(function (el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = (el.getAttribute("data-count").split(".")[1] || "").length;
    var suffix = el.getAttribute("data-suffix") || "";
    var obj = { v: 0 };
    ScrollTrigger.create({
      trigger: el, start: "top 90%", once: true,
      onEnter: function () {
        gsap.to(obj, {
          v: target, duration: 1.6, ease: "power2.out",
          onUpdate: function () {
            el.textContent = obj.v.toFixed(decimals) + suffix;
          }
        });
      }
    });
  });

})();
