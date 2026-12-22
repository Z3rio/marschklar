import { ATTENTION, SCALES } from '../facts/levels.ts';
import { ASKED, RULE } from '../memory/rules.ts';
import { RANKS } from '../ranks/ranks.ts';
import { ALPHABETS } from '../signal/alphabets.ts';
import { ALARMS } from '../signal/alarms.ts';
import { LISTENING } from '../signal/listening.ts';
import { MORSE } from '../signal/morse.ts';
import { PHRASES } from '../signal/phrases.ts';
import { HAND_SIGNS } from '../signs/hand.ts';
import { BRANCHES, MAP_SIGNS, SIDES, type Symbol } from '../signs/symbols.ts';
import { EYE } from '../tools/target.ts';
import { people, UNITS } from '../units/units.ts';
import { puzzle, type Figure, type Random } from './logic.ts';

export type DeckId = 'sv' | 'nato' | 'morse' | 'grader' | 'tecken' | 'taktiska' | 'larm' | 'uttryck' | 'minne' | 'forband' | 'beredskap' | 'lystring' | 'avstand' | 'logik';
export type Prompt =
  | { kind: 'glyph'; text: string }
  | { kind: 'morse'; code: string }
  | { kind: 'rank'; id: string }
  | { kind: 'hand'; id: string }
  | { kind: 'symbol'; symbol: Symbol }
  | { kind: 'map'; id: string }
  | { kind: 'mark'; mark: string }
  | { kind: 'alarm'; id: string }
  | { kind: 'rule'; id: string; at: number }
  | { kind: 'text'; text: string }
  | { kind: 'series'; numbers: number[] }
  | { kind: 'figures'; figures: Figure[] };
export type Option = { text: string; figure?: Figure; note?: string };
export type Question = { key: string | null; prompt: Prompt; ask: string; options: Option[]; answer: number; why?: string };

/** Scales with four levels to choose between. */
const LEVELS = SCALES.filter((s) => s.levels.length === 4).flatMap((s) => s.levels.map((l) => ({ key: `${s.id}.${l.mark}`, scale: s, level: l })));
const ASKED_ATTENTION = new Set(['Manöver', 'Fältlystring', 'Rast']);

const said = (phrase: string) => phrase[0] + phrase.slice(1).toLowerCase();

export const DECKS: Record<DeckId, { name: string; keys: string[] }> = {
  sv: { name: 'Svenska alfabetet', keys: Object.keys(ALPHABETS.sv.words) },
  nato: { name: 'Natos alfabet', keys: Object.keys(ALPHABETS.nato.words) },
  morse: { name: 'Morse', keys: Object.keys(MORSE).filter((k) => /[A-ZÅÄÖ]/.test(k)) },
  grader: { name: 'Grader', keys: RANKS.map((r) => r.id) },
  tecken: { name: 'Handtecken', keys: HAND_SIGNS.map((x) => x.id) },
  taktiska: { name: 'Taktiska tecken', keys: [...SIDES.map((x) => `s-${x.id}`), ...BRANCHES.map((x) => `b-${x.id}`), ...MAP_SIGNS.map((x) => `k-${x.id}`)] },
  larm: { name: 'Larm och signaler', keys: ALARMS.map((x) => x.id) },
  uttryck: { name: 'Signaleringsuttryck', keys: PHRASES.map(([x]) => x) },
  minne: { name: 'Minnesregler', keys: ASKED.flatMap((x) => x.items.map((_, i) => `${x.id}.${i}`)) },
  forband: { name: 'Truppstorlekar', keys: UNITS.flatMap((u) => [`n-${u.id}`, ...(u.mark ? [`m-${u.id}`] : [])]) },
  beredskap: { name: 'Beredskapsgrader', keys: [...LEVELS.map((x) => x.key), ...LISTENING.map((x) => `passning.${x.id}`)] },
  lystring: { name: 'Lystringsgrader', keys: ATTENTION.filter((x) => ASKED_ATTENTION.has(x.name)).map((x) => x.name) },
  avstand: { name: 'Bedöma avstånd', keys: EYE.map(([x]) => x) },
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
  const others = <T,>(list: readonly T[], not: T, name: (x: T) => string): Option[] =>
    shuffle(list.filter((x) => x !== not && name(x) !== name(not)), r).map((x) => ({ text: name(x) }));
  if (deck === 'tecken') {
    const sign = HAND_SIGNS.find((x) => x.id === key)!;
    // Two from the same group make it harder than four that look nothing alike.
    const near = [...others(HAND_SIGNS.filter((x) => x.group === sign.group || x === sign), sign, (x) => x.name).slice(0, 2), ...others(HAND_SIGNS.filter((x) => x.group !== sign.group || x === sign), sign, (x) => x.name)];
    return build({ key: id, prompt: { kind: 'hand', id: key }, ask: 'Vad betyder tecknet?', why: sign.how }, { text: sign.name }, near, r);
  }
  if (deck === 'taktiska') {
    const [kind, what] = [key[0], key.slice(2)];
    if (kind === 'k') {
      const sign = MAP_SIGNS.find((x) => x.id === what)!;
      return build({ key: id, prompt: { kind: 'map', id: what }, ask: 'Vad betyder tecknet på kartan?' }, { text: sign.name }, others(MAP_SIGNS, sign, (x) => x.name), r);
    }
    if (kind === 's') {
      const side = SIDES.find((x) => x.id === what)!;
      const branch = BRANCHES[Math.floor(r() * BRANCHES.length)]!;
      return build({ key: id, prompt: { kind: 'symbol', symbol: { side: side.id, branch: branch.id, mark: null } }, ask: 'Vems förband är det?', why: `${side.shape}: ${side.name.toLowerCase()}.` }, { text: side.name }, others(SIDES, side, (x) => x.name), r);
    }
    const branch = BRANCHES.find((x) => x.id === what)!;
    return build({ key: id, prompt: { kind: 'symbol', symbol: { side: r() < 0.6 ? 'egen' : 'fiende', branch: branch.id, mark: null } }, ask: 'Vilken sorts förband är det?', why: `${branch.shape}.` }, { text: branch.name }, others(BRANCHES, branch, (x) => x.name), r);
  }
  if (deck === 'larm') {
    const alarm = ALARMS.find((x) => x.id === key)!;
    return build({ key: id, prompt: { kind: 'alarm', id: key }, ask: 'Vilken signal är det?', why: `${alarm.rhythm}. ${alarm.meaning}` }, { text: alarm.name }, others(ALARMS, alarm, (x) => x.name), r);
  }
  if (deck === 'uttryck') {
    const phrase = PHRASES.find(([x]) => x === key)!;
    const near = [...others(PHRASES.filter((x) => x[2] === phrase[2]), phrase, (x) => x[0]).slice(0, 2), ...others(PHRASES.filter((x) => x[2] !== phrase[2] || x === phrase), phrase, (x) => x[0])];
    return build({ key: id, prompt: { kind: 'text', text: phrase[1] }, ask: 'Vad säger du på radion?' }, { text: said(phrase[0]) }, near.map((o) => ({ text: said(o.text) })), r);
  }
  if (deck === 'minne') {
    const [ruleId, n] = key.split('.') as [string, string];
    const rule = RULE[ruleId]!;
    const item = rule.items[Number(n)]!;
    return build({ key: id, prompt: { kind: 'rule', id: ruleId, at: Number(n) }, ask: /\d/.test(item[0]) ? `Vad kommer som nummer ${item[0]}?` : `Vad står ${item[0]} för?` }, { text: item[1] }, others(rule.items, item, (x) => x[1]), r);
  }
  if (deck === 'forband') {
    const unit = UNITS.find((x) => x.id === key.slice(2))!;
    const place = UNITS.indexOf(unit);
    const near = UNITS.filter((x) => x !== unit && x.id !== 'stridspar').sort((a, b) => Math.abs(UNITS.indexOf(a) - place) - Math.abs(UNITS.indexOf(b) - place)).map((x) => ({ text: x.name }));
    return key[0] === 'm'
      ? build({ key: id, prompt: { kind: 'mark', mark: unit.mark! }, ask: 'Hur stort är förbandet?' }, { text: unit.name }, near, r)
      : build({ key: id, prompt: { kind: 'text', text: `${people(unit.people)} personer` }, ask: 'Vad heter ett förband i den storleken?', why: `${unit.made}.` }, { text: unit.name }, near, r);
  }
  if (deck === 'beredskap') {
    if (key.startsWith('passning.')) {
      const alt = LISTENING.find((x) => `passning.${x.id}` === key)!;
      return build({ key: id, prompt: { kind: 'text', text: alt.text }, ask: 'Vilket passningsalternativ är det?' }, { text: alt.name }, others(LISTENING, alt, (x) => x.name), r);
    }
    const { scale, level } = LEVELS.find((x) => x.key === key)!;
    return build({ key: id, prompt: { kind: 'text', text: level.text }, ask: `Vilken ${scale.name.toLowerCase()} är det?` }, { text: level.name }, others(scale.levels, level, (x) => x.name), r);
  }
  if (deck === 'lystring') {
    const level = ATTENTION.find((x) => x.name === key)!;
    return build({ key: id, prompt: { kind: 'text', text: level.text }, ask: 'Vilken lystringsgrad gäller?' }, { text: level.name }, others(ATTENTION, level, (x) => x.name), r);
  }
  if (deck === 'avstand') {
    const [when, side] = EYE.find(([x]) => x === key)!;
    const options = [{ text: 'För kort' }, { text: 'För långt' }];
    return { key: id, prompt: { kind: 'text', text: when }, ask: 'Åt vilket håll bedömer du oftast fel?', options, answer: side === 'För kort' ? 0 : 1, why: side === 'För kort' ? 'Målet är längre bort än du tror.' : 'Målet är närmare än du tror.' };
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

/** Decks that remember what you know, in the order they are shown. */
export const REMEMBERED = (Object.keys(DECKS) as DeckId[]).filter((d) => d !== 'logik');

/** A round across every subject, one question from each until it is full. */
export function mixedRound(known: Record<string, number>, r: Random = Math.random): Question[] {
  return shuffle(REMEMBERED, r).slice(0, ROUND).map((deck) => round(deck, known, r)[0]!);
}
/** Five questions: four from different subjects, the least known first, and a puzzle that is always new. */
export function daily(known: Record<string, number>, r: Random = Math.random): Question[] {
  const share = (d: DeckId) => mastered(d, known) / DECKS[d].keys.length;
  const four = REMEMBERED.map((deck) => ({ deck, order: share(deck) + r() * 0.8 })).sort((a, b) => a.order - b.order).slice(0, 4);
  return shuffle([...four.map(({ deck }) => round(deck, known, r)[0]!), logic(r)], r);
}
