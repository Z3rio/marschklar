import { shuffle, type Random } from '../quiz/logic.ts';

/** One mark is a ring with a hand, like a clock with one hand. `turn` counts eighths of a turn from straight up. */
export type Mark = { turn: number; odd: boolean };
export const SECONDS = 180;
/** How long a question waits for an answer, and how long a number to remember is shown. */
export const WAIT = { ask: 7, show: 3.5, gap: 2.5 } as const;

const int = (r: Random, min: number, max: number) => min + Math.floor(r() * (max - min + 1));

/** Six marks. Most point the same way, and up to two deviate by an eighth or a quarter of a turn. */
export function line(r: Random): Mark[] {
  const usual = int(r, 0, 7);
  const odd = [0, 1, 1, 1, 2, 2][int(r, 0, 5)]!;
  const marks = Array.from({ length: 6 }, (_, i): Mark => {
    const off = [1, 7, 2, 6][int(r, 0, 3)]!;
    return i < odd ? { turn: (usual + off) % 8, odd: true } : { turn: usual, odd: false };
  });
  return shuffle(marks, r);
}

export type Ask =
  | { kind: 'fraga'; text: string; options: string[]; right: string }
  | { kind: 'minns'; text: string }
  | { kind: 'aterge'; text: string; options: string[]; right: string };

const near = (r: Random, right: number, spread: number[]): string[] => {
  const wrong = shuffle([...new Set(spread.map((d) => right + d))].filter((x) => x >= 0 && x !== right), r).slice(0, 2);
  return shuffle([right, ...wrong], r).map(String);
};
const QUESTIONS: ((r: Random) => Ask)[] = [
  (r) => { const [a, b] = [int(r, 4, 19), int(r, 3, 15)]; return { kind: 'fraga', text: `${a} + ${b}`, right: String(a + b), options: near(r, a + b, [-2, -1, 1, 2, 10]) }; },
  (r) => { const [b, c] = [int(r, 3, 12), int(r, 2, 14)]; return { kind: 'fraga', text: `${b + c} − ${b}`, right: String(c), options: near(r, c, [-2, -1, 1, 2]) }; },
  (r) => { const [a, b] = [int(r, 2, 9), int(r, 2, 6)]; return { kind: 'fraga', text: `${a} × ${b}`, right: String(a * b), options: near(r, a * b, [-a, a, -b, b, 1]) }; },
  (r) => {
    const [a, b] = [int(r, 12, 98), int(r, 12, 98)];
    const more = r() < 0.5;
    return { kind: 'fraga', text: `Är ${a} ${more ? 'större' : 'mindre'} än ${b === a ? b + 1 : b}?`, right: (more ? a > b : a < (b === a ? b + 1 : b)) ? 'Ja' : 'Nej', options: ['Ja', 'Nej'] };
  },
  (r) => {
    const days = ['måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag', 'lördag', 'söndag'];
    const [at, ahead] = [int(r, 0, 6), int(r, 2, 3)];
    const right = days[(at + ahead) % 7]!;
    return { kind: 'fraga', text: `Vilken dag är det ${ahead === 2 ? 'två' : 'tre'} dagar efter ${days[at]}?`, right, options: shuffle([right, days[(at + ahead + 1) % 7]!, days[(at + ahead + 6) % 7]!], r) };
  },
];

/**
 * The questions of one round. About every fourth thing is a number to keep in mind,
 * and it is asked for two or three questions later, so that it has to be carried through other work.
 */
export function asks(r: Random, count: number): Ask[] {
  const out: Ask[] = [];
  let due: { at: number; value: number } | null = null;
  while (out.length < count) {
    if (due && out.length >= due.at) {
      out.push({ kind: 'aterge', text: 'Vilket tal skulle du minnas?', right: String(due.value), options: near(r, due.value, [-10, -1, 1, 10, 9, -9]) });
      due = null;
    } else if (!due && out.length < count - 3 && r() < 0.3) {
      const value = int(r, 21, 98);
      out.push({ kind: 'minns', text: `Kom ihåg ${value}` });
      due = { at: out.length + int(r, 2, 3), value };
    } else out.push(QUESTIONS[int(r, 0, QUESTIONS.length - 1)]!(r));
  }
  return out;
}

export type Round = { lines: number; slips: number; right: number; asked: number; kept: number; toKeep: number };
/** What gave way: the routine work, the questions or the memory. No norm is published, so the only comparison is with yourself. */
export function verdict(x: Round): string {
  const answers = x.asked ? x.right / x.asked : 1;
  const slipsPer = x.lines ? x.slips / x.lines : x.slips;
  if (x.lines < 8) return 'Du stannade upp i rutinuppgiften när frågorna kom. Det är precis det provet letar efter. Låt händerna fortsätta medan du tänker.';
  if (slipsPer > 0.25) return 'Du höll farten, men tryckte på flera som avvek. Hellre lite långsammare och rätt.';
  if (answers < 0.7) return 'Rutinuppgiften gick bra, men frågorna blev lidande. Svara direkt när frågan kommer, och gå sedan tillbaka.';
  if (x.toKeep && x.kept < x.toKeep) return 'Båda uppgifterna höll, men ett tal du skulle minnas försvann. Säg det tyst för dig själv en gång direkt.';
  return 'Du höll båda uppgifterna i gång samtidigt. Gör om det någon dag när du är trött, det är då det märks.';
}
