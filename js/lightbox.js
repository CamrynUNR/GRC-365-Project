/* Click-to-enlarge for case-study screenshots.
   Any screenshot (.k-shot, .k-ref, [data-zoom], or an image inside a figure) opens full
   size in an overlay. Close with the × button, a click anywhere, or Escape.
   Styles live in css/kakeibo.css (.lb-*). */
(function () {
  "use strict";

  var page = document.querySelector("main.page");
  if (!page) return;

  var images = Array.prototype.filter.call(
    page.querySelectorAll(".k-shot, .k-ref, figure img, img[data-zoom]"),
    function (img) {
      // Skip the laptop mockup in the hero and decorative images
      return !img.closest(".macbook") && img.getAttribute("alt");
    }
  );
  if (!images.length) return;

  var overlay = document.createElement("div");
  overlay.className = "lb";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", "Enlarged image");
  overlay.hidden = true;
  overlay.innerHTML =
    '<button class="lb__close" type="button" aria-label="Close enlarged image">×</button>' +
    '<figure class="lb__figure"><img class="lb__img" alt=""><figcaption class="lb__caption"></figcaption></figure>';
  document.body.appendChild(overlay);

  var bigImg = overlay.querySelector(".lb__img");
  var caption = overlay.querySelector(".lb__caption");
  var closeBtn = overlay.querySelector(".lb__close");
  var opener = null;

  function captionFor(img) {
    var fig = img.closest("figure");
    var cap = fig && fig.querySelector("figcaption");
    return cap ? cap.textContent.trim() : img.alt;
  }

  function open(img) {
    opener = img;
    bigImg.src = img.currentSrc || img.src;
    bigImg.alt = img.alt;
    caption.textContent = captionFor(img);
    overlay.hidden = false;
    document.documentElement.classList.add("lb-open");
    // Next frame so the fade-in transition runs
    requestAnimationFrame(function () {
      overlay.classList.add("lb--show");
    });
    closeBtn.focus();
  }

  function close() {
    if (overlay.hidden) return;
    overlay.classList.remove("lb--show");
    document.documentElement.classList.remove("lb-open");
    overlay.hidden = true;
    if (opener) opener.focus();
  }

  images.forEach(function (img) {
    img.classList.add("lb-zoomable");
    img.setAttribute("tabindex", "0");
    img.setAttribute("role", "button");
    img.setAttribute("aria-label", "Enlarge image: " + img.alt);
    img.addEventListener("click", function () {
      open(img);
    });
    img.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open(img);
      }
    });
  });

  overlay.addEventListener("click", close);
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") close();
    // Keep keyboard focus on the close button while open
    if (event.key === "Tab" && !overlay.hidden) {
      event.preventDefault();
      closeBtn.focus();
    }
  });
})();
