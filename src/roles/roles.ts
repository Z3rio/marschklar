import type { Source } from '../signal/alphabets.ts';
import { GUIDE, READ, ROWS } from './data.ts';

export type Level = 'soldat' | 'grupp' | 'pluton';
export type Guide = {
  slug: string; name: string; day: string; url: string;
  /** Försvarsmakten's own marks from one to five: physical, technical, theoretical and mental demands. */
  ratings: [number, number, number, number];
  licence: boolean; fur: boolean; tests: string[];
};
export type Role = {
  code: string; name: string; branches: string; places: string[]; units: string[];
  months: number[]; seats: number; start: string; extended: boolean; level: Level; guide: Guide | null;
};

const STEP = 'Jägartestet: 75 uppstigningar per ben på en 40 cm hög bräda, med 20 kg på ryggen';
/** The extra tests Försvarsmakten names for a role, in our words. Only what the archived page says. */
const TESTS: Record<string, string[]> = {
  jagarsoldat: [STEP, 'Rygghäng i 60 sekunder', 'Marklyft 80 kg, fem gånger', 'Tre chins', '3 km löpning på 14 minuter', '200 m klädsim och livräddning', 'Firning'],
  flygbasjagare: [STEP, '3 km löpning på 14 minuter', '200 m klädsim och livräddning', 'Firning', 'Samtal med befäl och fysioterapeut'],
  rojdykare: ['Du ska kunna simma 400 m', STEP, '35 armhävningar', '40 ryggresningar', 'Fem chins', '3 km löpning på 13:45', 'Hopp från fem meter', 'Fyra testdagar i Karlskrona, med läkarundersökning'],
  stridsbatsforare: ['Intervju med psykolog', 'Intervju med befäl', 'Ett prov i simultankapacitet, kallat ATS'],
  cybersoldat: ['Utökad mönstring med tester vid Ledningsregementet i Enköping'],
  forhorssoldat: ['Tre prov i språk du inte kan', '250 glosor på ett främmande språk att lära in på en vecka', 'Ett prov i synonymer'],
  'kock-ubat': ['Ungefär en vecka med tester i Karlskrona', 'Läkarundersökning för dykande personal', 'Fri uppstigning', 'Intervju', 'Fysiska moment på land och i vatten'],
};
const LEVELS: [RegExp, Level][] = [[/pluton|tropp|transportledning/i, 'pluton'], [/grupp|befäl|chef|ledare/i, 'grupp']];
export const LEVEL_NAMES: Record<Level, string> = { soldat: 'Soldat', grupp: 'Gruppbefäl', pluton: 'Plutonsbefäl' };
export const BRANCHES = { A: 'Armén', M: 'Marinen', F: 'Flygvapnet', R: 'Räddningstjänst' } as const;

const guides: Guide[] = GUIDE.map(([slug, name, day, url, ratings, flags]) => ({ slug, name, day, url, ratings, licence: flags.includes('k'), fur: flags.includes('p'), tests: TESTS[slug] ?? [] }));
export const ROLES: Role[] = ROWS.map(([code, name, branches, places, units, months, seats, start, extended, guide]) => ({
  code, name, branches, places, units, months, seats, start, extended: extended === 1,
  level: LEVELS.find(([m]) => m.test(name))?.[1] ?? 'soldat',
  guide: guides[guide] ?? null,
}));
export const roleOf = (code: string | undefined) => ROLES.find((r) => r.code === code) ?? null;

export const branchesOf = (r: Role) => [...r.branches].map((b) => BRANCHES[b as keyof typeof BRANCHES]).join(', ');
export const lengthOf = (r: Role) => (!r.months.length ? '' : r.months[0] === r.months[1] ? `${r.months[0]} månader` : `${r.months[0]}–${r.months[1]} månader`);
/** Something more than the ordinary day of mönstring is needed. */
export const hasMore = (r: Role) => r.extended || !!r.guide?.tests.length;

const fold = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const HAY = new Map(ROLES.map((r) => [r.code, fold([r.name, r.code, ...r.places, ...r.units, r.guide?.name ?? ''].join(' '))]));
/** Every word typed must be found in the name, a place, a unit or the code. */
export function find(text: string, branch: 'alla' | 'A' | 'M' | 'F', level: 'alla' | Level): Role[] {
  const words = fold(text).split(/\s+/).filter(Boolean);
  return ROLES.filter((r) => (branch === 'alla' || r.branches.includes(branch)) && (level === 'alla' || r.level === level) && words.every((w) => HAY.get(r.code)!.includes(w)));
}

/** Roles you apply for after basic training. They are not in the register, but many aim for them from the start. */
export const AFTER: { name: string; where: string; needs: string[]; source: Source }[] = [
  {
    name: 'Fallskärmsjägare', where: 'Karlsborg, 12 månader',
    needs: ['Genomförd grundutbildning', 'B-körkort', 'Syn: minst 0,8 på ett öga och 1,0 med båda', '3 km löpning på 13:45', 'Jägartestet med 20 kg', 'Rygghäng i 90 sekunder', 'Marklyft 80 kg, fem gånger', 'Tre chins och tio dips', '200 m klädsim, hopp från tre meter och simning under vatten'],
    source: { title: 'Försvarsmakten, Befattningsguiden: Fallskärmsjägare', where: 'Behörighetskrav och särskilda krav. Arkiverad kopia', date: '16 november 2025', url: 'https://web.archive.org/web/20251116151858/https://jobb.forsvarsmakten.se/sv/utbildning/befattningsguiden/gu-befattningar/fallskarmsjagare/' },
  },
  {
    name: 'Kustjägare och attackdykare', where: 'Berga, 12 månader',
    needs: ['Minst nio månaders grundutbildning med godkända betyg', 'Godkänt i svenska 1, samhällskunskap 1, engelska 5 och matematik 1', 'Syn: 1,0 med båda ögonen och 0,7 på vart öga', 'Normal hörsel och fullgott färgseende', 'Inga allvarliga allergier', 'Godkända tester för kustjägare'],
    source: { title: 'Försvarsmakten, Befattningsguiden: Kustjägare', where: 'Behörighetskrav. Arkiverad kopia', date: '23 januari 2026', url: 'https://web.archive.org/web/20260123083621/https://jobb.forsvarsmakten.se/sv/utbildning/befattningsguiden/gu-befattningar/kustjagare/' },
  },
  {
    name: 'Amfibiedykare', where: 'Berga, 12 månader',
    needs: ['Armhävningar: minst 8', 'Situps: minst 10', 'Upphopp: minst 30 cm', 'Rygghäng: minst 60 sekunder', 'Räckhäng: minst 15 sekunder', '3 km löpning på 14:15', '200 m simning, klädsim och livräddning', 'Läkarundersökning och provtryckning'],
    source: { title: 'Försvarsmakten, Befattningsguiden: Amfibiedykare', where: 'Särskilda krav. Arkiverad kopia', date: '23 januari 2026', url: 'https://web.archive.org/web/20260123085814/https://jobb.forsvarsmakten.se/sv/utbildning/befattningsguiden/gu-befattningar/amfibiedykare/' },
  },
];

export const REGISTER: Source = {
  title: 'Plikt- och prövningsverket, Utbildningsregistret',
  where: 'Befattning, ort, förband, längd, platser och start. Gäller mönstring maj 2026 till april 2027',
  date: `Läst ${Number(READ.slice(8))} december ${READ.slice(0, 4)}`,
  url: 'https://pliktguiden.pliktverket.se/utbildning/utbildningsregistret',
};
export const registerUrl = (r: Role) => `${REGISTER.url}?education=${r.code.toLowerCase()}`;
export const CHOICE: Source = {
  title: 'Plikt- och prövningsverket, Årsredovisning 2025',
  where: 'Sida 22, om hur platserna fördelas',
  date: '2026',
  url: 'https://pliktverket.se/download/18.f4d6fbf19c47959a1510da8/1771845909585/Plikt-%20och%20pr%C3%B6vningsverkets%20%C3%A5rsredovisning%20f%C3%B6r%202025.pdf',
};
