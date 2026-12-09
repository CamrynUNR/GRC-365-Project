/* Site-wide interactive effects (styles live in css/fx.css):
   - maroon curtain page transition between pages of the site
   - fade-in on scroll
   - reading progress bar on the case studies
   - collage that tilts toward the cursor, with a spinning record (Home)
   - Cursive Quest characters that hop when touched */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Page transition ---------- */
  function isInternalPage(link, event) {
    if (event.defaultPrevented || event.button !== 0) return false;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
    if (link.target && link.target !== "_self") return false;
    if (link.hasAttribute("download")) return false;
    var url = new URL(link.href, location.href);
    if (url.protocol !== location.protocol || url.host !== location.host) return false;
    if (!/\.html?$|\/$/.test(url.pathname)) return false;
    // A link to a spot on the same page just scrolls
    if (url.pathname === location.pathname && url.search === location.search) return false;
    return true;
  }

  if (!reduceMotion) {
    document.addEventListener("click", function (event) {
      var link = event.target.closest && event.target.closest("a[href]");
      if (!link || !isInternalPage(link, event)) return;
      event.preventDefault();
      var curtain = document.createElement("div");
      curtain.className = "pt-curtain";
      curtain.setAttribute("aria-hidden", "true");
      curtain.innerHTML = "<span>✦</span>";
      document.body.appendChild(curtain);
      setTimeout(function () {
        location.href = link.href;
      }, 420);
    });

    // Coming back with the browser's back button can restore the old page
    // with the curtain still down, so clear it.
    window.addEventListener("pageshow", function (event) {
      if (!event.persisted) return;
      document.querySelectorAll(".pt-curtain").forEach(function (el) {
        el.remove();
      });
    });
  }

  /* ---------- Fade-in on scroll ---------- */
  var revealSelector = [
    "main > section",
    "main > ul > li",
    ".page section",
    ".page footer",
    ".about__collage",
    ".about__content",
    ".facts",
    ".skills-block",
    ".details__side > section",
    ".pf-toc",
    ".pf-footer"
  ].join(",");

  if (!reduceMotion) {
    var candidates = Array.prototype.slice.call(document.querySelectorAll(revealSelector));
    // Skip pieces whose parent is already fading in, and anything already on screen
    var pending = candidates.filter(function (el) {
      for (var p = el.parentElement; p; p = p.parentElement) {
        if (candidates.indexOf(p) !== -1) return false;
      }
      return el.getBoundingClientRect().top > window.innerHeight * 0.9;
    });
    pending.forEach(function (el) {
      el.classList.add("reveal");
    });

    // Checked on scroll (a handful of elements, at most once per frame)
    var revealQueued = false;
    var revealCheck = function () {
      revealQueued = false;
      var line = window.innerHeight * 0.92;
      pending = pending.filter(function (el) {
        if (el.getBoundingClientRect().top < line) {
          el.classList.add("is-visible");
          return false;
        }
        return true;
      });
      if (!pending.length) {
        window.removeEventListener("scroll", queueReveal);
        window.removeEventListener("resize", queueReveal);
      }
    };
    var queueReveal = function () {
      if (!revealQueued) {
        revealQueued = true;
        requestAnimationFrame(revealCheck);
      }
    };
    if (pending.length) {
      window.addEventListener("scroll", queueReveal, { passive: true });
      window.addEventListener("resize", queueReveal);
    }
  }

  /* ---------- Reading progress bar (case studies) ---------- */
  if (document.querySelector("main.page")) {
    var bar = document.createElement("div");
    bar.className = "read-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);

    var ticking = false;
    var update = function () {
      ticking = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = "scaleX(" + progress + ")";
    };
    var request = function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    update();
  }

  /* ---------- Collage: tilt toward the cursor, record speeds up on hover ---------- */
  var collage = document.querySelector(".collage");
  if (collage && !reduceMotion) {
    var area = collage.closest(".about") || collage;
    var finePointer = window.matchMedia("(pointer: fine)").matches;

    if (finePointer) {
      area.addEventListener("mousemove", function (event) {
        var box = collage.getBoundingClientRect();
        var x = (event.clientX - (box.left + box.width / 2)) / box.width;
        var y = (event.clientY - (box.top + box.height / 2)) / box.height;
        x = Math.max(-1, Math.min(1, x));
        y = Math.max(-1, Math.min(1, y));
        collage.style.setProperty("--ry", (x * 10).toFixed(2) + "deg");
        collage.style.setProperty("--rx", (-y * 8).toFixed(2) + "deg");
      });
      area.addEventListener("mouseleave", function () {
        collage.style.setProperty("--ry", "0deg");
        collage.style.setProperty("--rx", "0deg");
      });
    }

    var record = collage.querySelector(".collage__disc--record");
    var spin = record && record.getAnimations ? record.getAnimations()[0] : null;
    if (spin && spin.updatePlaybackRate) {
      collage.addEventListener("mouseenter", function () {
        spin.updatePlaybackRate(4);
      });
      collage.addEventListener("mouseleave", function () {
        spin.updatePlaybackRate(1);
      });
      // A tap on a phone gives the record a quick burst
      collage.addEventListener("click", function () {
        spin.updatePlaybackRate(6);
        setTimeout(function () {
          spin.updatePlaybackRate(finePointer && collage.matches(":hover") ? 4 : 1);
        }, 1200);
      });
    }
  }

  /* ---------- Cursive Quest characters ---------- */
  if (!reduceMotion) {
    var play = function (img, name) {
      if (img.classList.contains("char-hop") || img.classList.contains("char-spin")) return;
      img.classList.add(name);
      img.addEventListener(
        "animationend",
        function () {
          img.classList.remove(name);
        },
        { once: true }
      );
    };
    document.querySelectorAll(".pf-chars__track img, .characters__track img").forEach(function (img) {
      img.addEventListener("mouseenter", function () {
        play(img, "char-hop");
      });
      // Clicking (or tapping) does a full flip
      img.addEventListener("click", function () {
        img.classList.remove("char-hop");
        play(img, "char-spin");
      });
    });
  }
})();
