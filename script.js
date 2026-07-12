// Reveal-on-scroll: elements with .reveal fade/slide in when they enter the viewport.
// No-JS / IntersectionObserver-unsupported fallback: content stays visible via
// the base .reveal { opacity: 0 } rule only being reachable once this runs —
// see the immediate "add visible to everything" branch below.
(function () {
  var els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    els.forEach(function (el) { el.classList.add("visible"); });
    return;
  }
  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  els.forEach(function (el) { io.observe(el); });
})();
