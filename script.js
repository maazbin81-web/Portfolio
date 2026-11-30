// Maaz Bin Zubair — portfolio interactions
(function () {
  "use strict";

  var nav = document.getElementById("nav");
  var toggle = document.getElementById("navToggle");
  var links = document.getElementById("navLinks");

  /* Sticky nav background */
  var onScroll = function () {
    if (window.scrollY > 12) nav.classList.add("is-stuck");
    else nav.classList.remove("is-stuck");
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Mobile menu */
  var setMenu = function (open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    links.classList.toggle("is-open", open);
  };

  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });

  links.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenu(false);
  });

  document.addEventListener("click", function (e) {
    if (!links.classList.contains("is-open")) return;
    if (links.contains(e.target) || toggle.contains(e.target)) return;
    setMenu(false);
  });

  /* Scroll reveal */
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          // stagger siblings slightly for a calmer entrance
          var siblings = Array.prototype.slice.call(el.parentNode.children).indexOf(el);
          el.style.transitionDelay = Math.min(siblings, 4) * 70 + "ms";
          el.classList.add("is-in");
          io.unobserve(el);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* Active nav link */
  var sections = ["about", "work", "skills", "contact"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  var navAnchors = Array.prototype.slice.call(
    links.querySelectorAll('a[href^="#"]:not(.nav__cta)')
  );

  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navAnchors.forEach(function (a) {
            a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id);
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* Hero 3D parallax — the scene leans gently with the pointer */
  var scene = document.getElementById("scene");
  var stage = document.getElementById("sceneStage");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (scene && stage && !calm && finePointer) {
    var frame = null;
    var mx = 0;
    var my = 0;

    scene.addEventListener("mousemove", function (e) {
      var box = scene.getBoundingClientRect();
      mx = ((e.clientX - box.left) / box.width - 0.5) * 2;
      my = ((e.clientY - box.top) / box.height - 0.5) * 2;
      if (frame) return;
      frame = window.requestAnimationFrame(function () {
        frame = null;
        stage.style.setProperty("--px", (mx * 2.2).toFixed(2) + "deg");
        stage.style.setProperty("--py", (my * -1.8).toFixed(2) + "deg");
      });
    });

    scene.addEventListener("mouseleave", function () {
      stage.style.setProperty("--px", "0deg");
      stage.style.setProperty("--py", "0deg");
    });
  }

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* Smooth anchor scrolling */
  var easeInOut = function (p) {
    return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  };

  document.addEventListener("click", function (e) {
    if (!e.target || !e.target.closest) return;
    var link = e.target.closest('a[href^="#"]');
    if (!link) return;
    var hash = link.getAttribute("href");
    if (!hash || hash.length < 2) return;

    var target = document.querySelector(hash);
    if (!target) return;

    e.preventDefault();
    var from = window.scrollY;
    var to = target.getBoundingClientRect().top + from - 84;
    if (to < 0) to = 0;

    var root = document.documentElement;
    var previousBehavior = root.style.scrollBehavior;

    if (reducedMotion) {
      window.scrollTo(0, to);
    } else {
      var start = null;
      var duration = 760;
      var step = function (now) {
        if (start === null) {
          start = now;
          root.style.scrollBehavior = "auto";
        }
        var p = Math.min((now - start) / duration, 1);
        window.scrollTo(0, from + (to - from) * easeInOut(p));
        if (p < 1) {
          window.requestAnimationFrame(step);
        } else {
          root.style.scrollBehavior = previousBehavior;
        }
      };
      window.requestAnimationFrame(step);
    }

    if (hash !== "#top" && history.replaceState) {
      history.replaceState(null, "", hash);
    }
  });

  /* Name leans with the pointer */
  var nameEl = document.querySelector(".intro__name");
  var introEl = document.querySelector(".intro");

  if (nameEl && introEl && !reducedMotion && canHover) {
    introEl.addEventListener("mousemove", function (e) {
      var box = introEl.getBoundingClientRect();
      var x = (e.clientX - box.left) / box.width - 0.5;
      var y = (e.clientY - box.top) / box.height - 0.5;
      nameEl.style.setProperty("--ny", (x * 2.2).toFixed(2) + "deg");
      nameEl.style.setProperty("--nx", (y * -1.4).toFixed(2) + "deg");
    });

    introEl.addEventListener("mouseleave", function () {
      nameEl.style.setProperty("--ny", "0deg");
      nameEl.style.setProperty("--nx", "0deg");
    });
  }

  /* The 3D object drifts with the scroll and leans with the pointer */
  var heroObject = document.querySelector(".hero3d");

  if (heroObject && introEl && !reducedMotion) {
    var drift = 0;
    var leanX = 0;
    var leanY = 0;
    var queued = false;

    var renderObject = function () {
      queued = false;
      heroObject.style.transform =
        "translate3d(" + leanX.toFixed(1) + "px, " + (drift + leanY).toFixed(1) + "px, 0)";
    };
    var queueObject = function () {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(renderObject);
    };

    window.addEventListener(
      "scroll",
      function () {
        drift = window.scrollY * 0.045;
        queueObject();
      },
      { passive: true }
    );

    if (canHover) {
      introEl.addEventListener("mousemove", function (e) {
        var box = introEl.getBoundingClientRect();
        var x = (e.clientX - box.left) / box.width;
        var y = (e.clientY - box.top) / box.height;

        leanX = (x - 0.5) * -30;
        leanY = (y - 0.5) * -24;
        queueObject();

        /* the light in the background follows the pointer too */
        introEl.style.setProperty("--gx", (x * 100).toFixed(1) + "%");
        introEl.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
        introEl.classList.add("is-live");
      });

      introEl.addEventListener("mouseleave", function () {
        leanX = 0;
        leanY = 0;
        queueObject();
        introEl.classList.remove("is-live");
      });
    }
  }

  /* Screenshots tilt very slightly under the pointer */
  if (!reducedMotion && canHover) {
    Array.prototype.forEach.call(document.querySelectorAll(".project__shot"), function (card) {
      card.addEventListener("mousemove", function (e) {
        var box = card.getBoundingClientRect();
        var x = (e.clientX - box.left) / box.width - 0.5;
        var y = (e.clientY - box.top) / box.height - 0.5;
        card.style.setProperty("--ry", (x * 1.8).toFixed(2) + "deg");
        card.style.setProperty("--rx", (y * -1.4).toFixed(2) + "deg");
      });

      card.addEventListener("mouseleave", function () {
        card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--rx", "0deg");
      });
    });
  }

  /* 3D terrain behind the hero — the swell lifts and ripples around the pointer */
  (function () {
    var canvas = document.getElementById("terrain");
    var stage = document.querySelector(".intro");
    if (!canvas || !stage) return;

    var ctx = canvas.getContext("2d");
    var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var COLS = 21;
    var ROWS = 26;
    var W = 0;
    var H = 0;
    var f = 620;
    var horizon = 0;
    var worldX = [];
    var depthZ = [];
    var baseY = [];
    var columnGradient = null;
    var frameId = null;
    var pointerX = 0.5;
    var pointerY = 0.5;
    var pointerOn = false;
    var start = null;

    var layout = function () {
      var rect = stage.getBoundingClientRect();
      W = Math.max(1, Math.round(rect.width));
      H = Math.max(1, Math.round(rect.height));
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      f = Math.max(520, W * 0.58);
      horizon = H * 0.36;

      var z0 = 10;
      var zMax = 104;
      var spread = (0.62 * W * z0) / f;

      worldX = [];
      for (var c = 0; c < COLS; c++) {
        worldX.push(-spread + (2 * spread * c) / (COLS - 1));
      }

      depthZ = [];
      baseY = [];
      for (var r = 0; r < ROWS; r++) {
        var z = z0 * Math.pow(zMax / z0, r / (ROWS - 1));
        depthZ.push(z);
        baseY.push(horizon + (0.43 * H * z0) / z);
      }

      /* the grid fades out towards the horizon */
      columnGradient = ctx.createLinearGradient(0, horizon, 0, H);
      columnGradient.addColorStop(0, "rgba(126, 92, 38, 0.05)");
      columnGradient.addColorStop(0.4, "rgba(126, 92, 38, 0.22)");
      columnGradient.addColorStop(1, "rgba(126, 92, 38, 0.5)");
    };

    var draw = function (t) {
      ctx.clearRect(0, 0, W, H);

      var cx = W * 0.5;
      var mx = pointerX * W;
      var my = pointerY * H;

      var sky = ctx.createRadialGradient(cx, horizon, 0, cx, horizon, Math.max(W * 0.5, 260));
      sky.addColorStop(0, "rgba(196, 154, 84, 0.34)");
      sky.addColorStop(0.5, "rgba(196, 154, 84, 0.1)");
      sky.addColorStop(1, "rgba(196, 154, 84, 0)");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      /* project the swell once per frame */
      var pts = [];
      for (var r = 0; r < ROWS; r++) {
        var z = depthZ[r];
        var row = [];
        for (var c = 0; c < COLS; c++) {
          var wx = worldX[c];
          var sx = cx + (wx * f) / z;
          var sy = baseY[r];

          var h =
            Math.sin(wx * 0.42 + t * 0.85) * 0.55 +
            Math.sin(wx * 1.05 - t * 0.55 + z * 0.2) * 0.45;
          sy -= h * ((0.43 * H * 10) / z) * 0.05;

          if (pointerOn) {
            var dx = sx - mx;
            var dy = sy - my;
            var d = Math.sqrt(dx * dx + dy * dy);
            /* the surface lifts under the cursor and rings outwards */
            sy -= Math.exp(-(d * d) / 72000) * 58;
            sy += Math.sin(d * 0.045 - t * 4.2) * Math.exp(-d / 380) * 15;
          }

          row.push([sx, sy]);
        }
        pts.push(row);
      }

      ctx.lineWidth = 1;
      ctx.lineJoin = "round";

      /* lines running away into the distance */
      ctx.strokeStyle = columnGradient;
      for (var cc = 0; cc < COLS; cc++) {
        ctx.beginPath();
        for (var rr = 0; rr < ROWS; rr++) {
          var p = pts[rr][cc];
          if (rr === 0) ctx.moveTo(p[0], p[1]);
          else ctx.lineTo(p[0], p[1]);
        }
        ctx.stroke();
      }

      /* lines across the swell, dimmer with distance */
      for (var r2 = 0; r2 < ROWS; r2++) {
        var fade = Math.min(0.46, 0.7 * (10 / depthZ[r2]));
        ctx.strokeStyle = "rgba(92, 68, 30, " + (fade * 0.75).toFixed(3) + ")";
        ctx.beginPath();
        for (var c2 = 0; c2 < COLS; c2++) {
          var q = pts[r2][c2];
          if (c2 === 0) ctx.moveTo(q[0], q[1]);
          else ctx.lineTo(q[0], q[1]);
        }
        ctx.stroke();
      }
    };

    var loop = function (now) {
      if (start === null) start = now;
      draw((now - start) / 1000);
      frameId = window.requestAnimationFrame(loop);
    };

    var stop = function () {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      frameId = null;
    };

    var restart = function () {
      stop();
      if (calm) {
        draw(0);
        return;
      }
      start = null;
      frameId = window.requestAnimationFrame(loop);
    };

    layout();
    restart();

    stage.addEventListener("mousemove", function (e) {
      var rect = stage.getBoundingClientRect();
      pointerX = (e.clientX - rect.left) / rect.width;
      pointerY = (e.clientY - rect.top) / rect.height;
      pointerOn = true;
    });

    stage.addEventListener("mouseleave", function () {
      pointerOn = false;
    });

    window.addEventListener("resize", function () {
      layout();
      if (calm) draw(0);
    });

    /* pause the loop while the hero is off screen */
    if ("IntersectionObserver" in window && !calm) {
      var visible = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) restart();
            else stop();
          });
        },
        { threshold: 0 }
      );
      visible.observe(stage);
    }
  })();

  /* Year */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
