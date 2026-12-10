// Our own page scrollbar for mouse/trackpad devices. Scrolling stays native (wheel, trackpad, keys);
// this only draws the handle, lets you drag it or click the track, and gives the handle the same
// jelly squish as the bubbles when the page hits the top or bottom, or you keep pushing past an end.
// Touch devices keep their native overlay scrollbar.

const SQUISH_K = 420;   // spring stiffness, same feel as the bubbles
const SQUISH_C = 11;    // damping (lower = more wobbles)
const PER_SPEED = 1 / 5200; // squash per px/s of arrival speed
const PER_PUSH = 1 / 900;   // squash per px of wheel pushed past an end
const MAX = 0.42;
const MIN_THUMB = 48;
const INSET = 4;        // gap above and below the track

export function startScrollbar() {
  if (!matchMedia('(pointer: fine)').matches) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  const bar = document.createElement('div');
  bar.className = 'sbar';
  bar.setAttribute('aria-hidden', 'true');
  const thumb = document.createElement('div');
  thumb.className = 'sthumb';
  bar.append(thumb);
  document.body.append(bar);
  root.classList.add('custom-sb');

  let h = MIN_THUMB, travel = 0;
  let sq = 0, sqv = 0, edge: 'top' | 'bottom' = 'top';
  let lastY = scrollY, lastT = performance.now(), peak = 0, atEnd: 'top' | 'bottom' | null = null;
  let raf = 0, drag: { off: number } | null = null;

  const max = () => Math.max(root.scrollHeight - innerHeight, 0);
  const layout = () => {
    const track = innerHeight - INSET * 2;
    const m = max();
    bar.style.display = m < 2 ? 'none' : '';
    h = Math.max(MIN_THUMB, track * (innerHeight / root.scrollHeight));
    travel = track - h;
    thumb.style.height = `${h}px`;
  };
  const kick = (amount: number, at: 'top' | 'bottom') => {
    if (calm) return;
    edge = at;
    sqv += Math.min(amount, MAX) * 22;
    wake();
  };

  const draw = () => {
    const m = max();
    const f = m ? Math.min(Math.max(scrollY / m, 0), 1) : 0;
    const s = Math.min(Math.max(sq, -MAX * 0.5), MAX);
    thumb.style.transformOrigin = edge === 'top' ? '50% 0' : '50% 100%';
    thumb.style.transform = `translateY(${(f * travel).toFixed(2)}px) scale(${(1 + s * 0.8).toFixed(4)}, ${(1 - s).toFixed(4)})`;
  };

  const frame = (now: number) => {
    const dt = Math.min((now - lastT) / 1000, 0.05) || 0.016;
    lastT = now;
    // scroll speed, with a short memory of the peak so an eased arrival still counts as a hit
    const v = Math.abs(scrollY - lastY) / dt;
    lastY = scrollY;
    peak = Math.max(peak * Math.pow(0.02, dt), v);
    const m = max();
    const end = scrollY <= 0.5 ? 'top' : scrollY >= m - 0.5 ? 'bottom' : null;
    if (end && end !== atEnd && peak > 60) kick(peak * PER_SPEED, end);
    atEnd = end;
    // damped jelly spring back to 0
    sqv += (-SQUISH_K * sq - SQUISH_C * sqv) * dt;
    sq += sqv * dt;
    draw();
    const moving = Math.abs(sq) > 0.0005 || Math.abs(sqv) > 0.005 || v > 1 || peak > 1;
    if (moving) raf = requestAnimationFrame(frame);
    else { sq = sqv = 0; draw(); raf = 0; }
  };
  const wake = () => { if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); } };

  addEventListener('scroll', wake, { passive: true });
  // pushing the wheel past an end doesn't scroll, so squish from the push itself
  addEventListener('wheel', (e) => {
    const m = max();
    if (e.deltaY > 0 && scrollY >= m - 0.5) kick(Math.abs(e.deltaY) * PER_PUSH, 'bottom');
    else if (e.deltaY < 0 && scrollY <= 0.5) kick(Math.abs(e.deltaY) * PER_PUSH, 'top');
  }, { passive: true });
  addEventListener('resize', () => { layout(); draw(); });
  new ResizeObserver(() => { layout(); draw(); }).observe(document.body);

  thumb.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    thumb.setPointerCapture(e.pointerId);
    drag = { off: e.clientY - thumb.getBoundingClientRect().top };
    root.classList.add('sb-drag');
  });
  thumb.addEventListener('pointermove', (e) => {
    if (!drag || !travel) return;
    const y = e.clientY - INSET - drag.off;
    scrollTo(0, Math.min(Math.max(y / travel, 0), 1) * max());
  });
  const end = () => { drag = null; root.classList.remove('sb-drag'); };
  thumb.addEventListener('pointerup', end);
  thumb.addEventListener('pointercancel', end);
  // click on the track: move one screen toward the click, like a native scrollbar
  bar.addEventListener('pointerdown', (e) => {
    if (e.target !== bar) return;
    const t = thumb.getBoundingClientRect();
    scrollBy({ top: (e.clientY < t.top ? -1 : 1) * innerHeight * 0.9, behavior: calm ? 'auto' : 'smooth' });
  });

  layout(); draw();
}
