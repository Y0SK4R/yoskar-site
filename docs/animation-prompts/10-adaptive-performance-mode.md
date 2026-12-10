# Adaptive performance mode

```
Keep an animation-heavy page smooth on slow devices and in power-saving mode, without removing features.

- Put filters (blur, drop-shadow) on inner children rather than on elements that move every frame. Replace large blur layers with gradients. No permanent will-change.
- Pause off-screen CSS animations with IntersectionObserver.
- Frame-rate check: shortly after load, sample ~90 rAF intervals (ignore time while the tab is hidden). If over 30% take longer than 25ms (under ~40fps), add html.lite. Support ?lite to force it.
- Under html.lite, swap the costliest effects for cheap look-alikes: solid backgrounds instead of backdrop blur, no decorative blur, paused ambient animations.
- Measure with Playwright: emulate a 4–6× CPU slowdown with Emulation.setCPUThrottlingRate, record rAF frame times, and compare before and after.
```
