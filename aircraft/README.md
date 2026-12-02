# Aircraft and balloon map icons

Map icons for aircraft and balloons, drawn in the same style as the
[marine set](../marine/README.md): a filled shape with a darker outline, a few
details and a light halo, on a 32 x 32 grid. The set is original Airframes
artwork.

![Preview](preview.png)

## Files

| File | What it is |
| --- | --- |
| `svg/<key>.svg` | One 32 x 32 SVG per icon, in the default colors |
| `aircraft-icons.ts` | The module apps copy: icon list, `aircraftIconKey()` and `balloonIconKey()` classifiers, `aircraftIconSvg()` to recolor, `loadAircraftIconImages()` for MapLibre/Mapbox `addImage` |
| `aircraft-icons.js` | The same module as plain JavaScript (ES module) |
| `aircraft-icons.json` | Keys, labels, colors, sizes, ADS-B categories and rotate flags |
| `sprite/aircraft[@2x].{png,json}` | Mapbox/MapLibre sprite sheets (default colors) |
| `preview.png` | Every icon on light and dark backgrounds, at its relative size |

Aircraft point north. Turn them by track (or heading). Balloon icons stay
upright.

## Colors

Each kind of aircraft has its own color, like the marine set, matching the
category filter in the apps: blue narrow-bodies, indigo wide-bodies, cyan
regional jets, teal turboprops, pink business jets, lime general aviation,
white gliders, orange helicopters, olive military, purple drones and gray
unknown types. Engines and the cockpit are a darker shade, the fuselage has a
light highlight and fin.

Apps can still recolor aircraft (by altitude, to suit the basemap):
`aircraftIconSvg(key, fill)` swaps the fill and uses a darker shade of it for
the outline and engines (or pass your own outline). Highlights are
translucent white, so they read on any fill. Balloon icons keep their colors.

## Sizes

`scale` is the icon's size relative to a narrow-body airliner: a four-engine
jet is 1.4, a business jet 0.7, a light aircraft 0.6, a drone 0.5.
`aircraftIconScale(key, type)` sizes listed ICAO types by their real wingspan
instead (rotor diameter for helicopters; `aircraftWingspan(type)`), on a log
scale from 0.45 to 1.5: an A380 is 1.32, a 737 1.0, a CRJ-900 0.87, a Cessna
172 0.55. Multiply the app's icon size by it.

## Zoom and true size

Both modules include the same sizing helpers (`shared/sizing.ts`), so import
them from either:

- `iconSizeExpression(base)` is a MapLibre/Mapbox `icon-size` expression:
  `base` x the zoom curve (`ICON_ZOOM_STOPS`: 0.5 at zoom 1, 1 at zoom 8, 1.75
  at zoom 17) x the feature's `scale`, and from zoom 12 never smaller than the
  craft's real size, read from the feature's `meters` property. Set `meters`
  with `mercatorMeters(sizeMeters, latitude)`, from `aircraftSizeMeters()` or
  `marineSizeMeters()`; leave it out when unknown. Up close a 747 at the gate
  or a container ship at the quay covers its real footprint.
- `iconZoomFactor(zoom)` and `trueIconSize(mercMeters, resolution)` do the
  same for maps that size icons in code (OpenLayers: its zoom is one more than
  MapLibre's, and `resolution` is meters per pixel).

The outline and halo are part of the image, so they get thinner as icons
shrink and thicker as they grow. The halo adds 0.7 px (at 32 px) outside the
outline.

## Choosing an icon

`aircraftIconKey({ type, category, military })` never throws:

1. **ICAO type designator** (`B738`, `A359`, `H145`, `GLID`): the hand-picked
   list in `classify.ts` first, then every other designator in ICAO Doc 8643
   (`src/doc8643.ts`, about 2,800), then the family prefix (`B73…`, `A34…`).
   Doc 8643 describes each type (`L2J` landplane with two jets, `H1T`
   helicopter, `G1P` gyroplane, `V` ground vehicle) with a wake category, and
   `src/gen_doc8643.py` turns that and the model name into an icon. Over the
   650,000 airframes in airframesio/aircraft-db, designators that drew as
   `unknown` fell from 23% to under 1% (mostly `ZZZZ` and `TWR`).
2. **ADS-B emitter category** (`A1` light, `A2` small, `A3`/`A4` large,
   `A5` heavy, `A6` high performance, `A7` rotorcraft, `B1` glider, `B2`
   lighter than air, `B4` ultralight, `B6` UAV, `C1`/`C2` surface vehicles).
3. The military flag (fighter), else `unknown`.

The military flag also turns a civil icon into its military version: an
airliner becomes `tanker`, a turboprop `military-transport` and a helicopter
`military-helicopter`.

| Key | Examples |
| --- | --- |
| `airliner` | A320 family, 737, 757, MD-80, A220 |
| `widebody` | 767, 777, 787, A330, A350 |
| `trijet` | MD-11, DC-10, L-1011 (wing engines plus a tail engine) |
| `jumbo` | 747, A380 (upper deck) |
| `quad` | A340, Il-96, An-124, BAe 146 |
| `rear-jet` | MD-80/90, DC-9, 717, 727, Tu-154, Il-62 |
| `regional` | CRJ, E-Jets, ERJ, Fokker, Superjet |
| `turboprop` | ATR, Dash 8, Saab 340, Beech 1900 |
| `bizjet` | Citation, Gulfstream, Learjet, Falcon, Challenger |
| `light` | Cessna 172/182/208, Piper, Cirrus, PC-12, TBM |
| `light-twin` | Baron, Seneca, King Air, Cessna 310/414 |
| `seaplane` | Doc 8643 amphibians and seaplanes, CL-415, Twin Otter on floats |
| `glider`, `ultralight`, `gyroplane`, `airship` | `GLID`, `ULAC`, `GYRO` and Doc 8643 `G`, `SHIP` |
| `hot-air-balloon` | `BALL`, ADS-B `B2` (kept upright) |
| `evtol` | tilt-rotor air taxis: Joby S4 (`JAS4`, Doc 8643 `R`/`H` with 4+ electric engines), Kitty Hawk Heaviside |
| `evtol-boom` | tilt and lift rotors on wing booms: Archer Midnight, Wisk Gen 6, Vertical VX4 |
| `evtol-lift-cruise` | lift rotors plus a pusher: Beta Alia A250, Eve, Elroy Chaparral, Kitty Hawk Cora |
| `evtol-multicopter` | Volocopter, EHang EH216, Kitty Hawk Flyer |
| `helicopter` | Airbus, Bell, Robinson, Sikorsky S-76/S-92, AW139 |
| `military-helicopter` | Black Hawk, Apache, Chinook, CH-53, Mi-24, Tiger; any helicopter flagged military |
| `tandem-rotor` | CH-47 Chinook, CH-46 |
| `tiltrotor` | V-22, AW609 (Doc 8643 `R`) |
| `stealth-bomber` | B-2, B-21 |
| `warbird` | P-51, Spitfire, Hurricane, P-40, T-6, T-28, Yak-52 |
| `fighter` | F-16, F-35, Typhoon, Rafale, trainers |
| `tanker` | KC-135, KC-46, KC-10, C-17, C-5, B-52, B-1; any airliner flagged military |
| `awacs` | E-3, E-7, E-767, E-2, A-50 |
| `military-transport` | C-130, A400M, P-3, C-27J; any turboprop flagged military |
| `uav` | MQ-9, RQ-4, TB2 (Doc 8643 `D`) |
| `drone` | ADS-B `B6`, `DRON` |
| `ground-vehicle` | ADS-B `C1`/`C2` |
| `unknown` | anything else |

Most eVTOLs have no ICAO type designator yet (only the Joby S4 has one;
others are `ZZZZ`, `DRON` or blank), so `aircraftIconKey()` also takes the
airframe's ICAO address (`hex`) and its model name (`model`, the FAA or
tar1090 long type, such as "ALIA-250" or "VoloCity"). `hex` is looked up in
`aircraft/src/evtol.ts`, the registered airframes of the eVTOL makers in
aircraft-db (N547JX and N5421A in the Joby photos are there): regenerate it
with `python3 aircraft/src/gen_evtol.py <aircraft-db>/data/airframes.json.gz`.
`evtolIconKey({ hex, model })` returns the eVTOL icon alone, or null.

Just for fun: `ufo` (saucer), `ufo-triangle` and `santa` are never picked
by the classifiers and keep their colors when recolored. `isSantaTime(now)`
is true from Christmas Eve 00:00 to Christmas Day noon in local time, and
`santaPosition(now)` gives `{ lat, lon, track }`: Santa follows local
midnight westward around the world, the same in every app.
`isAprilFools(now)` is true on April 1 (local time), and
`aprilFoolsKey(key, id)` then draws `unknown` aircraft as one of the two
UFOs (the same one per `id`); use it for the map icon only.

`balloonIconKey({ verticalRate, landed })` picks `balloon` (rising),
`parachute` (falling after burst) or `landed`. `burst` and `landing`
(predicted landing) mark points on a balloon's track.

## Using it

Copy `aircraft-icons.ts` (or `.js`) into the app. In MapLibre or Mapbox GL:

```ts
import { loadAircraftIconImages, aircraftIconKey, aircraftIconScale } from './aircraft-icons';

for (const [key, image] of await loadAircraftIconImages({ fill: '#1f6feb' })) map.addImage(`ac-${key}`, image, { pixelRatio: 2 });
// per feature: icon = `ac-${key}`, size = 0.6 * aircraftIconScale(key), rotate = track
```

For several fills (altitude bands), load the images once per fill under
different ids. In Leaflet, use `aircraftIconSvg(key, color)` in an
`L.divIcon` and rotate the wrapper with CSS.

## Changing the icons

Edit `src/icons.mjs` (drawings, colors, sizes) or `src/classify.ts` (type
table and classifiers), then run `node aircraft/src/build.mjs` (Node 22.13 or
later) and copy `aircraft-icons.ts` to the apps again. The PNGs need the
`playwright` npm package where Node can resolve it from `aircraft/src/` and
its Chromium, as for the marine set.

To refresh the Doc 8643 table, run `python3 aircraft/src/gen_doc8643.py
<aircraft-db>/data/icao_aircraft_types.json` (Git LFS) before the build.

The apps that use it: desktop-app, globe-solid, frontend-spa-vue2, xng
(dashboard and desktop) and airwaves-os-control.
