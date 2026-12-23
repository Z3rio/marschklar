import { shuffle, type Random } from '../quiz/logic.ts';

/** A square sheet, one unit wide, that is folded in half a few times and then cut. */
export type P = readonly [number, number];
export type Shape = P[];
/** Where the sheet lies after a fold. */
export type Region = Shape;
export type CutItem = { steps: Region[]; cuts: Shape[]; options: Shape[][]; answer: number; why: string };

type Line = { through: P; along: P };
const mirror = ({ through: [px, py], along: [ax, ay] }: Line) => ([x, y]: P): P => {
  const t = ((x - px) * ax + (y - py) * ay) / (ax * ax + ay * ay);
  return [2 * (px + t * ax) - x, 2 * (py + t * ay) - y];
};
const flip = (s: Shape, l: Line): Shape => s.map(mirror(l));
export function inside([x, y]: P, s: Shape): boolean {
  let odd = false;
  for (let i = 0, j = s.length - 1; i < s.length; j = i++) {
    const [[xi, yi], [xj, yj]] = [s[i]!, s[j]!];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) odd = !odd;
  }
  return odd;
}
/** The sheet as a grid of holes, so that two patterns can be compared however they were made. */
export function print(cuts: Shape[]): string {
  const n = 29;
  const out = new Array<string>(n * n).fill('.');
  for (const c of cuts) {
    const [xs, ys] = [c.map((p) => p[0]), c.map((p) => p[1])];
    const from = (v: number[]) => Math.max(0, Math.floor(Math.min(...v) * n) - 1);
    const to = (v: number[]) => Math.min(n - 1, Math.ceil(Math.max(...v) * n));
    for (let y = from(ys); y <= to(ys); y++) for (let x = from(xs); x <= to(xs); x++) if (inside([(x + 0.503) / n, (y + 0.497) / n], c)) out[y * n + x] = '#';
  }
  return out.join('');
}
const different = (a: string, b: string) => [...a].filter((c, i) => c !== b[i]).length;

const int = (r: Random, n: number) => Math.floor(r() * n);
const shapeAt = ([x, y]: P, size: number, kind: 'diamant' | 'ruta' | 'kil'): Shape =>
  kind === 'ruta' ? [[x - size, y - size], [x + size, y - size], [x + size, y + size], [x - size, y + size]]
  : kind === 'diamant' ? [[x, y - size * 1.3], [x + size * 1.3, y], [x, y + size * 1.3], [x - size * 1.3, y]]
  : [[x - size, y - size], [x + size, y - size], [x - size, y + size]];

/** Unfolds the cuts by mirroring them in every fold, the last one first. */
const unfold = (cuts: Shape[], folds: Line[]) => [...folds].reverse().reduce<Shape[]>((all, l) => [...all, ...all.map((s) => flip(s, l))], cuts);

/** How does the sheet look when it is opened again? */
export function cut(r: Random): CutItem {
  for (;;) {
    let [x0, y0, x1, y1] = [0, 0, 1, 1];
    const box = (): Region => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    const steps: Region[] = [box()];
    const folds: Line[] = [];
    const count = r() < 0.55 ? 2 : r() < 0.6 ? 3 : 1;
    let corner = false;
    for (let i = 0; i < count; i++) {
      const [w, h] = [x1 - x0, y1 - y0];
      if (i === count - 1 && w === h && r() < 0.45) {
        // Corner to corner, always the last fold.
        const down = r() < 0.5;
        const line: Line = down ? { through: [x0, y0], along: [1, 1] } : { through: [x1, y0], along: [-1, 1] };
        const half: Region = down ? (r() < 0.5 ? [[x0, y0], [x1, y1], [x0, y1]] : [[x0, y0], [x1, y0], [x1, y1]]) : r() < 0.5 ? [[x0, y0], [x1, y0], [x0, y1]] : [[x1, y0], [x1, y1], [x0, y1]];
        steps.push(half);
        folds.push(line);
        corner = true;
        break;
      }
      const upright = w > h ? true : h > w ? false : r() < 0.5;
      const first = r() < 0.5;
      if (upright) {
        const m = (x0 + x1) / 2;
        folds.push({ through: [m, 0], along: [0, 1] });
        if (first) x0 = m; else x1 = m;
      } else {
        const m = (y0 + y1) / 2;
        folds.push({ through: [0, m], along: [1, 0] });
        if (first) y0 = m; else y1 = m;
      }
      steps.push(box());
    }
    const at = steps.at(-1)!;
    const small = Math.min(x1 - x0, y1 - y0);
    const size = small * (small > 0.4 ? 0.16 : 0.2);
    // Holes in the middle of the paper, and notches on edges and corners, that open into whole shapes on a fold.
    const middle: P = [at.reduce((t, p) => t + p[0], 0) / at.length, at.reduce((t, p) => t + p[1], 0) / at.length];
    const towards = (p: P, part: number): P => [middle[0] + (p[0] - middle[0]) * part, middle[1] + (p[1] - middle[1]) * part];
    const edge = (i: number): P => { const [a, b] = [at[i]!, at[(i + 1) % at.length]!]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
    const spots = [
      () => shapeAt(towards(at[int(r, at.length)]!, 0.42), size * 0.8, 'kil'),
      () => shapeAt(towards(at[int(r, at.length)]!, 0.4), size * 0.75, r() < 0.5 ? 'ruta' : 'diamant'),
      () => shapeAt(edge(int(r, at.length)), size, 'diamant'),
      () => shapeAt(at[int(r, at.length)]!, size, 'diamant'),
    ];
    const cuts = shuffle(spots, r).slice(0, count === 1 || r() < 0.5 ? 2 : 1).map((f) => f());
    if (cuts.length === 2 && cuts[0]!.some((p) => inside(p, cuts[1]!) || cuts[1]!.some((q) => inside(q, cuts[0]!)))) continue;

    const right = unfold(cuts, folds);
    const seenPrints = [print(right)];
    const wrong: Shape[][] = [];
    const tryThis = (s: Shape[]) => {
      const p = print(s);
      if (wrong.length < 3 && s.length && /#/.test(p) && seenPrints.every((q) => different(p, q) > 7)) {
        seenPrints.push(p);
        wrong.push(s);
      }
    };
    const centre: Line[] = [{ through: [0.5, 0], along: [0, 1] }, { through: [0, 0.5], along: [1, 0] }, { through: [0, 0], along: [1, 1] }];
    const slips = shuffle([
      // One layer forgotten, the whole sheet turned or mirrored, one cut missed, or the shape slid instead of mirrored.
      ...folds.map((_, i) => () => unfold(cuts, folds.filter((__, j) => j !== i))),
      ...centre.map((l) => () => right.map((s) => flip(s, l))),
      () => right.slice(0, -1),
      () => (cuts.length > 1 ? unfold(cuts.slice(1), folds) : []),
      () => right.map((s) => { const d: P = [s[0]![0] > 0.5 ? -small * 0.22 : small * 0.22, 0]; return s.map(([x, y]) => [x + d[0], y] as P); }),
      () => right.map((s) => { const d = s[0]![1] > 0.5 ? -small * 0.22 : small * 0.22; return s.map(([x, y]) => [x, y + d] as P); }),
    ], r);
    slips.forEach((f) => tryThis(f()));
    if (wrong.length < 3) continue;
    const options = shuffle([right, ...wrong], r);
    const layers = 2 ** folds.length;
    return {
      steps, cuts, options, answer: options.indexOf(right),
      why: `Papperet ligger i ${layers} lager där det klipps. Vik upp ett steg i taget, det sista först, och spegla varje hål i vecket${corner ? '. Här är det sista vecket snett, så hålen byter både höjd och sida' : ''}. Ett klipp på ett veck blir ett helt hål när papperet öppnas.`,
    };
  }
}
