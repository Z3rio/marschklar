import { from } from './sources.ts';
import type { Source } from '../signal/alphabets.ts';

/** Scales with the highest level first. */
export type Level = { mark: string; name: string; text: string };
export type Scale = { id: string; name: string; about: string; levels: Level[]; source: Source };

export const SCALES: Scale[] = [
  {
    id: 'land', name: 'Hela landet', about: 'Vem som beslutar, och vad det betyder för dig. Regeringens två steg kallas tillsammans höjd beredskap.',
    levels: [
      { mark: '1', name: 'Högsta beredskap', text: 'Regeringen beslutar. Allmän mobilisering: är du krigsplacerad inställer du dig snarast. Alla besked om att mobiliseringen eller motståndet ska upphöra är falska' },
      { mark: '2', name: 'Skärpt beredskap', text: 'Regeringen beslutar. Kan gälla en del av landet eller en viss verksamhet. Värnpliktiga kan kallas in' },
      { mark: '3', name: 'Givakt', text: 'Överbefälhavaren beslutar, före regeringens beslut. Hemvärnet kallas in till hemvärnsberedskap' },
    ],
    source: from('svsold', 'Sidorna 165–166'),
  },
  {
    id: 'strid', name: 'Stridsberedskap', about: 'Hur stor del av förbandet som kan strida genast. Efter kolon står hur många minuter resten har på sig.',
    levels: [
      { mark: '1', name: 'Stridsberedskap 1', text: 'Hela förbandet är stridsberett' },
      { mark: '2', name: 'Stridsberedskap 2', text: 'Halva förbandet är stridsberett, med chefen eller ställföreträdaren' },
      { mark: '3', name: 'Stridsberedskap 3', text: 'Bevakningen och de viktigaste vapnen är bemannade' },
      { mark: '4', name: 'Stridsberedskap 4', text: 'Bara bevakningen är stridsberedd' },
    ],
    source: from('hv1', 'Sidan 63'),
  },
  {
    id: 'marsch', name: 'Marschberedskap', about: 'Hur snabbt ni kan ge er av.',
    levels: [
      { mark: '0', name: 'Marschfärdiga', text: 'Allt är packat och lastat, och förarna sitter i fordonen. Ni kan gå genast' },
      { mark: '30', name: '30 minuters marschberedskap', text: 'Ni ska kunna gå senast 30 minuter efter order. Tiden kan vara en annan' },
    ],
    source: from('hv1', 'Sidan 64'),
  },
  {
    id: 'stab', name: 'Stabsberedskap', about: 'Hur stor del av staben som arbetar.',
    levels: [
      { mark: 'H', name: 'Högsta', text: 'Hela staben arbetar. Enstaka får vila' },
      { mark: 'N', name: 'Normal', text: 'Arbete i full omfattning. Ungefär en tredjedel vilar' },
      { mark: 'L', name: 'Låg', text: 'Ett vaktbefäl i varje viktig sektion följer läget' },
      { mark: 'LÄ', name: 'Lägsta', text: 'Ett enda vaktbefäl följer läget åt hela staben' },
    ],
    source: from('stab', 'Sidan 34, tabell 8'),
  },
  {
    id: 'hot', name: 'Hotnivå ombord', about: 'Färger som används på fartyg.',
    levels: [
      { mark: 'R', name: 'Red', text: 'Attack är på väg eller har börjat' },
      { mark: 'Y', name: 'Yellow', text: 'Attack är sannolik' },
      { mark: 'W', name: 'White', text: 'Attack väntas inte utan förvarning' },
    ],
    source: from('stab', 'Sidan 36, tabell 11'),
  },
];

/** From most to least attentive. */
export const ATTENTION: Level[] = [
  { mark: '1', name: 'Giv akt', text: 'Används i sluten ordning, och intas när du stannar och hälsar' },
  { mark: '2', name: 'Lystring', text: 'Står näst överst på skalan. Boken beskriver den inte närmare' },
  { mark: '3', name: 'Manöver', text: 'Helt uppmärksam, inget prat utom i tjänsten. Du väljer plats och ställning efter terrängen. Gäller alltid för post' },
  { mark: '4', name: 'Lediga', text: 'Används i sluten ordning, när Giv akt inte krävs' },
  { mark: '5', name: 'Fältlystring', text: 'Uppmärksam på det tjänsten kräver. Du får äta, dricka och prata om läget tillåter. Vanligast under marsch' },
  { mark: '6', name: 'Rast', text: 'Vila. Du får gå högst 50 meter bort, och in i hus eller fordon bara med chefens tillstånd' },
];
export const ATTENTION_SOURCE = from('soldf', 'Sidorna 435–437');

export const COMBAT_AREAS: [id: string, name: string, text: string][] = [
  ['rorlighet', 'Rörlighet', 'Fordon, mörker, framkomlighet och navigation'],
  ['verkan', 'Verkan', 'Vapen, ammunition och sensorer'],
  ['ledning', 'Ledning', 'Kan ni leda och har ni samband?'],
  ['underrattelse', 'Underrättelser', 'Kan ni skaffa och bearbeta uppgifter?'],
  ['uthallighet', 'Uthållighet', 'Sömn, mat, vatten, sjukvård och materiel'],
  ['skydd', 'Skydd', 'Skydd mot eld, CBRN och upptäckt'],
];
export const COMBAT_LEVELS = [
  { id: 'gron', name: 'Grön', text: 'Uppgiften kan lösas utan begränsningar.' },
  { id: 'gul', name: 'Gul', text: 'Uppgiften kan lösas, men med begränsning. Säg när det beräknas bli bättre.' },
  { id: 'rod', name: 'Röd', text: 'Uppgiften kan inte lösas. Säg när det beräknas ändras.' },
] as const;
export const COMBAT_SOURCES = [from('stab', 'Sidan 126'), from('soldf', 'Sidan 384')];
