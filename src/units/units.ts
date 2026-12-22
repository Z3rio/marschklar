import { AUDIT_SOURCE, from, SIZES_SOURCE } from '../facts/sources.ts';

/** `mark` is the size sign above a unit symbol: a string of o, I and X, or ? */
export type Unit = { id: string; name: string; mark: string | null; people: [number, number]; made: string; lead: string };
export const UNITS: Unit[] = [
  { id: 'stridspar', name: 'Stridspar', mark: null, people: [2, 2], made: 'Två soldater som skyddar varandra', lead: 'Den minsta enheten' },
  { id: 'grupp', name: 'Grupp', mark: 'o', people: [5, 10], made: 'Ett par omgångar eller stridspar', lead: 'Leds av gruppchefen' },
  { id: 'pluton', name: 'Pluton', mark: 'ooo', people: [30, 40], made: 'Några grupper', lead: 'Leds av plutonchefen' },
  { id: 'kompani', name: 'Kompani', mark: 'I', people: [150, 200], made: 'Några plutoner', lead: 'Leds av kompanichefen' },
  { id: 'bataljon', name: 'Bataljon', mark: 'II', people: [300, 1200], made: '2–6 kompanier', lead: 'Leds av bataljonschefen' },
  { id: 'brigad', name: 'Brigad', mark: 'X', people: [3000, 5000], made: '3–8 bataljoner', lead: 'Leds av brigadchefen' },
  { id: 'division', name: 'Division', mark: 'XX', people: [10000, 25000], made: '2–8 brigader', lead: 'Leds av divisionschefen' },
  { id: 'kar', name: 'Kår', mark: 'XXX', people: [20000, 60000], made: 'Minst två divisioner', lead: 'Leds av kårchefen' },
];
export const UNIT_SOURCES = [SIZES_SOURCE, AUDIT_SOURCE, from('svsold', 'Sidan 46, om stridsparet'), from('soldf', 'Sidan 458, storlekstecknen till och med division')];

const thousands = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
export const people = ([a, b]: [number, number]) => (a === b ? thousands(a) : `${thousands(a)}–${thousands(b)}`);
/** One dot stands for more people the larger the unit, so that the dots can be counted. */
export function dots([a, b]: [number, number]): { each: number; sure: number; extra: number } {
  const each = [1, 10, 100, 1000].find((n) => b / n <= 60)!;
  return { each, sure: Math.round(a / each), extra: Math.round((b - a) / each) };
}
