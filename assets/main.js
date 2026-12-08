// Ambient bubbles, scroll reveal, banner parallax and tilt.
(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  var mobile = window.matchMedia("(max-width: 860px)");

  var yearEl = document.querySelector("[data-year]");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  var progress = document.querySelector(".progress");
  var header = document.querySelector(".header");
  var sections = [].slice.call(document.querySelectorAll(".hero, .work, .about__screen, .games__screen"));
  var parallax = [].slice.call(document.querySelectorAll("[data-parallax]"));
  var lastY = 0;
  var nearTop = false;

  /* Pointer at the top edge ------------------------------------------------- */

  if (header) {
    var nearTopTimer = 0;
    var readPointer = function (event) {
      if (event.pointerType === "touch") {
        // A finger only rests on the top strip for a moment.
        window.clearTimeout(nearTopTimer);
        if (event.clientY > 180) nearTop = false;
      } else if (event.clientY > 180) {
        nearTop = false;
      }

      if (event.clientY <= 120) {
        nearTop = true;
        header.classList.remove("is-hidden");
        if (event.pointerType === "touch") {
          nearTopTimer = window.setTimeout(function () {
            nearTop = false;
          }, 1400);
        }
      }
    };
    if (window.PointerEvent) {
      // Tap or drag at the top edge brings the bar back on a phone too.
      document.addEventListener("pointerdown", readPointer, { passive: true });
      document.addEventListener("pointermove", readPointer, { passive: true });
    } else {
      document.addEventListener("mousemove", readPointer, { passive: true });
    }
  }

  /* Bubbles --------------------------------------------------------------- */

  var field = document.querySelector("[data-bubbles]");
  if (field && !reduced.matches) {
    var count = Math.min(16, Math.max(8, Math.round(window.innerWidth / 100)));
    for (var i = 0; i < count; i++) {
      var bubble = document.createElement("span");
      var size = 10 + Math.pow(Math.random(), 2) * 80;
      var duration = 34 + Math.random() * 26;
      bubble.className = "bubble";
      bubble.style.setProperty("--size", size.toFixed(0) + "px");
      bubble.style.setProperty("--dur", duration.toFixed(1) + "s");
      bubble.style.setProperty("--delay", (-Math.random() * duration).toFixed(1) + "s");
      bubble.style.setProperty("--dx", ((Math.random() * 2 - 1) * 46).toFixed(0) + "px");
      bubble.style.setProperty("--o", (0.04 + Math.random() * 0.08).toFixed(2));
      bubble.style.left = (Math.random() * 100).toFixed(1) + "%";
      field.appendChild(bubble);
    }
  }

  /* Reveal ---------------------------------------------------------------- */

  var items = [].slice.call(document.querySelectorAll("[data-reveal]"));
  var revealAll = function () {
    items.forEach(function (el) {
      el.classList.add("is-in");
    });
  };

  if (!items.length) {
    // nothing to reveal
  } else if (!("IntersectionObserver" in window) || reduced.matches) {
    revealAll();
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 }
    );
    items.forEach(function (el) {
      observer.observe(el);
    });
    // Failsafe: anything already on screen is never left invisible, but the
    // sections further down still get to animate when they arrive.
    window.setTimeout(function () {
      items.forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.95) el.classList.add("is-in");
      });
    }, 1600);
  }

  /* Scroll-driven motion -------------------------------------------------- */

  var ticking = false;

  function update() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset || 0;

    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;

    if (progress) progress.style.transform = "scaleX(" + ratio.toFixed(4) + ")";

    if (header && !reduced.matches) {
      // The pointer resting near the top edge keeps the bar where it is.
      if (y > 160 && y > lastY + 6 && !nearTop) header.classList.add("is-hidden");
      else if (y < lastY - 6 || y < 90) header.classList.remove("is-hidden");
    }

    lastY = y;

    if (reduced.matches) return;

    // A section fades out over the screen it takes to leave the top. Taller
    // sections keep their content: on a phone they run for more than a screen.
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().height > window.innerHeight * 1.02) {
        section.style.setProperty("--out", "0");
        return;
      }
      var out = (y - section.offsetTop) / window.innerHeight;
      section.style.setProperty("--out", (out < 0 ? 0 : out > 1 ? 1 : out).toFixed(3));
    });


    parallax.forEach(function (frame) {
      var rect = frame.getBoundingClientRect();
      if (rect.bottom < -260 || rect.top > window.innerHeight + 260) return;
      var offset = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
      frame.style.setProperty("--py", (offset * -20).toFixed(2) + "px");
    });
  }

  function requestUpdate() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
  if (typeof reduced.addEventListener === "function") {
    reduced.addEventListener("change", requestUpdate);
  }
  update();

  /* The games list: eased scrolling and the branch zigzagging down it ------- */

  (function () {
    var scroller = document.querySelector(".games__scroll");
    if (!scroller) return;

    var list = scroller.querySelector(".games__list");
    var tree = scroller.querySelector(".games__tree");
    var line = scroller.querySelector(".games__tree-line");
    var fill = scroller.querySelector(".games__tree-fill");
    var tip = scroller.querySelector(".games__tree-tip");
    var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var now = 0;
    var goal = 0;
    var frame = 0;
    var length = 0;

    function travel() {
      return Math.max(0, scroller.scrollHeight - scroller.clientHeight);
    }

    // One point per card, on the edge facing the middle, so the line zigzags.
    // The turns are rounded off, which is what makes it read as a branch.
    function shape() {
      // Measure with the reveal translation removed, so the branch meets the
      // covers where they settle rather than where they start.
      list.classList.add("is-measuring");

      var box = scroller.getBoundingClientRect();
      var offset = scroller.scrollTop;
      var cards = list.children;
      var points = [];
      var spine = mobile.matches;

      for (var i = 0; i < cards.length; i++) {
        var card = cards[i];
        var art = card.querySelector(".game__art");
        var rect = art.getBoundingClientRect();
        var last = i === cards.length - 1;

        if (spine) {
          // Stacked on a phone, the cards share one edge, so the branch is a
          // straight spine from the first cover down to the last.
          var frame = card.getBoundingClientRect();
          points.push({
            x: frame.left - box.left + 12,
            y: (i === 0 ? rect.top : last ? rect.bottom : rect.top) - box.top + offset
          });
        } else {
          // The branch meets each cover at the middle of its inner edge.
          points.push({
            x: (i % 2 === 0 ? rect.right : rect.left) - box.left,
            y: rect.top - box.top + offset + rect.height / 2
          });
        }
      }

      if (!points.length) {
        list.classList.remove("is-measuring");
        return;
      }

      // A straight leg between covers with the corners softened just enough to
      // look drawn, which is what gives the branch its zigzag.
      var radius = 18;
      var d = "M " + points[0].x.toFixed(1) + " " + points[0].y.toFixed(1);

      for (var p = 1; p < points.length; p++) {
        var from = points[p - 1];
        var to = points[p];
        var next = points[p + 1];
        var runIn = Math.hypot(to.x - from.x, to.y - from.y) || 1;
        var runOut = next ? Math.hypot(next.x - to.x, next.y - to.y) || 1 : 0;
        var r = Math.min(radius, runIn / 2, runOut ? runOut / 2 : radius);
        var ix = (to.x - from.x) / runIn;
        var iy = (to.y - from.y) / runIn;

        d += " L " + (to.x - ix * r).toFixed(1) + " " + (to.y - iy * r).toFixed(1);

        if (next) {
          var ox = (next.x - to.x) / runOut;
          var oy = (next.y - to.y) / runOut;
          d += " Q " + to.x.toFixed(1) + " " + to.y.toFixed(1) + " " +
            (to.x + ox * r).toFixed(1) + " " + (to.y + oy * r).toFixed(1);
        } else {
          d += " L " + to.x.toFixed(1) + " " + to.y.toFixed(1);
        }
      }

      list.classList.remove("is-measuring");

      tree.setAttribute("height", String(scroller.scrollHeight));
      line.setAttribute("d", d);
      fill.setAttribute("d", d);
      length = fill.getTotalLength();
      fill.style.strokeDasharray = length + " " + length;

      paint();
    }

    function paint() {
      if (!length) return;
      var p;

      if (mobile.matches) {
        // On a phone the list moves with the page, so the page position draws
        // the branch, completing as the list passes the bottom of the screen.
        var box = scroller.getBoundingClientRect();
        var vh = window.innerHeight || 1;
        var drawn = vh * 0.9 - box.top;
        p = box.height > 0 ? Math.min(1, Math.max(0, drawn / box.height)) : 1;
      } else {
        var max = travel();
        p = max > 0 ? Math.min(1, Math.max(0, now / max)) : 1;
      }

      fill.style.strokeDashoffset = (length * (1 - p)).toFixed(2);

      var point = fill.getPointAtLength(length * p);
      tip.setAttribute("cx", point.x.toFixed(1));
      tip.setAttribute("cy", point.y.toFixed(1));
    }

    function glide() {
      var d = goal - now;
      if (Math.abs(d) < 0.4) {
        now = goal;
        scroller.scrollTop = now;
        paint();
        frame = 0;
        return;
      }
      now += d * 0.16;
      scroller.scrollTop = now;
      paint();
      frame = window.requestAnimationFrame(glide);
    }

    function kick() {
      if (!frame) frame = window.requestAnimationFrame(glide);
    }

    scroller.addEventListener("wheel", function (event) {
      if (!event.deltaY || mobile.matches) return;

      var max = travel();
      var ceiling = now <= 0.5 && goal <= 0.5;
      var floor = now >= max - 0.5 && goal >= max - 0.5;

      // At either end the wheel goes back to the page, so scrolling up from the
      // first card returns to About instead of stopping dead.
      if (calm || (event.deltaY < 0 && ceiling) || (event.deltaY > 0 && floor)) return;

      event.preventDefault();
      event.stopPropagation();
      goal = Math.min(max, Math.max(0, goal + event.deltaY * 1.6));
      kick();
    }, { passive: false });

    // Anything that moves the list without the easing (keys, dragging the bar)
    // is taken as the new position; our own writes are close to `now` already.
    scroller.addEventListener("scroll", function () {
      var pos = scroller.scrollTop;
      if (Math.abs(pos - now) <= 1) return;
      now = goal = pos;
      paint();
    }, { passive: true });

    // Each card arrives as it enters the screen, on its own.
    var cards = [].slice.call(list.children);

    if (!("IntersectionObserver" in window) || calm) {
      cards.forEach(function (card) {
        card.classList.add("is-in");
      });
    } else {
      var cardObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-in");
            cardObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
      );
      cards.forEach(function (card) {
        cardObserver.observe(card);
      });
    }

    window.addEventListener("scroll", function () {
      if (mobile.matches) paint();
    }, { passive: true });

    window.addEventListener("resize", shape);
    window.addEventListener("load", shape);
    if (typeof window.ResizeObserver === "function") {
      new window.ResizeObserver(shape).observe(list);
    }
    shape();
  })();

  /* Smooth scroll --------------------------------------------------------- */

  var lenis = null;

  function easeInOut(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  if (typeof window.Lenis === "function") {
    lenis = new window.Lenis({
      autoRaf: true,
      lerp: 0.09,
      wheelMultiplier: 1,
      smoothWheel: false,
      touchMultiplier: 1.6
    });

    [].slice.call(document.querySelectorAll('a[href^="#"]')).forEach(function (link) {
      link.addEventListener("click", function (event) {
        var hash = link.getAttribute("href");
        if (!hash || hash === "#") return;

        var target = document.querySelector(hash);
        if (!target) return;

        event.preventDefault();
        lenis.scrollTo(target, { duration: 1.6, lock: true, easing: easeInOut });

        if (window.history && history.pushState) history.pushState(null, "", hash);

        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      });
    });

    /* One gesture moves a whole section. */

    var paging = false;

    function stops() {
      var list = sections.map(function (section) {
        return section.offsetTop;
      });

      var end = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (list[list.length - 1] < end - 24) list.push(end);
      return list;
    }

    function step(direction) {
      if (paging) return;

      var list = stops();
      var here = 0;

      for (var i = 0; i < list.length; i++) {
        if (window.scrollY >= list[i] - 8) here = i;
      }

      var next = Math.max(0, Math.min(list.length - 1, here + direction));
      if (next === here) return;

      paging = true;
      var release = function () {
        paging = false;
      };

      lenis.scrollTo(list[next], { duration: 1.1, lock: true, easing: easeInOut, onComplete: release });
      window.setTimeout(release, 1500);
    }

    // Paging only makes sense while every section still fits one screen.
    function fitsOneScreen() {
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].offsetHeight > window.innerHeight + 8) return false;
      }
      return true;
    }

    window.addEventListener(
      "wheel",
      function (event) {
        if (reduced.matches || !fitsOneScreen()) return;
        // A list that scrolls on its own keeps the wheel until it hits an end.
        var inner = event.target instanceof Element ? event.target.closest("[data-scroll]") : null;
        if (inner) {
          var room = inner.scrollHeight - inner.clientHeight;
          if (room > 0) {
            if (event.deltaY < 0 && inner.scrollTop > 0) return;
            if (event.deltaY > 0 && inner.scrollTop < room - 1) return;
          }
        }
        event.preventDefault();
        if (paging || Math.abs(event.deltaY) < 3) return;
        step(event.deltaY > 0 ? 1 : -1);
      },
      { passive: false }
    );

    window.addEventListener("keydown", function (event) {
      if (reduced.matches || !fitsOneScreen()) return;
      if (document.activeElement && document.activeElement.closest("[data-scroll]")) return;

      if (event.key === "ArrowDown" || event.key === "PageDown") {
        event.preventDefault();
        step(1);
      } else if (event.key === "ArrowUp" || event.key === "PageUp") {
        event.preventDefault();
        step(-1);
      }
    });
  }

  /* Banner tilt ----------------------------------------------------------- */

  if (finePointer.matches) {
    [].slice.call(document.querySelectorAll("[data-tilt]")).forEach(function (frame) {
      frame.addEventListener(
        "pointermove",
        function (event) {
          if (reduced.matches) return;
          var rect = frame.getBoundingClientRect();
          var px = (event.clientX - rect.left) / rect.width - 0.5;
          var py = (event.clientY - rect.top) / rect.height - 0.5;
          frame.style.setProperty("--rx", (py * -2).toFixed(2) + "deg");
          frame.style.setProperty("--ry", (px * 2).toFixed(2) + "deg");
        },
        { passive: true }
      );
      frame.addEventListener("pointerleave", function () {
        frame.style.setProperty("--rx", "0deg");
        frame.style.setProperty("--ry", "0deg");
      });
    });
  }
})();
