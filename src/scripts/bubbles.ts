// Floating platform bubbles with simple 2D physics.
// - Each bubble drifts, bounces off the others in its layer and off an invisible wall (the .stage box).
// - Front-layer bubbles also bounce off the role line so it stays readable.
// - The pointer pushes bubbles away; press on a bubble to grab it, release to throw it.
// - Nothing runs with prefers-reduced-motion: the bubbles keep their static CSS positions.

// sq: current squash (+ flattens along angle `sa`), sqv: its rate of change. A damped spring brings it back to 0.
type Ball = { el: HTMLElement; front: boolean; r: number; x: number; y: number; vx: number; vy: number; m: number; seed: number; sq: number; sqv: number; sa: number };

const MAX_SPEED = 900;     // px/s, after a throw
const CRUISE = 26;         // px/s, typical drift speed
const DAMPING = 0.6;       // fraction of excess speed lost per second
const RESTITUTION = 0.82;  // bounce energy kept
const REPEL_RADIUS = 130;  // px around the pointer
const REPEL_FORCE = 900;   // px/s² at the pointer
const REPEL_MAX_SPEED = 140; // the pointer alone never pushes a bubble faster than this
const SQUISH_K = 420;      // jelly spring stiffness (higher = faster wobble)
const SQUISH_C = 11;       // jelly damping (lower = more wobbles)
const SQUISH_PER_SPEED = 1 / 1400; // squash added per px/s of impact speed
const SQUISH_MAX = 0.26;
const STRETCH_PER_SPEED = 1 / 4200; // stretch along travel while flying fast

export function startBubbles(stage: HTMLElement) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const balls: Ball[] = [];
  let W = 0, H = 0;
  let obstacles: DOMRect[] = [];   // in stage coordinates
  const pointer = { x: 0, y: 0, vx: 0, vy: 0, inside: false, t: 0 };
  let held: Ball | null = null;
  let grabDX = 0, grabDY = 0;

  const measure = () => {
    const s = stage.getBoundingClientRect();
    W = s.width; H = s.height;
    // pad by the most a squished bubble can bulge sideways, so the bulge never reaches the text
    const bulge = 6 + Math.max(0, ...balls.map((b) => b.r)) * SQUISH_MAX;
    // layout box (offset*), not getBoundingClientRect: it ignores the drop-in transform,
    // so the obstacle is in its resting place even while the line is still swinging in
    obstacles = [...stage.querySelectorAll<HTMLElement>('.role')].map((el) => {
      let x = 0, y = 0;
      for (let n: HTMLElement | null = el; n && n !== stage; n = n.offsetParent as HTMLElement | null) { x += n.offsetLeft; y += n.offsetTop; }
      return new DOMRect(x - bulge, y - bulge, el.offsetWidth + bulge * 2, el.offsetHeight + bulge * 2);
    });
    return s;
  };

  // Take over from the CSS layout: read where each bubble is drawn now, then position it by transform.
  const s0 = measure();
  stage.querySelectorAll<HTMLElement>('.bubble').forEach((el, i) => {
    const r = el.getBoundingClientRect();
    const rad = r.width / 2;
    const a = Math.random() * Math.PI * 2;
    balls.push({
      el, front: el.classList.contains('front'), r: rad,
      x: r.left - s0.left + rad, y: r.top - s0.top + rad,
      vx: Math.cos(a) * CRUISE, vy: Math.sin(a) * CRUISE,
      m: rad * rad, seed: i * 1.7, sq: 0, sqv: 0, sa: 0,
    });
  });
  stage.classList.add('live');
  measure(); // again, now that radii are known
  for (const b of balls) { clamp(b); if (b.front) for (const o of obstacles) pushOutOfRect(b, o); }

  function clamp(b: Ball) {
    b.x = Math.min(Math.max(b.x, b.r), W - b.r);
    b.y = Math.min(Math.max(b.y, b.r), H - b.r);
  }

  // Kick the jelly spring: flatten along the impact normal (nx, ny) in proportion to impact speed.
  function squish(b: Ball, speed: number, nx: number, ny: number) {
    const amount = Math.min(speed * SQUISH_PER_SPEED, SQUISH_MAX);
    if (amount < 0.01 || amount < b.sq) return;
    b.sq = amount; b.sqv = 0; b.sa = Math.atan2(ny, nx);
  }

  function walls(b: Ball) {
    if (b.x < b.r) { b.x = b.r; squish(b, Math.abs(b.vx), 1, 0); b.vx = Math.abs(b.vx) * RESTITUTION; }
    if (b.x > W - b.r) { b.x = W - b.r; squish(b, Math.abs(b.vx), 1, 0); b.vx = -Math.abs(b.vx) * RESTITUTION; }
    if (b.y < b.r) { b.y = b.r; squish(b, Math.abs(b.vy), 0, 1); b.vy = Math.abs(b.vy) * RESTITUTION; }
    if (b.y > H - b.r) { b.y = H - b.r; squish(b, Math.abs(b.vy), 0, 1); b.vy = -Math.abs(b.vy) * RESTITUTION; }
  }

  function pushOutOfRect(b: Ball, o: DOMRect) {
    const cx = Math.min(Math.max(b.x, o.left), o.right);
    const cy = Math.min(Math.max(b.y, o.top), o.bottom);
    let dx = b.x - cx, dy = b.y - cy;
    let d = Math.hypot(dx, dy);
    if (d >= b.r) return;
    if (d === 0) {
      // centre is inside the rect: leave by the nearest edge
      const exits = [b.x - o.left, o.right - b.x, b.y - o.top, o.bottom - b.y];
      const k = exits.indexOf(Math.min(...exits));
      dx = k === 0 ? -1 : k === 1 ? 1 : 0; dy = k === 2 ? -1 : k === 3 ? 1 : 0; d = 0;
      b.x += dx * (exits[k] + b.r); b.y += dy * (exits[k] + b.r);
    } else {
      const nx = dx / d, ny = dy / d;
      b.x += nx * (b.r - d); b.y += ny * (b.r - d);
      dx = nx; dy = ny;
    }
    const vn = b.vx * dx + b.vy * dy;
    if (vn < 0) squish(b, -vn, dx, dy);
    if (vn < 0) { b.vx -= (1 + RESTITUTION) * vn * dx; b.vy -= (1 + RESTITUTION) * vn * dy; }
  }

  function collide(a: Ball, b: Ball) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const d = Math.hypot(dx, dy), min = a.r + b.r;
    if (d === 0 || d >= min) return;
    const nx = dx / d, ny = dy / d;
    const overlap = min - d;
    const ia = a === held ? 0 : 1 / a.m, ib = b === held ? 0 : 1 / b.m;
    const it = ia + ib || 1;
    a.x -= nx * overlap * (ia / it); a.y -= ny * overlap * (ia / it);
    b.x += nx * overlap * (ib / it); b.y += ny * overlap * (ib / it);
    const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (rv > 0) return;
    squish(a, -rv, nx, ny); squish(b, -rv, nx, ny);
    const j = (-(1 + RESTITUTION) * rv) / it;
    a.vx -= j * ia * nx; a.vy -= j * ia * ny;
    b.vx += j * ib * nx; b.vy += j * ib * ny;
  }

  let last = performance.now(), running = true, raf = 0, time = 0;
  function step(now: number) {
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now; time += dt;

    for (const b of balls) {
      if (b === held) {
        const tx = pointer.x - grabDX, ty = pointer.y - grabDY;
        b.vx = (tx - b.x) / Math.max(dt, 1 / 240); b.vy = (ty - b.y) / Math.max(dt, 1 / 240);
        b.x = tx; b.y = ty;
        continue;
      }
      // slow wander so the field never settles
      b.vx += Math.cos(time * 0.7 + b.seed) * 14 * dt;
      b.vy += Math.sin(time * 0.9 + b.seed * 1.3) * 14 * dt;
      // pointer pushes bubbles away
      if (pointer.inside && !held) {
        const dx = b.x - pointer.x, dy = b.y - pointer.y, d = Math.hypot(dx, dy);
        const reach = REPEL_RADIUS + b.r;
        if (d > 0 && d < reach) {
          const f = REPEL_FORCE * (1 - d / reach);
          const nvx = b.vx + (dx / d) * f * dt, nvy = b.vy + (dy / d) * f * dt;
          const ns = Math.hypot(nvx, nvy), cap = Math.max(REPEL_MAX_SPEED, Math.hypot(b.vx, b.vy));
          const k = ns > cap ? cap / ns : 1;
          b.vx = nvx * k; b.vy = nvy * k;
        }
      }
      // ease back toward cruising speed
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > CRUISE) { const k = Math.max(1 - DAMPING * dt, 0); const target = CRUISE + (sp - CRUISE) * k; b.vx *= target / sp; b.vy *= target / sp; }
      if (sp > MAX_SPEED) { b.vx *= MAX_SPEED / sp; b.vy *= MAX_SPEED / sp; }
      b.x += b.vx * dt; b.y += b.vy * dt;
    }
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) if (balls[i].front === balls[j].front) collide(balls[i], balls[j]);
      for (const b of balls) { if (b.front) for (const o of obstacles) pushOutOfRect(b, o); walls(b); }
    }
    for (const b of balls) {
      // jelly spring
      b.sqv += (-SQUISH_K * b.sq - SQUISH_C * b.sqv) * dt;
      b.sq += b.sqv * dt;
      if (Math.abs(b.sq) < 0.002 && Math.abs(b.sqv) < 0.02) { b.sq = 0; b.sqv = 0; }
      // while flying fast, stretch along the direction of travel (negative squash = elongate)
      const sp = Math.hypot(b.vx, b.vy);
      const stretch = b === held ? 0 : Math.min(Math.max(sp - 120, 0) * STRETCH_PER_SPEED, 0.14);
      let amt = b.sq, ang = b.sa;
      if (stretch > Math.abs(b.sq)) { amt = -stretch; ang = Math.atan2(b.vy, b.vx); }
      const deg = (ang * 180) / Math.PI;
      // keep area roughly constant: squash one axis, bulge the other
      const ax = (1 - amt).toFixed(3), ay = (1 + amt * 0.85).toFixed(3);
      b.el.style.transform = amt === 0
        ? `translate3d(${b.x - b.r}px, ${b.y - b.r}px, 0)`
        : `translate3d(${b.x - b.r}px, ${b.y - b.r}px, 0) rotate(${deg.toFixed(1)}deg) scale(${ax}, ${ay}) rotate(${(-deg).toFixed(1)}deg)`;
    }
    if (running) raf = requestAnimationFrame(step);
  }

  const local = (e: PointerEvent) => { const s = stage.getBoundingClientRect(); return [e.clientX - s.left, e.clientY - s.top]; };
  const hero = stage.closest('.hero') ?? stage;
  hero.addEventListener('pointermove', (e) => {
    const [x, y] = local(e as PointerEvent);
    pointer.x = x; pointer.y = y; pointer.inside = x > -60 && y > -60 && x < W + 60 && y < H + 60;
  });
  hero.addEventListener('pointerleave', () => { pointer.inside = false; });
  for (const b of balls) {
    b.el.addEventListener('pointerdown', (e) => {
      const [x, y] = local(e);
      held = b; grabDX = x - b.x; grabDY = y - b.y; pointer.x = x; pointer.y = y;
      b.el.setPointerCapture(e.pointerId); b.el.classList.add('held');
      e.preventDefault();
    });
    b.el.addEventListener('pointermove', (e) => { if (held === b) { const [x, y] = local(e); pointer.x = x; pointer.y = y; } });
    const drop = () => { if (held === b) { held = null; b.el.classList.remove('held'); } };
    b.el.addEventListener('pointerup', drop);
    b.el.addEventListener('pointercancel', drop);
  }

  const resume = () => { if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(step); } };
  const pause = () => { running = false; cancelAnimationFrame(raf); };
  new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? resume() : pause())).observe(stage);
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : resume()));
  const remeasure = () => { measure(); for (const b of balls) clamp(b); };
  new ResizeObserver(remeasure).observe(stage);
  // the role line changes size when the web font arrives
  document.fonts?.ready.then(remeasure);
  stage.querySelectorAll('.role').forEach((el) => new ResizeObserver(remeasure).observe(el));

  raf = requestAnimationFrame(step);
}
