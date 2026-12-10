// Keeps the page smooth on slow or power-saving devices without removing anything:
// 1) the ambient glows only drift while their section is on screen;
// 2) if the frame rate stays low for a moment after load, html.lite swaps the
//    costliest GPU effects (backdrop blur, blurred back bubbles) for cheaper look-alikes.
export function startPerfGuard() {
  const amb = document.querySelector<HTMLElement>('.ambient');
  if (amb && 'IntersectionObserver' in window) {
    amb.classList.add('paused');
    new IntersectionObserver(([e]) => amb.classList.toggle('paused', !e.isIntersecting), { rootMargin: '100px' }).observe(amb);
  }
  const root = document.documentElement;
  if (/[?&]lite\b/.test(location.search)) { root.classList.add('lite'); return; }
  let last = 0, slow = 0, n = 0;
  const start = performance.now() + 1500; // skip the load / drop-in burst
  const tick = (t: number) => {
    if (document.hidden) { last = 0; requestAnimationFrame(tick); return; }
    if (t > start) {
      if (last) { n++; if (t - last > 25) slow++; } // under ~40 fps
      if (n >= 90) { if (slow / n > 0.3) root.classList.add('lite'); return; }
    }
    last = t;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
