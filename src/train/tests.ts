import type { Source } from '../signal/alphabets.ts';
import { BOGDAN } from './programmes.ts';

export type TestId = 'lopning10' | 'marklyft' | 'rygg' | 'step' | 'dips' | 'chins' | 'armhavningar' | 'plankan' | 'lopning3' | 'situps' | 'ryggres' | 'simning' | 'lopning2' | 'bogdan' | 'cykel';
export type Test = {
  id: TestId;
  name: string;
  /** How a value is written and entered. */
  unit: 'tid' | 'antal' | 'sekunder' | 'meter' | 'watt';
  lowerIsBetter?: boolean;
  start: number;
  step: number;
  how: string;
};

export const TESTS: Record<TestId, Test> = {
  lopning10: { id: 'lopning10', name: '10 km', unit: 'tid', lowerIsBetter: true, start: 3300, step: 10, how: 'Spring 10 km så fort du kan i jämnt tempo. Mät sträckan på en karta eller en löparbana.' },
  lopning2: { id: 'lopning2', name: '2 km', unit: 'tid', lowerIsBetter: true, start: 660, step: 5, how: 'Spring 2 km så fort du kan i jämnt tempo. Det är fem varv på en löparbana.' },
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
  cykel: { id: 'cykel', name: 'Cykeltestet', unit: 'watt', start: 200, step: 5, how: 'Fem minuter på startbelastningen, sedan 25 watt mer varje minut tills du inte orkar. Skriv belastningen när du slutade.' },
  bogdan: { id: 'bogdan', name: 'Bogdan', unit: 'tid', lowerIsBetter: true, start: 765, step: 5, how: 'Hela vattenövningen i en 16 meter bred bassäng. Aldrig utan någon på land som ser dig.' },
};

/** The least anyone accepts, and who it applies to. Never something to aim for: see Programme.periods for that. */
export type Floor = { test: TestId; value: number; detail?: string; whose: string };
export type GoalId = 'monstring' | 'jagare' | 'amfibie' | 'rojdyk' | 'sog';
export type Goal = {
  id: GoalId;
  name: string;
  about: string;
  /** What the numbers are, and what they are not. */
  meaning: string;
  floor: Floor[];
  /** What is tried when the places are given out, beyond the numbers. */
  also?: string;
  sources: Source[];
};

const JAGARTEST: Source = {
  title: 'Pliktverket, Utbildningar med särskilda krav',
  where: 'Jägartestet vid mönstring: 75 kliv per ben med 20 kg',
  date: 'Läst 31 december 2026',
  url: 'https://pliktguiden.pliktverket.se/monstring/sa-gar-monstringen-till/utbildningar-med-sarskilda-krav',
};
const FORBEREDA: Source = {
  title: 'Försvarsmakten, Träna inför grundutbildning',
  where: 'Avsnitten om mönstringens tester och om att börja träna',
  date: '27 november 2026',
  url: 'https://www.forsvarsmakten.se/varnplikt-och-karriar/grundutbildning-med-varnplikt/om-grundutbildning/trana-infor-grundutbildning/',
};
const K3 = 'Anställda vid K 3';

export const GOALS: Record<GoalId, Goal> = {
  monstring: {
    id: 'monstring', name: 'Mönstring och inryck', about: 'Grundform för alla befattningar',
    meaning: 'Vid mönstringen cyklar du tills du inte orkar mer och lyfter i en maskin. Hur resultaten räknas om till kapacitet 1–9 ser du under Mönstring. Försvarsmakten kallar 2 km på 11 minuter en bra utgångspunkt, alltså en start och inte ett mål.',
    floor: [{ test: 'lopning2', value: 660, whose: 'Bra att börja från' }],
    also: 'Den som har ryckt in säger oftast samma sak: jag borde ha gått mer med ryggsäck. Packningen väger i snitt 24 kg.',
    sources: [FORBEREDA],
  },
  jagare: {
    id: 'jagare', name: 'Jägarsoldat', about: 'Lång löpning, tung packning',
    meaning: 'Det här är golvet för alla som redan är anställda, inte för den som vill bli uttagen. Programmets slutmål ligger mycket högre, och inte heller de ger någon garanti.',
    floor: [
      { test: 'lopning10', value: 2880, whose: K3 },
      { test: 'marklyft', value: 15, detail: '80 kg', whose: K3 },
      { test: 'rygg', value: 90, whose: K3 },
      { test: 'step', value: 75, detail: '20 kg', whose: 'Jägartestet, och K 3' },
      { test: 'dips', value: 10, whose: K3 },
      { test: 'chins', value: 5, whose: K3 },
    ],
    also: 'Uttagningen prövar det siffrorna inte visar: om du fungerar när du är trött, blöt och hungrig, och hur du är mot de andra.',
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
    id: 'amfibie', name: 'Amfibiesoldat', about: 'Vattenvana, styrka och marsch',
    meaning: 'Simkravet gäller anställda, och steptestet är från jägartestet som bara vissa befattningar har. De är till för att sortera bort, inte för att visa vad som räcker.',
    floor: [
      { test: 'simning', value: 400, whose: 'Anställda vid Amf 4' },
      { test: 'step', value: 75, detail: '20 kg', whose: 'Jägartestet' },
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
    id: 'rojdyk', name: 'Röjdykare', about: 'Allround, med mycket vatten',
    meaning: 'Missar du ett av de här är du ute. Klarar du alla får du fortsätta, inget mer. De som går hela vägen springer oftast 3 km under 12:30, och Försvarsmakten råder dig att ha 10 till 20 procents marginal.',
    floor: ([
      ['lopning3', 825], ['simning', 400], ['step', 75, '20 kg'], ['chins', 5], ['dips', 8], ['armhavningar', 35], ['situps', 40], ['ryggres', 40], ['bogdan', 765],
    ] as [TestId, number, string?][]).map(([test, value, detail]) => ({ test, value, detail, whose: 'Utökad mönstring' })),
    also: 'Dessutom prövas att söka i mörklagt cyklop på ungefär 4 meters djup, hopp från 5 meter och tryckkammare till 50 meter.',
    sources: [
      {
        title: 'Försvarsmakten, Utökad mönstring: fysiska krav inför röjdykarutbildningen',
        where: 'Sida 1 till 4',
        date: '20 november 2025',
        url: 'https://www.forsvarsmakten.se/globalassets/03-varnplikt-och-karriar/info-utokad-monstring-infor-rojdykarutbildning2.pdf',
      },
      BOGDAN,
    ],
  },
  sog: {
    id: 'sog', name: 'Specialförband', about: 'SOG, efter grundutbildningen',
    meaning: 'Det finns ingen nivå som räcker. Programmets delmål visar var du bör vara på vägen, och uttagningen kräver mer än så. Du söker först när du har gjort grundutbildningen.',
    floor: [],
    also: 'Enligt förbandet är det oftast uthålligheten som brister. Orientering i mörker, vattenvana och tung ryggsäck är värda mer än ett högt maxlyft.',
    sources: [
      {
        title: 'Försvarsmakten, Förslag på träningsprogram inför uttagningstest till SOG',
        where: 'Inledningen',
        date: 'Läst 31 december 2026',
        url: 'https://www.forsvarsmakten.se/globalassets/02-om-forsvarsmakten/myndighetsinformation/dokument/infoblad/traningsprogram-infor-uttagningstester---specialforbanden.pdf',
      },
    ],
  },
};

export const reached = (test: Test, value: number, target: number) => (test.lowerIsBetter ? value <= target : value >= target);
