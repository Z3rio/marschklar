import type { Source } from '../signal/alphabets.ts';

export type Mark = 'bar' | 'chevron' | 'button' | 'star' | 'crown' | 'kadett' | 'general' | 'wreath';
/** `marks` go from the bottom of the slide and up. */
export type Rank = { id: string; name: string; short: string; navy?: string; group: RankGroup; code: string; marks: [Mark, number][] };
export const RANK_GROUPS = ['Meniga', 'Gruppbefäl', 'Kadett', 'Specialistofficerare', 'Officerare', 'Generalspersoner'] as const;
export type RankGroup = (typeof RANK_GROUPS)[number];

const r = (id: string, name: string, short: string, group: RankGroup, code: string, marks: [Mark, number][], navy?: string): Rank => ({ id, name, short, group, code, marks, navy });

export const RANKS: Rank[] = [
  r('men', 'Menig', 'Men', 'Meniga', 'OR 1', []),
  r('men1', 'Menig 1', 'Men 1', 'Meniga', 'OR 2', [['bar', 1]]),
  r('men2', 'Menig 2', 'Men 2', 'Meniga', 'OR 2', [['bar', 2]]),
  r('men3', 'Menig 3', 'Men 3', 'Meniga', 'OR 2', [['bar', 3]]),
  r('men4', 'Menig 4', 'Men 4', 'Meniga', 'OR 2', [['bar', 4]]),
  r('vkrp', 'Vicekorpral', 'Vkrp', 'Meniga', 'OR 3', [['chevron', 1]]),
  r('krp', 'Korpral', 'Krp', 'Gruppbefäl', 'OR 4', [['chevron', 2]]),
  r('fu', 'Furir', 'Fu', 'Gruppbefäl', 'OR 5', [['chevron', 3]]),
  r('ofu', 'Överfurir', 'Öfu', 'Gruppbefäl', 'OR 5', [['chevron', 4]]),
  r('kd', 'Kadett', 'Kd', 'Kadett', 'OR 5', [['kadett', 1]]),
  r('serg', 'Sergeant', 'Serg', 'Specialistofficerare', 'SO 6', [['button', 1]]),
  r('oserg', 'Översergeant', 'Öserg', 'Specialistofficerare', 'SO 6', [['button', 2]]),
  r('fj', 'Fanjunkare', 'Fj', 'Specialistofficerare', 'SO 7', [['button', 3]]),
  r('ofj', 'Överfanjunkare', 'Öfj', 'Specialistofficerare', 'SO 7', [['wreath', 1], ['button', 3]]),
  r('fv', 'Förvaltare', 'Fv', 'Specialistofficerare', 'SO 8', [['button', 1], ['crown', 1]]),
  r('regfv', 'Regementsförvaltare', 'Regfv', 'Specialistofficerare', 'SO 9', [['button', 2], ['crown', 1]], 'Flottiljförvaltare'),
  r('fk', 'Fänrik', 'Fk', 'Officerare', 'OF 1', [['star', 1]]),
  r('lt', 'Löjtnant', 'Lt', 'Officerare', 'OF 1', [['star', 2]]),
  r('kn', 'Kapten', 'Kn', 'Officerare', 'OF 2', [['star', 3]]),
  r('mj', 'Major', 'Mj', 'Officerare', 'OF 3', [['star', 1], ['crown', 1]], 'Örlogskapten'),
  r('ovlt', 'Överstelöjtnant', 'Övlt', 'Officerare', 'OF 4', [['star', 2], ['crown', 1]], 'Kommendörkapten'),
  r('ov', 'Överste', 'Öv', 'Officerare', 'OF 5', [['star', 3], ['crown', 1]], 'Kommendör'),
  r('bgen', 'Brigadgeneral', 'Bgen', 'Generalspersoner', 'OF 6', [['general', 1]], 'Flottiljamiral'),
  r('genmj', 'Generalmajor', 'Genmj', 'Generalspersoner', 'OF 7', [['general', 2]], 'Konteramiral'),
  r('genlt', 'Generallöjtnant', 'Genlt', 'Generalspersoner', 'OF 8', [['general', 3]], 'Viceamiral'),
  r('gen', 'General', 'Gen', 'Generalspersoner', 'OF 9', [['general', 4]], 'Amiral'),
];
const WORD: Record<Mark, [string, string]> = {
  bar: ['streck', 'streck'], chevron: ['vinkel', 'vinklar'], button: ['stjärnknapp', 'stjärnknappar'], star: ['stjärna', 'stjärnor'],
  crown: ['krona', 'kronor'], kadett: ['krona', 'kronor'], general: ['svart stjärna', 'svarta stjärnor'], wreath: ['krans', 'kransar'],
};
export const describe = (rank: Rank) =>
  rank.marks.length ? [...rank.marks].reverse().map(([m, n]) => `${n} ${WORD[m][n > 1 ? 1 : 0]}`).join(', ') : 'Inga märken';

export const RANK_SOURCE: Source = {
  title: 'Försvarsmaktens gradbeteckningar (AFF GRADBETECKN)',
  where: 'Raden Fältuniform. Egna, förenklade teckningar. Förkortningar enligt FFS 2022:4',
  date: '2024',
  url: 'https://www.forsvarsmakten.se/om-forsvarsmakten/myndighetsinformation/militara-grader/',
};
const COUNT = ['', 'en', 'två', 'tre', 'fyra'];
const low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
/** Two short sentences: what is on it, and where it stands among the others. */
export function tell(rank: Rank): string {
  const i = RANKS.indexOf(rank);
  const marks = [...rank.marks].reverse().map(([m, n]) => `${n === 1 && m === 'bar' ? 'ett' : COUNT[n]} ${WORD[m][n > 1 ? 1 : 0]}`);
  const look = marks.length ? marks.join(' och ') : 'inga märken';
  const [before, after] = [RANKS[i - 1], RANKS[i + 1]];
  const place = before && after ? `Kommer efter ${low(before.name)} och före ${low(after.name)}.` : after ? 'Här börjar alla.' : 'Högre än så blir det inte.';
  return `${look.charAt(0).toUpperCase()}${look.slice(1)}. ${place}`;
}
