// Rolls the YouTube numbers from 0 up to their value as the section scrolls into view, and back down
// when scrolling up. Driven by scroll position (not a timer), so it moves with the page.
// With prefers-reduced-motion the numbers simply show their final value.

const START = 0.92; // section top at 92% of the viewport height: counting starts
const END = 0.38;   // section top at 38%: counting finishes

export function startCounters() {
  const section = document.getElementById('videos');
  const counters = [...document.querySelectorAll<HTMLElement>('[data-counter]')];
  if (!section || !counters.length) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; // keep final values

  const wheels = counters.map((n) => ({
    n,
    to: Number(n.dataset.counter),
    ws: [...n.querySelectorAll<HTMLElement>('.wheel')].map((w) => ({
      w, place: Number(w.dataset.place), strip: w.querySelector<HTMLElement>('.strip')!,
    })),
  }));

  const render = () => {
    const vh = innerHeight;
    const top = section.getBoundingClientRect().top;
    const p = Math.min(Math.max((vh * START - top) / (vh * (START - END)), 0), 1);
    const e = 1 - Math.pow(1 - p, 3); // ease-out: fast spin, gentle landing
    for (const c of wheels) {
      const v = c.to * e;
      c.n.dataset.shown = String(Math.round(v));
      // odometer: the ones wheel turns continuously; each higher wheel only moves
      // while the wheel to its right rolls from 9 over to 0 (the carry)
      const byPlace = [...c.ws].sort((a, b) => a.place - b.place);
      let lower = v % 10;
      for (const { w, place, strip } of byPlace) {
        const pos = place === 0 ? lower : (Math.floor(v / 10 ** place) % 10) + Math.max(0, lower - 9);
        lower = pos;
        strip.style.setProperty('--pos', pos.toFixed(3));
        // leading wheels stay dim until the count reaches them
        w.classList.toggle('lead', place > 0 && v < 10 ** place);
      }
    }
  };

  let queued = false;
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; render(); }); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  render();
}
