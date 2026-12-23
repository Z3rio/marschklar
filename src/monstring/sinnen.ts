import { mix } from '../ui/mix.ts';
import type { Random } from '../quiz/logic.ts';

/** Sight, colour and hearing, to know what the checks are like. A phone cannot measure any of them properly. */

/** The letters of the Sloan charts, which are about equally hard to read. */
const LETTERS = 'CDHKNORSVZ';
export const ACUITY = [0.1, 0.2, 0.3, 0.5, 0.8, 1];
/** The height in millimetres of a letter that covers five minutes of arc, divided by the acuity. */
export const letterMm = (acuity: number, metres = 3) => (metres * 1000 * Math.tan((5 / 60) * (Math.PI / 180))) / acuity;
/** The short side of a bank card, ISO 7810. It fits across every phone. */
export const CARD_MM = 53.98;
export function letters(count: number, r: Random = Math.random): string[] {
  const out: string[] = [];
  while (out.length < count) {
    const l = LETTERS[Math.floor(r() * LETTERS.length)]!;
    if (!out.includes(l)) out.push(l);
  }
  return out;
}

export type Dot = { x: number; y: number; r: number; fill: string };
export type Plate = { number: string | null; dots: Dot[]; options: string[] };
/** The digits as strokes in a box that is one wide and two high. */
const STROKES: Record<string, [number, number][][]> = {
  2: [[[0, 0.35], [0.2, 0.05], [0.8, 0.05], [1, 0.4], [0.9, 0.8], [0, 1.95], [1, 1.95]]],
  3: [[[0.05, 0.1], [0.6, 0], [0.95, 0.3], [0.85, 0.75], [0.4, 0.95], [0.9, 1.15], [1, 1.6], [0.6, 2], [0, 1.85]]],
  4: [[[0.75, 2], [0.75, 0], [0, 1.35], [1.05, 1.35]]],
  5: [[[0.95, 0], [0.15, 0], [0.08, 0.85], [0.65, 0.75], [1, 1.2], [0.9, 1.75], [0.45, 2], [0, 1.85]]],
  6: [[[0.85, 0], [0.25, 0.6], [0, 1.3], [0.2, 1.85], [0.7, 1.95], [1, 1.5], [0.75, 1.05], [0.3, 1.05], [0.03, 1.4]]],
  7: [[[0, 0], [1, 0], [0.35, 2]]],
  9: [[[0.15, 2], [0.75, 1.4], [1, 0.7], [0.8, 0.15], [0.3, 0.05], [0, 0.5], [0.25, 0.95], [0.7, 0.95], [0.97, 0.6]]],
};
const DIGITS = Object.keys(STROKES);
const toLine = (x: number, y: number, [ax, ay]: [number, number], [bx, by]: [number, number]) => {
  const [dx, dy] = [bx - ax, by - ay];
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
};
function onDigits(text: string, x: number, y: number): boolean {
  const unit = text.length > 1 ? 0.42 : 0.5;
  return [...text].some((d, i) => {
    const left = -((text.length * 1 + (text.length - 1) * 0.55) * unit) / 2 + i * 1.55 * unit;
    const [u, v] = [(x - left) / unit, (y + unit) / unit];
    return STROKES[d]!.some((line) => line.some((p, k) => k > 0 && toLine(u, v, line[k - 1]!, p) < 0.21));
  });
}
type Pair = [figure: string[], ground: string[]];
/** The first plate differs in lightness and can be read by everyone. The rest differ mostly between red and green. */
const PAIRS: Pair[] = [
  [['#b8501f', '#c4622c', '#a8481c'], ['#c9cfc4', '#dbe0d5', '#b9c1b6']],
  [['#c96a4a', '#d98263', '#b85a3e'], ['#8d9a4f', '#a3ad68', '#77853f']],
  [['#7f9a55', '#95ad6b', '#6c8745'], ['#cf8a4d', '#dd9f66', '#bd773c']],
  [['#c4736e', '#d38a84', '#b26059'], ['#8f9384', '#a5a898', '#7b7f70']],
  [['#6f9c80', '#86b096', '#5d896d'], ['#a89584', '#bbaa99', '#958271']],
  [['#cb7a3e', '#da9259', '#b9682f'], ['#96a04a', '#acb562', '#828c3a']],
];
export const PLATES = PAIRS.length;

/** A plate of dots with a number hidden in the colours. Lightness varies on purpose, so that only the hue gives it away. */
export function plate(index: number, r: Random = Math.random): Plate {
  const [figure, ground] = PAIRS[index % PAIRS.length]!;
  const digit = () => DIGITS[Math.floor(r() * DIGITS.length)]!;
  const number = index % 2 ? digit() + digit() : digit();
  const dots: Dot[] = [];
  const cells = new Map<number, Dot[]>();
  const size = 0.13;
  const at = (x: number, y: number) => Math.floor((x + 1.2) / size) * 100 + Math.floor((y + 1.2) / size);
  for (let i = 0; i < 5200 && dots.length < 620; i++) {
    const [a, d] = [r() * Math.PI * 2, Math.sqrt(r())];
    const radius = 0.021 + (i < 700 ? r() * 0.038 : r() * 0.014);
    const [x, y] = [Math.cos(a) * d * (0.99 - radius), Math.sin(a) * d * (0.99 - radius)];
    let free = true;
    for (let gx = -1; gx <= 1 && free; gx++) for (let gy = -1; gy <= 1 && free; gy++)
      for (const o of cells.get(at(x + gx * size, y + gy * size)) ?? []) if (Math.hypot(o.x - x, o.y - y) < o.r + radius + 0.006) { free = false; break; }
    if (!free) continue;
    const colours = onDigits(number, x, y) ? figure : ground;
    const dot = { x, y, r: radius, fill: mix(colours[Math.floor(r() * 3)]!, r() < 0.5 ? '#ffffff' : '#30302a', 0.86 + r() * 0.14) };
    dots.push(dot);
    cells.set(at(x, y), [...(cells.get(at(x, y)) ?? []), dot]);
  }
  const options = [number];
  while (options.length < 4) {
    const o = [...number].map((d) => (r() < 0.7 ? digit() : d)).join('');
    if (!options.includes(o)) options.push(o);
  }
  return { number, dots, options: options.sort() };
}

export const TONES = [500, 1000, 2000, 4000, 6000];
export type Ear = 'vanster' | 'hoger';
/** Quieter and quieter, 8 decibels at a time, so that two steps are easy to tell apart. */
export const LEVELS = [0.4, 0.16, 0.063, 0.025, 0.01, 0.004];
/** Three soft pulses in one ear, as a 16-bit stereo WAV file. */
export function toneWav(hz: number, level: number, ear: Ear, rate = 24000): Uint8Array {
  const [on, off, pulses] = [0.22, 0.14, 3];
  const frames = Math.ceil((on + off) * pulses * rate);
  const bytes = new Uint8Array(44 + frames * 4);
  const view = new DataView(bytes.buffer);
  const ascii = (at: number, t: string) => [...t].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  ascii(0, 'RIFF');
  view.setUint32(4, 36 + frames * 4, true);
  ascii(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 2, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  ascii(36, 'data');
  view.setUint32(40, frames * 4, true);
  for (let i = 0; i < frames; i++) {
    const t = (i / rate) % (on + off);
    const soft = t < on ? Math.min(1, t / 0.03, (on - t) / 0.03) : 0;
    view.setInt16(44 + i * 4 + (ear === 'hoger' ? 2 : 0), Math.sin((2 * Math.PI * hz * i) / rate) * soft * level * 32000, true);
  }
  return bytes;
}
