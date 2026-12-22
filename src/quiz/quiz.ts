import { RANKS } from '../ranks/ranks.ts';
import { ALPHABETS } from '../signal/alphabets.ts';
import { MORSE } from '../signal/morse.ts';
import { puzzle, type Figure, type Random } from './logic.ts';

export type DeckId = 'sv' | 'nato' | 'morse' | 'grader' | 'logik';
export type Prompt =
  | { kind: 'glyph'; text: string }
  | { kind: 'morse'; code: string }
  | { kind: 'rank'; id: string }
  | { kind: 'series'; numbers: number[] }
  | { kind: 'figures'; figures: Figure[] };
export type Option = { text: string; figure?: Figure; note?: string };
export type Question = { key: string | null; prompt: Prompt; ask: string; options: Option[]; answer: number; why?: string };

export const DECKS: Record<DeckId, { name: string; keys: string[] }> = {
  sv: { name: 'Svenska alfabetet', keys: Object.keys(ALPHABETS.sv.words) },
  nato: { name: 'Natos alfabet', keys: Object.keys(ALPHABETS.nato.words) },
  morse: { name: 'Morse', keys: Object.keys(MORSE).filter((k) => /[A-ZÅÄÖ]/.test(k)) },
  grader: { name: 'Grader', keys: RANKS.map((r) => r.id) },
  logik: { name: 'Logik', keys: [] },
};
export const ROUND = 12;

/** Made-up alternatives with the right first letter. Without them the letter gives the answer away. */
const DECOYS: Record<'sv' | 'nato', Record<string, string>> = {
  sv: {
    A: 'Axel Anders', B: 'Birger Bengt', C: 'Carl Caesar', D: 'Daniel Dag', E: 'Emil Edvard', F: 'Fredrik Folke', G: 'Gunnar Göran',
    H: 'Harald Henrik', I: 'Isak Ingvar', J: 'Jakob Jonas', K: 'Karl Knut', L: 'Lennart Lars', M: 'Magnus Mikael', N: 'Nils Nore',
    O: 'Oskar Otto', P: 'Per Paul', Q: 'Quintus Qvarnström', R: 'Ragnar Robert', S: 'Sven Sixten', T: 'Tomas Ture', U: 'Ulf Uno',
    V: 'Vilgot Valter', W: 'William Werner', X: 'Xander Xenon', Y: 'Yvonne Yrsa', Z: 'Zackarias Zebra', Å: 'Ånge Åsa Åsmund', Ä: 'Ärlan Ägir Ärna',
    Ö: 'Örjan Östergren Örnulf', 0: 'Noll Nollan Zero', 1: 'Etta En Ettan', 2: 'Två Tvåan Tu', 3: 'Tre Trean Tri', 4: 'Fyran Fira Fyr',
    5: 'Fem Femman Femton', 6: 'Sex Sexan Sexta', 7: 'Sjua Sjuan Sjutton', 8: 'Åttan Otta Åttio', 9: 'Nio Nian Nie',
  },
  nato: {
    A: 'Able Apple', B: 'Baker Boston', C: 'Castle Chicago', D: 'Dog Denver', E: 'Easy Edward', F: 'Fox Frank', G: 'George Gamma',
    H: 'Harry How', I: 'Indigo Italy', J: 'Jack Jupiter', K: 'King Kelvin', L: 'London Love', M: 'Mars Metro', N: 'North Nickel',
    O: 'Orange Omega', P: 'Peter Panama', Q: 'Queen Quito', R: 'Roger Robert', S: 'Sugar Sigma', T: 'Tiger Texas', U: 'Uncle Union',
    V: 'Vega Vienna', W: 'William Water', X: 'Xerox Xenon', Y: 'Yellow York', Z: 'Zebra Zero',
  },
};

const shuffle = <T>(list: T[], r: Random): T[] => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};
const build = (q: Omit<Question, 'options' | 'answer'>, right: Option, wrong: Option[], r: Random): Question => {
  const options = shuffle([right, ...wrong.slice(0, 3)], r);
  return { ...q, options, answer: options.indexOf(right) };
};
const alike = (a: string, b: string) => {
  let same = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] === b[i]) same++;
  return same - Math.abs(a.length - b.length) * 0.8;
};

export function question(deck: DeckId, key: string, r: Random): Question {
  const id = `${deck}:${key}`;
  if (deck === 'sv' || deck === 'nato') {
    const other = deck === 'sv' ? 'nato' : 'sv';
    const word = ALPHABETS[deck].words[key]!;
    const foreign = ALPHABETS[other].words[key];
    const decoys: Option[] = DECOYS[deck][key]!.split(' ').map((text) => ({ text }));
    const wrong = foreign && foreign !== word && !/\d/.test(key)
      ? [{ text: foreign, note: other === 'nato' ? `Natos ord för ${key}` : `Svenska ordet för ${key}` }, ...decoys]
      : decoys;
    const what = /\d/.test(key) ? 'Hur säger du siffran på radio?' : `Vad heter bokstaven i ${deck === 'sv' ? 'det svenska bokstaveringsalfabetet' : 'Natos alfabet'}?`;
    return build({ key: id, prompt: { kind: 'glyph', text: key }, ask: what }, { text: word }, wrong, r);
  }
  if (deck === 'morse') {
    const code = MORSE[key]!;
    const near = DECKS.morse.keys
      .filter((k) => k !== key)
      .map((k) => ({ k, score: alike(MORSE[k]!, code) + r() }))
      .sort((a, b) => b.score - a.score);
    return build({ key: id, prompt: { kind: 'morse', code }, ask: 'Vilken bokstav är det?' }, { text: key }, near.map(({ k }) => ({ text: k })), r);
  }
  const at = RANKS.findIndex((x) => x.id === key);
  const near = RANKS.map((x, i) => ({ x, d: Math.abs(i - at) + r() * 1.5 }))
    .filter(({ x }) => x.id !== key)
    .sort((a, b) => a.d - b.d);
  return build({ key: id, prompt: { kind: 'rank', id: key }, ask: 'Vilken grad är det?' }, { text: RANKS[at]!.name }, near.map(({ x }) => ({ text: x.name })), r);
}

function logic(r: Random): Question {
  const p = puzzle(r);
  if (p.kind === 'series')
    return build({ key: null, prompt: { kind: 'series', numbers: p.shown }, ask: 'Vilket tal kommer härnäst?', why: p.why }, { text: String(p.answer) }, p.wrong.map((n) => ({ text: String(n) })), r);
  const option = (figure: Figure, i: number): Option => ({ text: `Figur ${i}`, figure });
  const q = build({ key: null, prompt: { kind: 'figures', figures: p.shown }, ask: 'Vilken figur kommer härnäst?', why: p.why }, option(p.answer, 0), p.wrong.map((f, i) => option(f, i + 1)), r);
  return { ...q, options: q.options.map((o, i) => ({ ...o, text: `Figur ${i + 1}` })) };
}

/** Least known first, with a little chance so that rounds differ. */
export function round(deck: DeckId, known: Record<string, number>, r: Random = Math.random): Question[] {
  if (deck === 'logik') return Array.from({ length: ROUND }, () => logic(r));
  return DECKS[deck].keys
    .map((key) => ({ key, order: (known[`${deck}:${key}`] ?? 0.5) + r() * 1.4 }))
    .sort((a, b) => a.order - b.order)
    .slice(0, ROUND)
    .map(({ key }) => question(deck, key, r));
}
/** An item counts as known after two right answers in a row. */
export const mastered = (deck: DeckId, known: Record<string, number>) =>
  DECKS[deck].keys.filter((k) => (known[`${deck}:${k}`] ?? 0) >= 2).length;

/** Five questions from everything, the least known first, and one that is always new. */
export function daily(known: Record<string, number>, r: Random = Math.random): Question[] {
  const four = (['sv', 'nato', 'morse', 'grader'] as const).map((deck) => round(deck, known, r)[0]!);
  return shuffle([...four, logic(r)], r);
}
