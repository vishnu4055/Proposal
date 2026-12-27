/**
 * Lovable Design System — Canvas Confetti & Floating Hearts Engine
 * Zero external dependencies; adapts to current theme accent variables.
 */

function readThemePalette() {
  const styles = window.getComputedStyle(document.documentElement);
  const accent = styles.getPropertyValue("--ds-accent").trim() || "#e11d63";
  const secondary = styles.getPropertyValue("--ds-accent-secondary").trim() || "#fb7185";
  return [accent, secondary, "#fbbf24", "#ffffff", "#f472b6", "#c084fc"];
}

function drawHeart(ctx, size) {
  const s = size * 0.65;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(0, -s * 0.4, -s, -s * 0.4, -s, s * 0.15);
  ctx.bezierCurveTo(-s, s * 0.65, 0, s * 0.95, 0, s * 1.15);
  ctx.bezierCurveTo(0, s * 0.95, s, s * 0.65, s, s * 0.15);
  ctx.bezierCurveTo(s, -s * 0.4, 0, -s * 0.4, 0, s * 0.35);
  ctx.closePath();
  ctx.fill();
}

/**
 * Launches a celebratory burst of confetti ribbons and heart particles.
 * @param {{ originEl?: HTMLElement | null, count?: number, durationMs?: number, colors?: string[] }} [options]
 */
export function launchConfetti(options = {}) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const {
    originEl = null,
    count = reducedMotion ? 22 : 110,
    durationMs = reducedMotion ? 1600 : 3400,
    colors = readThemePalette(),
  } = options;

  const canvas = document.createElement("canvas");
  canvas.style.cssText =
    "position:fixed;inset:0;width:100vw;height:100dvh;pointer-events:none;z-index:95;";
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width = window.innerWidth;
  let height = window.innerHeight;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();

  let originX = width / 2;
  let originY = height * 0.46;
  if (originEl) {
    const rect = originEl.getBoundingClientRect();
    originX = rect.left + rect.width / 2;
    originY = rect.top + rect.height / 2;
  }

  const particles = Array.from({ length: count }, (_, idx) => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
    const speed = reducedMotion ? 2 + Math.random() * 2.5 : 5 + Math.random() * 11;
    const isHeart = idx % 3 === 0;
    return {
      x: originX + (Math.random() - 0.5) * 32,
      y: originY + (Math.random() - 0.5) * 20,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (reducedMotion ? 1 : 2.5),
      size: isHeart ? 7 + Math.random() * 6 : 6 + Math.random() * 6,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.16,
      color: colors[idx % colors.length],
      isHeart,
      drag: 0.985,
      gravity: reducedMotion ? 0.08 : 0.24,
    };
  });

  const start = performance.now();
  let frameId = 0;

  function tick(now) {
    const elapsed = now - start;
    const fadeProgress = Math.max(0, 1 - Math.max(0, elapsed - durationMs * 0.55) / (durationMs * 0.45));

    ctx.clearRect(0, 0, width, height);

    for (const p of particles) {
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.spin;

      ctx.save();
      ctx.globalAlpha = fadeProgress;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      if (p.isHeart) {
        drawHeart(ctx, p.size);
      } else {
        ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
      }
      ctx.restore();
    }

    if (elapsed < durationMs) {
      frameId = window.requestAnimationFrame(tick);
    } else {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      canvas.remove();
    }
  }

  window.addEventListener("resize", resize);
  frameId = window.requestAnimationFrame(tick);
}
