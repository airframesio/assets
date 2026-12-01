// Airframes place map icons: the drawing source.
//
// Things that stay put on a map: Airframes feeders, ACARS/VDL and HFDL ground
// stations, airports and heliports, seaports, spaceports, satellites and ATC
// facilities. They are drawn in the same style as the aircraft and marine
// sets (a filled shape, a darker outline, a few details and a light halo on a
// 32 x 32 grid) and stay upright.
//
// Every icon is recolorable: drawings use the {{fill}} and {{stroke}} tokens
// (apps color ACARS stations by network, ATC facilities by live audio, ...)
// and details are translucent white or black so they read on any fill. A few
// parts keep their own colors (a spaceport's flame, a satellite's panels).
//
// `scale` is the icon's size relative to a standard place marker (1).
//
// build.mjs turns this file into the SVG files, the TypeScript module the apps
// copy, the sprite sheets and the preview sheet. Edit here, then run
// `node places/src/build.mjs`.

const FILL = '{{fill}}';
const STROKE = '{{stroke}}';
const WHITE = 'rgba(255,255,255,0.9)';
const SOFT = 'rgba(255,255,255,0.55)';
const SHADE = 'rgba(0,0,0,0.32)';

const f = (n) => +n.toFixed(2);

const circle = (cx, cy, r) => `M${f(cx - r)} ${cy}A${r} ${r} 0 1 0 ${f(cx + r)} ${cy}A${r} ${r} 0 1 0 ${f(cx - r)} ${cy}Z`;

/** A straight bar from (x1, y1) to (x2, y2), `w` wide, as a closed path. */
function bar(x1, y1, x2, y2, w) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const l = Math.hypot(dx, dy);
  const nx = (-dy / l) * (w / 2);
  const ny = (dx / l) * (w / 2);
  return `M${f(x1 + nx)} ${f(y1 + ny)}L${f(x2 + nx)} ${f(y2 + ny)}L${f(x2 - nx)} ${f(y2 - ny)}L${f(x1 - nx)} ${f(y1 - ny)}Z`;
}

/** Radio waves either side of (cx, cy): `rings` pairs of arcs, outlined in the icon's stroke. */
function waves(cx, cy, radii) {
  const arcs = radii.map((r) => {
    const dy = f(r * 0.72);
    const dx = f(r * 0.69);
    return `M${f(cx - dx)} ${f(cy - dy)}Q${f(cx - r * 1.25)} ${cy} ${f(cx - dx)} ${f(cy + dy)}M${f(cx + dx)} ${f(cy - dy)}Q${f(cx + r * 1.25)} ${cy} ${f(cx + dx)} ${f(cy + dy)}`;
  });
  const d = arcs.join('');
  return {
    detail: `<path d="${d}" stroke="${STROKE}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`,
    halo: `<path d="${d}" stroke-width="4" fill="none"/>`,
  };
}

const MAST_WAVES = waves(16, 5.6, [3.6, 6.6]);
const TOWER_WAVES = waves(16, 4.6, [3.4, 6.4]);
const HF_WAVES = waves(16, 6.2, [3.4]);

const ROSE = { color: '#d63ad6', stroke: '#6b1a6b' };
const AMBER = { color: '#f59f00', stroke: '#7a4f00' };
const VIOLET = { color: '#9775fa', stroke: '#3d2a85' };
const PINK = { color: '#f06595', stroke: '#7a1f43' };
const TEAL = { color: '#15aabf', stroke: '#0a4f59' };
const ATC_BLUE = { color: '#3b8cff', stroke: '#123a7a' };

export const ICONS = [
  // ── Ground stations ───────────────────────────────────────────────────────
  {
    key: 'feeder', label: 'Airframes feeder', group: 'Ground stations', ...ROSE, scale: 0.85,
    // A home with an antenna on the roof.
    body: ['M8.6 18.4L15.1 13.2V5.6H16.9V13.2L23.4 18.4V27.6H8.6Z'],
    details: [`<path d="M14.3 27.6V22.6H17.7V27.6Z" fill="${SHADE}"/>`, `<path d="M10.8 19.6H13.4V22H10.8ZM18.6 19.6H21.2V22H18.6Z" fill="${SOFT}"/>`, MAST_WAVES.detail],
    haloExtra: MAST_WAVES.halo,
  },
  {
    key: 'vhf-ground-station', label: 'VHF ground station (ACARS, VDL)', group: 'Ground stations', ...AMBER, scale: 1,
    // A lattice tower with an antenna on top.
    body: ['M15.3 2.8H16.7V8H17.6L21.8 28.6H10.2L14.4 8H15.3Z'],
    details: [`<path d="M14.2 11.4L19.4 21.6M17.8 11.4L12.6 21.6M13.2 15.6H18.8M12 22.2H20" stroke="${SOFT}" stroke-width="1" fill="none"/>`, TOWER_WAVES.detail],
    haloExtra: TOWER_WAVES.halo,
  },
  {
    key: 'hf-ground-station', label: 'HF ground station (HFDL)', group: 'Ground stations', ...VIOLET, scale: 1.05,
    // A curtain array strung between two masts.
    body: ['M5.4 9H8V12H24V9H26.6V28.6H24V22H8V28.6H5.4Z'],
    details: [
      `<path d="M10.4 13.6V20.4M13.6 13.6V20.4M16.8 13.6V20.4M20 13.6V20.4" stroke="${WHITE}" stroke-width="1.1" stroke-linecap="round"/>`,
      `<path d="M8 17H24" stroke="${SOFT}" stroke-width="0.8"/>`,
      HF_WAVES.detail,
    ],
    haloExtra: HF_WAVES.halo,
  },

  // ── Airports and ports ────────────────────────────────────────────────────
  {
    key: 'airport', label: 'Airport', group: 'Airports and ports', ...PINK, scale: 1,
    // The chart symbol: a disc with a runway and four ticks.
    body: [circle(16, 16, 8.8)],
    details: [`<path d="${bar(11.2, 20.8, 20.8, 11.2, 2.9)}" fill="${WHITE}"/>`, `<path d="M16 3.6V7.2M16 24.8V28.4M3.6 16H7.2M24.8 16H28.4" stroke="${STROKE}" stroke-width="2.2" stroke-linecap="round"/>`],
    haloExtra: `<path d="M16 3.6V7.2M16 24.8V28.4M3.6 16H7.2M24.8 16H28.4" stroke-width="4.8"/>`,
  },
  {
    key: 'airfield', label: 'Small airfield', group: 'Airports and ports', ...PINK, scale: 0.8,
    // The airport disc without its ticks.
    body: [circle(16, 16, 9.6)],
    details: [`<path d="${bar(11, 21, 21, 11, 3)}" fill="${WHITE}"/>`],
  },
  {
    key: 'heliport', label: 'Heliport', group: 'Airports and ports', ...PINK, scale: 0.8,
    body: [circle(16, 16, 9.4)],
    details: [`<path d="M12.4 10.6V21.4M19.6 10.6V21.4M12.4 16H19.6" stroke="${WHITE}" stroke-width="2.3" stroke-linecap="round"/>`],
  },
  {
    key: 'seaport', label: 'Seaport', group: 'Airports and ports', ...TEAL, scale: 0.9,
    // An anchor.
    body: [
      circle(16, 6.6, 2.7) + circle(16, 6.6, 1.2) +
        'M15 9.2H17V11.4H21.6V13.4H17V24.6Q20.4 24.2 22.2 20.6L20.6 19.8L25.6 17.8L25.8 23.2L24.2 22.2Q21.6 27.6 16 28.4Q10.4 27.6 7.8 22.2L6.2 23.2L6.4 17.8L11.4 19.8L9.8 20.6Q11.6 24.2 15 24.6V13.4H10.4V11.4H15Z',
    ],
    fillRule: 'evenodd',
    details: [],
  },

  // ── Space ─────────────────────────────────────────────────────────────────
  {
    key: 'spaceport', label: 'Spaceport', group: 'Space', color: '#f1f3f5', stroke: '#343a40', scale: 1,
    // A rocket on its pad.
    body: [
      'M16 2.6C18.7 4.9 19.7 8.4 19.7 12.4V15.2L22.6 19V22.6L19.7 21.4V22H12.3V21.4L9.4 22.6V19L12.3 15.2V12.4C12.3 8.4 13.3 4.9 16 2.6Z',
      { d: 'M6.6 25.4H25.4V28.6H6.6Z', fill: '#868e96', stroke: '#343a40' },
    ],
    details: [
      `<path d="M14.1 22H17.9L16 25.4Z" fill="#fd7e14"/>`,
      `<circle cx="16" cy="10.4" r="1.7" fill="#4dabf7" stroke="${STROKE}" stroke-width="0.7"/>`,
      `<path d="M12.3 16.6L9.4 19.6V22.6L12.3 21.4ZM19.7 16.6L22.6 19.6V22.6L19.7 21.4Z" fill="#f03e3e"/>`,
    ],
  },
  {
    key: 'satellite', label: 'Satellite', group: 'Space', color: '#fcc419', stroke: '#7a5600', scale: 0.85,
    body: [
      { d: 'M2.8 12.8H11V19.2H2.8ZM21 12.8H29.2V19.2H21Z', fill: '#4c6ef5', stroke: '#1b2a7a' },
      'M12.6 11.4H19.4V20.6H12.6Z',
    ],
    details: [
      `<path d="M11 16H12.6M19.4 16H21" stroke="${STROKE}" stroke-width="1.2"/>`,
      `<path d="M5.5 12.8V19.2M8.3 12.8V19.2M23.7 12.8V19.2M26.5 12.8V19.2" stroke="${SOFT}" stroke-width="0.8"/>`,
      `<path d="M14 11.4L16 7.6L18 11.4" stroke="${STROKE}" stroke-width="1" fill="none"/>`,
      `<path d="M12.6 14.4H19.4" stroke="${SHADE}" stroke-width="1"/>`,
    ],
    haloExtra: `<path d="M14 11.4L16 7.6L18 11.4" stroke-width="3" fill="none"/>`,
  },
  {
    key: 'space-station', label: 'Space station', group: 'Space', color: '#e9ecef', stroke: '#343a40', scale: 1.1,
    body: [
      { d: 'M5.6 4.6H10.2V13.6H5.6ZM5.6 18.4H10.2V27.4H5.6ZM21.8 4.6H26.4V13.6H21.8ZM21.8 18.4H26.4V27.4H21.8Z', fill: '#4c6ef5', stroke: '#1b2a7a' },
      'M3.4 15H28.6V17H3.4Z',
      'M13 11.6H19V20.4H13Z',
    ],
    details: [`<path d="M7.9 4.6V13.6M7.9 18.4V27.4M24.1 4.6V13.6M24.1 18.4V27.4" stroke="${SOFT}" stroke-width="0.8"/>`, `<path d="M13 14.2H19M13 17.8H19" stroke="${SHADE}" stroke-width="0.9"/>`],
  },

  // ── ATC ───────────────────────────────────────────────────────────────────
  {
    key: 'atc-tower', label: 'Control tower (airport ATC)', group: 'ATC', ...ATC_BLUE, scale: 1,
    // Cab on a shaft, with an antenna.
    body: ['M15.4 2.4H16.6V6.6H23.2L21.4 12.6H18.4L19.4 26H22.6V28.6H9.4V26H12.6L13.6 12.6H10.6L8.8 6.6H15.4Z'],
    details: [`<path d="M10.2 8.2H21.8L21 10.9H11Z" fill="${SHADE}"/>`, `<path d="M13.8 8.2L13.4 10.9M16 8.2V10.9M18.2 8.2L18.6 10.9" stroke="${SOFT}" stroke-width="0.7"/>`, `<path d="M14.6 16H17.4M14.4 20H17.6" stroke="${SOFT}" stroke-width="0.9"/>`],
  },
  {
    key: 'atc-approach', label: 'Approach control (TRACON)', group: 'ATC', ...ATC_BLUE, scale: 1,
    // A radar scope with its sweep.
    body: [circle(16, 16, 11.4)],
    details: [
      `<path d="M16 16L16 4.6A11.4 11.4 0 0 1 26 10.6Z" fill="${SOFT}"/>`,
      `<path d="${circle(16, 16, 7.4)}${circle(16, 16, 3.6)}" stroke="${SOFT}" stroke-width="0.8" fill="none"/>`,
      `<path d="M16 16L16 4.6" stroke="${WHITE}" stroke-width="1.2"/>`,
      `<circle cx="21.4" cy="18.6" r="1.1" fill="${WHITE}"/><circle cx="11.6" cy="12" r="0.9" fill="${WHITE}"/>`,
    ],
  },
  {
    key: 'atc-center', label: 'Area control center (ARTCC, ACC)', group: 'ATC', ...ATC_BLUE, scale: 1.05,
    // A long-range radar antenna on its pedestal.
    body: ['M4.4 7.6Q16 14.4 27.6 7.6L26.2 13.2Q16 19.4 5.8 13.2Z', 'M14.6 16.6H17.4L19.8 25.8H12.2Z', 'M8.6 25.8H23.4V28.6H8.6Z'],
    details: [`<path d="M7 10.6Q16 15.6 25 10.6" stroke="${SOFT}" stroke-width="0.9" fill="none"/>`, `<path d="M14 21.4H18" stroke="${SHADE}" stroke-width="1"/>`],
  },
  {
    key: 'atc-radio', label: 'Flight service and other ATC', group: 'ATC', ...ATC_BLUE, scale: 0.9,
    // A microphone: radio facilities without a tower or radar.
    body: ['M12.4 7.4A3.6 3.6 0 0 1 19.6 7.4V15.6A3.6 3.6 0 0 1 12.4 15.6Z', 'M8.6 14.2H10.6Q10.8 20 16 20.2Q21.2 20 21.4 14.2H23.4Q23.2 21.4 17 22.1V25.6H20.6V28.4H11.4V25.6H15V22.1Q8.8 21.4 8.6 14.2Z'],
    details: [`<path d="M12.4 9.6H14.6M12.4 12.2H14.6M17.4 9.6H19.6M17.4 12.2H19.6" stroke="${SOFT}" stroke-width="0.9"/>`],
  },
];

/** Darkens a #rrggbb color, for an outline that matches a custom fill. */
export function darken(hex, amount = 0.5) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * (1 - amount)));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}

// The light halo, as wide as the aircraft and marine sets' (HALO over the outline).
const HALO = 1.4;

/** One icon as a standalone SVG document; `template` keeps the {{fill}} and {{stroke}} tokens. */
export function iconSvg(icon, { size = 32, halo = true, template = false } = {}) {
  const sw = icon.strokeWidth ?? 1.1;
  const rule = icon.fillRule ? ` fill-rule="${icon.fillRule}"` : '';
  const parts = [];
  const bodies = icon.body.map((b) => (typeof b === 'string' ? { d: b } : b));
  if (halo) {
    parts.push(
      `<g fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-linecap="round" opacity="0.92">` +
        bodies.map((b) => `<path d="${b.d}"${rule} stroke-width="${f(sw + HALO)}"/>`).join('') +
        (icon.haloExtra ?? '') +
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
