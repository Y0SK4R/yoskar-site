// Reveals .drop elements with a staggered 3D drop-in as they scroll into view.
// Elements that enter together (one observer callback) are staggered in page order.
// Each element plays once. The hidden state is CSS (html.js-drop), set by an inline script in <head>.

const STEP = 75;      // ms between elements in the same batch
const MAX_STEPS = 12; // cap, so a long batch never keeps the last item waiting too long

export function startDropIn() {
  const root = document.documentElement;
  root.classList.add('drop-ready');
  const els = [...document.querySelectorAll<HTMLElement>('.drop')];
  if (!root.classList.contains('js-drop')) { els.forEach((el) => el.classList.add('in')); return; }

  const io = new IntersectionObserver((entries) => {
    const entering = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
    entering.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    entering.forEach((el, i) => {
      el.style.setProperty('--drop-delay', `${Math.min(i, MAX_STEPS) * STEP}ms`);
      el.classList.add('in');
      io.unobserve(el);
      el.addEventListener('animationend', () => el.style.removeProperty('--drop-delay'), { once: true });
    });
  }, { rootMargin: '0px 0px -6% 0px' });
  els.forEach((el) => io.observe(el));
}
