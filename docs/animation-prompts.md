# Animation prompt vault

General-purpose animation prompts. Each one describes a technique, not a specific element, so it can go on whatever you choose. Paste one into any project.

Every prompt follows the same rules:
- plain HTML, CSS and TypeScript, with no animation libraries;
- respects `prefers-reduced-motion`;
- animates only `transform` and `opacity` where possible.

---

## 1. Floating physics objects

```
Create a reusable 2D physics system in TypeScript (no library) for floating circular objects inside a container.

- Objects drift at a slow cruise speed, bounce off each other and off the container's edges, and keep ~80% of their energy per bounce. Excess speed decays back to cruise speed.
- Optional layers: a front layer and a back layer (the back one smaller, softer and slightly transparent, for depth). Objects collide only within their own layer.
- Optional obstacles: any elements marked as obstacles act as invisible walls. Measure them with offsetLeft/offsetTop so other animations don't shift them.
- Pointer interaction: the pointer gently pushes nearby objects away, with a capped speed. Press on an object to grab it; release to throw it with the pointer's velocity (capped).
- Jelly squish: on impact, an object flattens along the hit direction and wobbles back on a damped spring (stiffness ~420, damping ~11). At high speed it stretches slightly along its path.
- Add an idle CSS bob (a few px up and down) for life.
- Performance: write only transform on the moving element, and put visual styling (gradients, shadows, blur) on an inner child. Pause when off-screen (IntersectionObserver) or when the tab is hidden.
- With reduced motion, the objects stay in static positions.
```

## 2. Staggered 3D drop-in on scroll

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

## 3. Odometer number roll

```
Create a reusable odometer component: createOdometer(el, format, start) returns rollTo(value, ms). Numbers roll like a mechanical counter.

- Each digit is a "wheel": a 1em-tall box with overflow hidden, holding a vertical strip with the digits 0–9 plus a trailing 0, moved with translateY. Separators and symbols are static. Use tabular numbers.
- Carry rule: the lowest wheel turns with the value; each higher wheel moves only while the wheel to its right rolls from 9 to 0.
- Detent easing, so wheels rest on whole digits: floor(x) + smooth(smooth(frac(x))), where smooth(f) = f*f*(3-2f).
- rollTo eases out (1-(1-p)^3) over ~900ms, and can be interrupted mid-roll.
- Optional fixed width: pad with leading zeros and dim them (~0.28 opacity) until the value reaches them, so the width never jumps.
- Rebuild the wheels only when the number's shape changes.
```

## 4. Scroll-driven progress animation

```
Create a reusable pattern that ties an animation's progress (0→1) to the scroll position of a section, instead of to a timer.

- Progress starts when the section's top reaches a start line (e.g. 92% of the viewport height) and finishes at an end line (e.g. 38%). It plays in reverse when scrolling back.
- The displayed progress glides toward the scroll target (exponential smoothing, ~110ms time constant), so coarse wheel steps never jump.
- Multiple items can each start slightly later than the previous one.
- Works with anything driven by progress: counters, odometers, transforms, fills.
- Run only while the section is near the viewport. With reduced motion, show the end state.
```

## 5. Custom scrollbar with jelly physics

```
Replace the native page scrollbar on mouse/trackpad devices with a custom one whose thumb squishes like jelly at the ends.

- Only when (pointer: fine); touch devices keep their native scrollbar.
- Scrolling stays native. The script draws a fixed track plus thumb (aria-hidden), syncs the thumb's size and position, and supports dragging the thumb and clicking the track.
- The thumb is thin when idle and widens on hover or drag. Minimum thumb height ~48px.
- On reaching the top or bottom, squash the thumb against that end in proportion to the arrival speed. Pushing the wheel past the end adds more squash (capped). It springs back on a damped spring (stiffness ~420, damping ~11).
- With reduced motion, no squish.
```

## 6. Smooth eased scrolling

```
Add smooth, slightly slowed scrolling for mouse wheels, and eased glides for in-page anchor links.

- Skip on touch devices and with reduced motion.
- Wheel: block the default and add ~60% of each step to a target position. Each frame, move toward the target by a frame-rate-independent fraction (1-(1-0.075)^(dt/16.7)). Clamp to the page.
- Anchor links: run an eased tween to the target, offset by any fixed header's height. Update the hash without jumping.
- If the page is scrolled another way (scrollbar, keyboard), sync the target to the real position so the two never fight.
- Turn off CSS scroll-behavior while this runs.
```

## 7. Hover lift and press feedback

```
Add a consistent hover/press interaction to all interactive elements, so they invite clicking.

- Only with (hover: hover) and no reduced motion.
- Use the individual translate/scale properties (not transform), so this never conflicts with other animations.
- Hover: lift 2–6px depending on element size, with a springy curve (.3s cubic-bezier(.2,.9,.25,1.35)) and a stronger shadow.
- Press: back to 0 and scale .97, over .08s.
- Anti-flicker: an invisible ::after strip under the element while hovered, so the lift never moves the element out from under the pointer.
- Background changes go gradient → brighter gradient, never through transparent (which flashes dark).
- Inline text links don't lift; the underline slides down and thickens instead.
- Icons inside elements (arrows, chevrons) can nudge a few px in their direction.
```

## 8. Ambient drifting light

```
Create an ambient background light effect: soft coloured glows that slowly drift and breathe behind content.

- 2–3 absolutely positioned circles (pointer-events none, aria-hidden), each a radial-gradient fading to transparent. Don't use filter: blur.
- Two alternating animations per glow, each 18–26s with different durations so they never sync: drift (translate a few vw/vh plus slight scale) and breathe (opacity ~.3 → ~.6).
- Pause the animations with an IntersectionObserver while off-screen.
- On small screens, make them dimmer and use fewer glows. With reduced motion, static.
```

## 9. Native accordion with animated indicator

```
Create an accessible accordion using native <details>/<summary> (works without JS and with the keyboard).

- Hide the default marker, and draw an indicator (e.g. a chevron made from a rotated border) that rotates when open.
- On hover, the label changes to the accent colour, and the indicator nudges toward the direction it will move, with a springy curve.
- Visible focus ring on the summary.
```

## 10. Adaptive performance mode

```
Keep an animation-heavy page smooth on slow devices and in power-saving mode, without removing features.

- Put filters (blur, drop-shadow) on inner children rather than on elements that move every frame. Replace large blur layers with gradients. No permanent will-change.
- Pause off-screen CSS animations with IntersectionObserver.
- Frame-rate check: shortly after load, sample ~90 rAF intervals (ignore time while the tab is hidden). If over 30% take longer than 25ms (under ~40fps), add html.lite. Support ?lite to force it.
- Under html.lite, swap the costliest effects for cheap look-alikes: solid backgrounds instead of backdrop blur, no decorative blur, paused ambient animations.
- Measure with Playwright: emulate a 4–6× CPU slowdown with Emulation.setCPUThrottlingRate, record rAF frame times, and compare before and after.
```
