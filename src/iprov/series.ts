import type { Random } from '../quiz/logic.ts';

export type SeriesItem = { shown: number[]; pair: [number, number]; wrong: [number, number][]; why: string };
const int = (r: Random, min: number, max: number) => min + Math.floor(r() * (max - min + 1));

type Rule = (r: Random) => { n: number[]; why: string };
const grow = (first: number[], count: number, next: (n: number[], i: number) => number) => {
  const n = [...first];
  while (n.length < count) n.push(next(n, n.length));
  return n;
};
const signed = (x: number) => (x < 0 ? `−${-x}` : `+${x}`);
/** Every rule gives seven numbers, of which the last two are asked for. */
const RULES: Rule[] = [
  (r) => { const d = int(r, 3, 13) * (r() < 0.4 ? -1 : 1); return { n: grow([d < 0 ? int(r, 80, 120) : int(r, 1, 30)], 7, (n, i) => n[i - 1]! + d), why: `Steget är hela tiden ${signed(d)}.` }; },
  (r) => { const [a, b] = [int(r, 1, 6), int(r, 1, 4)]; return { n: grow([int(r, 1, 15)], 7, (n, i) => n[i - 1]! + a + (i - 1) * b), why: `Steget växer med ${b} varje gång: ${[0, 1, 2, 3, 4, 5].map((i) => `+${a + i * b}`).join(', ')}.` }; },
  (r) => { const [a, b] = [int(r, 4, 12), int(r, 1, 3)]; return { n: grow([int(r, 10, 30)], 7, (n, i) => n[i - 1]! + (i % 2 ? a : -b)), why: `Två steg turas om: +${a} och −${b}.` }; },
  (r) => { const p = int(r, 1, 4) * (r() < 0.4 ? -1 : 1); return { n: grow([int(r, 3, 6)], 7, (n, i) => n[i - 1]! * 2 + p), why: `Dubbla talet och ${p < 0 ? `dra ifrån ${-p}` : `lägg till ${p}`}.` }; },
  (r) => ({ n: grow([int(r, 1, 6), int(r, 2, 8)], 7, (n, i) => n[i - 1]! + n[i - 2]!), why: 'Varje tal är summan av de två före.' }),
  (r) => { const [a, b, x, y] = [int(r, 2, 6), int(r, 2, 7), int(r, 1, 12), int(r, 20, 50)]; return { n: grow([x, y], 7, (n, i) => n[i - 2]! + (i % 2 ? -b : a)), why: `Två serier är flätade. Vartannat tal från det första går +${a}, och vartannat från det andra −${b}.` }; },
  (r) => { const k = int(r, 1, 5); return { n: [1, 2, 3, 4, 5, 6, 7].map((i) => (i + k - 1) ** 2), why: `Kvadrattal: ${k} × ${k}, ${k + 1} × ${k + 1}, ${k + 2} × ${k + 2} och så vidare.` }; },
  (r) => { const a = int(r, 2, 6); return { n: grow([int(r, 2, 5)], 7, (n, i) => (i % 2 ? n[i - 1]! + a : n[i - 1]! * 2)), why: `Växelvis: lägg till ${a}, och dubbla.` }; },
  (r) => { const s = int(r, 1, 3); return { n: [6, 5, 4, 3, 2, 1, 0].map((i) => s * 2 ** i), why: 'Halvera varje gång.' }; },
  (r) => { const s = int(r, 1, 4); return { n: grow([s], 7, (n, i) => n[i - 1]! * (i % 2 ? 3 : 1) + (i % 2 ? 0 : -1)), why: 'Växelvis: gånger tre, och minus ett.' }; },
  (r) => { const [a, b, c] = [int(r, 2, 5), int(r, 6, 9), int(r, 1, 4)]; const d = [a, b, -c]; return { n: grow([int(r, 5, 20)], 7, (n, i) => n[i - 1]! + d[(i - 1) % 3]!), why: `Tre steg återkommer i tur och ordning: ${d.map(signed).join(', ')}.` }; },
];
/** Two numbers are missing at the end of the row. */
export function series(r: Random): SeriesItem {
  for (;;) {
    const { n, why } = RULES[int(r, 0, RULES.length - 1)]!(r);
    if (n.some((x) => x < 0 || x > 999 || !Number.isInteger(x)) || new Set(n).size < 5) continue;
    const [a, b] = [n[5]!, n[6]!];
    const step = n[4]! - n[3]!;
    const tries: [number, number][] = [
      [a, b + (int(r, 0, 1) ? 1 : -1)], [n[4]! + step, n[4]! + 2 * step], [a + 1, b + 1], [a - 1, b - 1], [a, a + (a - n[4]!)], [a + 2, b], [b, a], [a - 2, b + 2],
    ];
    const wrong: [number, number][] = [];
    for (const [x, y] of tries) if (wrong.length < 4 && x >= 0 && y >= 0 && !(x === a && y === b) && !wrong.some((w) => w[0] === x && w[1] === y)) wrong.push([x, y]);
    if (wrong.length === 4) return { shown: n.slice(0, 5), pair: [a, b], wrong, why };
  }
}
