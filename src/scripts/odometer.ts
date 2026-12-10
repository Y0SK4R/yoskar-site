// A small odometer: renders a formatted number as digit wheels and rolls it between values.
// Same carry rule as the YouTube counters: the ones wheel turns with the value, each higher wheel
// only moves while the wheel to its right rolls from 9 to 0. Wheels rest on whole digits.

const smooth = (f: number) => f * f * (3 - 2 * f);
const detent = (x: number) => { const n = Math.floor(x); return n + smooth(smooth(x - n)); };

type Wheel = { place: number; strip: HTMLElement };

export function createOdometer(el: HTMLElement, format: (n: number) => string, start: number) {
  let wheels: Wheel[] = [];
  let shape = '';
  let value = start;
  let raf = 0;

  const build = (text: string) => {
    shape = text.replace(/\d/g, '0');
    el.textContent = '';
    let place = (text.match(/\d/g) || []).length;
    wheels = [];
    for (const ch of text) {
      if (/\d/.test(ch)) {
        const w = document.createElement('span'); w.className = 'wheel';
        const strip = document.createElement('span'); strip.className = 'strip';
        for (const d of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0]) { const s = document.createElement('span'); s.textContent = String(d); strip.append(s); }
        w.append(strip); el.append(w);
        wheels.push({ place: --place, strip });
      } else {
        const s = document.createElement('span'); s.className = 'sep'; s.textContent = ch; el.append(s);
      }
    }
    wheels.sort((a, b) => a.place - b.place);
  };

  const draw = (v: number) => {
    const text = format(Math.round(v));
    if (text.replace(/\d/g, '0') !== shape) build(text);
    let lower = detent(((v % 10) + 10) % 10);
    for (const { place, strip } of wheels) {
      const pos = place === 0 ? lower : (Math.floor(v / 10 ** place) % 10) + Math.max(0, lower - 9);
      lower = pos;
      strip.style.transform = `translateY(${(-pos).toFixed(3)}em)`;
      // leading zeros stay dim until the count reaches them, like the YouTube counters
      if (place > 0) (strip.parentElement as HTMLElement).style.opacity = String(0.28 + 0.72 * Math.min(Math.max(v - (10 ** place - 1), 0), 1));
    }
  };

  const rollTo = (to: number, ms = 900) => {
    cancelAnimationFrame(raf);
    const from = value, t0 = performance.now();
    if (ms <= 0 || from === to) { value = to; draw(to); return; }
    const step = (now: number) => {
      const p = Math.min((now - t0) / ms, 1);
      const e = 1 - Math.pow(1 - p, 3); // ease-out: fast spin, gentle landing
      value = from + (to - from) * e;
      draw(value);
      if (p < 1) raf = requestAnimationFrame(step); else { value = to; draw(to); }
    };
    raf = requestAnimationFrame(step);
  };

  draw(start);
  return { rollTo, get value() { return value; } };
}
