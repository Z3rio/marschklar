import type { Source } from '../signal/alphabets.ts';

export type AtletClass = 'herr' | 'dam';
export type Atlet = { points: number; grade: 1 | 2 | 3 | null };
/** Lower is better. Only whole minutes count, so 47:59 is 47. */
export function atlet(cls: AtletClass, seconds: number, kg: number, chins: number): Atlet {
  const min = Math.floor(seconds / 60);
  const points = cls === 'herr' ? min * 5 - kg - chins * 2 : Math.floor(min * 0.85) * 5 - Math.floor(kg * 2.5) - Math.round(chins * 5.75);
  return { points, grade: points <= 50 ? 1 : points <= 80 ? 2 : points <= 130 ? 3 : null };
}
export const GRADES = { 1: 'Första graden', 2: 'Andra graden', 3: 'Tredje graden' } as const;
export const LIMITS = { 1: 50, 2: 80, 3: 130 } as const;
export const RULES = [
  ['Bänkpress', 'Tyngsta lyftet på högst fem försök. Stången ska stå still på bröstet först. Inget bälte och ingen bänkpresströja.'],
  ['Chins', 'Så många du kan, minst en. Raka armar nere och hakan över stången. Greppet väljer du själv.'],
  ['Löpning 10 km', 'På en uppmätt, lätt kuperad bana.'],
  ['Allt inom 24 timmar', 'I den ordningen: bänkpress, chins, löpning.'],
] as const;
export const ATLET_SOURCES: Source[] = [
  { title: 'Intensivept, Försvarsmakten Atlet', where: 'Regler och poäng. En tränares sida, inte myndighetens', date: '12 oktober 2023', url: 'https://www.intensivept.se/blogg/2023/10/12/frsvarsmakten-atlet-fm-atlet' },
  { title: 'Notung, Mål: guld i FM-Atlet', where: 'Samma regler och poäng', date: 'Läst 22 december 2026', url: 'https://www.notung.se/mal-guld-i-fm-atlet/' },
  { title: 'Försvarsmaktens uniformsbestämmelser 2009, kapitel 9', where: 'Märke för atletofficer, bland utmärkelserna', date: '2009', url: 'https://www.flygvapenfrivilliga.se/media/1304/unibest_2009_9_utmarkelser.pdf' },
];
