import type { Source } from '../signal/alphabets.ts';

/** The bicycle test and the lift, as the authority runs them. Capacity goes from 1 to 9. */
export const FYSIK_SOURCE: Source = {
  title: 'Träningsråd till dig som ska genomföra tester av fysisk förmåga på Plikt- och prövningsverket',
  where: 'Skriften är skriven av forskare tillsammans med myndigheten. Tabellerna på sidorna 4, 8 och 9',
  date: 'Augusti 2023',
  url: 'https://www.diva-portal.org/smash/get/diva2:1797871/FULLTEXT01.pdf',
};

/** Watts per kilo of body weight to the power of 0.64, and the capacity it takes them to. */
const CYCLE: [capacity: number, from: number][] = [[9, 22.5], [8, 20.8], [7, 18.7], [6, 16.8], [5, 14.9], [4, 13.3], [3, 12]];
/** Mean force in newtons. */
export const LIFT: [capacity: number, from: number][] = [[8, 869], [7, 773], [6, 707], [5, 654], [4, 609], [3, 571], [2, 526], [1, 463]];

export const capacity = (watt: number, kg: number) => CYCLE.find(([, from]) => watt / kg ** 0.64 >= from)?.[0] ?? 2;
/** The lowest load that gives a capacity. */
export const wattFor = (level: number, kg: number) => Math.ceil((CYCLE.find(([l]) => l === level)?.[1] ?? 0) * kg ** 0.64);
export const CYCLE_LEVELS = [4, 5, 6, 7, 8, 9];
export const NEED = { cycle: 4, lift: 2 };

export type Habit = 'sallan' | 'ibland' | 'ofta';
/** Where the test begins. The nurse decides on the day, and rarely goes above 150. */
export function startWatt(kg: number, habit: Habit): number {
  const base = kg < 53 ? 75 : kg < 65 ? 100 : kg < 77 ? 125 : 150;
  return Math.min(150, Math.max(75, base + (habit === 'ofta' ? 25 : habit === 'sallan' ? -25 : 0)));
}
export const STEADY = 300;
/** One watt more every 2.4 seconds, after five minutes on the first load. */
export const wattAt = (start: number, seconds: number) => start + Math.max(0, Math.floor((seconds - STEADY) / 2.4));
export const secondsTo = (start: number, watt: number) => (watt <= start ? 0 : STEADY + (watt - start) * 2.4);
