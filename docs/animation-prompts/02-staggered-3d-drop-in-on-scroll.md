# Staggered 3D drop-in on scroll

```
Create a reusable scroll-reveal: any element with a .drop class falls into place in 3D when it enters the viewport. It plays once.

- An inline <head> script adds a class to <html> before first paint, so elements start hidden with no flash. Add a fallback timeout that reveals everything if the main script fails.
- An IntersectionObserver reveals elements as they enter. Elements that enter together are sorted into page order and staggered ~75ms apart (capped), using a CSS variable for the delay. After an element plays, stop observing it.
- Keyframes, ~0.95s, cubic-bezier(.22,.8,.24,1), origin top center:
  0% hidden, perspective(700px) translateY(-56px) rotateX(-78deg)
  58% slight overshoot: translateY(5px) rotateX(12deg)
  80% settle: translateY(-2px) rotateX(-4deg)
  100% rest
- Use fill-mode backwards only, so the element's own transforms and hovers work afterwards.
- With reduced motion, show everything immediately.
```
