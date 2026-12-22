import type { Source } from '../signal/alphabets.ts';

export type TestId = 'lopning10' | 'marklyft' | 'rygg' | 'step' | 'dips' | 'chins' | 'armhavningar' | 'plankan' | 'lopning3' | 'situps' | 'ryggres' | 'simning';
export type Test = {
  id: TestId;
  name: string;
  /** How a value is written and entered. */
  unit: 'tid' | 'antal' | 'sekunder' | 'meter';
  lowerIsBetter?: boolean;
  start: number;
  step: number;
  how: string;
};

export const TESTS: Record<TestId, Test> = {
  lopning10: { id: 'lopning10', name: '10 km', unit: 'tid', lowerIsBetter: true, start: 3300, step: 10, how: 'Spring 10 km så fort du kan i jämnt tempo. Mät sträckan på en karta eller en löparbana.' },
  lopning3: { id: 'lopning3', name: '3 km', unit: 'tid', lowerIsBetter: true, start: 960, step: 5, how: 'Spring 3 km så fort du kan i jämnt tempo. Det är sju och ett halvt varv på en löparbana.' },
  marklyft: { id: 'marklyft', name: 'Marklyft', unit: 'antal', start: 8, step: 1, how: 'Så många lyft du klarar på 60 sekunder med testvikten. Avbryt när du inte längre kan hålla ryggen rak.' },
  rygg: { id: 'rygg', name: 'Statisk rygg', unit: 'sekunder', start: 45, step: 1, how: 'Håll överkroppen rak och vågrät utan stöd. Klockan stannar när du sjunker.' },
  step: { id: 'step', name: 'Steptest', unit: 'antal', start: 40, step: 1, how: 'Kliv upp på en låda med packning. Räkna kliven på varje ben och skriv det lägsta.' },
  dips: { id: 'dips', name: 'Dips', unit: 'antal', start: 5, step: 1, how: 'Raka armar uppe, ner tills överarmen är vågrät. Räkna bara hela.' },
  chins: { id: 'chins', name: 'Chins', unit: 'antal', start: 2, step: 1, how: 'Från raka armar tills hakan är över stången. Räkna bara hela.' },
  armhavningar: { id: 'armhavningar', name: 'Armhävningar', unit: 'antal', start: 10, step: 1, how: 'Rak kropp, bröstet nästan i golvet. Räkna bara hela.' },
  plankan: { id: 'plankan', name: 'Plankan', unit: 'sekunder', start: 45, step: 1, how: 'Underarmar i golvet och rak kropp. Klockan stannar när höften sjunker.' },
  situps: { id: 'situps', name: 'Situps', unit: 'antal', start: 20, step: 1, how: 'Böjda knän, ungefär rät vinkel. Håll jämn takt och räkna bara hela.' },
  ryggres: { id: 'ryggres', name: 'Ryggresningar', unit: 'antal', start: 20, step: 1, how: 'Ligg på mage med tårna i golvet och lyft överkroppen i jämn takt.' },
  simning: { id: 'simning', name: 'Simning', unit: 'meter', start: 200, step: 25, how: 'Så långt du kan utan att vila. Öva aldrig ensam i vatten, och hyperventilera aldrig: du kan bli medvetslös och drunkna.' },
};

/** `whose` says who the level applies to, and is always shown beside it. */
export type Target = { test: TestId; value: number | null; detail?: string; whose?: string };
export type GoalId = 'monstring' | 'jagare' | 'amfibie' | 'rojdyk';
/** The label says what the numbers are: a requirement, a level for employed soldiers, or our own suggestion. */
export type Goal = { id: GoalId; name: string; toward: string; about: string; label: string; targets: Target[]; sources: Source[] };

const JAGARTEST: Source = {
  title: 'Pliktverket, Utbildningar med särskilda krav',
  where: 'Jägartestet vid mönstring: 75 kliv per ben med 20 kg',
  date: 'Läst 22 december 2026',
  url: 'https://pliktguiden.pliktverket.se/monstring/sa-gar-monstringen-till/utbildningar-med-sarskilda-krav',
};

export const GOALS: Record<GoalId, Goal> = {
  monstring: {
    id: 'monstring', name: 'Mönstring', toward: 'Mot mönstring', about: 'Grundform för alla befattningar',
    label: 'Våra mätpunkter. Det finns inga publicerade gränser för värnpliktiga.',
    targets: (['lopning3', 'armhavningar', 'plankan'] as const).map((test) => ({ test, value: null })),
    sources: [],
  },
  jagare: {
    id: 'jagare', name: 'Jägarsoldat', toward: 'Mot jägarsoldat', about: 'Lång löpning, tung packning',
    label: 'Kravnivå 4 för anställda vid K3. Ingen garanti, och inte ett krav för värnpliktiga.',
    targets: [
      { test: 'lopning10', value: 2880, whose: 'Anställda, K3' },
      { test: 'marklyft', value: 15, detail: '80 kg', whose: 'Anställda, K3' },
      { test: 'rygg', value: 90, whose: 'Anställda, K3' },
      { test: 'step', value: 75, detail: '20 kg', whose: 'Anställda, K3' },
      { test: 'dips', value: 10, whose: 'Anställda, K3' },
      { test: 'chins', value: 5, whose: 'Anställda, K3' },
    ],
    sources: [
      {
        title: 'Försvarsmakten, K3 söker tidvis tjänstgörande jägarsoldater',
        where: 'Kravnivå 4',
        date: '16 december 2026',
        url: 'https://www.forsvarsmakten.se/varnplikt-och-karriar/jobba-i-forsvarsmakten/lediga-jobb/51511/k3-soker-tidvis-tjanstgorande-jagarsoldater-t/',
      },
      JAGARTEST,
    ],
  },
  amfibie: {
    id: 'amfibie', name: 'Amfibiesoldat', toward: 'Mot amfibiesoldat', about: 'Vattenvana, styrka och löpning',
    label: 'Simning 400 m gäller anställda vid Amf 4. Steptestet är från jägartestet, som gäller mer krävande utbildningar. Resten är våra mätpunkter.',
    targets: [
      { test: 'simning', value: 400, whose: 'Anställda, Amf 4' },
      { test: 'step', value: 75, detail: '20 kg', whose: 'Jägartestet' },
      { test: 'lopning3', value: null },
      { test: 'armhavningar', value: null },
      { test: 'chins', value: null },
    ],
    sources: [
      {
        title: 'Försvarsmakten, Amfibiesoldater till 5. amfibiebataljonen',
        where: 'Kravet på simkunnighet',
        date: '11 december 2026',
        url: 'https://www.forsvarsmakten.se/varnplikt-och-karriar/jobba-i-forsvarsmakten/lediga-jobb/51379/amfibiesoldater-till-5-amfibiebataljonen-amfi/',
      },
      JAGARTEST,
    ],
  },
  rojdyk: {
    id: 'rojdyk', name: 'Röjdykare', toward: 'Mot röjdykare', about: 'Allround, med mycket vatten',
    label: 'Krav vid utökad mönstring. Fler prov ingår, bland annat i vatten och tryckkammare.',
    targets: [
      { test: 'lopning3', value: 825, whose: 'Utökad mönstring' },
      { test: 'simning', value: 400, whose: 'Utökad mönstring' },
      { test: 'step', value: 75, detail: '20 kg', whose: 'Utökad mönstring' },
      { test: 'chins', value: 5, whose: 'Utökad mönstring' },
      { test: 'dips', value: 8, whose: 'Utökad mönstring' },
      { test: 'armhavningar', value: 35, whose: 'Utökad mönstring' },
      { test: 'situps', value: 40, whose: 'Utökad mönstring' },
      { test: 'ryggres', value: 40, whose: 'Utökad mönstring' },
    ],
    sources: [
      {
        title: 'Försvarsmakten, Utökad mönstring: fysiska krav inför röjdykarutbildningen',
        where: 'Sida 1 till 3. Råd: sikta på en bra bit under 13:00 på 3 km',
        date: '20 november 2025',
        url: 'https://www.forsvarsmakten.se/globalassets/03-varnplikt-och-karriar/info-utokad-monstring-infor-rojdykarutbildning2.pdf',
      },
    ],
  },
};

export const reached = (test: Test, value: number, target: number) => (test.lowerIsBetter ? value <= target : value >= target);
