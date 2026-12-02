// UFO invasion easter egg for the live maps. Source: run `node ufo/src/build.mjs`
// after changing it, then copy ufo/ufo-invasion.ts into the apps again.
/*
  Type "ufo" outside a text field on a map: a huge saucer with a burning
  contrail crosses the screen, then aircraft on the map turn into UFOs one at
  a time (they shake, vanish in a puff of smoke, and a UFO pops into place).
  Each time it is typed again more aircraft turn. Synthesized sounds (Web
  Audio, no files). DOM only, no dependencies: the app tells it where its
  aircraft are and swaps their icons when told to.
*/

export type UfoKey = 'ufo' | 'ufo-triangle';
export type UfoId = string | number;

/** Where an aircraft is drawn, in CSS pixels relative to the container. */
export interface UfoSpot {
  x: number;
  y: number;
  /** Drawn icon size in CSS pixels (default 28). */
  size?: number;
  /** Icon rotation on screen, degrees clockwise (default 0). */
  rotate?: number;
  /** The aircraft's current icon as an SVG document (shaken before it turns). */
  svg?: string;
}

export interface UfoInvasionOptions {
  /** The map's container element; the overlay covers it. */
  container: HTMLElement;
  /** Aircraft currently visible on the map that are not UFOs yet. */
  candidates: () => UfoId[];
  /** Where an aircraft is drawn now, or null when it left the screen. Called every frame. */
  locate: (id: UfoId) => UfoSpot | null;
  /** SVG document for a UFO icon (aircraftIconSvg from the aircraft set). */
  ufoSvg: (key: UfoKey) => string;
  /** The aircraft starts to shake: hide its own icon. */
  onStart?: (id: UfoId) => void;
  /** The UFO popped into place: draw this aircraft with `key` from now on. */
  onConvert: (id: UfoId, key: UfoKey) => void;
  /** The aircraft disappeared before it turned: show its own icon again. */
  onCancel?: (id: UfoId) => void;
  /** How many to turn; default grows each time it is typed (2 to 5 more each round). */
  count?: number;
  /** Play sounds (default true). */
  sound?: boolean;
}

const UFO_KEYS: UfoKey[] = ['ufo', 'ufo-triangle'];
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const randInt = (a: number, b: number) => Math.floor(rand(a, b + 1));
const pick = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)];
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── Images ──────────────────────────────────────────────────────────────────

const images = new Map<string, HTMLImageElement>();
function image(svg: string): HTMLImageElement {
  let img = images.get(svg);
  if (!img) {
    img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    images.set(svg, img);
  }
  return img;
}
const ready = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;

// ── Sound ───────────────────────────────────────────────────────────────────

let audio: AudioContext | null = null;
function ctx(): AudioContext | null {
  try {
    const AC = (window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext }).AudioContext
      ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    audio ??= new AC();
    if (audio.state === 'suspended') void audio.resume();
    return audio;
  } catch {
    return null;
  }
}

function noiseBuffer(ac: AudioContext, seconds: number): AudioBuffer {
  const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * seconds), ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function panner(ac: AudioContext, from: number, to: number, t0: number, dur: number): AudioNode {
  if (typeof ac.createStereoPanner !== 'function') return ac.createGain();
  const p = ac.createStereoPanner();
  p.pan.setValueAtTime(clamp(from, -1, 1), t0);
  p.pan.linearRampToValueAtTime(clamp(to, -1, 1), t0 + dur);
  return p;
}

/** Wobbling theremin over a burning roar, panned across. */
function soundFlyover(dur: number, panFrom: number, panTo: number) {
  const ac = ctx();
  if (!ac) return;
  const t = ac.currentTime;
  const out = ac.createGain();
  out.gain.setValueAtTime(0.0001, t);
  out.gain.exponentialRampToValueAtTime(0.5, t + dur * 0.35);
  out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  out.connect(panner(ac, panFrom, panTo, t, dur)).connect(ac.destination);

  for (const [base, type, level] of [[620, 'sine', 0.22], [930, 'triangle', 0.07]] as const) {
    const o = ac.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(base * 1.5, t);
    o.frequency.exponentialRampToValueAtTime(base * 0.55, t + dur);
    const lfo = ac.createOscillator();
    lfo.frequency.value = 7;
    const depth = ac.createGain();
    depth.gain.value = base * 0.06;
    lfo.connect(depth).connect(o.frequency);
    const g = ac.createGain();
    g.gain.value = level;
    o.connect(g).connect(out);
    o.start(t); lfo.start(t);
    o.stop(t + dur); lfo.stop(t + dur);
  }
  const roar = ac.createBufferSource();
  roar.buffer = noiseBuffer(ac, dur);
  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(400, t);
  lp.frequency.linearRampToValueAtTime(1400, t + dur * 0.5);
  lp.frequency.linearRampToValueAtTime(300, t + dur);
  const rg = ac.createGain();
  rg.gain.value = 0.55;
  roar.connect(lp).connect(rg).connect(out);
  roar.start(t);
}

function soundShake(dur: number, pan: number) {
  const ac = ctx();
  if (!ac) return;
  const t = ac.currentTime;
  const o = ac.createOscillator();
  o.type = 'square';
  o.frequency.setValueAtTime(55, t);
  o.frequency.linearRampToValueAtTime(90, t + dur);
  const trem = ac.createOscillator();
  trem.frequency.value = 22;
  const tg = ac.createGain();
  tg.gain.value = 0.04;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.05, t + dur * 0.8);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  trem.connect(tg).connect(g.gain);
  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 500;
  o.connect(lp).connect(g).connect(panner(ac, pan, pan, t, dur)).connect(ac.destination);
  o.start(t); trem.start(t);
  o.stop(t + dur); trem.stop(t + dur);
}

function soundPoof(pan: number) {
  const ac = ctx();
  if (!ac) return;
  const t = ac.currentTime;
  const n = ac.createBufferSource();
  n.buffer = noiseBuffer(ac, 0.5);
  const f = ac.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.setValueAtTime(3500, t);
  f.frequency.exponentialRampToValueAtTime(250, t + 0.45);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.5, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
  n.connect(f).connect(g).connect(panner(ac, pan, pan, t, 0.5)).connect(ac.destination);
  n.start(t);
}

function soundPop(pan: number) {
  const ac = ctx();
  if (!ac) return;
  const t = ac.currentTime;
  const o = ac.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(380, t);
  o.frequency.exponentialRampToValueAtTime(1500, t + 0.09);
  o.frequency.exponentialRampToValueAtTime(900, t + 0.3);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
  o.connect(g).connect(panner(ac, pan, pan, t, 0.35)).connect(ac.destination);
  o.start(t);
  o.stop(t + 0.35);
}

// ── Overlay ─────────────────────────────────────────────────────────────────

interface Particle { x: number; y: number; vx: number; vy: number; r: number; grow: number; age: number; life: number; fire: boolean }

interface Conversion {
  id: UfoId;
  key: UfoKey;
  start: number;
  shake: number;
  smoke: number;
  pop: number;
  stage: 'shake' | 'smoke' | 'pop';
  last: UfoSpot | null;
}

interface Flyover { start: number; dur: number; x0: number; y0: number; x1: number; y1: number; size: number; wobble: number }

interface Invasion {
  options: UfoInvasionOptions;
  canvas: HTMLCanvasElement;
  g: CanvasRenderingContext2D;
  particles: Particle[];
  flyovers: Flyover[];
  queue: number;
  current: Conversion | null;
  nextAt: number;
  taken: Set<UfoId>;
  frame: number;
  rounds: number;
  last: number;
}

const invasions = new WeakMap<HTMLElement, Invasion>();

function overlay(container: HTMLElement): { canvas: HTMLCanvasElement; g: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.dataset.ufoInvasion = '';
  Object.assign(canvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '50' });
  if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
  container.appendChild(canvas);
  return { canvas, g: canvas.getContext('2d')! };
}

function fit(inv: Invasion) {
  const { canvas, g } = inv;
  const w = inv.options.container.clientWidth;
  const h = inv.options.container.clientHeight;
  const dpr = window.devicePixelRatio || 1;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w, h };
}

function newFlyover(w: number, h: number, now: number): Flyover {
  const size = clamp(Math.min(w, h) * 0.32, 120, 300);
  const a = rand(0, Math.PI * 2);
  const cx = w / 2 + rand(-w, w) * 0.15;
  const cy = h / 2 + rand(-h, h) * 0.15;
  const reach = Math.hypot(w, h) / 2 + size;
  return {
    start: now, dur: clamp(Math.hypot(w, h) / 650, 1.8, 3.2) * 1000, size, wobble: rand(0, Math.PI * 2),
    x0: cx - Math.cos(a) * reach, y0: cy - Math.sin(a) * reach,
    x1: cx + Math.cos(a) * reach, y1: cy + Math.sin(a) * reach,
  };
}

function drawImage(g: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, size: number, rotate = 0, alpha = 1) {
  if (!ready(img)) return;
  g.save();
  g.globalAlpha = alpha;
  g.translate(x, y);
  if (rotate) g.rotate((rotate * Math.PI) / 180);
  g.drawImage(img, -size / 2, -size / 2, size, size);
  g.restore();
}

function puff(inv: Invasion, x: number, y: number, size: number) {
  for (let i = 0; i < 18; i++) {
    const a = rand(0, Math.PI * 2);
    const s = rand(0.02, 0.07) * size;
    inv.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.01 * size, r: size * rand(0.12, 0.22), grow: size * 0.012, age: 0, life: rand(500, 900), fire: false });
  }
  for (let i = 0; i < 6; i++) {
    const a = rand(0, Math.PI * 2);
    inv.particles.push({ x, y, vx: Math.cos(a) * size * 0.06, vy: Math.sin(a) * size * 0.06, r: size * 0.1, grow: size * 0.004, age: 0, life: rand(200, 350), fire: true });
  }
}

function panFor(inv: Invasion, x: number) {
  const w = inv.options.container.clientWidth || 1;
  return clamp((x / w) * 2 - 1, -1, 1);
}

function startNext(inv: Invasion, now: number) {
  const free = inv.options.candidates().filter((id) => !inv.taken.has(id) && inv.options.locate(id));
  if (!free.length) {
    inv.queue = 0;
    return;
  }
  const id = pick(free);
  inv.taken.add(id);
  inv.queue--;
  // Long rounds go faster so they never drag on.
  const pace = clamp(6 / Math.max(1, inv.queue + 1), 0.4, 1);
  const c: Conversion = { id, key: pick(UFO_KEYS), start: now, shake: 650 * pace, smoke: 380 * pace, pop: 420 * pace, stage: 'shake', last: inv.options.locate(id) };
  if (reducedMotion()) c.shake = 0;
  inv.current = c;
  inv.options.onStart?.(id);
  if (inv.options.sound !== false && c.shake && c.last) soundShake(c.shake / 1000, panFor(inv, c.last.x));
}

function tick(inv: Invasion, now: number) {
  inv.frame = 0;
  const { w, h } = fit(inv);
  const g = inv.g;
  const o = inv.options;
  g.clearRect(0, 0, w, h);

  // Flyovers and their burning contrails.
  for (const f of inv.flyovers) {
    const p = (now - f.start) / f.dur;
    if (p > 1) continue;
    const x = f.x0 + (f.x1 - f.x0) * p;
    const y = f.y0 + (f.y1 - f.y0) * p + Math.sin(p * 9 + f.wobble) * f.size * 0.06;
    const dx = (f.x1 - f.x0) / Math.hypot(f.x1 - f.x0, f.y1 - f.y0);
    const dy = (f.y1 - f.y0) / Math.hypot(f.x1 - f.x0, f.y1 - f.y0);
    for (let i = 0; i < 9; i++) {
      const back = f.size * rand(0.25, 0.4);
      const sp = f.size * 0.004;
      inv.particles.push({
        x: x - dx * back + rand(-1, 1) * f.size * 0.08, y: y - dy * back + rand(-1, 1) * f.size * 0.08,
        vx: -dx * sp * rand(0.5, 1.5) + rand(-0.3, 0.3), vy: -dy * sp * rand(0.5, 1.5) + rand(-0.3, 0.3),
        r: f.size * rand(0.05, 0.11), grow: f.size * 0.0009, age: 0, life: rand(500, 1300), fire: Math.random() < 0.75,
      });
    }
    (f as Flyover & { at?: [number, number, number] }).at = [x, y, Math.sin(p * 14 + f.wobble) * 8];
  }
  inv.flyovers = inv.flyovers.filter((f) => now - f.start <= f.dur + 50);

  // Particles: fire burns from white through orange to red, then smoke.
  const dt = clamp(now - (inv.last || now - 16), 0, 50);
  inv.last = now;
  for (const pt of inv.particles) {
    pt.age += dt;
    pt.x += pt.vx * dt * 0.06;
    pt.y += pt.vy * dt * 0.06;
    pt.r += pt.grow * dt * 0.06;
  }
  inv.particles = inv.particles.filter((pt) => pt.age < pt.life);
  for (const pt of inv.particles) {
    const k = pt.age / pt.life;
    if (pt.fire && k < 0.55) {
      const q = k / 0.55;
      const hue = 55 - 50 * q;
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = `hsla(${hue}, 100%, ${75 - 30 * q}%, ${0.55 * (1 - q * 0.6)})`;
    } else {
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = `rgba(${pt.fire ? 70 : 200}, ${pt.fire ? 66 : 200}, ${pt.fire ? 64 : 205}, ${0.45 * (1 - k)})`;
    }
    g.beginPath();
    g.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';

  for (const f of inv.flyovers) {
    const at = (f as Flyover & { at?: [number, number, number] }).at;
    if (at) {
      const glow = g.createRadialGradient(at[0], at[1], 0, at[0], at[1], f.size * 0.75);
      glow.addColorStop(0, 'rgba(140, 255, 170, 0.35)');
      glow.addColorStop(1, 'rgba(140, 255, 170, 0)');
      g.fillStyle = glow;
      g.beginPath();
      g.arc(at[0], at[1], f.size * 0.75, 0, Math.PI * 2);
      g.fill();
      drawImage(g, image(o.ufoSvg('ufo')), at[0], at[1], f.size, at[2]);
    }
  }

  // Conversions, one at a time.
  if (!inv.current && inv.queue > 0 && now >= inv.nextAt) startNext(inv, now);
  const c = inv.current;
  if (c) {
    const spot = o.locate(c.id);
    if (spot) c.last = spot;
    const at = c.last;
    const t = now - c.start;
    const size = at?.size ?? 28;
    if (!spot && c.stage === 'shake') {
      o.onCancel?.(c.id);
      inv.current = null;
    } else if (at) {
      if (c.stage === 'shake' && t >= c.shake) {
        c.stage = 'smoke';
        puff(inv, at.x, at.y, size * 1.6);
        if (o.sound !== false) soundPoof(panFor(inv, at.x));
      }
      if (c.stage === 'smoke' && t >= c.shake + c.smoke) {
        c.stage = 'pop';
        if (o.sound !== false) soundPop(panFor(inv, at.x));
      }
      if (c.stage === 'shake') {
        const k = c.shake ? t / c.shake : 1;
        const amp = size * (0.04 + 0.14 * k);
        if (at.svg) drawImage(g, image(at.svg), at.x + rand(-amp, amp), at.y + rand(-amp, amp), size, (at.rotate ?? 0) + rand(-8, 8) * k);
      } else if (c.stage === 'pop') {
        const k = clamp((t - c.shake - c.smoke) / c.pop, 0, 1);
        // Overshoot then settle.
        const s = k < 0.6 ? (k / 0.6) * 1.35 : 1.35 - 0.35 * ((k - 0.6) / 0.4);
        drawImage(g, image(o.ufoSvg(c.key)), at.x, at.y, size * s);
        if (k >= 1) {
          o.onConvert(c.id, c.key);
          inv.current = null;
          inv.nextAt = now + 60;
        }
      }
    }
  }

  if (inv.flyovers.length || inv.particles.length || inv.current || inv.queue > 0) inv.frame = requestAnimationFrame((n) => tick(inv, n));
  else {
    g.clearRect(0, 0, w, h);
    inv.last = 0;
  }
}

/**
 * Starts (or adds to) an invasion on this map: a saucer flies across, then
 * aircraft turn into UFOs one at a time. Calling it again while one runs adds
 * another saucer and more aircraft.
 */
export function launchUfoInvasion(options: UfoInvasionOptions): void {
  const { container } = options;
  let inv = invasions.get(container);
  if (!inv || !inv.canvas.isConnected) {
    const { canvas, g } = overlay(container);
    inv = { options, canvas, g, particles: [], flyovers: [], queue: 0, current: null, nextAt: 0, taken: new Set(), frame: 0, rounds: inv?.rounds ?? 0, last: 0 };
    invasions.set(container, inv);
  }
  inv.options = options;
  inv.rounds++;
  const now = performance.now();
  const count = options.count ?? randInt(2, 5) + randInt(1, 2) * (inv.rounds - 1);
  inv.queue += count;
  for (const k of UFO_KEYS) image(options.ufoSvg(k));
  const { w, h } = fit(inv);
  if (!reducedMotion()) {
    const f = newFlyover(w, h, now);
    inv.flyovers.push(f);
    if (options.sound !== false) soundFlyover(f.dur / 1000, (f.x0 / w) * 2 - 1, (f.x1 / w) * 2 - 1);
    inv.nextAt = Math.max(inv.nextAt, now + f.dur * 0.6);
  }
  if (!inv.frame) inv.frame = requestAnimationFrame((n) => tick(inv!, n));
}

/** Stops any invasion on this map and removes its overlay (on unmount). */
export function stopUfoInvasion(container: HTMLElement): void {
  const inv = invasions.get(container);
  if (!inv) return;
  if (inv.frame) cancelAnimationFrame(inv.frame);
  if (inv.current) inv.options.onCancel?.(inv.current.id);
  inv.canvas.remove();
  invasions.delete(container);
}

function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el || !el.tagName) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

/**
 * Calls `onTrigger` each time the word (default "ufo", any case) is typed
 * outside a text field. Same rules as the ASCII egg's word ("ascii"); the two
 * words never overlap. Returns a function that removes the listener.
 */
export function installUfoTrigger(onTrigger: () => void, word = 'ufo'): () => void {
  const w = word.toLowerCase();
  let typed = '';
  const onKey = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target) || e.key.length !== 1) return;
    typed = (typed + e.key.toLowerCase()).slice(-w.length);
    if (typed === w) {
      typed = '';
      onTrigger();
    }
  };
  window.addEventListener('keydown', onKey);
  return () => window.removeEventListener('keydown', onKey);
}
