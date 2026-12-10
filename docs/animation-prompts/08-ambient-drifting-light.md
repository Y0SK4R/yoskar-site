# Ambient drifting light

```
Create an ambient background light effect: soft coloured glows that slowly drift and breathe behind content.

- 2–3 absolutely positioned circles (pointer-events none, aria-hidden), each a radial-gradient fading to transparent. Don't use filter: blur.
- Two alternating animations per glow, each 18–26s with different durations so they never sync: drift (translate a few vw/vh plus slight scale) and breathe (opacity ~.3 → ~.6).
- Pause the animations with an IntersectionObserver while off-screen.
- On small screens, make them dimmer and use fewer glows. With reduced motion, static.
```
