# Scroll-driven progress animation

```
Create a reusable pattern that ties an animation's progress (0→1) to the scroll position of a section, instead of to a timer.

- Progress starts when the section's top reaches a start line (e.g. 92% of the viewport height) and finishes at an end line (e.g. 38%). It plays in reverse when scrolling back.
- The displayed progress glides toward the scroll target (exponential smoothing, ~110ms time constant), so coarse wheel steps never jump.
- Multiple items can each start slightly later than the previous one.
- Works with anything driven by progress: counters, odometers, transforms, fills.
- Run only while the section is near the viewport. With reduced motion, show the end state.
```
