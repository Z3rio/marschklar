import { from } from '../facts/sources.ts';
import type { Pulse } from './morse.ts';

export type Alarm = { id: string; name: string; rhythm: string; meaning: string; pulses: Pulse[]; civil?: boolean };
const every = (n: number, on: number, off: number): Pulse[] =>
  Array.from({ length: n }, () => [{ on: true, seconds: on }, { on: false, seconds: off }]).flat().slice(0, -1);
const keyed = (s: string): Pulse[] => [...s].flatMap((m, i) => [...(i ? [{ on: false, seconds: 0.35 }] : []), { on: true, seconds: m === '-' ? 1.3 : 0.45 }]);

/** The lengths of the field signals are ours: the book draws the rhythm but gives seconds only for the two sirens. */
export const ALARMS: Alarm[] = [
  { id: 'larm', name: 'Larm', rhythm: 'Ganska långa stötar', meaning: 'Förbandet larmas. Ges på order, eller av post enligt postinstruktionen.', pulses: every(7, 1.3, 0.35) },
  { id: 'flyg', name: 'Flyglarm', rhythm: 'Korta stötar', meaning: 'Hot från luften. Gå genast till ett skyddsrum, eller till en källare eller tunnel.', pulses: every(14, 0.5, 0.4) },
  { id: 'gas', name: 'Gaslarm', rhythm: 'Mycket korta och täta stötar', meaning: 'Kemiskt stridsmedel. Upptäcker du det larmar du utan order, eller ropar ”Gas!”. Förbandschefen bestämmer hur larmet ges, så det här är ett exempel.', pulses: every(34, 0.14, 0.16) },
  { id: 'over', name: 'Faran över', rhythm: 'En lång ton utan avbrott', meaning: 'Ges oftast på order av kompanichefen.', pulses: [{ on: true, seconds: 10 }] },
  { id: 'skepp', name: 'Klart skepp', rhythm: 'Två långa, två korta, två långa, två korta', meaning: 'Högsta stridsberedskap ombord på örlogsfartyg.', pulses: keyed('--..--..') },
  { id: 'vma', name: 'Viktigt meddelande', rhythm: '7 sekunder ljud, 14 sekunder tyst', meaning: 'Gå in, stäng fönster, dörrar och ventilation och lyssna på Sveriges Radio P4. Ges i minst två minuter.', pulses: every(3, 7, 14), civil: true },
  { id: 'beredskap', name: 'Beredskapslarm', rhythm: '30 sekunder ljud, 15 sekunder tyst', meaning: 'Krigsfara eller krig. Gå in och lyssna på P4. Är du krigsplacerad inställer du dig enligt din order.', pulses: every(2, 30, 15), civil: true },
];
export const ALARM_SOURCES = [from('soldf', 'Sidan 440'), from('svsold', 'Sidorna 29 och 183')];
