import { shuffle, type Random } from '../quiz/logic.ts';

/** Cubes with a different sign on every side: seen from a corner, turned in space, and folded from a flat net. */
export type V = readonly [number, number, number];
export type Sign = 'pil' | 'ring' | 'ruta' | 'streck' | 'kors' | 'trekant' | 'krok' | 'halv' | 'prick' | 'hus';
/** A sign on one side of a cube: which way the side faces, and which way is up on the sign. */
export type Sticker = { sign: Sign; n: V; up: V };
export type Cube = Sticker[];

/** How many quarter turns bring the sign back to looking the same. Four means that turning it changes nothing. */
const TURNS: Record<Sign, 1 | 2 | 4> = { pil: 1, trekant: 1, krok: 1, halv: 1, hus: 1, streck: 2, ring: 4, ruta: 4, kors: 4, prick: 4 };
export const SIGNS = Object.keys(TURNS) as Sign[];
export const SIGN_NAMES: Record<Sign, string> = {
  pil: 'pilen', ring: 'ringen', ruta: 'rutan', streck: 'strecket', kors: 'korset', trekant: 'trekanten', krok: 'kroken', halv: 'den halva rutan', prick: 'pricken', hus: 'huset',
};

const neg = (a: V): V => [-a[0] || 0, -a[1] || 0, -a[2] || 0];
const eq = (a: V, b: V) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
export const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1] || 0, a[2] * b[0] - a[0] * b[2] || 0, a[0] * b[1] - a[1] * b[0] || 0];

const AXES: V[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
/** Every way to turn a cube: where its right, top and front end up. */
const ROTATIONS = AXES.flatMap((x) => AXES.filter((y) => !eq(x, y) && !eq(x, neg(y))).map((y) => [x, y, cross(x, y)] as const));
type Rotation = (typeof ROTATIONS)[number];
const apply = (r: Rotation, v: V): V => [0, 1, 2].map((i) => r[0][i]! * v[0] + r[1][i]! * v[1] + r[2][i]! * v[2] || 0) as unknown as V;
const turned = (c: Cube, r: Rotation): Cube => c.map((s) => ({ sign: s.sign, n: apply(r, s.n), up: apply(r, s.up) }));

const RIGHT: V = [1, 0, 0];
const TOP: V = [0, 1, 0];
const FRONT: V = [0, 0, 1];
/** The three sides that show from the corner, always in the same order: top, left, right. */
export const seen = (c: Cube): Cube => [TOP, FRONT, RIGHT].map((n) => c.find((s) => eq(s.n, n))!).filter(Boolean);

const sameUp = (a: Sticker, b: Sticker) => {
  const turns = TURNS[a.sign];
  return turns === 4 || eq(a.up, b.up) || (turns === 2 && eq(a.up, neg(b.up)));
};
/** Whether two sets of sides can sit on the same cube, where no sign appears twice. */
const agree = (a: Cube, b: Cube) =>
  a.every((x) => b.every((y) => (x.sign === y.sign) === eq(x.n, y.n) && (x.sign !== y.sign || sameUp(x, y))));
const looksSame = (a: Cube, b: Cube) => a.every((x) => b.some((y) => x.sign === y.sign && eq(x.n, y.n) && sameUp(x, y)));

/** Whether views could show one and the same cube. */
export function canBeSame(views: Cube[]): boolean {
  const [first, ...rest] = views as [Cube, ...Cube[]];
  const fit = (known: Cube, left: Cube[]): boolean =>
    !left.length || ROTATIONS.some((r) => { const t = turned(left[0]!, r); return agree(known, t) && fit([...known, ...t], left.slice(1)); });
  return fit(first, rest);
}
/** Whether a cube, turned in any way, can look like this from the corner. */
export const canLookLike = (cube: Cube, view: Cube) => ROTATIONS.some((r) => looksSame(view, turned(cube, r)));

const pick = <T>(r: Random, list: readonly T[]): T => list[Math.floor(r() * list.length)]!;
const ups = (n: V) => AXES.filter((u) => !eq(u, n) && !eq(u, neg(n)));
const randomCube = (r: Random): Cube => {
  const signs = shuffle(SIGNS, r);
  return AXES.map((n, i) => ({ sign: signs[i]!, n, up: pick(r, ups(n)) }));
};
/** Something is wrong with the cube: two sides have changed places, or a sign has been turned. */
function spoiled(c: Cube, r: Random): Cube {
  const out = c.map((s) => ({ ...s }));
  if (r() < 0.5) {
    const s = pick(r, out.filter((x) => TURNS[x.sign] < 4)) ?? out[0]!;
    s.up = cross(s.n, s.up);
    return out;
  }
  const [a, b] = shuffle(out, r) as [Sticker, Sticker];
  [a.sign, b.sign] = [b.sign, a.sign];
  return out;
}
const shared = (a: Cube, b: Cube) => a.filter((x) => b.some((y) => y.sign === x.sign)).map((x) => x.sign);

export type DiceItem = { views: Cube[]; answer: number; why: string };
export const DICE_OPTIONS = ['1 och 2', '2 och 3', '1 och 3', 'Alla kan vara lika', 'Alla är olika'];
const PAIRS = [[0, 1], [1, 2], [0, 2]] as const;

/** Three dice. Which of them can be the same one, seen from different sides? */
export function dice(r: Random): DiceItem {
  const want = Math.floor(r() * 5);
  for (;;) {
    const cube = randomCube(r);
    const look = (c: Cube) => seen(turned(c, pick(r, ROTATIONS)));
    const views = want === 3 ? [look(cube), look(cube), look(cube)]
      : want === 4 ? [look(cube), look(spoiled(cube, r)), look(spoiled(cube, r))]
      : PAIRS[want]!.reduce<Cube[]>((v, i) => { v[i] = look(cube); return v; }, [0, 1, 2].map(() => look(spoiled(cube, r))));
    // Every pair must have something in common to compare, but never look exactly the same.
    if (PAIRS.some(([a, b]) => { const n = shared(views[a]!, views[b]!).length; return n === 0 || (n === 3 && looksSame(views[a]!, views[b]!)); })) continue;
    const same = PAIRS.map(([a, b]) => canBeSame([views[a]!, views[b]!]));
    const answer = same.every(Boolean) ? (canBeSame(views) ? 3 : -1) : same.filter(Boolean).length === 1 ? same.indexOf(true) : same.some(Boolean) ? -1 : 4;
    if (answer !== want) continue;
    return { views, answer, why: explain(views, answer) };
  }
}
function explain(views: Cube[], answer: number): string {
  const common = (a: number, b: number) => {
    const names = shared(views[a]!, views[b]!).map((s) => SIGN_NAMES[s]);
    return names.length === 1 ? names[0]! : `${names.slice(0, -1).join(', ')} och ${names.at(-1)}`;
  };
  if (answer === 3) return `Vrid tärningarna i tanken tills det de har gemensamt hamnar på samma ställe. 1 och 2 delar ${common(0, 1)}, 2 och 3 delar ${common(1, 2)}, och inget krockar.`;
  if (answer === 4) return `Varje par har något gemensamt, men när du vrider det på plats hamnar resten fel. 1 och 2 delar ${common(0, 1)}, 2 och 3 delar ${common(1, 2)}, och 1 och 3 delar ${common(0, 2)}.`;
  const [a, b] = PAIRS[answer]!;
  const odd = 3 - a - b;
  return `${a + 1} och ${b + 1} delar ${common(a, b)}. Vrid den ena så att det hamnar lika, så stämmer resten. Tärning ${odd + 1} har samma figurer på fel plats eller åt fel håll.`;
}

/** A cube cut open: the eleven ways six squares can hang together, one string per row. */
const NETS = [
  'X...|XXXX|X...', 'X...|XXXX|.X..', 'X...|XXXX|..X.', 'X...|XXXX|...X', '.X..|XXXX|.X..', '.X..|XXXX|..X.',
  'XX..|.XXX|.X..', 'XX..|.XXX|..X.', 'XX..|.XXX|...X', 'XX..|.XX.|..XX', 'XXX..|..XXX',
].map((n) => n.split('|').flatMap((row, y) => [...row].flatMap((c, x) => (c === 'X' ? [[x, y] as const] : []))));
/** A square in the net. `turn` is quarter turns clockwise of the sign on it. */
export type Cell = { x: number; y: number; sign: Sign | null; turn: number };
export type NetItem = { net: Cell[]; options: Cube[]; answer: number; why: string };

/** Folds the net backwards, so that what is printed ends up on the outside. */
export function fold(net: Cell[]): Cube {
  const out = new Map<Cell, { n: V; up: V }>();
  const visit = (cell: Cell, n: V, up: V) => {
    out.set(cell, { n, up });
    const right = cross(up, n);
    const next = (dx: number, dy: number, n2: V, up2: V) => {
      const c = net.find((k) => k.x === cell.x + dx && k.y === cell.y + dy);
      if (c && !out.has(c)) visit(c, n2, up2);
    };
    next(1, 0, right, up);
    next(-1, 0, neg(right), up);
    next(0, -1, up, neg(n));
    next(0, 1, neg(up), n);
  };
  visit(net[0]!, FRONT, TOP);
  return [...out].filter(([c]) => c.sign).map(([c, { n, up }]) => {
    let u = up;
    for (let i = 0; i < c.turn; i++) u = cross(u, n);
    return { sign: c.sign!, n, up: u };
  });
}

/** Which of the cubes does the paper become? */
export function net(r: Random): NetItem {
  for (;;) {
    const signs = shuffle(SIGNS, r);
    const cells = pick(r, NETS).map(([x, y], i) => ({ x, y, sign: signs[i]!, turn: Math.floor(r() * 4) }));
    const cube = fold(cells);
    const right = seen(turned(cube, pick(r, ROTATIONS)));
    const wrong: Cube[] = [];
    for (let i = 0; i < 80 && wrong.length < 3; i++) {
      const v = seen(turned(spoiled(cube, r), pick(r, ROTATIONS)));
      // A wrong cube must be impossible, and still look close enough to have to be checked.
      if (!canLookLike(cube, v) && !wrong.some((w) => looksSame(w, v)) && shared(v, right).length >= 1) wrong.push(v);
    }
    if (wrong.length < 3) continue;
    const options = shuffle([right, ...wrong], r);
    const names = right.map((s) => SIGN_NAMES[s.sign]);
    return { net: cells, options, answer: options.indexOf(right), why: `Bara här möts ${names[0]}, ${names[1]} och ${names[2]} åt rätt håll. Välj en figur, se vad som ligger intill på papperet och åt vilket håll det pekar, och stryk kuberna där det inte stämmer.` };
  }
}
