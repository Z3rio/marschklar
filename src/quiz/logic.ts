/** Our own puzzles, made up on the spot. They train the same kind of thinking as a reasoning test, and copy none. */
export type Random = () => number;
export type Figure = { sides: 0 | 3 | 4 | 6; turn: number; dots: number; filled: boolean };
export type Puzzle =
  | { kind: 'series'; shown: number[]; answer: number; wrong: number[]; why: string }
  | { kind: 'figures'; shown: Figure[]; answer: Figure; wrong: Figure[]; why: string };

const int = (r: Random, min: number, max: number) => min + Math.floor(r() * (max - min + 1));
const pick = <T>(r: Random, list: readonly T[]): T => list[Math.floor(r() * list.length)]!;

function series(r: Random): Puzzle {
  const start = int(r, 2, 12);
  const a = int(r, 2, 9);
  const b = int(r, 1, 5);
  const kind = int(r, 0, 4);
  let n: number[] = [start];
  let why = '';
  if (kind === 0) {
    for (let i = 0; i < 5; i++) n.push(n[i]! + a);
    why = `Varje tal är ${a} större än det förra.`;
  } else if (kind === 1) {
    for (let i = 0; i < 5; i++) n.push(n[i]! + a + i * b);
    why = `Steget växer med ${b} varje gång: ${[0, 1, 2, 3, 4].map((i) => `+${a + i * b}`).join(', ')}.`;
  } else if (kind === 2) {
    const down = int(r, 1, a - 1);
    for (let i = 0; i < 5; i++) n.push(n[i]! + (i % 2 ? -down : a));
    why = `Växelvis plus ${a} och minus ${down}.`;
  } else if (kind === 3) {
    n = [int(r, 1, 4)];
    const plus = int(r, 1, 3);
    for (let i = 0; i < 5; i++) n.push(n[i]! * 2 + plus);
    why = `Dubbla talet och lägg till ${plus}.`;
  } else {
    n = [int(r, 1, 5), int(r, 2, 6)];
    for (let i = 2; i < 6; i++) n.push(n[i - 1]! + n[i - 2]!);
    why = 'Varje tal är summan av de två före.';
  }
  const answer = n[5]!;
  const step = answer - n[4]!;
  const wrong = [...new Set([n[4]! + (n[4]! - n[3]!), answer + 1, answer - 1, answer + 2, n[4]! + step + b, answer - 2])]
    .filter((v) => v !== answer)
    .slice(0, 3);
  return { kind: 'series', shown: n.slice(0, 5), answer, wrong, why };
}

const same = (a: Figure, b: Figure) => {
  const full = a.sides ? 360 / a.sides : 1;
  return a.sides === b.sides && a.dots === b.dots && a.filled === b.filled && Math.abs(((a.turn - b.turn) % full) + full) % full < 1;
};

function figures(r: Random): Puzzle {
  const sides = pick(r, [3, 4, 6] as const);
  // A turn that never lands on a figure that looks the same as the one before.
  const turn = { 3: 30, 4: 30, 6: 20 }[sides];
  const up = int(r, 0, 1) === 1;
  const blink = int(r, 0, 1) === 1;
  const at = (i: number): Figure => ({ sides, turn: i * turn, dots: up ? i + 1 : 5 - i, filled: blink && i % 2 === 1 });
  const answer = at(3);
  const options: Figure[] = [
    { ...answer, dots: answer.dots + (up ? -1 : 1) },
    { ...answer, filled: !answer.filled },
    { ...answer, sides: sides === 4 ? 3 : 4 },
    { ...answer, turn: answer.turn + turn },
  ];
  const wrong: Figure[] = [];
  for (const o of options) if (wrong.length < 3 && !same(o, answer) && !wrong.some((w) => same(w, o))) wrong.push(o);
  return {
    kind: 'figures',
    shown: [0, 1, 2].map(at),
    answer,
    wrong,
    why: `Prickarna blir ${up ? 'en fler' : 'en färre'} varje gång, formen är densamma${blink ? ' och varannan figur är fylld' : ' och aldrig fylld'}.`,
  };
}

export function shuffle<T>(list: readonly T[], r: Random): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
export const puzzle = (r: Random): Puzzle => (r() < 0.55 ? series(r) : figures(r));
