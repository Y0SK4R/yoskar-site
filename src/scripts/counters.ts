// Rolls the YouTube numbers from 0 up to their value as the section scrolls into view, and back down
// when scrolling up. Driven by scroll position (not a timer), so it moves with the page, but the
// shown progress glides toward the scroll target so it never jumps with a coarse scroll step.
// With prefers-reduced-motion the numbers simply show their final value.

const START = 0.92; // section top at 92% of the viewport height: counting starts
const END = 0.38;   // section top at 38%: counting finishes
const TAU = 110;    // ms: how quickly the shown progress catches up with the scroll position
const STAGGER = 0.12; // each later counter starts this much later, so they don't land together

const clamp = (x: number) => Math.min(Math.max(x, 0), 1);
const smooth = (f: number) => f * f * (3 - 2 * f);
// odometer detent: a wheel rests on whole digits and rolls quickly between them
const detent = (x: number) => { const n = Math.floor(x); return n + smooth(smooth(x - n)); };

export function startCounters() {
  const section = document.getElementById('videos');
  const counters = [...document.querySelectorAll<HTMLElement>('[data-counter]')];
  if (!section || !counters.length) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; // keep final values

  const wheels = counters.map((n, i) => ({
    n,
    to: Number(n.dataset.counter),
    delay: i * STAGGER,
    ws: [...n.querySelectorAll<HTMLElement>('.wheel')]
      .map((w) => ({ w, place: Number(w.dataset.place), strip: w.querySelector<HTMLElement>('.strip')! }))
      .sort((a, b) => a.place - b.place),
  }));

  const target = () => {
    const vh = innerHeight;
    const top = section.getBoundingClientRect().top;
    return clamp((vh * START - top) / (vh * (START - END)));
  };

  const draw = (p: number) => {
    for (const c of wheels) {
      const local = clamp((p - c.delay) / (1 - c.delay));
      const e = 1 - Math.pow(1 - local, 3); // ease-out: fast spin, gentle landing
      const v = c.to * e;
      c.n.dataset.shown = String(Math.round(v));
      // odometer: the ones wheel turns with the value; each higher wheel only moves
      // while the wheel to its right rolls from 9 over to 0 (the carry)
      let lower = detent(v % 10);
      for (const { w, place, strip } of c.ws) {
        const pos = place === 0 ? lower : (Math.floor(v / 10 ** place) % 10) + Math.max(0, lower - 9);
        lower = pos;
        strip.style.setProperty('--pos', pos.toFixed(3));
        // leading wheels fade in as the count reaches them, instead of switching on
        if (place > 0) w.style.opacity = String(0.28 + 0.72 * clamp(v - (10 ** place - 1)));
      }
    }
  };

  let shown = target();
  let last = 0;
  let running = false;
  const tick = (t: number) => {
    const goal = target();
    const dt = last ? Math.min(t - last, 64) : 16;
    last = t;
    shown += (goal - shown) * (1 - Math.exp(-dt / TAU));
    if (Math.abs(goal - shown) < 0.0005) shown = goal;
    draw(shown);
    if (shown !== goal) requestAnimationFrame(tick);
    else { running = false; last = 0; }
  };
  const wake = () => { if (!running) { running = true; requestAnimationFrame(tick); } };
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', wake);
  draw(shown);
}
