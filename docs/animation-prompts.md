# Animation prompt vault

Each prompt below rebuilds one animation from this site. Paste a prompt into a new project, and replace the parts in [brackets] with your own content.

Every prompt follows the same four rules:
- uses plain HTML, CSS and TypeScript, with no animation libraries;
- respects `prefers-reduced-motion`;
- animates only `transform` and `opacity`;
- does not get in the way of normal use.

---

## 1. Floating physics bubbles (hero)

```
Build a hero section with floating circular "bubbles" (icons of [tools/platforms]) that drift around a name, using a small custom 2D physics loop in TypeScript (no physics library).

Behaviour:
- Two layers: "front" bubbles in front of the text, and "back" bubbles behind it. Back bubbles are smaller, slightly transparent and softly blurred for depth.
- Each bubble drifts at a gentle cruise speed (~26 px/s), bounces off the other bubbles in its own layer, and off the edges of the stage.
- Front bubbles also bounce off the text block under the name (an invisible obstacle), so that text stays readable. Measure the obstacle with offsetLeft/offsetTop so entrance animations don't move it.
- The pointer gently pushes nearby bubbles away (radius ~130px). The push alone never moves a bubble faster than ~140 px/s.
- Press on a bubble to grab it; release to throw it with the pointer's velocity (capped ~900 px/s). Excess speed decays back to the cruise speed (damping), and bounces keep ~82% of their energy.
- Jelly squish: on impact, a bubble flattens along the hit direction, then wobbles back on a damped spring (stiffness ~420, damping ~11). While flying fast it stretches slightly along its path.
- The bubbles must pass behind the name and must not be grabbable through it (the name has the higher z-index and catches the pointer).
- Each bubble also has a subtle CSS "bob" (9px up and down, alternating) while idle.

Performance:
- Write only `transform` on the moving element, every frame. Put the look (gradient, shadow, blur) on an inner child element, so moving never forces the blur to be redone.
- Pause the loop with an IntersectionObserver when the hero is off-screen, and while the tab is hidden.
- With prefers-reduced-motion, run no loop: the bubbles sit in fixed CSS positions.
```

## 2. Staggered 3D drop-in reveal

```
Add a staggered 3D "drop-in" entrance to text and cards as they scroll into view. Each element plays once.

- Mark the elements to animate with a class (.drop).
- An inline script in <head> adds html.js-drop before first paint, so elements start hidden with no flash. Add a 2.5s fallback that reveals everything if the main script never runs.
- An IntersectionObserver (rootMargin bottom -6%) adds .in to elements as they enter. Elements that enter in the same callback are sorted into page order and staggered 75ms apart (cap at 12 steps). After an element plays, stop observing it.
- Keyframes, 0.95s, cubic-bezier(.22,.8,.24,1), transform-origin top center:
  0%   opacity 0, perspective(700px) translateY(-56px) rotateX(-78deg)
  45%  opacity 1
  58%  translateY(5px) rotateX(12deg)    (overshoot)
  80%  translateY(-2px) rotateX(-4deg)   (settle)
  100% rest
- Use animation-fill-mode: backwards only (not both), so once the animation ends, hover effects and the element's own transforms work again.
- Stagger through a CSS variable (--drop-delay), and remove it on animationend.
- With reduced motion, show everything immediately.
```

## 3. YouTube-style odometer counter (scroll-driven)

```
Make big stat numbers (e.g. "18,000" and "10M+") roll up like YouTube's live counters, driven by scroll position.

- Render each digit as a "wheel": an overflow-hidden box 1em tall, holding a vertical strip with the digits 0 1 2 3 4 5 6 7 8 9 0. Move the strip with translateY(-n em). Keep separators (commas, "M+") as static spans. Use tabular numbers.
- Carry rule: the ones wheel turns with the value. Each higher wheel moves only while the wheel to its right rolls from 9 to 0, so it moves like a real odometer instead of all digits spinning at once.
- Detent easing, so wheels snap to rest on whole digits: pos = floor(x) + smooth(smooth(frac(x))), where smooth(f) = f*f*(3-2f).
- Progress comes from scroll, not a timer. Counting starts when the section's top reaches 92% of the viewport height and finishes at 38%. It reverses when scrolling back up. The shown progress glides toward the scroll target (time constant ~110ms), so coarse wheel steps never make it jump. Each later counter starts slightly after the one before it.
- Leading zeros are dimmed (opacity ~0.28) until the count reaches them.
- For the look: solid fill in the accent colour, with a crisp cast shadow (one sharp 2px drop-shadow plus one soft one). Don't use a glow; it blurs the digit edges.
- With reduced motion, show the final values.
```

## 4. Odometer roll for a live total (price calculator)

```
Build a reusable createOdometer(el, format, start) that returns { rollTo(value, ms) }. Use it for a price total that changes when options are checked.

- Use the same digit-wheel markup and carry rule as the scroll-driven counter (each wheel is a strip of 0–9 plus 0, moved by translateY, and the next wheel moves only during the 9→0 carry).
- rollTo animates from the current value to the new one over ~900ms, with ease-out cubic (1-(1-p)^3) for a fast spin and a gentle landing. Calling it again mid-roll starts from wherever it currently is.
- Pad to a fixed number of digits (e.g. 5) and dim the leading zeros, so the total's width never jumps while it grows ("RD$00,000" → "RD$17,999").
- Rebuild the wheels only when the number's shape changes (count of digits and separators).
```

## 5. Custom scrollbar with jelly squish

```
Replace the browser scrollbar on mouse/trackpad devices with a custom one that squishes like jelly when the page hits the top or bottom.

- Only when (pointer: fine). Touch devices keep their native scrollbar. Hide the native one with html.custom-sb.
- Scrolling stays fully native (wheel, keys, trackpad). The script only draws a fixed track plus thumb (aria-hidden), keeps the thumb's size and position in sync with the page, lets you drag the thumb, and lets you click the track to jump.
- The thumb is thin when idle and widens on hover or drag.
- Squish: when scrolling arrives at an end, flatten the thumb against that end in proportion to the arrival speed (~1/5200 per px/s). If the user keeps pushing the wheel past the end, add more squash (~1/900 per px pushed), capped at 0.42. It springs back on a damped spring (stiffness 420, damping 11), the same feel as the bubbles. Set transform-origin to the end it hit.
- Keep a minimum thumb height of 48px and a 4px inset at the top and bottom.
- With reduced motion, no squish.
```

## 6. Smooth eased page scrolling

```
Make mouse-wheel scrolling feel slower and smoother, and make in-page anchor links glide.

- Skip on touch input (phones already glide) and with reduced motion.
- Wheel: block the default, add 60% of each wheel step to a target, and every frame move the current position by about 7.5% of the remaining distance (frame-rate independent: 1-(1-0.075)^(dt/16.7)). Clamp the target to the page.
- Anchor links: run an eased tween to the target section, offset by the height of the floating nav (~88px). Update the URL hash without jumping.
- If the user scrolls some other way (scrollbar drag, keyboard), sync the target to the real position so the two never fight.
- Add html.js-smooth to turn off CSS scroll-behavior while this runs.
```

## 7. Hover lift on everything clickable

```
Make every clickable element invite a click: it lifts slightly on hover, and presses down on click.

- Only with (hover: hover) and (prefers-reduced-motion: no-preference).
- Use the individual `translate` and `scale` CSS properties, not `transform`, so the lift never conflicts with entrance animations or an element's own rotation.
- Lift amounts: buttons -3px, icon links -4px, cards -4 to -6px, small text links and nav items -2px. Transition .3s cubic-bezier(.2,.9,.25,1.35), for a small springy overshoot.
- Active (pressed): translate 0 and scale .97, with a fast .08s transition.
- Anti-flicker: give each lifted element an invisible ::after strip (8–10px) under its bottom edge while hovered. Then the element doesn't slide out from under the pointer and flicker between hovered and not.
- Buttons: on hover, switch to a brighter gradient (never fade through a transparent or flat colour, which looks like it goes dark) and a stronger coloured shadow.
- Links inside sentences can't lift without jolting the line. Instead, their underline slides down (text-underline-offset 6px) and thickens to 2px.
- Accordion chevrons nudge 3px toward the direction they'll open.
```

## 8. Ambient drifting light (section background)

```
Add soft ambient light beside a section: teal and gold glows that slowly drift and breathe.

- 2–3 absolutely positioned circles behind the content (pointer-events none, aria-hidden). Each is a radial-gradient that fades to transparent. Don't use filter: blur; the gradient already gives the soft edge, and a blur is costly.
- Each glow has two animations, alternating, 18–26s long with different durations so they never sync:
  drift: translate3d(5vw, 8vh) scale(1.12), and the opposite direction for the other glow
  breathe: opacity .32 → .62
- Pause the animations (animation-play-state) with an IntersectionObserver while the section is off-screen.
- On phones there's no side space, so make them dimmer and sit them behind the content. Hide the third glow.
- With reduced motion, the glows don't move.
```

## 9. FAQ accordion

```
Build an FAQ with native <details>/<summary>, so it works without JavaScript and with the keyboard.

- Hide the default marker. Draw a chevron as a rotated bordered <i>. It turns 180° when open (transition .2s). On hover it nudges toward the direction it will move (3px), with a springy curve.
- The summary text changes to the accent colour on hover. Give it a visible focus ring.
- Each row joins the staggered drop-in when it scrolls into view.
```

## 10. Adaptive "lite" mode for slow / power-saving devices

```
Keep a heavily animated page smooth on slow phones and in power-saving mode, without removing any features.

- Move expensive filters (blur, drop-shadow) off elements that move every frame and onto inner children. Remove large filter: blur() layers where a radial-gradient already looks the same. Don't leave will-change on permanently.
- Pause off-screen CSS animations with IntersectionObserver (animation-play-state: paused).
- Frame-rate check: 1.5s after load, sample about 90 requestAnimationFrame intervals (ignore time while the tab is hidden). If more than 30% of them take longer than 25ms (under ~40fps), add html.lite. Allow ?lite in the URL to force it, for testing.
- Under html.lite, swap the costliest effects for cheap look-alikes:
  - a solid, more opaque background instead of the frosted-glass blur behind the nav;
  - no blur on background decoration;
  - ambient animations paused.
- Measure with Playwright: emulate a CPU slowdown with the Chrome DevTools Protocol (Emulation.setCPUThrottlingRate 4–6), record rAF frame times while idle and while scrolling, and compare fps before and after.
```
