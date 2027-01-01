/**
 * Stripe-inspired animated gradient mesh ribbon for the hero background.
 * Uses smooth 2D Canvas radial gradients and flowing layered wave curves,
 * DPR scaling, IntersectionObserver & visibilitychange pausing, and
 * respects prefers-reduced-motion.
 *
 * Exposes window.initStripeMesh(canvas).
 */
(function () {
  "use strict";

  var PALETTE = [
    { r: 99, g: 91, b: 255, a: 0.72 },   // Indigo  #635BFF
    { r: 0, g: 212, b: 255, a: 0.62 },   // Cyan    #00D4FF
    { r: 255, g: 107, b: 138, a: 0.64 }, // Coral   #FF6B8A
    { r: 255, g: 203, b: 87, a: 0.56 },  // Amber   #FFCB57
    { r: 139, g: 92, b: 246, a: 0.66 }   // Violet  #8B5CF6
  ];

  // Control nodes drifting along smooth Lissajous paths
  var BLOBS = [
    { color: PALETTE[0], cx: 0.22, cy: 0.30, rx: 0.14, ry: 0.16, sx: 0.22, sy: 0.17, px: 0.0, py: 0.9, rad: 0.58 },
    { color: PALETTE[1], cx: 0.76, cy: 0.24, rx: 0.16, ry: 0.14, sx: 0.19, sy: 0.24, px: 1.7, py: 0.2, rad: 0.54 },
    { color: PALETTE[2], cx: 0.54, cy: 0.58, rx: 0.18, ry: 0.15, sx: 0.16, sy: 0.21, px: 3.1, py: 1.4, rad: 0.56 },
    { color: PALETTE[3], cx: 0.88, cy: 0.66, rx: 0.12, ry: 0.14, sx: 0.21, sy: 0.15, px: 4.2, py: 2.3, rad: 0.48 },
    { color: PALETTE[4], cx: 0.38, cy: 0.72, rx: 0.16, ry: 0.13, sx: 0.18, sy: 0.19, px: 2.4, py: 3.8, rad: 0.52 },
    { color: PALETTE[0], cx: 0.64, cy: 0.14, rx: 0.13, ry: 0.10, sx: 0.23, sy: 0.18, px: 5.0, py: 0.6, rad: 0.46 },
    { color: PALETTE[1], cx: 0.12, cy: 0.62, rx: 0.11, ry: 0.12, sx: 0.15, sy: 0.22, px: 1.1, py: 4.5, rad: 0.44 }
  ];

  // Layered flowing mesh ribbons drawn across the gradient field
  var RIBBONS = [
    { yBase: 0.32, amp: 0.08, freq: 1.6, speed: 0.32, phase: 0.0, thickness: 0.26, stops: ["rgba(99,91,255,0.28)", "rgba(0,212,255,0.22)", "rgba(255,107,138,0.16)"] },
    { yBase: 0.54, amp: 0.10, freq: 1.25, speed: -0.26, phase: 2.1, thickness: 0.30, stops: ["rgba(139,92,246,0.24)", "rgba(255,107,138,0.22)", "rgba(255,203,87,0.20)"] },
    { yBase: 0.74, amp: 0.07, freq: 1.9, speed: 0.21, phase: 4.0, thickness: 0.22, stops: ["rgba(0,212,255,0.22)", "rgba(99,91,255,0.20)", "rgba(255,203,87,0.16)"] }
  ];

  function rgba(c, alphaScale) {
    return "rgba(" + c.r + "," + c.g + "," + c.b + "," + (c.a * alphaScale).toFixed(3) + ")";
  }

  function initStripeMesh(canvas) {
    if (!canvas || typeof canvas.getContext !== "function") {
      return null;
    }

    var ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) {
      return null;
    }

    var motionQuery = window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;
    var prefersReducedMotion = Boolean(motionQuery && motionQuery.matches);

    var width = 0;
    var height = 0;
    var dpr = 1;
    var rafId = 0;
    var isVisible = true;
    var isTabHidden = document.hidden;
    var isDestroyed = false;
    var startTime = performance.now();
    var staticTime = 4.2; // Rich, balanced composition for reduced motion

    function resize() {
      var rect = canvas.getBoundingClientRect();
      var nextW = Math.max(1, Math.round(rect.width || window.innerWidth));
      var nextH = Math.max(1, Math.round(rect.height || 640));
      var nextDpr = Math.min(window.devicePixelRatio || 1, 2);

      if (nextW === width && nextH === height && nextDpr === dpr) {
        return;
      }

      width = nextW;
      height = nextH;
      dpr = nextDpr;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (prefersReducedMotion || !isVisible || isTabHidden) {
        drawFrame(staticTime);
      }
    }

    function drawBackgroundWash() {
      var wash = ctx.createLinearGradient(0, 0, width, height);
      wash.addColorStop(0, "#E9EDFF");
      wash.addColorStop(0.35, "#E3F6FF");
      wash.addColorStop(0.7, "#FFEAF0");
      wash.addColorStop(1, "#FFF5DF");
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, width, height);
    }

    function drawBlobs(t) {
      var baseDim = Math.max(width, height);
      ctx.save();
      ctx.globalCompositeOperation = "source-over";

      for (var i = 0; i < BLOBS.length; i++) {
        var b = BLOBS[i];
        var x = (b.cx + Math.sin(t * b.sx + b.px) * b.rx) * width;
        var y = (b.cy + Math.cos(t * b.sy + b.py) * b.ry) * height;
        var r = b.rad * baseDim;

        var grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, rgba(b.color, 0.92));
        grad.addColorStop(0.42, rgba(b.color, 0.45));
        grad.addColorStop(0.78, rgba(b.color, 0.12));
        grad.addColorStop(1, rgba(b.color, 0));

        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.restore();
    }

    function drawRibbon(ribbon, t) {
      var steps = 12;
      var topPts = [];
      var botPts = [];
      var halfBand = ribbon.thickness * height * 0.5;

      for (var i = 0; i <= steps; i++) {
        var u = i / steps;
        var x = -width * 0.05 + u * width * 1.1;
        var wave =
          Math.sin(u * Math.PI * 2 * ribbon.freq + t * ribbon.speed + ribbon.phase) * ribbon.amp * height +
          Math.cos(u * Math.PI * 1.2 - t * ribbon.speed * 0.7 + ribbon.phase) * ribbon.amp * 0.42 * height;
        var tilt = (u - 0.5) * -height * 0.18;
        var cy = ribbon.yBase * height + wave + tilt;
        var thicknessMod = 0.75 + 0.35 * Math.sin(u * Math.PI + t * 0.25 + ribbon.phase);

        topPts.push({ x: x, y: cy - halfBand * thicknessMod });
        botPts.push({ x: x, y: cy + halfBand * thicknessMod });
      }

      ctx.beginPath();
      ctx.moveTo(topPts[0].x, topPts[0].y);
      for (var j = 1; j < topPts.length; j++) {
        var p0 = topPts[j - 1];
        var p1 = topPts[j];
        var mx = (p0.x + p1.x) * 0.5;
        var my = (p0.y + p1.y) * 0.5;
        ctx.quadraticCurveTo(p0.x, p0.y, mx, my);
      }
      var lastTop = topPts[topPts.length - 1];
      ctx.lineTo(lastTop.x, lastTop.y);

      var lastBot = botPts[botPts.length - 1];
      ctx.lineTo(lastBot.x, lastBot.y);
      for (var k = botPts.length - 2; k >= 0; k--) {
        var q0 = botPts[k + 1];
        var q1 = botPts[k];
        var qmx = (q0.x + q1.x) * 0.5;
        var qmy = (q0.y + q1.y) * 0.5;
        ctx.quadraticCurveTo(q0.x, q0.y, qmx, qmy);
      }
      ctx.lineTo(botPts[0].x, botPts[0].y);
      ctx.closePath();

      var grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, ribbon.stops[0]);
      grad.addColorStop(0.5, ribbon.stops[1]);
      grad.addColorStop(1, ribbon.stops[2]);

      ctx.fillStyle = grad;
      ctx.fill();
    }

    function drawSubtleSheen() {
      // Soft diagonal highlight to give Stripe's luminous depth
      var sheen = ctx.createLinearGradient(0, 0, width * 0.9, height);
      sheen.addColorStop(0, "rgba(255, 255, 255, 0.34)");
      sheen.addColorStop(0.42, "rgba(255, 255, 255, 0.08)");
      sheen.addColorStop(0.75, "rgba(99, 91, 255, 0.08)");
      sheen.addColorStop(1, "rgba(255, 255, 255, 0.22)");
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, width, height);
    }

    function drawFrame(t) {
      if (width <= 0 || height <= 0) {
        return;
      }
      ctx.clearRect(0, 0, width, height);
      drawBackgroundWash();
      drawBlobs(t);

      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (var i = 0; i < RIBBONS.length; i++) {
        drawRibbon(RIBBONS[i], t);
      }
      ctx.restore();

      drawSubtleSheen();
    }

    function shouldAnimate() {
      return !isDestroyed && !prefersReducedMotion && isVisible && !isTabHidden;
    }

    function stopLoop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function tick(now) {
      if (!shouldAnimate()) {
        rafId = 0;
        return;
      }
      var elapsed = (now - startTime) * 0.001 + staticTime;
      drawFrame(elapsed);
      rafId = window.requestAnimationFrame(tick);
    }

    function startLoop() {
      if (rafId || !shouldAnimate()) {
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    }

    function handleVisibilityChange() {
      isTabHidden = document.hidden;
      if (isTabHidden) {
        stopLoop();
      } else {
        startLoop();
      }
    }

    var resizeObserver = null;
    if (typeof window.ResizeObserver === "function") {
      resizeObserver = new window.ResizeObserver(resize);
      resizeObserver.observe(canvas);
    }
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    var intersectionObserver = null;
    if (typeof window.IntersectionObserver === "function") {
      intersectionObserver = new window.IntersectionObserver(
        function (entries) {
          for (var i = 0; i < entries.length; i++) {
            isVisible = entries[i].isIntersecting;
          }
          if (isVisible) {
            startLoop();
          } else {
            stopLoop();
          }
        },
        { threshold: 0.01 }
      );
      intersectionObserver.observe(canvas);
    }

    function handleMotionChange(event) {
      prefersReducedMotion = event.matches;
      if (prefersReducedMotion) {
        stopLoop();
        drawFrame(staticTime);
      } else {
        startLoop();
      }
    }
    if (motionQuery) {
      if (typeof motionQuery.addEventListener === "function") {
        motionQuery.addEventListener("change", handleMotionChange);
      } else if (typeof motionQuery.addListener === "function") {
        motionQuery.addListener(handleMotionChange);
      }
    }

    resize();
    drawFrame(staticTime);
    startLoop();

    return {
      renderFrame: function () {
        drawFrame(staticTime);
      },
      destroy: function () {
        isDestroyed = true;
        stopLoop();
        window.removeEventListener("resize", resize);
        document.removeEventListener("visibilitychange", handleVisibilityChange);
        if (resizeObserver) {
          resizeObserver.disconnect();
        }
        if (intersectionObserver) {
          intersectionObserver.disconnect();
        }
        if (motionQuery) {
          if (typeof motionQuery.removeEventListener === "function") {
            motionQuery.removeEventListener("change", handleMotionChange);
          } else if (typeof motionQuery.removeListener === "function") {
            motionQuery.removeListener(handleMotionChange);
          }
        }
      }
    };
  }

  window.initStripeMesh = initStripeMesh;
})();
