# Smooth eased scrolling

```
Add smooth, slightly slowed scrolling for mouse wheels, and eased glides for in-page anchor links.

- Skip on touch devices and with reduced motion.
- Wheel: block the default and add ~60% of each step to a target position. Each frame, move toward the target by a frame-rate-independent fraction (1-(1-0.075)^(dt/16.7)). Clamp to the page.
- Anchor links: run an eased tween to the target, offset by any fixed header's height. Update the hash without jumping.
- If the page is scrolled another way (scrollbar, keyboard), sync the target to the real position so the two never fight.
- Turn off CSS scroll-behavior while this runs.
```
