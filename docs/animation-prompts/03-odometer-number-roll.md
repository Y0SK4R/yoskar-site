# Odometer number roll

```
Create a reusable odometer component: createOdometer(el, format, start) returns rollTo(value, ms). Numbers roll like a mechanical counter.

- Each digit is a "wheel": a 1em-tall box with overflow hidden, holding a vertical strip with the digits 0–9 plus a trailing 0, moved with translateY. Separators and symbols are static. Use tabular numbers.
- Carry rule: the lowest wheel turns with the value; each higher wheel moves only while the wheel to its right rolls from 9 to 0.
- Detent easing, so wheels rest on whole digits: floor(x) + smooth(smooth(frac(x))), where smooth(f) = f*f*(3-2f).
- rollTo eases out (1-(1-p)^3) over ~900ms, and can be interrupted mid-roll.
- Optional fixed width: pad with leading zeros and dim them (~0.28 opacity) until the value reaches them, so the width never jumps.
- Rebuild the wheels only when the number's shape changes.
```
