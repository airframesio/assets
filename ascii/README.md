# Animated ASCII pieces

Green-on-black, character-density ASCII animations drawn from small vector
scenes: the Airframes symbol, an airliner, a container ship, a rocket, a UFO,
a satellite and an antenna tower. Each frame is drawn in gray on a hidden
canvas, sampled per character cell, and turned into characters by brightness
(edges get `| / \ - _`), over dim background noise and a few falling drops.

![Preview](preview.png)

| File | What it is |
| --- | --- |
| `ascii-eggs.ts` | The module apps copy (no dependencies, DOM only) |
| `ascii-eggs.js` | The same module as plain JavaScript (ES module) |
| `src/ascii-eggs.ts` | Source; run `node ascii/src/build.mjs` after changing it |
| `src/preview.mjs` | Screenshots every piece into `preview.png` |

```ts
import { installAsciiEggTrigger, showAsciiEgg } from './ascii-eggs';
const remove = installAsciiEggTrigger({ logo: '[data-app-logo]' }); // call remove() on unmount
showAsciiEgg({ piece: 'ufo' }); // or leave out piece for a random one
```

The overlay closes on Escape, a click or a tap, and by itself after 30 s.
With reduced motion it shows one still frame.
