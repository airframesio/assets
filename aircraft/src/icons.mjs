// Airframes aircraft and balloon map icons: the drawing source.
//
// Every icon is drawn on a 32 x 32 grid, like the marine set. Aircraft point
// north (up) and turn about the center (16, 16), so a map can rotate them by
// track or heading. Balloon icons are upright symbols and do not turn.
//
// Aircraft are recolorable: apps often color them by altitude or by basemap,
// so their drawings use the {{fill}} and {{stroke}} tokens, and details are
// translucent white or black so they read on any fill. Balloon icons keep
// their own colors.
//
// `scale` is the icon's size relative to a narrow-body airliner (1). It is
// not a true size ratio, only enough that a 747 reads bigger than a Cessna.
//
// build.mjs turns this file into the SVG files, the TypeScript module the apps
// copy, the sprite sheets and the preview sheet. Edit here, then run
// `node aircraft/src/build.mjs`.

const FILL = '{{fill}}';
const STROKE = '{{stroke}}';
const WHITE = 'rgba(255,255,255,0.9)';
const SOFT = 'rgba(255,255,255,0.55)';
const SHADE = 'rgba(0,0,0,0.3)';

const f = (n) => +n.toFixed(2);

/**
 * A left-right symmetric outline. `right` runs down the right-hand side from
 * the nose (on the center line) to the tail (on the center line).
 */
export function sym(right) {
  const pts = right.map(([x, y]) => [f(x), f(y)]);
  const mirror = pts
    .slice(1, -1)
    .reverse()
    .map(([x, y]) => [f(32 - x), y]);
  return 'M' + [...pts, ...mirror].map(([x, y]) => `${x} ${y}`).join('L') + 'Z';
}

/** A rounded rectangle and its mirror image across the center line. */
export function pair(x, y, w, h, r = Math.min(w, h) / 2) {
  const rect = (x0) =>
    `M${f(x0 + r)} ${f(y)}H${f(x0 + w - r)}Q${f(x0 + w)} ${f(y)} ${f(x0 + w)} ${f(y + r)}V${f(y + h - r)}` +
    `Q${f(x0 + w)} ${f(y + h)} ${f(x0 + w - r)} ${f(y + h)}H${f(x0 + r)}Q${f(x0)} ${f(y + h)} ${f(x0)} ${f(y + h - r)}` +
    `V${f(y + r)}Q${f(x0)} ${f(y)} ${f(x0 + r)} ${f(y)}Z`;
  return rect(x) + rect(32 - x - w);
}

/** A straight bar from (x1, y1) to (x2, y2), `w` wide, as a closed path. */
function bar(x1, y1, x2, y2, w) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const l = Math.hypot(dx, dy);
  const nx = (-dy / l) * (w / 2);
  const ny = (dx / l) * (w / 2);
  return `M${f(x1 + nx)} ${f(y1 + ny)}L${f(x2 + nx)} ${f(y2 + ny)}L${f(x2 - nx)} ${f(y2 - ny)}L${f(x1 - nx)} ${f(y1 - ny)}Z`;
}

const circle = (cx, cy, r) => `M${f(cx - r)} ${cy}A${r} ${r} 0 1 0 ${f(cx + r)} ${cy}A${r} ${r} 0 1 0 ${f(cx - r)} ${cy}Z`;
const ellipse = (cx, cy, rx, ry) => `M${f(cx - rx)} ${cy}A${rx} ${ry} 0 1 0 ${f(cx + rx)} ${cy}A${rx} ${ry} 0 1 0 ${f(cx - rx)} ${cy}Z`;
// Category colors, in the spirit of the marine set: each kind of aircraft has
// its own color (matching the map's category filter), with a darker outline.
const NARROW = { color: '#1c7ed6', stroke: '#0f4c8a' };
const WIDE = { color: '#3b5bdb', stroke: '#1f3290' };
const REGIONAL = { color: '#1098ad', stroke: '#0a5866' };
const TPROP = { color: '#0ca678', stroke: '#066649' };
const BIZ = { color: '#d6336c', stroke: '#7d1a3e' };
const GA = { color: '#74b816', stroke: '#3d6608' };
const HELI = { color: '#e8590c', stroke: '#7f2f05' };
const MIL = { color: '#5f6f52', stroke: '#2b3424' };
const DRONE = { color: '#ae3ec9', stroke: '#5f1a70' };

/**
 * A left-right symmetric outline with optional curves. `right` runs down the
 * right-hand side from the nose (on the center line) to the tail (on the
 * center line): each step is [x, y] (a line) or { q: [cx, cy], to: [x, y] }.
 */
export function plane(right) {
  const segs = right.slice(1).map((s) => (Array.isArray(s) ? { to: s } : s));
  const pts = [right[0], ...segs.map((s) => s.to)];
  const p = ([x, y]) => `${f(x)} ${f(y)}`;
  const m = ([x, y]) => [32 - x, y];
  let d = `M${p(pts[0])}`;
  for (const s of segs) d += s.q ? `Q${p(s.q)} ${p(s.to)}` : `L${p(s.to)}`;
  for (let i = segs.length - 1; i >= 0; i--) d += segs[i].q ? `Q${p(m(segs[i].q))} ${p(m(pts[i]))}` : `L${p(m(pts[i]))}`;
  return d + 'Z';
}
const q = (cx, cy, x, y) => ({ q: [cx, cy], to: [x, y] });

/** Dark engine nacelles (a darker shade of the fill, so they follow recoloring). */
const engines = (...pairs) => pairs.map(([x, y, w, h]) => ({ d: pair(x, y, w, h, w / 2), fill: STROKE }));
/** The dark cockpit glazing at the nose: a crescent `w` wide at `y`. */
const cockpit = (y, w = 1.1) =>
  `<path d="M${f(16 - w)} ${f(y + 0.7)}Q16 ${f(y - 0.7)} ${f(16 + w)} ${f(y + 0.7)}L${f(16 + w * 0.75)} ${f(y + 1.4)}Q16 ${f(y + 0.6)} ${f(16 - w * 0.75)} ${f(y + 1.4)}Z" fill="${STROKE}" opacity="0.85"/>`;
/** A light highlight along the top of the fuselage. */
const spine = (y1, y2, w = 1) => `<path d="M16 ${y1}V${y2}" stroke="${SOFT}" stroke-width="${w}" stroke-linecap="round"/>`;
/** The fin seen from above: a bright bar on the tail. */
const fin = (y1, y2, w = 1.1) => `<path d="M16 ${y1}V${y2}" stroke="${WHITE}" stroke-width="${w}" stroke-linecap="round"/>`;
/** Propeller discs drawn as thin bars across the front of each engine or the nose. */
const props = (...bars) => bars.map(([x1, x2, y]) => `<path d="M${x1} ${y}H${x2}" stroke="${STROKE}" stroke-width="1.1" stroke-linecap="round"/>`).join('');
const propHalo = (...bars) => `<path d="${bars.map(([x1, x2, y]) => `M${x1} ${y}H${x2}`).join('')}" stroke-width="3.4" fill="none"/>`;
const line = (d, w = 1.3, color = STROKE) => `<path d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
/** Rotor discs (light, with a hub) for tilting or cruise rotors: [cx, cy, r], mirrored across the center line. */
const rotors = (...discs) =>
  discs.flatMap(([cx, cy, r]) =>
    [cx, 32 - cx].map((x) => `<circle cx="${f(x)}" cy="${cy}" r="${r}" fill="rgba(255,255,255,0.32)" stroke="${STROKE}" stroke-width="0.7"/><circle cx="${f(x)}" cy="${cy}" r="0.6" fill="${STROKE}"/>`),
  );
/** Lift-only rotors: a faint disc with its two blades, mirrored across the center line. */
const lifters = (r, ...centers) =>
  centers.flatMap(([cx, cy]) =>
    [cx, 32 - cx].map((x) => {
      const dx = f(r * 0.87), dy = f(r * 0.5);
      return `<circle cx="${f(x)}" cy="${cy}" r="${r}" fill="rgba(255,255,255,0.22)" stroke="${STROKE}" stroke-width="0.5" stroke-opacity="0.7"/>` +
        `<path d="M${f(x - dx)} ${f(cy - dy)}L${f(x + dx)} ${f(cy + dy)}" stroke="${STROKE}" stroke-width="0.9" stroke-linecap="round"/>`;
    }),
  );
const rotorHalo = (...discs) =>
  discs.map(([cx, cy, r]) => [cx, 32 - cx].map((x) => `<circle cx="${f(x)}" cy="${cy}" r="${r}" stroke-width="2.4"/>`).join('')).join('');

/** Santa's reindeer: Rudolph in front, then two pairs. */
const DEER = [[16, 5], [13.2, 10.6], [18.8, 10.6], [13.2, 16], [18.8, 16]];

// ── Outlines ────────────────────────────────────────────────────────────────
const NARROW_BODY = plane([[16, 1.4], q(17.7, 1.6, 17.8, 4.6), [17.8, 11.2], [28.4, 17.6], q(29.3, 18.1, 28.9, 19), [17.8, 16.8], [17.7, 24.4], [22.6, 27.6], q(23, 28.1, 22.6, 28.7), [17.3, 28], q(16.9, 30.4, 16, 30.6)]);
const WIDE_BODY = plane([[16, 1], q(18.2, 1.2, 18.3, 4.6), [18.3, 11], [30.4, 18.6], q(31.3, 19.2, 30.8, 20), [18.3, 16.8], [18.2, 24.2], [24, 27.8], q(24.4, 28.4, 24, 29), [17.7, 28.2], q(17.2, 30.8, 16, 31)]);
const JET_TRANSPORT = plane([[16, 1.4], q(17.9, 1.6, 18, 4.8), [18, 10.6], [29.8, 17.4], q(30.7, 18, 30.2, 18.8), [18, 16.4], [17.9, 24], [23.6, 27.6], q(24, 28.2, 23.6, 28.8), [17.5, 28], q(17.1, 29.8, 16, 30)]);
const PROP_TRANSPORT = plane([[16, 2], q(18, 2.2, 18.1, 5.4), [18.1, 11], [30.2, 11.4], q(30.9, 11.5, 30.9, 12.3), [30.9, 13.2], q(30.9, 14, 30.2, 14), [18.1, 15], [17.9, 25], [23.4, 26], q(23.9, 26.2, 23.9, 26.8), [23.9, 27.8], q(23.9, 28.4, 23.4, 28.4), [17.2, 28.4], q(16.8, 30.4, 16, 30.6)]);
const SINGLE = plane([[16, 3.6], q(17, 3.8, 17.2, 5.4), [17.4, 8.6], [29.4, 8.6], q(30.2, 8.6, 30.2, 9.4), [30.2, 11], q(30.2, 11.8, 29.4, 11.8), [17.4, 11.8], [16.8, 22.6], [21.2, 22.8], q(21.8, 23, 21.8, 23.6), [21.8, 24.6], q(21.8, 25.2, 21.2, 25.2), [16.6, 25.4], q(16.4, 26.8, 16, 27)]);

/**
 * Categories. `adsb` are ADS-B emitter categories that pick the icon when the
 * type is unknown; type designators are in classify.ts and doc8643.ts.
 */
export const ICONS = [
  // ── Airliners ──────────────────────────────────────────────────────────────
  {
    key: 'airliner', label: 'Narrow-body jet', group: 'Airliners', ...NARROW, rotate: true, scale: 1,
    adsb: ['A3', 'A4'],
    body: [NARROW_BODY, ...engines([20.6, 12.2, 2.1, 4.4])],
    details: [cockpit(3.4, 1.2), spine(6.4, 23), fin(25, 30)],
  },
  {
    key: 'widebody', label: 'Wide-body twin', group: 'Airliners', ...WIDE, rotate: true, scale: 1.25,
    adsb: ['A5'],
    body: [WIDE_BODY, ...engines([21, 12.2, 2.6, 5])],
    details: [cockpit(3, 1.5), spine(6, 23, 1.2), fin(25, 30.4, 1.2)],
  },
  {
    key: 'trijet', label: 'Wide-body trijet', group: 'Airliners', ...WIDE, rotate: true, scale: 1.25,
    body: [WIDE_BODY, ...engines([21, 12.2, 2.4, 4.8]), { d: 'M14.4 24.6Q14.4 23.4 16 23.4Q17.6 23.4 17.6 24.6V28.6Q17.6 29.4 16 29.4Q14.4 29.4 14.4 28.6Z', fill: STROKE }],
    details: [cockpit(3, 1.5), spine(6, 21.6, 1.2), `<path d="M15.2 24.2H16.8" stroke="${SOFT}" stroke-width="0.8" stroke-linecap="round"/>`],
  },
  {
    key: 'quad', label: 'Four-engine jet', group: 'Airliners', ...WIDE, rotate: true, scale: 1.4,
    body: [WIDE_BODY, ...engines([20.2, 11.6, 2.2, 4.4], [24.6, 14.2, 2, 4])],
    details: [cockpit(3, 1.5), spine(6, 23, 1.2), fin(25, 30.4, 1.2)],
  },
  {
    key: 'jumbo', label: 'Jumbo jet (747, A380)', group: 'Airliners', ...WIDE, rotate: true, scale: 1.45,
    body: [WIDE_BODY, ...engines([20.2, 11.6, 2.2, 4.4], [24.6, 14.2, 2, 4])],
    details: [cockpit(2.6, 1.4), `<path d="${ellipse(16, 6.8, 1.35, 4.4)}" fill="${WHITE}" opacity="0.75"/>`, spine(12.4, 23, 1.2), fin(25, 30.4, 1.2)],
  },
  {
    key: 'rear-jet', label: 'Rear-engine jet (MD-80, 727)', group: 'Airliners', ...NARROW, rotate: true, scale: 0.95,
    body: [
      plane([[16, 1.2], q(17.6, 1.4, 17.7, 4.4), [17.7, 12.4], [27.6, 19], q(28.4, 19.5, 28, 20.2), [17.7, 18], [17.6, 26.6], [22.2, 28.4], q(22.6, 28.9, 22.2, 29.4), [17, 29.4], q(16.7, 30.7, 16, 30.8)]),
      ...engines([18.1, 21, 2.1, 4.8]),
    ],
    details: [cockpit(3.2, 1.2), spine(6.4, 20.4), fin(26.6, 29.8)],
  },
  {
    key: 'regional', label: 'Regional jet', group: 'Airliners', ...REGIONAL, rotate: true, scale: 0.85,
    body: [
      plane([[16, 2], q(17.5, 2.2, 17.5, 5), [17.5, 13], [26.4, 18.2], q(27.2, 18.7, 26.8, 19.4), [17.5, 17.4], [17.4, 26.6], [21.6, 28.2], q(22, 28.7, 21.6, 29.3), [16.9, 29.4], q(16.6, 30.7, 16, 30.8)]),
      ...engines([18.3, 20.4, 2, 4.6]),
    ],
    details: [cockpit(4.2, 1.1), spine(7, 19.4), fin(26.4, 29.6)],
  },
  {
    key: 'turboprop', label: 'Turboprop airliner', group: 'Airliners', ...TPROP, rotate: true, scale: 0.8,
    body: [
      plane([[16, 2.6], q(17.5, 2.8, 17.5, 5.4), [17.5, 11.2], [28.8, 11.4], q(29.6, 11.6, 29.6, 12.4), [29.6, 13], q(29.6, 13.8, 28.8, 13.8), [17.5, 14.4], [17.4, 25], [21.8, 26.4], q(22.2, 26.8, 21.8, 27.4), [16.9, 27.6], q(16.6, 29.8, 16, 30)]),
      ...engines([20.4, 8.8, 2.2, 7.6]),
    ],
    details: [cockpit(4.8, 1.1), spine(15.6, 23.6), fin(24.6, 29.2), props([18.6, 24.4, 8.4], [7.6, 13.4, 8.4])],
    haloExtra: propHalo([18.6, 24.4, 8.4], [7.6, 13.4, 8.4]),
  },

  // ── General aviation ───────────────────────────────────────────────────────
  {
    key: 'bizjet', label: 'Business jet', group: 'General aviation', ...BIZ, rotate: true, scale: 0.7,
    body: [
      plane([[16, 1.6], q(17.2, 1.8, 17.3, 5), [17.3, 14.2], [26.2, 21], [26.9, 20.4], [27.2, 20.7], [26.8, 22.2], [17.3, 19], [17.2, 26.4], [21, 28.4], q(21.4, 28.8, 21, 29.4), [16.7, 29.2], q(16.4, 30.5, 16, 30.6)]),
      ...engines([17.9, 20.2, 1.8, 4.2]),
    ],
    details: [cockpit(3.8, 1), spine(7, 18.6), fin(25.6, 29.4)],
  },
  {
    key: 'light', label: 'Light aircraft', group: 'General aviation', ...GA, rotate: true, scale: 0.6,
    adsb: ['A1'],
    body: [SINGLE],
    details: [`<rect x="15" y="12.6" width="2" height="3.4" rx="1" fill="${STROKE}" opacity="0.75"/>`, `<path d="M18.6 10.2H28.4M13.4 10.2H3.6" stroke="${SOFT}" stroke-width="0.9" stroke-linecap="round"/>`, fin(22.4, 26.4, 1), props([12.4, 19.6, 3.4])],
    haloExtra: propHalo([12.4, 19.6, 3.4]),
  },
  {
    key: 'light-twin', label: 'Light twin', group: 'General aviation', ...GA, rotate: true, scale: 0.65,
    adsb: ['A2'],
    body: [
      plane([[16, 3.4], q(17.1, 3.6, 17.3, 5.8), [17.4, 10.2], [29.2, 10.4], q(29.9, 10.5, 29.9, 11.2), [29.9, 12.4], q(29.9, 13.1, 29.2, 13.1), [17.4, 13.2], [16.9, 23.6], [21.6, 23.8], q(22.1, 24, 22.1, 24.6), [22.1, 25.4], q(22.1, 26, 21.6, 26), [16.6, 26.2], q(16.4, 27.4, 16, 27.6)]),
      ...engines([20.4, 8.4, 2.2, 7]),
    ],
    details: [cockpit(6, 1), fin(23.4, 27, 1), props([18.8, 24.2, 7.9], [7.8, 13.2, 7.9])],
    haloExtra: propHalo([18.8, 24.2, 7.9], [7.8, 13.2, 7.9]),
  },
  {
    key: 'seaplane', label: 'Seaplane or amphibian', group: 'General aviation', ...GA, rotate: true, scale: 0.65,
    body: [{ d: pair(11.4, 5.2, 2.2, 18, 1.1), fill: '#f8f9fa' }, SINGLE],
    details: [`<rect x="15" y="12.6" width="2" height="3.4" rx="1" fill="${STROKE}" opacity="0.75"/>`, fin(22.4, 26.4, 1), props([12.4, 19.6, 3.4])],
    haloExtra: propHalo([12.4, 19.6, 3.4]),
  },
  {
    key: 'glider', label: 'Glider', group: 'General aviation', color: '#f1f3f5', stroke: '#495057', rotate: true, scale: 0.65,
    adsb: ['B1'],
    body: [plane([[16, 4.6], q(16.9, 4.8, 17, 7), [17, 11.6], [30.8, 12], q(31.4, 12.1, 31.4, 12.6), q(31.4, 13.1, 30.8, 13.1), [17, 13.6], [16.6, 26.4], [20.4, 26.6], q(20.8, 26.8, 20.8, 27.3), q(20.8, 27.8, 20.4, 27.8), [16.4, 28], [16, 28.2]])],
    details: [`<path d="${ellipse(16, 8.2, 0.85, 2.2)}" fill="${STROKE}" opacity="0.8"/>`, `<path d="M28.6 12.6H30.8M3.4 12.6H1.2" stroke="#e03131" stroke-width="0.9" stroke-linecap="round"/>`, `<path d="M16 25.6V27.6" stroke="#e03131" stroke-width="0.9" stroke-linecap="round"/>`],
  },
  {
    key: 'ultralight', label: 'Ultralight or hang glider', group: 'General aviation', ...GA, rotate: true, scale: 0.55,
    adsb: ['B4'],
    body: ['M16 4L29.6 20.4Q30.2 21.4 29.2 21.6L16 18.4L2.8 21.6Q1.8 21.4 2.4 20.4Z'],
    details: [`<path d="${ellipse(16, 18.6, 1.6, 3.4)}" fill="${STROKE}"/>`, `<path d="M16 6.4V15.4M16 8L9 17.6M16 8L23 17.6" stroke="${SOFT}" stroke-width="0.9" stroke-linecap="round"/>`],
    haloExtra: `<path d="${ellipse(16, 18.6, 1.6, 3.4)}" stroke-width="2.6"/>`,
  },
  {
    key: 'gyroplane', label: 'Gyroplane', group: 'General aviation', ...GA, rotate: true, scale: 0.55,
    body: ['M16 9Q18.4 9.2 18.4 13.6Q18.4 17.4 16.8 18.4H15.2Q13.6 17.4 13.6 13.6Q13.6 9.2 16 9Z', 'M15.4 18H16.6V26.4H15.4Z', pair(12.6, 25, 3.2, 1.6, 0.7)],
    details: [
      `<path d="M14.6 11.6Q16 10.4 17.4 11.6" stroke="${STROKE}" stroke-width="0.9" fill="none" stroke-linecap="round"/>`,
      props([13.2, 18.8, 19.6]),
      line('M4.4 7.6L27.6 20', 1.5),
      `<circle cx="16" cy="13.8" r="1.2" fill="${STROKE}"/>`,
    ],
    haloExtra: propHalo([13.2, 18.8, 19.6]) + `<path d="M4.4 7.6L27.6 20" stroke-width="3.6" fill="none"/>`,
    extent: ['M4.4 7.6L27.6 20'],
  },

  // ── Rotorcraft ─────────────────────────────────────────────────────────────
  {
    key: 'helicopter', label: 'Helicopter', group: 'Rotorcraft', ...HELI, rotate: true, scale: 0.7,
    adsb: ['A7'],
    body: ['M16 6.2Q19.6 6.4 19.6 11.6Q19.6 16.6 17 18.2H15Q12.4 16.6 12.4 11.6Q12.4 6.4 16 6.2Z', 'M15.3 17.6H16.7L16.5 27.8H15.5Z', pair(13.2, 24.4, 2.4, 1.4, 0.6)],
    details: [
      `<path d="M13.6 9.4Q16 6.4 18.4 9.4Q16 8.4 13.6 9.4Z" fill="${STROKE}" opacity="0.85"/>`,
      line('M17.4 26V29.6', 1.1),
      line('M7.8 3.8L24.2 20.2M24.2 3.8L7.8 20.2', 1.2),
      `<circle cx="16" cy="12" r="1.4" fill="${STROKE}"/>`,
    ],
    haloExtra: `<path d="M7.8 3.8L24.2 20.2M24.2 3.8L7.8 20.2M17.4 26V29.6" stroke-width="3.6" fill="none"/>`,
    // The rotor, not the fuselage, is the width the real size is measured by.
    extent: ['M7.8 3.8L24.2 20.2M24.2 3.8L7.8 20.2'],
  },

  // ── Military ───────────────────────────────────────────────────────────────
  {
    key: 'fighter', label: 'Fighter or fast jet', group: 'Military', ...MIL, rotate: true, scale: 0.75,
    adsb: ['A6'],
    body: [plane([[16, 1.2], q(16.9, 2, 17.1, 5.4), [17.3, 9.6], [18.6, 12.4], [27.6, 21.4], [27.6, 23.2], [18.8, 22], [18.8, 24.4], [23.4, 28.4], [23.4, 29.8], [17.6, 28.8], [17.1, 30.6], [16, 30.8]])],
    details: [`<path d="${ellipse(16, 7.6, 1, 2.6)}" fill="rgba(255,255,255,0.75)"/>`, `<path d="M17.4 23.4V28.4M14.6 23.4V28.4" stroke="${WHITE}" stroke-width="0.9" stroke-linecap="round"/>`],
  },
  {
    key: 'tanker', label: 'Military jet transport or tanker', group: 'Military', ...MIL, rotate: true, scale: 1.3,
    body: [JET_TRANSPORT, ...engines([20, 11.2, 2, 4], [24.2, 13.6, 1.9, 3.8])],
    details: [cockpit(3.4, 1.4), spine(6.2, 23), fin(24.6, 29.4), line('M16 29.6V31', 1.1), line('M14.8 30.8H17.2', 0.9)],
    haloExtra: `<path d="M16 29.6V31M14.8 30.8H17.2" stroke-width="3" fill="none"/>`,
  },
  {
    key: 'awacs', label: 'Airborne radar (AWACS)', group: 'Military', ...MIL, rotate: true, scale: 1.3,
    body: [JET_TRANSPORT, ...engines([20, 11.2, 2, 4], [24.2, 13.6, 1.9, 3.8]), { d: circle(16, 20.2, 4.4), fill: STROKE }],
    details: [cockpit(3.4, 1.4), spine(6.2, 15), `<path d="M12.4 20.2H19.6" stroke="${WHITE}" stroke-width="1.3" stroke-linecap="round"/>`, fin(26, 29.4)],
  },
  {
    key: 'military-transport', label: 'Military turboprop transport', group: 'Military', ...MIL, rotate: true, scale: 1.15,
    body: [PROP_TRANSPORT, ...engines([20.6, 8.8, 1.8, 7.2], [25.6, 9.2, 1.7, 7])],
    details: [cockpit(3.8, 1.4), spine(6.8, 23.6, 1.1), fin(25.4, 29.8), props([19.2, 23.8, 8.4], [24.2, 28.6, 8.8], [8.2, 12.8, 8.4], [3.4, 7.8, 8.8])],
    haloExtra: propHalo([19.2, 23.8, 8.4], [24.2, 28.6, 8.8], [8.2, 12.8, 8.4], [3.4, 7.8, 8.8]),
  },
  {
    key: 'military-helicopter', label: 'Military helicopter', group: 'Military', ...MIL, rotate: true, scale: 0.8,
    body: [pair(10.8, 11, 3, 1.6, 0.5), 'M16 5.2Q18.4 5.4 18.4 10Q18.4 16.6 16.9 18.4H15.1Q13.6 16.6 13.6 10Q13.6 5.4 16 5.2Z', 'M15.3 17.6H16.7L16.5 28.4H15.5Z', pair(12.8, 25.4, 2.8, 1.4, 0.6), { d: pair(10.2, 10.2, 1.6, 3.2, 0.8), fill: STROKE }],
    details: [
      `<path d="M14.4 8.2Q16 5.6 17.6 8.2Q16 7.4 14.4 8.2Z" fill="rgba(255,255,255,0.75)"/>`,
      line('M17.4 26.6V30', 1.1),
      line('M6.8 2.6L25.2 21M25.2 2.6L6.8 21', 1.4),
      `<circle cx="16" cy="11.8" r="1.4" fill="${STROKE}"/>`,
    ],
    haloExtra: `<path d="M6.8 2.6L25.2 21M25.2 2.6L6.8 21M17.4 26.6V30" stroke-width="3.6" fill="none"/>`,
    extent: ['M6.8 2.6L25.2 21M25.2 2.6L6.8 21'],
  },
  {
    key: 'tiltrotor', label: 'Tiltrotor', group: 'Military', ...MIL, rotate: true, scale: 0.9,
    body: [
      plane([[16, 3.4], q(17.8, 3.6, 17.9, 6.6), [17.9, 11], [24, 11], [24, 13.8], [17.9, 14.2], [17.8, 24.6], [22.6, 25.2], [22.6, 28], [17.2, 27.8], q(16.8, 29.6, 16, 29.8)]),
      ...engines([23.4, 8.6, 2.6, 6.6]),
    ],
    details: [
      cockpit(4.8, 1.3), spine(15, 23.4), fin(24.6, 28.8),
      ...[24.7, 7.3].map((cx) => `<circle cx="${cx}" cy="9.6" r="5.4" fill="rgba(255,255,255,0.28)" stroke="${STROKE}" stroke-width="0.8"/>`),
      `<circle cx="24.7" cy="9.6" r="1" fill="${STROKE}"/><circle cx="7.3" cy="9.6" r="1" fill="${STROKE}"/>`,
    ],
    haloExtra: [24.7, 7.3].map((cx) => `<circle cx="${cx}" cy="9.6" r="5.4" stroke-width="2.6" fill="none"/>`).join(''),
    extent: [circle(24.7, 9.6, 5.4), circle(7.3, 9.6, 5.4)],
  },

  {
    key: 'tandem-rotor', label: 'Tandem-rotor helicopter (Chinook)', group: 'Military', ...MIL, rotate: true, scale: 0.9,
    body: ['M14.2 5.4Q14.2 3.2 16 3.2Q17.8 3.2 17.8 5.4V27.4Q17.8 29 16 29Q14.2 29 14.2 27.4Z', pair(13.6, 13.4, 1.4, 4.6, 0.7)],
    details: [
      `<path d="M14.9 5.6Q16 4.2 17.1 5.6Z" fill="${STROKE}" opacity="0.85"/>`,
      `<circle cx="16" cy="8" r="7.2" fill="rgba(255,255,255,0.16)"/><circle cx="16" cy="24.2" r="7.2" fill="rgba(255,255,255,0.16)"/>`,
      line(`M16 8L23.2 8M16 8L12.4 14.2M16 8L12.4 1.8`, 1.2),
      line(`M16 24.2L19.6 30.4M16 24.2L8.8 24.2M16 24.2L19.6 18`, 1.2),
      `<circle cx="16" cy="8" r="1.3" fill="${STROKE}"/><circle cx="16" cy="24.2" r="1.3" fill="${STROKE}"/>`,
    ],
    haloExtra: `<path d="M16 8L23.2 8M16 8L12.4 14.2M16 8L12.4 1.8M16 24.2L19.6 30.4M16 24.2L8.8 24.2M16 24.2L19.6 18" stroke-width="3.6" fill="none"/>`,
    extent: [circle(16, 8, 7.2)],
  },
  {
    key: 'stealth-bomber', label: 'Flying-wing bomber (B-2, B-21)', group: 'Military', color: '#495057', stroke: '#16191c', rotate: true, scale: 1.2,
    body: [sym([[16, 6], [30.8, 19.8], [30.4, 21], [26.2, 23.4], [22.8, 21.2], [19.4, 23.6], [16, 21.4]])],
    details: [`<path d="M14.8 9.6Q16 8.2 17.2 9.6Z" fill="${WHITE}" opacity="0.7"/>`, `<path d="M18.4 13.4L19.6 14.6M13.6 13.4L12.4 14.6" stroke="${SHADE}" stroke-width="1.4" stroke-linecap="round"/>`, `<path d="M16 11.4V18.6" stroke="${SOFT}" stroke-width="1" stroke-linecap="round"/>`],
  },
  {
    key: 'warbird', label: 'Warbird (piston fighter)', group: 'Military', ...MIL, rotate: true, scale: 0.6,
    body: [plane([[16, 3], q(17.2, 3.2, 17.3, 5.4), [17.4, 10.2], q(30, 9.8, 30.4, 12.2), q(30, 14.6, 17.4, 14.8), [16.9, 24.6], [21.4, 24.8], q(22.4, 25.4, 21.6, 26.4), [16.6, 26.8], q(16.4, 28, 16, 28.2)])],
    details: [`<path d="${ellipse(16, 16.4, 0.9, 2)}" fill="rgba(255,255,255,0.75)"/>`, props([11.4, 20.6, 2.6]), fin(23.6, 27.4, 1)],
    haloExtra: propHalo([11.4, 20.6, 2.6]),
  },

  // ── Drones and other ───────────────────────────────────────────────────────
  {
    key: 'uav', label: 'Fixed-wing drone (UAV)', group: 'Drones and other', ...DRONE, rotate: true, scale: 0.75,
    body: [plane([[16, 5.4], q(17.4, 5.6, 17.4, 8.4), [17.2, 12], [30.6, 12.4], q(31.2, 12.5, 31.2, 13), q(31.2, 13.5, 30.6, 13.6), [17.1, 14.4], [16.7, 24.2], [21.4, 27.4], [21.2, 28.2], [16.6, 26.4], [16.4, 27.4], [16, 27.6]])],
    details: [`<path d="${ellipse(16, 8.4, 1, 1.8)}" fill="${STROKE}" opacity="0.6"/>`, spine(10.4, 22, 0.8), props([13.6, 18.4, 28])],
    haloExtra: propHalo([13.6, 18.4, 28]),
  },
  {
    key: 'drone', label: 'Multirotor drone', group: 'Drones and other', ...DRONE, rotate: true, scale: 0.5,
    adsb: ['B6'],
    body: [bar(9.2, 9.2, 22.8, 22.8, 2), bar(22.8, 9.2, 9.2, 22.8, 2), 'M12.8 13.2Q12.8 11.6 14.4 11.6H17.6Q19.2 11.6 19.2 13.2V18.8Q19.2 20.4 17.6 20.4H14.4Q12.8 20.4 12.8 18.8Z'],
    details: [
      ...[[8.6, 8.6], [23.4, 8.6], [8.6, 23.4], [23.4, 23.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.4" fill="rgba(255,255,255,0.4)" stroke="${STROKE}" stroke-width="1.1"/>`),
      `<path d="M14.6 14.4L16 12.6L17.4 14.4Z" fill="${WHITE}"/>`,
    ],
    haloExtra: [[8.6, 8.6], [23.4, 8.6], [8.6, 23.4], [23.4, 23.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.4" stroke-width="3.4"/>`).join(''),
    extent: [[8.6, 8.6], [23.4, 23.4]].map(([x, y]) => circle(x, y, 4.4)),
  },
  // eVTOL air taxis, by how they lift: tilting rotors (Joby), tilt and lift
  // rotors on booms (Archer, Wisk, Vertical), lift rotors plus a pusher
  // (Beta, Eve) and multicopters (Volocopter, EHang). Rotors are drawn as
  // light discs, lift-only rotors with their two blades.
  {
    key: 'evtol', label: 'Tilt-rotor air taxi (Joby)', group: 'Drones and other', ...DRONE, rotate: true, scale: 0.6,
    body: [
      plane([[16, 11.8], [28.8, 12], q(29.6, 12, 29.6, 12.8), [29.6, 13.8], q(29.6, 14.6, 28.8, 14.6), [16, 14.8]]),
      bar(16.4, 23.4, 23.2, 27.6, 1.6), bar(15.6, 23.4, 8.8, 27.6, 1.6),
      plane([[16, 4.4], q(18.6, 4.6, 18.8, 9.2), [18.6, 15.2], q(18.2, 19.2, 17.1, 22.6), [16.8, 26.4], q(16.5, 27.2, 16, 27.2)]),
      ...engines([20.6, 8.6, 1.6, 7.6], [27.8, 9.4, 1.6, 6.8], [22.2, 24.6, 1.5, 4.2]),
    ],
    details: [
      `<path d="M14.2 8.6Q16 4.8 17.8 8.6Q16 7.6 14.2 8.6Z" fill="${STROKE}" opacity="0.85"/>`, spine(10.6, 22),
      ...rotors([21.4, 8.8, 3.1], [28.6, 9.6, 2.7], [23, 24.8, 2.4]),
    ],
    haloExtra: rotorHalo([21.4, 8.8, 3.1], [28.6, 9.6, 2.7], [23, 24.8, 2.4]),
    extent: [circle(28.6, 9.6, 2.7), circle(3.4, 9.6, 2.7)],
  },
  {
    key: 'evtol-boom', label: 'Tilt and lift rotor air taxi (Archer, Wisk)', group: 'Drones and other', ...DRONE, rotate: true, scale: 0.7,
    body: [
      bar(16.4, 24, 21.8, 28.2, 1.5), bar(15.6, 24, 10.2, 28.2, 1.5),
      pair(21.5, 7.6, 1.1, 15, 0.55), pair(26.5, 7.6, 1.1, 15, 0.55),
      plane([[16, 11.2], [29.4, 11.4], q(30.2, 11.4, 30.2, 12.2), [30.2, 13.6], q(30.2, 14.4, 29.4, 14.4), [16, 14.6]]),
      plane([[16, 4.6], q(18.2, 4.8, 18.3, 9), [18.2, 16.6], q(17.8, 21.8, 16.9, 25.6), q(16.5, 26.8, 16, 26.8)]),
    ],
    details: [
      cockpit(6.4, 1.5), spine(10.2, 22),
      ...rotors([22.05, 7.4, 2.4], [27.05, 7.4, 2.4]),
      ...lifters(2.4, [22.05, 22.6], [27.05, 22.6]),
    ],
    haloExtra: rotorHalo([22.05, 7.4, 2.4], [27.05, 7.4, 2.4], [22.05, 22.6, 2.4], [27.05, 22.6, 2.4]),
    extent: [circle(27.05, 7.4, 2.4), circle(4.95, 7.4, 2.4)],
  },
  {
    key: 'evtol-lift-cruise', label: 'Lift and cruise air taxi (Beta, Eve)', group: 'Drones and other', ...DRONE, rotate: true, scale: 0.7,
    body: [
      plane([[16, 12.6], [30, 13.1], q(30.8, 13.2, 30.8, 13.8), [30.8, 14.2], q(30.8, 14.8, 30, 14.9), [16, 15.4]]),
      bar(16.3, 25.2, 21.2, 28.6, 1.4), bar(15.7, 25.2, 10.8, 28.6, 1.4),
      plane([[16, 5.8], q(17.7, 6, 17.8, 9.6), [17.7, 19.6], q(17.3, 25.6, 16.7, 28.2), q(16.4, 28.8, 16, 28.8)]),
      ...engines([21.2, 6.4, 1.4, 17.4]),
    ],
    details: [
      cockpit(7.6, 1.2), spine(11, 24),
      ...lifters(3.5, [21.9, 7.6], [21.9, 22.6]),
      props([13.8, 18.2, 29.8]),
    ],
    haloExtra: rotorHalo([21.9, 7.6, 3.5], [21.9, 22.6, 3.5]) + propHalo([13.8, 18.2, 29.8]),
  },
  {
    key: 'evtol-multicopter', label: 'Multicopter air taxi (Volocopter, EHang)', group: 'Drones and other', ...DRONE, rotate: true, scale: 0.65,
    fillRule: 'evenodd',
    body: [
      circle(16, 16, 12) + circle(16, 16, 10.9),
      bar(8.6, 8.6, 23.4, 23.4, 1.2), bar(23.4, 8.6, 8.6, 23.4, 1.2),
      plane([[16, 8.8], q(18.9, 9, 19, 13.6), [18.8, 18.6], q(18.2, 22.6, 16, 22.8)]),
    ],
    details: [
      `<path d="M14 12.2Q16 8.8 18 12.2Q16 11.2 14 12.2Z" fill="${STROKE}" opacity="0.85"/>`,
      ...Array.from({ length: 18 }, (_, i) => {
        const a = ((i + 0.5) * Math.PI * 2) / 18;
        return `<circle cx="${f(16 + 11.45 * Math.sin(a))}" cy="${f(16 - 11.45 * Math.cos(a))}" r="1.75" fill="rgba(255,255,255,0.4)" stroke="${STROKE}" stroke-width="0.6"/>`;
      }),
    ],
    haloExtra: `<circle cx="16" cy="16" r="12.4" stroke-width="3" fill="none"/>`,
    extent: [circle(16, 16, 13.2)],
  },
  {
    key: 'hot-air-balloon', label: 'Hot air balloon', group: 'Drones and other', color: '#f03e3e', stroke: '#7a1d1d', rotate: false, scale: 0.75,
    adsb: ['B2'],
    body: [{ d: circle(16, 15, 10), fill: '#f03e3e', stroke: '#7a1d1d' }],
    details: [
      ...Array.from({ length: 4 }, (_, i) => {
        const a1 = (i * Math.PI) / 2, a2 = a1 + Math.PI / 4;
        const p = (a) => `${f(16 + 9.45 * Math.cos(a))} ${f(15 + 9.45 * Math.sin(a))}`;
        return `<path d="M16 15L${p(a1)}A9.45 9.45 0 0 1 ${p(a2)}Z" fill="#fcc419"/>`;
      }),
      `<circle cx="16" cy="15" r="2.6" fill="#f8f9fa" stroke="#7a1d1d" stroke-width="0.8"/>`,
      `<path d="M10.6 10.2Q12.6 7.6 15.6 6.8" stroke="rgba(255,255,255,0.6)" stroke-width="1.2" fill="none" stroke-linecap="round"/>`,
      `<rect x="14.2" y="26" width="3.6" height="3.4" rx="0.6" fill="#a9763f" stroke="#5c3b17" stroke-width="0.7"/>`,
    ],
    haloExtra: `<rect x="14.2" y="26" width="3.6" height="3.4" rx="0.6" stroke-width="2.4"/>`,
  },
  {
    key: 'airship', label: 'Airship or blimp', group: 'Drones and other', color: '#adb5bd', stroke: '#495057', rotate: true, scale: 0.9,
    body: [sym([[16, 23], [19, 23.8], [23.6, 28.4], [23.6, 29.8], [18.6, 28.4], [16, 28.6]]), ellipse(16, 15, 5.4, 13)],
    details: [`<rect x="15" y="12.4" width="2" height="5.6" rx="1" fill="${SHADE}"/>`, `<path d="M13 6.4Q16 5 19 6.4" stroke="${SOFT}" stroke-width="1" fill="none" stroke-linecap="round"/>`],
  },
  {
    key: 'ground-vehicle', label: 'Airport ground vehicle', group: 'Drones and other', color: '#f59f00', stroke: '#7a4f00', rotate: true, scale: 0.45,
    adsb: ['C1', 'C2'],
    body: ['M11.6 8Q11.6 6 13.6 6H18.4Q20.4 6 20.4 8V24Q20.4 26 18.4 26H13.6Q11.6 26 11.6 24Z'],
    details: [`<rect x="12.8" y="7.4" width="6.4" height="4.4" rx="1" fill="${SHADE}"/>`, `<rect x="13" y="13.4" width="6" height="1.6" rx="0.8" fill="${WHITE}"/>`],
  },
  {
    key: 'unknown', label: 'Aircraft (type unknown)', group: 'Drones and other', color: '#8c96a3', stroke: '#454d57', rotate: true, scale: 0.85,
    body: [NARROW_BODY],
    details: [cockpit(3.4, 1.2), spine(6.4, 23), fin(25, 30)],
  },

  // ── Just for fun (fixed colors) ───────────────────────────────────────────
  {
    key: 'ufo', label: 'UFO (saucer)', group: 'Just for fun', color: '#adb5bd', stroke: '#343a40', rotate: false, scale: 0.8,
    body: [{ d: circle(16, 16, 11), fill: '#ced4da', stroke: '#343a40' }],
    details: [
      `<circle cx="16" cy="16" r="8" fill="none" stroke="#868e96" stroke-width="0.8"/>`,
      ...Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4 + Math.PI / 8;
        return `<circle cx="${f(16 + 9.5 * Math.cos(a))}" cy="${f(16 + 9.5 * Math.sin(a))}" r="1.05" fill="${i % 2 ? '#3bc9db' : '#ffd43b'}" stroke="#343a40" stroke-width="0.4"/>`;
      }),
      `<circle cx="16" cy="16" r="5" fill="#69db7c" stroke="#2b8a3e" stroke-width="0.9"/>`,
      `<path d="M13.6 14.2Q14.6 12.4 16.6 12.2" stroke="rgba(255,255,255,0.85)" stroke-width="1.1" fill="none" stroke-linecap="round"/>`,
    ],
  },
  {
    key: 'ufo-triangle', label: 'UFO (black triangle)', group: 'Just for fun', color: '#343a40', stroke: '#0b0d0f', rotate: true, scale: 0.85,
    body: [{ d: 'M16 3.4Q16.9 3.4 17.4 4.3L28.8 25.6Q29.5 27.2 27.8 27.4H4.2Q2.5 27.2 3.2 25.6L14.6 4.3Q15.1 3.4 16 3.4Z', fill: '#343a40', stroke: '#0b0d0f' }],
    details: [
      `<path d="M16 7.6L25.2 24.6H6.8Z" fill="none" stroke="#495057" stroke-width="0.8"/>`,
      ...[[16, 6.4], [27, 25.8], [5, 25.8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff3bf" stroke="#fab005" stroke-width="0.6"/>`),
      `<circle cx="16" cy="19.4" r="2.2" fill="#ff6b6b" stroke="#c92a2a" stroke-width="0.6"/>`,
    ],
  },
  {
    key: 'santa', label: 'Santa Claus (Christmas Eve)', group: 'Just for fun', color: '#e03131', stroke: '#7a1515', rotate: true, scale: 1,
    body: [
      // Reindeer: Rudolph in front, then two pairs.
      ...DEER.map(([x, y]) => ({ d: ellipse(x, y, 1.25, 2), fill: '#9c6b3c', stroke: '#4a2f15' })),
      // Sleigh, with a curled front.
      { d: 'M11 22.4Q11 20.4 13 20.4H19Q21 20.4 21 22.4V28.6Q21 30.6 19 30.6H13Q11 30.6 11 28.6Z', fill: '#e03131', stroke: '#7a1515' },
    ],
    details: [
      // Antlers.
      ...DEER.map(([x, y]) => `<path d="M${f(x - 0.5)} ${f(y - 1.5)}L${f(x - 1.7)} ${f(y - 2.5)}M${f(x + 0.5)} ${f(y - 1.5)}L${f(x + 1.7)} ${f(y - 2.5)}" stroke="#6b4422" stroke-width="0.65" stroke-linecap="round"/>`),
      // Rudolph's nose.
      `<circle cx="16" cy="2.6" r="0.9" fill="#ff2a2a" stroke="#ffe3e3" stroke-width="0.3"/>`,
      // Reins.
      `<path d="M13.4 20.4L13.2 18.2M18.6 20.4L18.8 18.2M13.2 14.2V12.8M18.8 14.2V12.8M13.8 8.8L15 7.4M18.2 8.8L17 7.4" stroke="#fcc419" stroke-width="0.6" stroke-linecap="round"/>`,
      // Gold runners.
      `<path d="M10.2 20.6V29.4Q10.2 31.2 11.8 31.2M21.8 20.6V29.4Q21.8 31.2 20.2 31.2" stroke="#fcc419" stroke-width="0.9" fill="none" stroke-linecap="round"/>`,
      // The sack, then Santa from above: red hat, white trim and beard, the pompom flopped back.
      `<circle cx="16" cy="27.6" r="2.3" fill="#a9763f" stroke="#5c3b17" stroke-width="0.6"/>`,
      `<path d="M13.9 22.6Q16 25.6 18.1 22.6Q16 23.6 13.9 22.6Z" fill="#f8f9fa"/>`,
      `<circle cx="16" cy="23.8" r="2" fill="#c92a2a" stroke="#f8f9fa" stroke-width="0.5"/>`,
      `<circle cx="16.9" cy="25.1" r="0.85" fill="#f8f9fa"/>`,
    ],
    haloExtra: `<path d="M10.2 20.6V29.4Q10.2 31.2 11.8 31.2M21.8 20.6V29.4Q21.8 31.2 20.2 31.2" stroke-width="2.4" fill="none"/>`,
  },

  // ── Balloons (radiosondes and amateur high-altitude balloons) ────────────
  {
    key: 'balloon', label: 'Balloon (rising)', group: 'Balloons', color: '#f76707', stroke: '#8a3500', rotate: false, scale: 0.8, balloon: true,
    body: [ellipse(16, 10.4, 7.2, 8) + 'M14.6 18.2H17.4L16.6 19.8H15.4Z', { d: 'M13.2 24.2H18.8V29.4H13.2Z', fill: '#f8f9fa' }],
    details: [
      `<path d="M16 19.8V24.2" stroke="#8a3500" stroke-width="0.9"/>`,
      `<path d="${ellipse(13.2, 7.4, 1.6, 2.4)}" fill="${SOFT}"/>`,
      `<path d="M13.2 26.4H18.8" stroke="#f76707" stroke-width="1.2"/>`,
    ],
    haloExtra: `<path d="M16 19.8V24.2" stroke-width="2.8"/>`,
  },
  {
    key: 'parachute', label: 'Balloon (falling, after burst)', group: 'Balloons', color: '#f76707', stroke: '#8a3500', rotate: false, scale: 0.8, balloon: true,
    body: [
      'M5.6 14Q5.6 4 16 4T26.4 14Q23.8 12.4 21.2 14Q18.6 12.4 16 14Q13.4 12.4 10.8 14Q8.2 12.4 5.6 14Z',
      { d: 'M13.2 23.8H18.8V29H13.2Z', fill: '#f8f9fa' },
    ],
    details: [
      `<path d="M16 4.4V13.4M10.8 5.6Q9.6 9 10.8 13.4M21.2 5.6Q22.4 9 21.2 13.4" stroke="${SOFT}" stroke-width="1" fill="none"/>`,
      `<path d="M6 14.2L14 23.8M16 14L16 23.8M26 14.2L18 23.8" stroke="#8a3500" stroke-width="0.8" fill="none"/>`,
      `<path d="M13.2 26H18.8" stroke="#f76707" stroke-width="1.2"/>`,
    ],
    haloExtra: `<path d="M6 14.2L14 23.8M16 14L16 23.8M26 14.2L18 23.8" stroke-width="2.6" fill="none"/>`,
  },
  {
    key: 'landed', label: 'Balloon payload (landed)', group: 'Balloons', color: '#2f9e44', stroke: '#495057', rotate: false, scale: 0.7, balloon: true,
    body: [{ d: 'M10.6 19.2H21.4V27H10.6Z', fill: '#f8f9fa' }, { d: 'M12.2 5.2L20.6 8.2L12.2 11.2Z', fill: '#2f9e44', stroke: '#1b5e2a' }],
    details: [
      `<path d="M12.2 5.2V19.2" stroke="#495057" stroke-width="1.3" stroke-linecap="round"/>`,
      `<path d="M10.6 22.6H21.4" stroke="#f76707" stroke-width="1.4"/>`,
      `<path d="M5 28.6H27" stroke="#495057" stroke-width="1.4" stroke-linecap="round"/>`,
    ],
    haloExtra: `<path d="M12.2 5.2V19.2M5 28.6H27" stroke-width="3.6"/>`,
  },
  {
    key: 'burst', label: 'Burst point', group: 'Balloons', color: '#f76707', stroke: '#8a3500', rotate: false, scale: 0.6, balloon: true,
    body: [
      'M' +
        Array.from({ length: 16 }, (_, i) => {
          const a = (i * Math.PI) / 8 - Math.PI / 2;
          const r = i % 2 ? 5.4 : 12;
          return `${f(16 + r * Math.cos(a))} ${f(16 + r * Math.sin(a))}`;
        }).join('L') +
        'Z',
    ],
    details: [`<circle cx="16" cy="16" r="3" fill="#ffffff"/>`],
  },
  {
    key: 'landing', label: 'Predicted landing', group: 'Balloons', color: '#f76707', stroke: '#8a3500', rotate: false, scale: 0.7, balloon: true,
    fillRule: 'evenodd',
    body: [circle(16, 16, 10.4) + circle(16, 16, 7.6)],
    details: [`<path d="M16 2.6V10M16 22V29.4M2.6 16H10M22 16H29.4" stroke="#8a3500" stroke-width="1.4" stroke-linecap="round"/>`, `<circle cx="16" cy="16" r="1.8" fill="#f76707" stroke="#8a3500" stroke-width="0.8"/>`],
    haloExtra: `<path d="M16 2.6V10M16 22V29.4M2.6 16H10M22 16H29.4" stroke-width="3.6"/>`,
  },
];

/** Darkens a #rrggbb color, for an outline that matches a custom fill. */
export function darken(hex, amount = 0.5) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * (1 - amount)));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}

// The light halo: HALO is the halo's total extra width over the outline
// (half of it shows on each side). Extra halo parts (props, booms, arcs) were
// drawn for the old 2.6 width and are thinned by the same amount.
const HALO = 1.4;
const thin = (v, by, min) => String(+Math.max(min, +v - by).toFixed(2));
const thinHalo = (svg) =>
  svg.replace(/<[a-z]+\b[^>]*>/g, (tag) =>
    / stroke-width="/.test(tag)
      ? tag.replace(/stroke-width="([\d.]+)"/, (_, w) => `stroke-width="${thin(w, 2.6 - HALO, 0.6)}"`)
      : // Filled shapes (boom ends) shrink by half the width on every side.
        tag.replace(/ r="([\d.]+)"/, (_, r) => ` r="${thin(r, (2.6 - HALO) / 2, 0.4)}"`),
  );

/**
 * One icon as a standalone SVG document. Aircraft keep the {{fill}} and
 * {{stroke}} tokens when `template` is true, so an app can recolor them.
 */
export function iconSvg(icon, { size = 32, halo = true, template = false } = {}) {
  const sw = icon.strokeWidth ?? 1.1;
  const rule = icon.fillRule ? ` fill-rule="${icon.fillRule}"` : '';
  const parts = [];
  const bodies = icon.body.map((b) => (typeof b === 'string' ? { d: b } : b));
  if (halo) {
    parts.push(
      `<g fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-linecap="round" opacity="0.92">` +
        bodies.map((b) => `<path d="${b.d}"${rule} stroke-width="${sw + HALO}"/>`).join('') +
        thinHalo(icon.haloExtra ?? '') +
        `</g>`,
    );
  }
  for (const b of bodies)
    parts.push(`<path d="${b.d}" fill="${b.fill ?? FILL}"${rule} stroke="${b.stroke ?? STROKE}" stroke-width="${sw}" stroke-linejoin="round"/>`);
  parts.push(icon.details.join(''));
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32">${parts.join('')}</svg>`;
  if (!template) svg = svg.replaceAll(FILL, icon.color).replaceAll(STROKE, icon.stroke);
  return svg;
}
