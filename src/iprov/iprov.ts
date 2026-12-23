import { shuffle, type Random } from '../quiz/logic.ts';
import type { Source } from '../signal/alphabets.ts';
import { dice, DICE_OPTIONS, net, type Cell, type Cube } from './cube.ts';
import { cut, type Region, type Shape } from './paper.ts';
import { series } from './series.ts';
import { WORDS, type Word } from './words.ts';

/** The six kinds of task in the authority's own practice set. The tasks are ours, made up on the spot or written by hand. */
export type PartId = 'synonymer' | 'vikning' | 'talserier' | 'antonymer' | 'tarningar' | 'klipp';
export type Part = {
  id: PartId; name: string; tests: string; ask: string;
  /** What to do, for the page before the first task. */
  how: string;
  tip: string;
  /** Seconds for the timed part, our own limit. */
  seconds: number;
};
/** In the order they are said to come. */
export const PARTS: Part[] = [
  { id: 'synonymer', name: 'Synonymer', tests: 'Ordförståelse', ask: 'Vilket ord betyder samma sak?', how: 'Du ser ett ord och väljer det av fem som betyder samma sak.', tip: 'Säg en mening med ordet i tanken och byt ut det. Akta dig för ord som bara liknar varandra i stavningen.', seconds: 150 },
  { id: 'vikning', name: 'Pappersvikning', tests: 'Rumsuppfattning', ask: 'Vilken kub blir det när papperet viks ihop?', how: 'Ett utvikt papper viks längs linjerna till en kub, med trycket utåt. Välj den kub som det kan bli. I provet kan det också bli andra former än kuber.', tip: 'Välj en figur med tydlig riktning och se vad den pekar mot. Stryk de kuber där det inte stämmer, i stället för att leta efter den rätta.', seconds: 420 },
  { id: 'talserier', name: 'Talserier', tests: 'Logiskt tänkande', ask: 'Vilka två tal fortsätter serien?', how: 'De två sista talen saknas. Välj paret som passar, i rätt ordning.', tip: 'Skriv stegen mellan talen. Säger de inget, titta på vartannat tal, och sedan på gånger och delat.', seconds: 420 },
  { id: 'antonymer', name: 'Antonymer', tests: 'Ordförståelse', ask: 'Vilket ord är motsatsen?', how: 'Du ser ett ord och väljer det av fem som betyder tvärtom.', tip: 'Fällan är nästan alltid ett ord som betyder samma sak. Läs frågan en gång till innan du svarar.', seconds: 150 },
  { id: 'tarningar', name: 'Tärningar', tests: 'Rumsuppfattning', ask: 'Vilka kan vara samma tärning?', how: 'Tre tärningar visas från olika håll. Varje tärning har sex olika figurer, och du ser tre av dem. Avgör vilka som kan vara en och samma.', tip: 'Leta upp en figur som finns på två tärningar. Vrid den ena i tanken tills figuren ligger lika, och se om grannarna stämmer.', seconds: 480 },
  { id: 'klipp', name: 'Pappersvikning med klipp', tests: 'Logiskt tänkande', ask: 'Hur ser papperet ut när det vecklas ut?', how: 'Ett papper viks ett steg i taget och klipps. Välj hur det ser ut när det har vecklats ut igen.', tip: 'Räkna lagren först. Varje vikning dubblar antalet hål. Vik sedan upp baklänges och spegla hålen i vecket.', seconds: 420 },
];
export const PART = Object.fromEntries(PARTS.map((p) => [p.id, p])) as Record<PartId, Part>;
export const isPart = (x: unknown): x is PartId => typeof x === 'string' && x in PART;

export type Shown =
  | { kind: 'word'; word: string }
  | { kind: 'series'; numbers: number[] }
  | { kind: 'net'; net: Cell[] }
  | { kind: 'dice'; views: Cube[] }
  | { kind: 'cut'; steps: Region[]; cuts: Shape[] };
export type Choice = { text: string; cube?: Cube; sheet?: Shape[] };
export type Task = { part: PartId; shown: Shown; options: Choice[]; answer: number; why: string };

const letter = (i: number) => 'ABCDE'[i]!;
function word(part: 'synonymer' | 'antonymer', w: Word, r: Random): Task {
  const options = shuffle([w.right, ...w.wrong], r);
  return {
    part, shown: { kind: 'word', word: w.word.toUpperCase() }, options: options.map((text) => ({ text })), answer: options.indexOf(w.right),
    why: part === 'synonymer' ? `${cap(w.word)} betyder ungefär detsamma som ${w.right}.` : `Motsatsen till ${w.word} är ${w.right}.`,
  };
}
const cap = (t: string) => t[0]!.toUpperCase() + t.slice(1);

/** `count` tasks of one kind, with the words from easy to hard and none twice. */
export function tasks(part: PartId, count: number, r: Random = Math.random): Task[] {
  if (part === 'synonymer' || part === 'antonymer') {
    const deck = shuffle(WORDS[part], r);
    return [1, 2, 3].flatMap((level) => deck.filter((w) => w.level === level).slice(0, Math.ceil(count / 3)))
      .slice(0, count).map((w) => word(part, w, r));
  }
  return Array.from({ length: count }, () => {
    if (part === 'talserier') {
      const s = series(r);
      const text = (p: [number, number]) => `${p[0]} och ${p[1]}`;
      const options = shuffle([s.pair, ...s.wrong], r);
      return { part, shown: { kind: 'series', numbers: s.shown }, options: options.map((o) => ({ text: text(o) })), answer: options.indexOf(s.pair), why: s.why };
    }
    if (part === 'tarningar') {
      const d = dice(r);
      return { part, shown: { kind: 'dice', views: d.views }, options: DICE_OPTIONS.map((text) => ({ text })), answer: d.answer, why: d.why };
    }
    if (part === 'vikning') {
      const n = net(r);
      return { part, shown: { kind: 'net', net: n.net }, options: n.options.map((cube, i) => ({ text: `Kub ${letter(i)}`, cube })), answer: n.answer, why: n.why };
    }
    const c = cut(r);
    return { part, shown: { kind: 'cut', steps: c.steps, cuts: c.cuts }, options: c.options.map((sheet, i) => ({ text: `Papper ${letter(i)}`, sheet })), answer: c.answer, why: c.why };
  });
}
export const PRACTICE = 10;
/** Tasks in each part of the whole test. The authority does not say how many the real one has. */
export const TIMED = 8;

export const IPROV_SOURCES: Source[] = [
  { title: 'Pliktguiden, Testerna på mönstringen', where: 'Vad provet mäter, och att det kommer först', date: 'Läst 23 december 2026', url: 'https://pliktguiden.pliktverket.se/monstring/sa-gar-monstringen-till/testerna-pa-monstringen' },
  { title: 'Plikt- och prövningsverket, Testa I-provet', where: 'Myndighetens egna övningsuppgifter i samma sex kategorier. Gör dem också', date: '30 april 2026', url: 'https://pliktverket.se/gemensam/testa-i-provet' },
  { title: 'Taktisk, I-prov 2025', where: 'Delprovens ordning och tiden, efter Försvarshögskolans manual', date: '17 juli 2026', url: 'https://www.taktisk.se/2026/07/17/i-prov-2025-det-linjara-provet/' },
];
