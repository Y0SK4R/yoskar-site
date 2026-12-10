# Custom scrollbar with jelly physics

```
Replace the native page scrollbar on mouse/trackpad devices with a custom one whose thumb squishes like jelly at the ends.

- Only when (pointer: fine); touch devices keep their native scrollbar.
- Scrolling stays native. The script draws a fixed track plus thumb (aria-hidden), syncs the thumb's size and position, and supports dragging the thumb and clicking the track.
- The thumb is thin when idle and widens on hover or drag. Minimum thumb height ~48px.
- On reaching the top or bottom, squash the thumb against that end in proportion to the arrival speed. Pushing the wheel past the end adds more squash (capped). It springs back on a damped spring (stiffness ~420, damping ~11).
- With reduced motion, no squish.
```
