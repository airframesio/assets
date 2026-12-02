# UFO invasion easter egg

Type `ufo` (any case) outside a text field on a live map: a huge saucer with a
burning contrail crosses the screen from a random direction, then aircraft on
the map turn into UFOs one at a time. Each one shakes, vanishes in a puff of
smoke, and a UFO (saucer or black triangle, picked at random) pops into its
place. Typing it again sends another saucer and turns more aircraft (2 to 5
the first time, more each round). Sounds are synthesized with Web Audio, so
there are no audio files. With reduced motion the saucer and the shaking are
left out.

![Preview](preview.gif)

| File | What it is |
| --- | --- |
| `ufo-invasion.ts` | The module apps copy (DOM only, no dependencies) |
| `ufo-invasion.js` | The same module as plain JavaScript (ES module) |
| `src/ufo-invasion.ts` | Source; run `node ufo/src/build.mjs` after changing it |

The app keeps its own map: the module asks where aircraft are and tells the app
when to hide one and which UFO to draw. The UFO icons are `ufo` and
`ufo-triangle` from the [aircraft set](../aircraft/README.md).

```ts
import { installUfoTrigger, launchUfoInvasion, stopUfoInvasion } from './ufo-invasion';
import { aircraftIconSvg } from './aircraft-icons';

const remove = installUfoTrigger(() =>
  launchUfoInvasion({
    container: mapElement,
    candidates: () => visibleAircraftIds(),
    locate: (id) => ({ x, y, size, rotate, svg: aircraftIconSvg(key, fill) }), // container pixels, or null
    ufoSvg: (key) => aircraftIconSvg(key),
    onStart: (id) => hide(id),
    onConvert: (id, key) => drawAs(id, key),
    onCancel: (id) => show(id),
  }),
);
// on unmount: remove(); stopUfoInvasion(mapElement);
```

The word listener follows the same rules as the ASCII egg's (`ascii`): no
modifier keys, never inside inputs, text areas or editable content. The two
words never overlap.

Apps: desktop-app (`lib/ufo-invasion.ts`, in `components/flight-map.tsx`),
globe-solid (`src/lib/ufoInvasion.ts`, `src/lib/ufoEgg.ts`) and
frontend-spa-vue2 (`src/utilities/ufoInvasion.ts`, in `FlightsMap.vue`).
