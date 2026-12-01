/** Darkens a #rrggbb color, for an outline that matches a custom fill. */
export function darkenColor(hex: string, amount = 0.5): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return '#222222';
  const n = parseInt(m[1], 16);
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * (1 - amount)).toString(16).padStart(2, '0')).join('');
}

/**
 * The icon's SVG in its default colors, or recolored: `fill` replaces the
 * main color and the outline defaults to a darker shade of it. Parts with
 * their own colors (a satellite's panels, a spaceport's flame) keep them.
 */
export function placeIconSvg(key: PlaceIconKey, fill?: string | null, stroke?: string | null): string {
  const icon = PLACE_ICONS[key];
  if (!icon) throw new RangeError(`unknown place icon "${key}"`);
  if (!fill) return icon.svg;
  return icon.template.split('{{fill}}').join(fill).split('{{stroke}}').join(stroke || darkenColor(fill));
}

/** The icon as a data: URL, for <img>, CSS and Leaflet. */
export function placeIconDataUrl(key: PlaceIconKey, fill?: string | null, stroke?: string | null): string {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(placeIconSvg(key, fill, stroke));
}

/** The icon for an OurAirports airport type (`large_airport`, `heliport`, ...). */
export function airportIconKey(type: string | null | undefined): PlaceIconKey {
  if (type === 'heliport') return 'heliport';
  if (type === 'small_airport' || type === 'seaplane_base' || type === 'balloonport') return 'airfield';
  return 'airport';
}

/** The icon for an ATC facility type (Airframes ATC catalog: airport, tracon, artcc, acc, fss, other). */
export function atcFacilityIconKey(type: string | null | undefined): PlaceIconKey {
  switch (type) {
    case 'airport':
      return 'atc-tower';
    case 'tracon':
      return 'atc-approach';
    case 'artcc':
    case 'acc':
      return 'atc-center';
    default:
      return 'atc-radio';
  }
}

/**
 * Renders icons to ImageData for MapLibre/Mapbox `map.addImage(id, data, { pixelRatio })`.
 * `fill` recolors them. Browser only.
 */
export async function loadPlaceIconImages(
  options: { size?: number; pixelRatio?: number; fill?: string; stroke?: string; keys?: PlaceIconKey[] } = {},
): Promise<[PlaceIconKey, ImageData][]> {
  const { size = 32, pixelRatio = 2, fill, stroke } = options;
  const px = Math.round(size * pixelRatio);
  if (!Number.isFinite(px) || px <= 0) throw new RangeError(`icon size must be positive, got ${size} x ${pixelRatio}`);
  const keys = options.keys ?? PLACE_ICON_LIST.map((i) => i.key);
  return Promise.all(
    keys.map(
      (key) =>
        new Promise<[PlaceIconKey, ImageData]>((resolve, reject) => {
          const img = new Image(px, px);
          img.onload = () => {
            try {
              const canvas = document.createElement('canvas');
              canvas.width = px;
              canvas.height = px;
              const ctx = canvas.getContext('2d');
              if (!ctx) return reject(new Error('no 2d context'));
              ctx.drawImage(img, 0, 0, px, px);
              resolve([key, ctx.getImageData(0, 0, px, px)]);
            } catch (err) {
              reject(err);
            }
          };
          img.onerror = () => reject(new Error(`could not draw ${key}`));
          img.src = placeIconDataUrl(key, fill, stroke);
        }),
    ),
  );
}

/**
 * A MapLibre/Mapbox `icon-size` expression for place icons: `base` x the
 * shared zoom curve (ICON_ZOOM_STOPS, 1 at zoom 8) x the feature's `scale`
 * property when it has one. Places have no real size to grow to, so the curve
 * stops growing at zoom 14.
 */
export function placeIconSizeExpression(base = 1, options: { scaleProp?: string; maxZoom?: number } = {}): unknown[] {
  const { scaleProp = 'scale', maxZoom = 14 } = options;
  const stops: unknown[] = [];
  for (const [z] of ICON_ZOOM_STOPS) {
    if (z > maxZoom) break;
    stops.push(z, ['*', +(base * iconZoomFactor(z)).toFixed(4), ['coalesce', ['get', scaleProp], 1]]);
  }
  return ['interpolate', ['linear'], ['zoom'], ...stops];
}
