# Hover lift and press feedback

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
