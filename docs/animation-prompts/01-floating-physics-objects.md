# Floating physics objects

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
