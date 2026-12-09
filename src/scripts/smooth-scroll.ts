// Slower, smoother page scrolling for mouse wheels and trackpads, and eased glides for in-page links.
// Touch scrolling is left native (phones already glide), and nothing changes with prefers-reduced-motion.

const WHEEL_SPEED = 0.6;   // fraction of each wheel step actually scrolled
const EASE = 0.075;        // share of the remaining distance covered per frame at 60 fps (lower = smoother/slower)
const OFFSET = 88;         // matches scroll-padding-top: room for the floating nav

export function startSmoothScroll() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  root.classList.add('js-smooth'); // turns off CSS scroll-behavior so the two don't fight

  const max = () => root.scrollHeight - innerHeight;
  let target = scrollY, current = scrollY, raf = 0, last = 0, ours = false;
  let tween: { from: number; to: number; start: number; dur: number } | null = null;

  const frame = (now: number) => {
    const dt = last ? Math.min(now - last, 50) : 16.7;
    last = now;
    if (tween) {
      const t = Math.min((now - tween.start) / tween.dur, 1);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; // easeInOutCubic
      current = target = tween.from + (tween.to - tween.from) * e;
      if (t === 1) tween = null;
    } else {
      const k = 1 - Math.pow(1 - EASE, dt / 16.7);
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.5) current = target;
    }
    ours = true;
    scrollTo(0, current);
    if (current !== target || tween) raf = requestAnimationFrame(frame);
    else { raf = 0; last = 0; }
  };
  const run = () => { if (!raf) raf = requestAnimationFrame(frame); };

  addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // zoom, horizontal
    e.preventDefault();
    tween = null;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
    target = Math.min(Math.max(target + e.deltaY * unit * WHEEL_SPEED, 0), max());
    run();
  }, { passive: false });

  // Keyboard, scrollbar drags and touch move the page natively: follow them instead of pulling back.
  addEventListener('scroll', () => {
    if (ours) { ours = false; return; }
    if (!raf) { target = current = scrollY; }
  }, { passive: true });

  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.('a[href^="#"]') as HTMLAnchorElement | null;
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = decodeURIComponent(a.hash.slice(1));
    const el = id ? document.getElementById(id) : null;
    if (!el) return;
    e.preventDefault();
    const to = Math.min(Math.max(el.getBoundingClientRect().top + scrollY - OFFSET, 0), max());
    const dist = Math.abs(to - scrollY);
    tween = { from: scrollY, to, start: performance.now(), dur: Math.min(700 + dist * 0.35, 1600) };
    current = scrollY;
    history.pushState(null, '', `#${id}`);
    // move keyboard focus to the section without a second jump
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
    run();
  });
}
