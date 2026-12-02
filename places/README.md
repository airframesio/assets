# Place map icons

Map icons for things that stay put: Airframes feeders, VHF (ACARS, VDL) and HF
(HFDL) ground stations, airports, airfields and heliports, seaports,
spaceports, satellites and space stations, and ATC facilities. They are drawn
in the same style as the [aircraft](../aircraft/README.md) and
[marine](../marine/README.md) sets: a filled shape with a darker outline, a few
details and a light halo, on a 32 x 32 grid. The set is original Airframes
artwork.

![Preview](preview.png)

## Files

| File | What it is |
| --- | --- |
| `svg/<key>.svg` | One 32 x 32 SVG per icon, in the default colors |
| `place-icons.ts` | The module apps copy: icon list, `placeIconSvg()` to recolor, `airportIconKey()`, `atcFacilityIconKey()`, `loadPlaceIconImages()` for MapLibre/Mapbox `addImage`, and the shared sizing helpers |
| `place-icons.js` | The same module as plain JavaScript (ES module) |
| `place-icons.json` | Keys, labels, groups, colors and sizes |
| `sprite/places[@2x].{png,json}` | Mapbox/MapLibre sprite sheets (default colors) |
| `preview.png` | Every icon on light and dark backgrounds, at its relative size |

Place icons stay upright.

## Colors

Every icon can be recolored: `placeIconSvg(key, fill)` swaps the fill and uses
a darker shade of it for the outline (or pass your own). Apps color ACARS
stations by network or ATC facilities with live audio this way. A few parts
keep their own colors: a satellite's solar panels, a spaceport's pad and
flame.

## Sizes

`scale` is the icon's size relative to a standard place marker (1): an
airfield or heliport is 0.8, a space station 1.1. Spaceports are 0.7 with a
faint halo: they are background reference points (several hundred on a world
map) and stay quieter than satellites (1).

`placeIconSizeExpression(base)` is a MapLibre/Mapbox `icon-size` expression:
`base` x the shared zoom curve (`ICON_ZOOM_STOPS`, the same one aircraft and
ships use: 0.5 at zoom 1, 1 at zoom 8) x the feature's `scale` property.
Places have no real size, so it stops growing at zoom 14. The module also
includes everything in `shared/sizing.ts`.

## Choosing an icon

| Key | For |
| --- | --- |
| `feeder` | An Airframes feeder (a person's receiving station) |
| `vhf-ground-station` | ACARS and VDL2 ground stations |
| `hf-ground-station` | HFDL ground stations |
| `airport`, `airfield`, `heliport` | `airportIconKey(type)` from an OurAirports type |
| `seaport` | Ports |
| `spaceport`, `satellite`, `space-station` | Launch sites and objects in orbit |
| `atc-tower`, `atc-approach`, `atc-center`, `atc-radio` | `atcFacilityIconKey(type)` from an ATC catalog facility type (airport, tracon, artcc/acc, fss and other) |

## Changing the icons

Edit `src/icons.mjs` (drawings, colors, sizes) or `src/helpers.ts`, then run
`node places/src/build.mjs` (Node 22.13 or later) and copy `place-icons.ts` to
the apps again. The PNGs need the `playwright` npm package where Node can
resolve it, as for the other sets.

The apps that use it: globe-solid.
