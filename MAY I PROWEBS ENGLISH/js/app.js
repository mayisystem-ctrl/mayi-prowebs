// May i — prowebs/en · content hydration (single source of truth = content.en.js)
import { SITE_CONTENT } from '../content.en.js';

const set = (sel, txt) => { const el = document.querySelector(sel); if (el && txt != null) el.textContent = txt; };

// meta
if (SITE_CONTENT.meta?.title) document.title = SITE_CONTENT.meta.title;

// hero intro (pulled from content.en.js hero)
const H = SITE_CONTENT.hero || {};
// NOTE: #hero-title is intentionally NOT hydrated here — it holds animated
// markup (pink span + typing caret) in index.html. content.en.js hero.title
// stays the source of truth for meta/fallback only.
set('.hero__intro .hero__sub', H.subtitle);
set('.hero__intro [data-cta]', H.cta);

// hero title — auto typing dots: "now." -> "now..." (hold 3s) -> "now." (hold 3s) -> loop
(() => {
  const dots = document.querySelector('#hero-title [data-dots]');
  if (!dots) return;
  const HOLD = 3000, STEP = 180;
  const type = () => {
    let n = 1;
    const t = setInterval(() => {
      n++; dots.textContent = '.'.repeat(n);
      if (n >= 3) { clearInterval(t); setTimeout(erase, HOLD); }
    }, STEP);
  };
  const erase = () => {
    let n = 3;
    const t = setInterval(() => {
      n--; dots.textContent = '.'.repeat(n);
      if (n <= 1) { clearInterval(t); setTimeout(type, HOLD); }
    }, STEP);
  };
  setTimeout(type, HOLD);
})();

// hero cursor spotlight — smooth-follow pink reveal through the headline/sub
(() => {
  const root = document.documentElement;
  let tx = -1000, ty = -1000, cx = -1000, cy = -1000, raf = 0;
  const loop = () => {
    cx += (tx - cx) * 0.18;
    cy += (ty - cy) * 0.18;
    root.style.setProperty('--mx', cx + 'px');
    root.style.setProperty('--my', cy + 'px');
    if (Math.abs(tx - cx) > 0.4 || Math.abs(ty - cy) > 0.4) raf = requestAnimationFrame(loop);
    else raf = 0;
  };
  window.addEventListener('pointermove', (e) => {
    tx = e.clientX; ty = e.clientY;
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
})();

// hero pink splash — gooey metaball trail that follows the cursor and fades ~1.5s
(() => {
  const hero = document.getElementById('hero');
  const canvas = document.querySelector('.hero__splash');
  if (!hero || !canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // mobile: touch screens don't fire pointermove on hover (only mid-drag), so this
  // effect is basically invisible there anyway — but its RAF loop still runs forever,
  // clearing the canvas + doing 2 getBoundingClientRect() layout reads every frame.
  // skip the whole thing on mobile: nothing lost visually, one less perpetual loop
  // competing for main-thread time during the heaviest part of the page.
  if (window.matchMedia('(max-width: 768px)').matches) return;

  const ctx = canvas.getContext('2d');
  const PINK = (getComputedStyle(document.documentElement).getPropertyValue('--pink').trim()) || '#ff007f';
  const LIFE = 1500;   // ms a blob lives before fully faded
  const R = 52;        // base blob radius
  const STEP = 9;      // px between spawned blobs (denser = smoother trail)

  let W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1);
  // cached viewport-relative hero position — updated on resize/scroll instead
  // of via getBoundingClientRect() every animation frame (see draw() below)
  const heroRect = { left: 0, top: 0 };
  const updateHeroRect = () => {
    const r = hero.getBoundingClientRect();
    heroRect.left = r.left; heroRect.top = r.top;
    W = r.width; H = r.height;
  };
  const resize = () => {
    updateHeroRect();
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('scroll', updateHeroRect, { passive: true });

  const accent = document.querySelector('#hero-title .hl-pink');
  const pts = [];
  let last = null, raf = 0;

  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    const now = performance.now();
    ctx.fillStyle = PINK;
    for (let i = pts.length - 1; i >= 0; i--) {
      const p = pts[i];
      const age = now - p.t;
      if (age >= LIFE) { pts.splice(i, 1); continue; }
      const k = 1 - age / LIFE;         // 1 → 0 over lifetime
      ctx.globalAlpha = k;
      ctx.beginPath();
      ctx.arc(p.x, p.y, R * Math.sqrt(k), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // flip the pink accent word white while the splash overlaps it
    if (accent) {
      const ar = accent.getBoundingClientRect();
      const x0 = ar.left - heroRect.left - R, x1 = ar.right - heroRect.left + R;
      const y0 = ar.top - heroRect.top - R, y1 = ar.bottom - heroRect.top + R;
      let over = false;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1) { over = true; break; }
      }
      accent.classList.toggle('lit', over);
    }

    // stop once every blob has faded instead of looping forever — the canvas
    // has a full-size gooey SVG blur filter (feGaussianBlur) applied to it,
    // so an unconditional loop repaints an expensive blur 60x/sec even with
    // an idle mouse. resumes instantly on the next pointermove below.
    if (pts.length) raf = requestAnimationFrame(draw);
    else raf = 0;
  };

  hero.addEventListener('pointermove', (e) => {
    const x = e.clientX - heroRect.left, y = e.clientY - heroRect.top;
    const now = performance.now();
    if (last) {
      const dx = x - last.x, dy = y - last.y, d = Math.hypot(dx, dy);
      const n = Math.max(1, Math.floor(d / STEP));
      for (let i = 1; i <= n; i++) pts.push({ x: last.x + dx * i / n, y: last.y + dy * i / n, t: now });
    } else {
      pts.push({ x, y, t: now });
    }
    last = { x, y };
    if (!raf) raf = requestAnimationFrame(draw);
  }, { passive: true });
})();
