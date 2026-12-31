import type { Source } from '../signal/alphabets.ts';
import { circuits, march, run, steady, strength, type Draft, type Kind, type Session } from './session.ts';
import type { GoalId, TestId } from './tests.ts';

/** What a period or a whole programme works toward. `n` is comparable with a saved result. */
export type Aim = { label: string; value: string; test?: TestId; n?: number };
export type Period = { from: number; to: number; title: string; purpose: string; aims?: Aim[]; sessions: (week: number) => Record<string, Draft> };
export type ProgrammeId = 'kom-igang' | 'tre-pass' | 'utmanaren' | 'infor-gu' | 'a9' | 'amf4' | 'karlskrona' | 'trana1' | 'trana2' | 'trana3' | 'fjs' | 'sog' | 'rojdyk-vatten' | 'rojdyk-lop' | 'brak';
export type Programme = {
  id: ProgrammeId;
  name: string;
  /** Who made it, shown right below the name. */
  from: string;
  about: string;
  /** What you should be able to do before week 1. */
  start: string;
  /** 0 for a week that repeats for as long as you like. */
  weeks: number;
  perWeek: string;
  goals: GoalId[];
  notes: string[];
  source: Source;
  /** True when the authority has taken the document down and only a copy remains. */
  archived?: boolean;
  periods: Period[];
};

const time = (text: string) => {
  const [m, s] = text.split(':').map(Number);
  return m! * 60 + s!;
};
const milen = (t: string): Aim => ({ label: '10 km', value: t, test: 'lopning10', n: time(t) });
const chins = (n: number): Aim => ({ label: 'Chins', value: `${n}`, test: 'chins', n });
const dips = (n: number): Aim => ({ label: 'Dips', value: `${n}`, test: 'dips', n });
const other = (label: string, value: string): Aim => ({ label, value });

const JOG: [number, string] = [5, 'Gå rask, jogga eller hoppa rep. Rör axlar, rygg och höfter.'];
const ROW: [number, string] = [10, 'Fem minuter roddmaskin eller jogg, sedan fem minuter med de leder du ska använda.'];
const LOOSEN: [number, string] = [10, 'Rörlighet efter eget behov. Ta det som är stelast.'];
const LEGS: [number, string] = [4, 'Rörlighet för vader, lår och höfter.'];
const START: [number, string] = [4, 'Jogga på stället, höga knän och hälsparkar.'];
const EASE: [number, string] = [12, 'Lätt jogg tills pulsen har sjunkit.'];

/* ---------- Försvarsmaktens träningsklubb ---------- */
const FMTK: Source = {
  title: 'Försvarsmaktens träningsklubb, programmen Inför grundutbildning och Kom igång',
  where: 'Tjänsten är nedlagd. Uppgifterna kommer från Internet Archives kopia',
  date: '4 oktober 2022',
  url: 'http://web.archive.org/web/20221004184213/https://fmtk.forsvarsmakten.se/programs.json',
};
const base = { warm: JOG, after: LEGS };
const gu = {
  run4: run('Lugna fyra', ['lugnt 4000m'], { line: '4 km i jämnt tempo', why: 'Vänjer kroppen vid löpning. Lätt till måttlig ansträngning hela vägen.', warm: START, after: LEGS, minutes: 30 }),
  bottom: circuits('Grundstyrka, ben och bål', [[3, 'knaboj 12', 'utfall-stilla 12', 'utfall-fram 12'], [3, 'planka-benlyft 12', 'sidoplanka-ben 12', 'haldopp 12']], { ...base, why: 'Lägger grunden. Tänk på tekniken, inte på tiden.', minutes: 35 }),
  march6: march(6, 0, { why: 'Låt fötter och kängor lära känna varandra innan du lägger på vikt. Tejpa i förebyggande syfte.', ground: 'ojämn terräng' }),
  run5: run('Fem lugna', ['lugnt 2000m', 'tempo 2000m', 'lugnt 1000m'], { line: '5 km med lite fart i mitten', why: 'Lugn start och lugnt slut, så lär du dig att hushålla.', warm: START, after: LEGS, minutes: 40 }),
  corset: circuits('Bål, rygg och armar', [[3, 'draken 12', 'planka-axel 12', 'rygglyft 12'], [3, 'haldopp-arm 12', 'diagonal 12', 'armhavning 12'], [3, 'planka-benlyft 12', 'sidoplanka-ben 12', 'battwist 12']], { ...base, why: 'En stark bål är det som bär packningen.', minutes: 40 }),
  march5: march(5, 10, { why: 'Första marschen med vikt. Högst 10 kg.', ground: 'lagom utmanande terräng' }),
  legs: circuits('Ben och bål', [[3, 'knaboj 12', 'utfall-bak 12', 'hoftlyft 12', 'tahavning 12'], [3, 'situps 12', 'sagen 12', 'sidoplanka-hoft 12']], { ...base, why: 'Hela kroppen utan redskap, med kontroll i varje repetition.', minutes: 35 }),
  fast5: run('Fem med gas i mitten', ['lugnt 2000m', 'hårt 2000m', 'lugnt 1000m'], { line: '5 km varav 2 km hårt', why: 'Våga bli trött. De två snabba kilometrarna är hela poängen.', warm: START, after: LEGS, minutes: 35 }),
  torso: circuits('Bål och axlar', [[3, 'utfall-stilla 12', 'bergsklattraren 12', 'fallskarm 12', 'pikplanka 12'], [3, 'knaboj-armar 12', 'utfall-sida 12', 'armhavning 12', 'sidoplanka-rot 12']], { ...base, why: 'Bålen är mer än magen. Här får hela stammen jobba.', minutes: 40 }),
  thousand: run('Tusen gånger två', ['lugnt 2000m', 'hårt 1000m', 'vila 60s', 'hårt 1000m', 'vila 60s', 'lugnt 1000m'], { line: '2 × 1 000 m hårt', why: 'Två snabba tusingar på redan varma ben.', warm: START, after: LEGS, minutes: 35 }),
  march7: march(7, 10, { why: 'Längre, med samma vikt. Håll uppe tempot.', ground: 'utmanande terräng' }),
  run6: run('Fyra snabbare', ['lugnt 1000m', 'tempo 4000m', 'lugnt 1000m'], { line: '6 km varav 4 km i tempo', why: 'Fyra sammanhängande kilometer i en fart som känns.', warm: START, after: LEGS, minutes: 40 }),
  command: circuits('Basövningar', [[3, 'knaboj-90 12', 'dips 12', 'battwist 12', 'rygglyft-rot 12'], [3, 'armhavning-klattra 12', 'planka-armfram 12', 'enben-bakfot 12']], { ...base, why: 'Enkla övningar gjorda ordentligt. Ta ut hela rörelsen.', minutes: 40 }),
  oxa: run('Niofyrahundra', ['lugnt 2000m', [9, 'hårt 400m', 'vila 30s'], 'lugnt 1000m'], { line: '9 × 400 m, 30 s vila', why: 'Kort vila gör att pulsen aldrig hinner ner. Ett av programmets hårdaste pass.', warm: START, after: LEGS, minutes: 40 }),
  whole: circuits('Hela kroppen', [[3, 'utfall-bak-rot 12', 'hoftlyft-ett 12', 'tahavning 12', 'sumoknaboj 12'], [3, 'omvand-crunch 12', 'planka-handut 12', 'knaboj-armar 12', 'sidoplanka-crunch 12']], { ...base, why: 'För att hålla hela vägen, inte bara till fredag.', minutes: 40 }),
  march8: march(8, 15, { why: 'Nu med 15 kg. Välj en ryggsäck med avbärarbälte.', ground: 'lagom utmanande terräng' }),
  hop: circuits('Styrka med hopp', [[3, 'enbensknaboj 12', 'armhavning-triceps 12', 'sidoplanka-ben 12', 'sumoknaboj 12'], [3, 'hoftlyft 12', 'jorden-runt 12', 'cykelcrunch 12', 'utfall-bak-rot 12'], [3, 'sumohopp 12', 'utfallshopp 12']], { ...base, why: 'Hoppen kommer sist, när benen redan är trötta. Landa mjukt.', minutes: 45 }),
  ten400: run('Tio varv', [[10, 'hårt 400m', 'vila 60s']], { line: '10 × 400 m, 1 min vila', why: 'Ett varv på banan, tio gånger. Håll samma tid på alla. Dokumentet säger emot sig självt: texten har 10 × 400 m, men upplägget växlar mellan 300 och 400 m. Vi följer texten.', warm: [10, 'Fem minuter gång och fem minuter lätt jogg.'], after: LEGS, minutes: 35 }),
  gyro: circuits('Styrka och stabilitet', [[3, 'knaboj-tahavning 12', 'utfall-fram-bak 12', 'statisk-tahavning 12', 'bergsklattraren 12'], [3, 'crunch-hal 12', 'asnespark 12', 'sidoplanka-arm 12', 'fallskarm 12']], { ...base, why: 'Kroppen ska vara stadig även när underlaget inte är det.', minutes: 40 }),
  march10: march(10, 15, { why: 'Programmets längsta marsch. Klarar du den utan skav är du bättre förberedd än de flesta.', ground: 'varierad terräng' }),
  light: circuits('Lätt cirkel', [[3, 'sumoknaboj 12', 'buddhaknaboj 12/', 'utfall-stilla-rot 12'], [3, 'vaxelplanka 12', 'battwist 12', 'rygglyft-ben 12', 'symaskin 12']], { ...base, why: 'Håller igång utan att slita. Nu ska du bli utvilad.', minutes: 30 }),
  test3: { ...run('Test: 3 km', ['hårt 3000m'], { line: '3 km på tid', why: 'Så fort du kan i jämn fart. Tiden sparas som ditt resultat.', warm: [11, 'Tio minuter lätt jogg.'], after: LEGS, minutes: 30 }), test: 'lopning3' as const },
  short: circuits('Tre övningar, fyra varv', [[4, 'armhavning 12', 'knaboj-armar 12', 'alien 6']], { warm: [2, 'Jogga på stället och rulla axlarna.'], after: [2, 'Lår och bröst.'], why: 'Femton minuter. Kort men inte lätt.', minutes: 15 }),
  easy6: run('Sex lugna', ['lugnt 6000m'], { line: '6 km i prattempo', why: 'Det ska kännas lätt. Då gör du rätt.', warm: START, after: LEGS, minutes: 45 }),
};
/** Five kilometres and then two laps for the trunk, as one session. */
function runThenCore(): Draft {
  const r = run('Fem plus mage', ['tempo 5000m', 'vila 30s'], { line: '5 km och sedan mage', why: 'Fem kilometer i en fart som utmanar. Sedan två varv med fyra bålövningar, medan du fortfarande är varm.', warm: START });
  const c = circuits('Mage', [[2, 'situps 20', 'cykelcrunch 20', 'sagen 20', 'bergsklattraren 20']], { why: '', after: LEGS });
  return { ...r, phases: [...r.phases, ...c.phases], groups: [...r.groups, ...c.groups], minutes: 45 };
}
const tre = {
  back: circuits('Ryggen', [[2, 'rygglyft 12', 'sidoplanka-rot 12', 'jorden-runt 12', 'diagonal 12'], [2, 'rygglyft-crawl 12', 'haldopp-diagonal 12', 'fallskarm 12', 'vaxelplanka 12']], { ...base, why: 'Styrka och rörlighet för ryggen, som ska bära allt annat.', minutes: 35 }),
  morning: circuits('Rörlighet', [[1, 'utfall-himmel 20', 'knaboj-armar 20', 'sumovrid 20']], { warm: [2, 'Rulla axlar och höfter.'], after: [2, 'Stå kvar och andas lugnt.'], why: 'Femton minuter som mjukar upp höfter och rygg. Går bra på morgonen.', minutes: 15, line: 'Tre rörelser, tjugo av varje' }),
  easy6: run('Sex lagom', ['lugnt 6000m'], { line: '6 km i lagom fart', why: 'Du ska känna att du arbetar, men det ska gå lätt.', warm: START, after: LEGS, minutes: 45 }),
  bench: circuits('Med en bänk', [[3, 'hoftlyft-bank 15', 'dips 15', 'banksteg 30', 'dips-lyft 15', 'ladhopp 30']], { ...base, why: 'En parkbänk räcker. Tre varv utan att stressa.', minutes: 25 }),
  wolf: run('Vargen kommer', [[5, 'lugnt 900m', 'hårt 100m']], { line: '5 km med fem ruscher', why: 'Var nionde hundra meter springer du ifrån vargen. Sedan tillbaka till lugn fart utan att stanna.', warm: START, after: LEGS, minutes: 35 }),
  five: runThenCore(),
  all: circuits('Hela kroppen', [[2, 'utfall-vrid 12', 'alien 12', 'armhavning-klattra 12', 'crunch-hal 12'], [2, 'utfall-fram-bak 12', 'banksteg 12', 'sidoplanka-fot 12', 'karusell 12'], [2, 'utfall-kna 12', 'sumo-groda 12', 'sidoplanka-arm 12', 'rulla-upp 12']], { ...base, why: 'Ingen muskel slipper undan. Programmets tyngsta pass.', minutes: 45 }),
  spine: circuits('Rörlighet för ryggen', [[1, 'uppress 10', 'kobra-bug 10', 'albatross-mage 10', 'rotation-sida 10/', 'albatross-rygg 10', 'korkskruv 10/']], { warm: [1, 'Ligg på mage och andas lugnt.'], after: [1, 'Res dig långsamt.'], why: 'Lugna rörelser på golvet. Jobba mot ytterläget utan att tvinga.', minutes: 15, line: 'Sex rörelser på golvet' }),
};
/* Utmanaren. Right and left are one repetition only where the document says so. */
const pairs = (exercise: string) => `${exercise} Höger och vänster är en repetition`;
const sides = (exercise: string) => `${exercise} Dokumentet säger inte om antalet gäller per sida`;
const TWIST = 'Böj fram och bak, åt sidorna och vrid överkroppen.';
const HIPS: [number, string] = [4, 'Knäböj upp på tå, rörlighet i utfall och höga knän.'];
const SEAT: [number, string] = [4, 'Säte, baksida lår, framsida lår och rygg.'];
const FAST: [number, string] = [6.5, 'Fem minuters löpning, sedan höga knän, hälsparkar och armpendling.'];
const utm = {
  status: circuits('Avstämningen', [[1, 'knaboj-armar 10', 'enbensknaboj 10/', 'armhavning 10', 'dips 10', 'situps 10', 'rygglyft 10', sides('sidoplanka-ben 10'), 'draken 10/', 'plankrodd 10', 'burpees-arm 10']], { warm: [3, `Jogga på stället. ${TWIST}`], after: [3, 'Vader, höft, lår och rygg.'], why: 'Tio övningar, tio av varje. Känn efter vad som går bra och vad som brister, och välj nivå efter det. Gör om passet då och då.', minutes: 20 }),
  alien: circuits('Alienpyramiden', [[3, 'alien 10', 'knaboj 20', 'bergsklattraren-snabb 30', 'hoga-knan 40', 'jumping-jacks 50', 'hoga-knan 40', 'bergsklattraren-snabb 30', 'knaboj 20', 'alien 10', 'vila 60s']], { kind: 'lopning', warm: [2, 'Jogga på stället, höga knän och rulla armarna bakåt.'], after: [3, 'Höft, säte, vader och rygg.'], line: 'Fem övningar upp och ner, tre varv', why: 'Fler av varje upp till toppen och samma väg ner. Dokumentet säger emot sig självt om vilan: en minut i texten, 30 sekunder i upplägget. Vi följer texten.', minutes: 30 }),
  calm: circuits('Lugn och ro', [[1, 'utfall-himmel 12 Varje steg är en repetition', 'sumovrid 12', 'katt-ko 12', 'albatross-mage 12']], { warm: [2.5, `${TWIST} Dra upp knäna mot bröstet.`], after: [1.5, 'Bakåtböjning på mage och korkskruven åt båda håll.'], line: 'Fyra rörelser i lugnt tempo', why: 'Träning utan svett. Ta ut varje rörelse och märk var det tar stopp.', minutes: 15 }),
  hills: run('Lilla backpasset', ['lugnt 2000m', [4, 'hårt 100m Uppför', 'gå 100m Nedför'], 'tempo 1000m På plan mark', [4, 'hårt 100m Uppför', 'gå 100m Nedför'], 'lugnt 1000m'], { line: '2 × 4 backar på 100 m', why: 'Jämnt tempo i alla åtta. Dokumentets text har en kilometer i medelhård fart mellan omgångarna, men upplägget säger lugn. Vi följer texten.', minutes: 30 }),
  square: circuits('Magrutan', [[4, 'omvand-crunch 16', pairs('haldopp 16'), pairs('cykelcrunch 16'), pairs('bergsklattraren 16')]], { warm: [1.5, TWIST], after: [1, 'Bakåtböjning på mage, katt och ko.'], why: 'En kvart för magen, fyra varv.', minutes: 15 }),
  gluteus: circuits('Gluteus', [[2, 'utfall-bak-rot 12', 'buddhaknaboj 12/', 'hoftlyft 12', 'knabojshopp 12'], [2, 'utfallspulsar 12', 'asnespark 12/', sides('sidoplanka-fram-bak 12'), 'utfallsprang 12']], { warm: [3, HIPS[1]], after: [3, SEAT[1]], why: 'Sätet driver både löpningen och marschen.', minutes: 40 }),
  pushRun: circuits('Löpning med armhävningar', [[1, 'tempo 1000m', 'armhavning 10', 'tempo 1000m', 'armhavning 15', 'tempo 1000m', 'armhavning 20', 'tempo 1000m', 'armhavning 25', 'tempo 1000m']], { kind: 'lopning', warm: [2.5, 'Jogga på stället, hälsparkar och armpendling.'], after: [2.5, 'Lår, bröst och vader.'], line: '5 km och 70 armhävningar', why: 'Efter varje kilometer väntar fler armhävningar än förra gången. Den sista kilometern är bara löpning.', minutes: 40 }),
  squatMobility: circuits('Rörlighet för knäböj', [[1, 'knaboj 20', 'knaboj-armar 20']], { warm: [2.5, 'Böj fram och bak, dra upp knän och hälar och sitt i bred böj.'], after: [2, 'Höft och säte, båda sidor.'], line: 'Två böjar, tjugo av varje', why: 'Fotleder, knän, höft och rygg ska alla räcka till. Går också bra som uppvärmning före benpass.', minutes: 10 }),
  knees: circuits('Knäna böj', [[3, 'knaboj 20', 'hugga-ved 20', 'sumoknaboj 20', 'sumo-groda 20', 'vila 30s'], [3, 'stolen 20', 'knabojshopp 20', 'surfarknaboj 20', 'krabban 20', 'vila 30s']], { warm: [2.5, 'Jogga på stället, dra upp knän och hälar, knäböj upp på tå.'], after: [2.5, 'Höft, säte och framsida lår.'], why: 'Åtta sätt att böja benen. Tekniken först, även när det bränner.', minutes: 40 }),
  belly: circuits('Magexpress', [[2, 'crunch 12', 'sagen 12', 'omvand-crunch 12', pairs('bergsklattraren 12'), pairs('cykelcrunch 12'), sides('vindrutetorkaren 12')]], { warm: [1.5, TWIST], after: [1, 'Bakåtböjning på mage, katt och ko.'], why: 'När tiden är knapp. Sex övningar, två varv.', minutes: 15 }),
  mix23: run('Tvåhundra, trehundra', ['lugnt 1000m', 'tempo 1000m', 'vila 30s', [4, 'hårt 200m', 'vila 30s', 'hårt 300m', 'vila 30s'], 'lugnt 1000m'], { line: '4 × 200 m och 4 × 300 m, 30 s vila', why: 'Åtta snabba intervaller i växlande längd. Trappa upp före och ner efter.', warm: [5, 'Jogga på stället, höga knän, hälsparkar och armpendling.'], after: [3, 'Vader, lår och höft.'], minutes: 40 }),
  five: run('Fem kilometer', ['tempo 5000m'], { line: '5 km', why: 'Andfådd, men i en fart som håller hela vägen.', warm: [2.5, 'Jogga på stället, hälsparkar, armpendling och hoppsasteg.'], after: [3, 'Vader, lår och höft.'], minutes: 40 }),
  adam: circuits('Hela kroppen utan redskap', [[3, 'utfall-fram 15', 'armhavning-ben 15', 'utfall-bak 15', 'situps 15', 'utfall-sida 15', 'rygglyft-ben 15']], { warm: [2.5, 'Jogga på stället, höga knän och simtag i luften.'], after: [2, 'Mage, rygg och säte.'], why: 'Utfall åt tre håll, med överkropp och bål emellan.', minutes: 25 }),
  behind: circuits('Baksidan', [[3, 'planka-benlyft 12', pairs('haldopp 12'), 'rygglyft 12', 'brygglyft 12']], { warm: [1.5, 'Böj fram och bak, vrid och gör knäböj upp på tå.'], after: [1, 'Rygg och höft.'], why: 'Tjugo minuter för ryggen och det som sitter runt den.', minutes: 20 }),
  arms: circuits('Armageddon', [[2, 'plankrodd 12', 'armhavning 12', 'reaplanet 12', 'dips 12'], [2, 'vaxelplanka 12', 'sidoplanka-arm 12', 'brygglyft-press 12', 'axelpress-golv 12']], { warm: [3.5, `Jogga på stället och simma i luften. ${TWIST}`], after: [3, 'Rygg, bröst och skuldror.'], why: 'Armar och axlar, bara med den egna kroppen.', minutes: 25 }),
  hills2: run('Mellanbacken', ['lugnt 2000m', [4, 'hårt 200m Uppför', 'lugnt 200m Tillbaka'], 'tempo 1000m På plan mark', [4, 'hårt 200m Uppför', 'lugnt 200m Tillbaka'], 'lugnt 1000m'], { line: '2 × 4 backar på 200 m', why: 'Dubbelt så långa backar som i vecka 2, och du joggar ner. Så fort du kan i jämn fart.', after: [2, 'Lår, höft och vader.'], minutes: 35 }),
  decelerate: run('Decelerera', [[4, 'hårt 100m', 'tempo 200m', 'lugnt 300m', 'vila 60s'], 'vila 60s', [4, 'hårt 100m', 'tempo 200m', 'lugnt 300m', 'vila 60s']], { line: '2 × 4 varv, 100, 200 och 300 m', why: 'Börja så fort du kan och sänk farten i två steg. Vilan mellan de två omgångarna är dubbelt så lång.', warm: FAST, after: [4, 'Lår, vader, höft och säte.'], minutes: 50 }),
  oneLeg: circuits('Ett ben i taget', [[2, 'tradknaboj 15/', 'draken-vingar 15/', sides('spindelmannen 15')], [1, 'vila 60s'], [2, 'enbensknaboj 15/', 'asnespark 15/', 'planka-benlyft 15'], [1, 'vila 60s'], [2, 'utfallsprang 15', 'skridskohopp 15', 'sidospark 15'], [1, 'vila 180s']], { warm: HIPS, after: SEAT, why: 'Du springer på ett ben i taget, så då tränar du ett i taget. Balansen är halva passet.', minutes: 40 }),
  mobility: circuits('Gummi-Tarzan', [[1, 'utfall-stilla-rot 15', 'utfall-himmel 15 Varje steg är en repetition', 'sumovrid 15', 'omvand-crunch 15', 'knaboj-armar 15']], { warm: [6, `${TWIST} Pendla med benen och dra upp knän och hälar.`], after: [8, 'Hela kroppen: lår, vader, höft, säte och rygg.'], line: 'Fem rörelser, femton av varje', why: 'Veckans lugna pass. Uppvärmningen och nedvarvningen är lika viktiga som mitten.', minutes: 30 }),
  far: run('Femton kilometer', ['lugnt 15000m'], { line: '15 km i prattempo', why: 'Det svåra är att springa långsamt. Kan du inte prata går det för fort.', warm: [4, 'Jogga på stället, dra upp knän och hälar och pendla med benen.'], after: [4, 'Vader, lår och underben.'], minutes: 90 }),
  kilometres: run('Kilometertempot', [[5, 'hårt 1000m', 'gå 120s']], { line: '5 × 1 000 m, 2 min gång', why: 'Varje kilometer i den fart du vill hålla på milen.', warm: [5, 'Tre minuters lugn löpning, pendla med benen och höga knän.'], after: [3, 'Lår, vader och höft.'], minutes: 45 }),
  burpee: circuits('Burpeetrappan', [[1, 'knabojshopp 10', 'sumo-groda 10', 'burpees 10'], [1, 'knabojshopp 15', 'sumo-groda 15', 'burpees 15'], [1, 'knabojshopp 20', 'sumo-groda 20', 'burpees 20']], { kind: 'lopning', warm: [2.5, 'Jogga på stället, höga knän och knäböj.'], after: [2, 'Höft och bröst.'], line: 'Tre övningar: 10, 15 och 20', why: 'Trappan går bara uppåt. Börja lugnare än du tror.', minutes: 20 }),
  rag: circuits('Trasan', [[2, 'haldopp-arm 12 På den svåraste nivån tar du båda benen samtidigt', sides('sidoplanka-rot 12'), sides('vindrutetorkaren 12 Med raka ben.'), 'hugga-ved 24'], [2, pairs('cykelcrunch 12'), sides('sidoplanka-hoft 12'), 'omvand-crunch 12', 'plankhopp-snett 24']], { warm: [2, TWIST], after: [4, 'Rygg och höft, liggande på mage och rygg.'], why: 'Magen från alla håll. Dokumentet har passet bara på den svåraste nivån. Böj benen om det blir för tungt.', minutes: 25 }),
  bottomUp: circuits('Säte och höft', [[3, 'utfall-bak 12', 'hoftlyft 12', sides('sidoplanka-ben 12'), 'knaboj-sidlyft 12', 'vila 30s'], [2, 'banksteg 25', 'utfallsprang 25', 'vila 30s'], [3, 'utfall-stilla-rot 12', 'kissande-hunden 12/', 'ljumsklyft 12', 'statisk-tahavning 12', 'vila 30s']], { warm: HIPS, after: SEAT, why: 'Bra för ryggen, löpningen och allt du lyfter. Mitten går fort, resten med kontroll.', minutes: 40 }),
  arena: circuits('Runt arenan', [[4, 'hårt 400m', 'armhavning 10', pairs('bergsklattraren 10'), 'vila 40s'], [1, 'vila 80s'], [4, 'hårt 400m', 'armhavning 10', pairs('bergsklattraren 10'), 'vila 40s']], { kind: 'lopning', warm: [3.5, 'Jogga på stället, höga knän, hälsparkar och armpendling.'], after: [3.5, 'Lår, bröst, vader och rygg.'], line: '8 × 400 m med styrka emellan', why: 'Ett varv på banan, sedan ner på händerna. Dokumentets text har två minuters vila halvvägs, men upplägget bara 40 sekunder efter varje varv. Vi lägger till det som fattas.', minutes: 40 }),
  rounds: circuits('Fyra ronder', [[4, 'knabojshopp 15', 'utfallsprang 15', 'vila 20s'], [4, 'plankhopp 20', 'tennsoldaten 20', 'vila 20s'], [4, 'burpees-arm 15', 'krabban 15', 'vila 20s'], [4, 'jamfotahopp 20', 'bergsklattraren-snabb 20', 'vila 20s']], { kind: 'lopning', warm: [2, 'Jogga på stället, höga knän och rulla armarna bakåt.'], after: [2, 'Höft och säte.'], line: 'Två övningar i varje rond, fyra varv', why: 'Hårt i korta stunder. Tjugo sekunder är all vila du får.', minutes: 35 }),
  extra: circuits('Fem kilometer med det lilla extra', [[2, 'tempo 500m', 'knaboj-armar 20', 'tempo 500m', 'armhavning 20', 'tempo 500m', 'planka-axel 20', 'tempo 500m', pairs('bergsklattraren 20'), 'tempo 500m', 'brygglyft 20']], { kind: 'lopning', warm: [3, 'Höga knän, hälsparkar och armpendling.'], after: [2.5, 'Vader, höft och lår.'], line: '10 × 500 m med en övning efter varje', why: 'Löpning och styrka i samma pass. Kom i gång direkt efter varje övning.', minutes: 45 }),
  different: circuits('Annorlunda', [[3, 'utfall-bak-rot 12', 'brygglyft-press 12', pairs('battwist 12'), 'burpees-ett 12/']], { warm: [4, 'Jogga på stället, först lugnt och sedan snabbt. Utfall åt alla håll.'], after: [2, 'Rygg och säte.'], why: 'Vanliga övningar på ett ovanligt sätt.', minutes: 20 }),
  pyramid: run('Pyramiden', ['hårt 100m', 'vila 30s', 'hårt 200m', 'vila 30s', 'hårt 300m', 'vila 30s', 'hårt 400m', 'vila 30s', 'hårt 500m', 'vila 60s', 'hårt 500m', 'vila 30s', 'hårt 400m', 'vila 30s', 'hårt 300m', 'vila 30s', 'hårt 200m', 'vila 30s', 'hårt 100m'], { line: '100 till 500 m och ner igen', why: 'Så fort du kan, men med samma fart i alla tio.', warm: FAST, after: [4, 'Lår, vader, höft och säte.'], minutes: 25 }),
  thousands: run('Supertusingar', [[5, 'hårt 100m', 'vila 30s', 'hårt 200m', 'vila 30s', 'hårt 300m', 'vila 30s', 'hårt 400m', 'gå 120s']], { line: '5 × 1 000 m i fyra delar', why: 'Varje kilometer delas i 100, 200, 300 och 400 meter. Ett av programmets hårdaste pass.', warm: [13, 'Tio minuters lätt jogg, sedan höga knän, hälsparkar och hoppsasteg.'], after: [4, 'Lår, vader, höft och säte.'], minutes: 30 }),
  belt: circuits('Bältet', [[3, 'crunch 12', sides('sidoplanka-hoft 12'), 'rygglyft-rot 12', pairs('bergsklattraren 12')]], { warm: [1.5, 'Böj fram och bak, vrid och gör knäböj upp på tå.'], after: [1, 'Rygg och höft.'], why: 'Bålen är kroppens eget bälte. En kvart räcker.', minutes: 15 }),
  armLadder: circuits('Starka armar', [[1, 'armhavning 20', 'axelpress-golv 20', 'dips 20', 'reaplanet 20', 'armhavning 15', 'axelpress-golv 15', 'dips 15', 'reaplanet 15', 'armhavning 10', 'axelpress-golv 10', 'dips 10', 'reaplanet 10']], { warm: [2.5, 'Jogga på stället och simma i luften.'], after: [3, 'Bröst, triceps och rygg.'], line: 'Fyra övningar: 20, 15 och 10', why: 'Allt i ett svep med god teknik. Dokumentets text säger tre övningar, men upplägget har fyra. Vi tar med alla.', minutes: 20 }),
  sumo: circuits('Sumo', [[5, 'sumovrid 10', 'sumoknaboj 10', 'sumo-groda 10']], { warm: [2, 'Jogga på stället, dra upp knän och hälar.'], after: [1, 'Höft, båda sidor.'], why: 'Rörliga höfter, starka lår. Fem korta varv.', minutes: 15 }),
  dynamite: circuits('Dynamiten', [[3, 'skridskohopp 10', 'utfall-sida 10', pairs('diagonal 10'), 'rygglyft-crawl 10'], [1, 'vila 60s'], [3, 'utfallsprang 10', 'utfall-stilla 10', pairs('bergsklattraren 10'), pairs('cykelcrunch 10')], [1, 'vila 60s'], [3, 'grodhopp 10', 'knaboj-sidlyft 10', 'planka-armfram 10', 'armhavning-hindu 10']], { warm: HIPS, after: SEAT, why: 'Varje varv börjar med hopp och fortsätter lugnt. Ge allt i hoppen.', minutes: 60 }),
  reps600: circuits('600 repetitioner', [[4, 'knaboj 15', 'jumping-jacks 15', 'dips 15', 'burpees 15', 'crunch 15'], [4, 'armhavning 15', 'plankhopp 15', 'utfall-stilla 15', 'sumohopp 15', 'situps 15']], { warm: [3, 'Jogga på stället, paddla i luften och höga knän.'], after: [2.5, 'Vader, höft, lår och mage.'], line: 'Tio övningar, 15 av varje, fyra varv', why: 'Avslutningen. Dela upp det som du vill, men gör alla sexhundra.', minutes: 45 }),
};
const walkRun = (laps: number, metres: number, minutes: number) =>
  run(`Mot fem kilometer`, [[laps, 'gå 100m', `lugnt ${metres}m`]], { line: `${laps} × ${metres < 1000 ? `${metres} m` : `${String(metres / 1000).replace('.', ',')} km`} löpning`, why: 'Håll samma lugna fart i alla. Gångpausen är till för att nästa ska gå lika bra.', warm: [2, 'Jogga på stället och pendla med benen.'], after: [2, 'Lår och vader.'], minutes });
const small = { warm: [2, 'Jogga på stället och rör ryggen.'] as [number, string], after: [2, 'Rygg, höft och lår.'] as [number, string], minutes: 20 };
const kom = {
  core: circuits('Bål', [[3, 'situps 15', 'plankrodd 20', 'rygglyft 15', 'cykelcrunch 20', 'sidoplanka-ben 15']], { ...small, why: 'Styrkan som håller ihop allt annat.' }),
  legs: circuits('Ben', [[3, 'knaboj-sidlyft 12', 'utfall-stilla 12', 'statisk-tahavning 12', 'enbensknaboj 12/', 'sumohopp 12']], { ...small, why: 'Starka ben gör löpningen lättare.' }),
  back: steady('vila', 'Rygg och rörlighet', [10, 10], 'Fem lugna rörelser', 'Tio minuter som ryggen tackar för. Tio repetitioner av varje.', [
    { title: 'Albatross på mage', dose: '10' }, { title: 'Albatross på rygg', dose: '10' }, { title: 'Bröstryggsrotation', dose: '10 per sida' }, { title: 'Katt och ko', dose: '10' },
  ], 'Tio av varje rörelse, i lugn takt.'),
  hip: circuits('Höft och säte', [[3, 'hoftlyft 12', 'sidoplanka-ben 12', 'knaboj-sidlyft 12', 'utfall-bak 12']], { ...small, why: 'Höften är ofta den svaga länken hos nya löpare.' }),
  oneLeg: circuits('Ett ben i taget', [[3, 'enbensknaboj 12', 'utfall-bak 12', 'draken 12', 'hoppsa 24']], { ...small, why: 'Avslöjar skillnaden mellan höger och vänster.' }),
};
const komWeeks: [number, number, number, Draft][] = [
  [10, 100, 25, kom.core], [10, 200, 30, kom.legs], [10, 300, 35, kom.back], [10, 400, 40, kom.hip], [7, 500, 40, kom.oneLeg],
  [6, 750, 40, kom.core], [4, 1000, 35, kom.legs], [2, 2000, 35, kom.back], [2, 2500, 40, kom.hip],
];

/* ---------- FJS ---------- */
const FJS_REST = { warm: ROW, after: LOOSEN };
const fjsS: Record<string, Draft> = {
  '1:1': strength('Styrka 1', ['marklyft 3x10 Skivstång', '*chins 3xmax', '*dips 3xmax', 'hantelpress 3x10', 'utfall-gang 3x20 Hantlar', 'antirotation 2x45s/ Kabel', 'sidoplanka 120s/', 'benlyft 3x10'], { ...FJS_REST, why: 'Lär in tekniken. Chins och dips går växelvis med 45 sekunders vila.' }),
  '1:2': strength('Styrka 2', ['knaboj-stang 3x10', '*chins 3xmax Händerna från dig', '*dips-90 3xmax', 'rodd 3x10/', 'rygglyft 3x10', 'plankan 120s', 'joystick 3x10', 'sidboj 3x10/ Stor boll'], { ...FJS_REST, why: 'Dips med rät vinkel i höft och knä, så att magen får jobba samtidigt.' }),
  '3:1': strength('Styrka 1', ['marklyft-ett-ben 3x8/ Skivstång', '*chins 4xmax', '*dips 4xmax', 'axelpress 3x10 Skivstång', 'utfall-sida 3x10/ Hantlar', 'joystick 2x10', 'sidoplanka 120s/ Fötterna i band', 'pinnen 3x5'], { ...FJS_REST, why: 'Ett ben i taget. Fyra maxset i chins och dips.' }),
  '3:2': strength('Styrka 2', ['frontboj 3x8 Skivstång', '*chins-ett 4xmax/', '*dips-90 3xmax', 'rodd-band 4x8', 'statisk-rygg 120s', 'plankan-lyft 120s', 'battwist 3x10 Båda sidor är en repetition', 'sidboj 3x10/ Fötterna i band'], { ...FJS_REST, why: 'Tyngre och ostadigare än förra perioden.' }),
  '5:1': strength('Styrka 1', ['marklyft 2x15 Kettlebells eller hantlar', '*chins 3xmax', '*dips 3xmax', 'bankpress 4x8 Skivstång', 'utfall-klockan 2x5/ Fram, sida och bak', 'woodchop 3x10/ Kabel', 'sidoplanka-rot 100s/', 'toes-to-bar 2x10'], { ...FJS_REST, why: 'Styrkan byggs ihop till hela rörelser.' }),
  '5:2': strength('Styrka 2', ['enbensknaboj 3x8/ På låda', '*chins 3xmax Händerna från dig', '*dips-90 3xmax', 'stepup 2x40/ Med hantlar eller stång', 'rodd-band-rot 3x10/', 'rygglyft-crawl 2x20', 'rollout 3x10'], { ...FJS_REST, why: 'Fyrtio step-up per ben. Det är här jägartestet förbereds.' }),
};
const pulse = 'Räkna arbetspuls så här: maxpuls ungefär 210 minus halva åldern.';
const fjsRun = {
  distance: run('Distans', ['lugnt 60-75min'], { line: '60–75 min vid 60–80 % av maxpuls', why: `Bygger motorn. ${pulse}` }),
  distance75: run('Distans', ['lugnt 75min'], { line: '75 min vid 60–80 % av maxpuls', why: 'Lång och lugn. Du ska kunna prata.' }),
  distance20: run('Distans 20 km', ['lugnt 20000m'], { line: '20 km vid 60–80 % av maxpuls', why: 'Periodens längsta löpning. Ta med vatten.' }),
  pyramid: run('Lång pyramid', ['hårt 1600m 75–80 % av maxpuls', 'vila halva', 'hårt 1200m 80–85 %', 'vila halva', 'hårt 800m 85–90 %', 'vila halva', 'hårt 400m 90–95 %'], { line: '1 600, 1 200, 800 och 400 m', why: 'Kortare och snabbare för varje steg. Spring på bana. Klarar du det, gör två av varje sträcka.', warm: [12, 'Öka gradvis till 70 % av maxpuls.'], after: EASE, minutes: 60 }),
  velodrome: run('Velodromen', [[15, 'hårt 200m 85–95 % av maxpuls', 'vila halva']], { line: '15 × 200 m', why: 'Många korta. Kräver fart och tålamod.', warm: [12, 'Öka gradvis till 70–75 % av maxpuls.'], after: EASE, minutes: 50 }),
  olympus: run('Olympos', [[15, 'hårt 400m 90–95 % av maxpuls', 'vila halva']], { line: '15 × 400 m', why: 'Spring inte fortare än att den femtonde går lika fort som den första.', warm: [12, 'Öka gradvis till 70–75 % av maxpuls.'], after: EASE, minutes: 60 }),
  norwegian: run('Norska intervaller', [[4, 'hårt 4min 90–95 % av maxpuls', 'vila 120s']], { line: '4 × 4 min', why: 'Det klassiska passet för syreupptagning. Platt underlag.', warm: [12, 'Öka till 70 % av maxpuls, de sista två minuterna till 80 %.'], after: EASE, minutes: 55 }),
  fast10: run('Snabbdistans', ['tempo 10000m'], { line: '10 km i tempo', why: 'Milen i den fart du vill hålla på uttagningen.', warm: [10, 'Lätt jogg med några ökningar.'], after: EASE }),
};
const WATER_ROWS = [
  { title: 'Vattentramp', dose: 'varierat', how: 'Utan armarna. Händerna i sidan, rakt ut, på huvudet och till sist rakt upp.' },
  { title: 'Vattenfys', dose: '10–15 min', how: 'På djupt vatten: växla mellan att trampa, dyka till botten, göra kullerbyttor och simma snabbt till kanten och tillbaka.' },
  { title: 'Längd under vattnet', dose: 'mot 25 m', how: 'Långa, lugna tag och glid mellan dem. Börja kort.' },
  { title: 'Bogsering', dose: '25 + 25 m', how: 'Simma ut, hämta en docka eller kamrat och bogsera tillbaka.' },
  { title: 'Ryggsim utan armar', dose: 'några längder', how: 'Stark benspark med händerna ovanför ytan.' },
  { title: 'Intervall', dose: '30 min', how: 'En minut snabbt, en minut lugnt.' },
  { title: 'Trappan', dose: '1 600 m', how: '100, 200, 300, 400, 300, 200 och 100 m i samma höga fart, med kort vila mellan.' },
  { title: 'Distans', dose: '1 000–2 000 m', how: 'Utan att nudda botten eller vila vid kanten.' },
];
const swim = (from: number, to: number) => steady('vatten', 'Vattenvana och simning', [from, to], `${from === to ? from : `${from}–${to}`} min i vattnet`, 'Skonsamt för benen, och vattenvana prövas på uttagningen. Välj några av övningarna.', WATER_ROWS, 'Växla mellan övningarna. Någon på land ska se dig hela tiden.');
const fjsWater = () => ({ v1: swim(45, 90), v2: swim(45, 90), v3: swim(45, 90) });
const boots = 'Fötterna, kängorna och ryggen ska vänja sig långt innan de prövas.';

/* ---------- SOG ---------- */
const SOG_WARM: [number, string] = [10, 'Fem minuter roddmaskin och fem minuter hopprep.'];
const SOG_AFTER: [number, string] = [5, 'Två gånger 30 sekunder per muskel: lår, säte, höftböjare, vader, bröst och nacke.'];
const sogBase = { warm: SOG_WARM, after: SOG_AFTER };
const sogS: Record<string, Draft> = {
  '1:1': strength('Styrka 1', ['situps 3x20', 'plankan 3x45s', 'chins 3xmax Handflatorna från dig', 'dips 3xmax Häng lodrätt', 'rodd-stang 3x12 Skivstång', 'knaboj-stang 3x12', 'utfall-gang 2x12/ Hantlar'], { ...sogBase, why: 'Teknik först. Öka vikten när rörelsen sitter.' }),
  '1:2': strength('Styrka 2', ['benlyft 3x15', 'sidoplanka 2x45s/', 'chins 3xmax Handflatorna mot dig', 'dips 3xmax Luta dig framåt', 'ryggres 3x15', 'marklyft 3x10 Lätt vikt, strikt', 'tahavning-ett 3x15/'], { ...sogBase, why: 'Rygg och vader får jobba. De bär ryggsäcken senare.' }),
  '2:1': strength('Styrka, lätt vecka', ['chins 2xmax Handflatorna från dig', 'dips 2xmax Häng lodrätt', 'situps-boll 3x10', 'woodchop 3x10', 'rotationsdrag 2x12/ Sitt på boll', 'balansboj 3x10 Antalet saknas i dokumentet, det här är vårt', 'hoftlyft-ett 3x15'], { ...sogBase, why: 'Lättare med flit. Låt den lugna veckan vara lugn.' }),
  '2:2': strength('Jogg och styrka', ['utfall-klockan 2x2 Varv', 'pinnen 3x10', 'burpees 4x15'], { before: [{ kind: 'open', title: 'Jogga', goal: '5 km', seconds: 1950, hint: 'Lätt jogg. Det är också uppvärmningen.' }], after: SOG_AFTER, line: '5 km lätt jogg och 3 övningar', why: 'Rörelse utan att slita.' }),
  '3:1': strength('Styrka 1', ['plankserie 1x4min', 'situps-boll 3x12', 'chins 3xmax', 'dips 3xmax', 'joystick 3x10', 'statisk-rygg 2x2min'], { ...sogBase, why: 'Bål och överkropp. Två minuter statisk rygg två gånger.' }),
  '3:2': strength('Styrka 2', ['swing 3x15 Två händer, vänster, höger', 'knaboj-stang 3x12', 'draken 2x8/', 'hoftlyft-boll 3x10/', 'marklyft-ett-arm 3x10/', 'rodd-stang 3x10 Hantlar', 'axelpress 3x10 Hantlar'], { ...sogBase, why: 'Hela kroppen i samma rörelse, som när du bär och lyfter.' }),
  '4:1': strength('Styrka 1', ['brutal 3xmax', 'plankserie 1x4min', 'situps-boll 3x15', 'chins 3xmax Gärna 10–15 kg extra', 'dips-ringar 3xmax', 'pendeln 3x8/', 'nacke 2x30s'], { ...sogBase, why: 'Slutfasen. Nu får chinsen extra vikt.' }),
  '4:2': strength('Styrka 2', ['swing 2x15 Två händer, vänster, höger', 'frivandning 3x8 Kettlebell, hantel eller stång', 'enbensknaboj 3x8/ På låda', 'utfall-klockan 3x1 Varv med kettlebell', 'hantelpress-boll 3x10', 'rodd-handst 3x8', 'kobran 2x2min'], { ...sogBase, why: 'Komplexa rörelser. Kvalitet före vikt.' }),
};
const lowImpact = (from: number, to: number) => steady('lopning', 'Kondition utan stötar', [from, to], 'Skidor, cykel, simning, rodd eller crosstrainer', 'Vilar leder och senor men håller motorn igång.', [], 'Jämn, lugn ansträngning.');
const inBoots = (km: number) => run('Jogg i kängor', [`lugnt ${km * 1000}m`], { line: `${String(km).replace('.', ',')} km på terrängspår`, why: 'Korta steg och mjuka landningar. Sluta om det gör ont i underbenen. Stretcha efteråt.', after: LEGS });

/* ---------- Göteborg, Amf 4 ---------- */
const amfS: Record<string, Draft> = {
  '1': strength('Styrka 1, skivstång', ['marklyft 3x10 Skivstång', 'frontboj 3x10 Kettlebell eller hantel', 'renegade 3x10', 'bulgariska 3x10 Med vikt', 'dips 3x5-15'], { warm: JOG, after: LEGS, why: 'Tisdagens pass när du har ett gym. Annars tar du styrka 3.' }),
  '2': strength('Styrka 2, drag och bål', ['chins 3x5-15', 'rodd-inverterad 3x10-15', 'plankan 2x40-120s', 'sidoplanka 2x40-90s/', 'fallkniven 3x5-25'], { warm: JOG, after: LEGS, why: 'Du ska kunna dra upp dig själv och din utrustning ur vattnet.' }),
  '3': strength('Styrka 3, utan redskap', ['stalmannen 3x15/', 'rygglyft 3x10-15', 'ladhopp 3x10-15', 'bulgariska 3x15-20', 'svankpress 3x10-15', 'hoftlyft-ett 3x10-15'], { warm: JOG, after: LEGS, why: 'Tisdagens pass när du inte har ett gym.' }),
};
const amfRun = run('Intervaller', [[4, 'hårt 4min', 'vila 120s']], { line: 'Högintensivt, gärna i uppförsbacke', why: 'Broschyren säger inte hur långa intervallerna ska vara, bara att du ska bli rejält trött flera gånger och vila aktivt. Vi har satt 4 × 4 minuter.', warm: [10, 'Lätt jogg.'], after: EASE });
const amfWeeks: [kg: number, long: number, midweek: boolean][] = [[10, 10, false], [10, 10, false], [14, 14, false], [16, 16, true], [18, 18, false], [20, 20, true], [20, 20, false], [20, 20, true]];

/* ---------- Röjdykare ---------- */
export const BOGDAN: Source = {
  title: 'Försvarsmakten, Vattenövningspass Bogdan inför uttagning mot röjdykarutbildningen',
  where: 'Sida 1 till 4. Originalet är borttaget, länken går till en kopia',
  date: 'Kopia från 28 maj 2024',
  url: 'http://web.archive.org/web/20240528235920/https://jobb.forsvarsmakten.se/siteassets/pdf/info-vattenovningen-bogdan.pdf',
};
const bogdan3 = steady('vatten', 'Bogdan, tre varv', [60, 75], 'Fem minuters vila mellan varven', 'Kör varje varv några minuter långsammare än ditt bästa. Använd Bogdanklockan under Program, så ser personen på land mellantiderna.', [
  { title: 'Uppvärmning', dose: '300 m lugnt', how: 'Frisim, bröstsim och ryggsim. Öva sedan varje moment ett par gånger.' },
  { title: 'Bogdan', dose: '3 varv' }, { title: 'Vila', dose: '5 min mellan varven' }, { title: 'Avsimning', dose: '400 m lugnt' },
], 'Tre varv med fem minuters vila. Någon på land läser upp momenten.');
const bogdanMix = steady('vatten', 'Bogdans moment', [60, 90], 'Alla momenten blandade', 'Uttagningens vattenpass är ungefär 90 minuter långt. Vila 3 minuter per halvtimme.', [
  { title: 'Neddykningar', dose: '5 åt gången', how: 'Fäll dig framåt, låt benen sträckas uppåt och glid ner. Skjut ifrån ordentligt från botten.' },
  { title: 'Kullerbyttor', dose: '5 fram, 5 bak', how: 'Gör dig liten som en boll och veva med armarna.' },
  { title: 'Över och under', dose: 'bassängens bredd', how: 'Simma på ytan, upp på kanten, fem armhävningar, tillbaka under vattnet.' },
  { title: 'Vattentramp', dose: '30 s', how: 'Armarna rakt upp. Tar du ner dem stannar klockan.' },
], 'Blanda momenten. Vila 3 minuter per 30 minuter.');
const rojS = strength('Styrka mot kraven', ['armhavning 3xmax I takt: 25 per minut', 'situps 3xmax I takt', 'ryggres 3xmax I takt', '*chins 3xmax Handflatorna från dig', '*dips 3xmax', 'stepup 2x75/ 40 cm. Bygg upp till 20 kg packning'], { warm: ROW, after: LOOSEN, why: 'Öva på det som prövas, i samma takt. På uttagningen kommer allt efter varandra, med lite vila och när du redan är trött. Dokumentet anger inga set, så uppdelningen är vår.' });
const rojRun = {
  interval: run('Intervaller eller tröskel', [[4, 'hårt 4min', 'vila 120s']], { line: '4 × 4 min hårt', why: 'Dokumentet säger intervaller men inte vilka. Vi har satt 4 × 4 minuter.', warm: [10, 'Lätt jogg.'], after: EASE }),
  threshold: run('Tröskel', [[3, 'tempo 10min', 'vila 120s']], { line: '3 × 10 min', why: 'En fart du kunde hålla i ungefär en timme. Uppdelningen är vår.', warm: [10, 'Lätt jogg.'], after: EASE }),
  slow: run('Långt och långsamt', ['lugnt 60-90min'], { line: '60–90 min i prattempo', why: 'Hela vägen i en fart där du kan prata. Längden är vårt förslag.' }),
};
const rojAims: Aim[] = [
  { label: '3 km', value: 'under 12:30', test: 'lopning3', n: 750 },
  { label: 'Chins', value: '6', test: 'chins', n: 6 }, { label: 'Dips', value: '10', test: 'dips', n: 10 },
  { label: 'Armhävningar i takt', value: '42', test: 'armhavningar', n: 42 }, { label: 'Situps i takt', value: '48', test: 'situps', n: 48 }, { label: 'Ryggresningar i takt', value: '48', test: 'ryggres', n: 48 },
  { label: 'Bogdan, 16 m bassäng', value: '11:15', test: 'bogdan', n: time('11:15') },
];
const ROJDYK: Source = {
  title: 'Försvarsmakten, Utökad mönstring: fysiska krav inför röjdykarutbildningen',
  where: 'Sida 4, exempelveckor',
  date: '20 november 2025',
  url: 'https://www.forsvarsmakten.se/globalassets/03-varnplikt-och-karriar/info-utokad-monstring-infor-rojdykarutbildning2.pdf',
};
const rojNotes = ['De flesta som klarar hela uttagningen springer 3 km under 12:30.', 'Sikta på kraven med 10 till 20 procents marginal. Siffrorna under Sikta på är räknade så.', 'Börja med färre pass om du inte redan är vältränad och van vid mängden.', 'Behöver du mer styrka byter du ut ett vatten- eller löppass.'];

/* ---------- Pliktverket, Träna ---------- */
const TRANA: Source = {
  title: 'Pliktverket och Försvarsmakten, Träna',
  where: 'Sida 48 och 49, tre nivåer av träningsprogram',
  date: '2010',
  url: 'https://www.utbudet.se/storage/ma/ad44f9f1a135484d80e21e8fc64bcf5f/8f1ad5524b3b49b9a5da16f3b1e16a7f/pdf/92E9ADAC8E7F8AA63CF4D6259037E7F628F846D5/Tr%C3%A4na.pdf',
};
const trana = { warm: [10, 'Tio minuter lätt kondition och rörlighet.'] as [number, string], after: [5, 'Stretcha det du har tränat.'] as [number, string] };
const tranaNotes = ['Samma vecka upprepas tills den känns bekväm. Gå då vidare till nästa nivå.', 'Ska du bli dykare byter du marschen och ett pass till mot vattenträning.', 'Öka löpningen med högst fem minuter i veckan.'];
const level = (id: 'trana1' | 'trana2' | 'trana3', n: number, about: string, start: string, sessions: Record<string, Draft>): Programme => ({
  id, name: `Träna, nivå ${n}`, from: 'Pliktverket och Försvarsmakten', about, start, weeks: 0, perWeek: '5 pass', goals: ['monstring'], notes: tranaNotes, source: TRANA,
  periods: [{ from: 1, to: 1, title: 'Veckan', purpose: about, sessions: () => sessions }],
});

const BRAK: Source = {
  title: 'Försvarsmakten, Träningspass Hemvärnet: BRAK', where: 'Länkas från sidan Träning inför Hemvärnet', date: '16 juli 2026',
  url: 'https://www.forsvarsmakten.se/globalassets/02-om-forsvarsmakten/organisation/forsvarsgrenar-och-forband/hemvarnet/hemvarnet/traningspass-hemvarnet-brak.pdf',
};
const block30 = (...ids: string[]) => ids.map((id) => `${id} 30s`);
const a9Run: [minutes: number, rest: string, laps: number][] = [[1, '60s', 10], [1.5, '30s', 10], [2, '30s', 10], [2.5, '30s', 9], [4, '60s', 6], [5, '60s', 5], [6, '60s', 5]];
const a9March: [number, number][] = [[5, 6], [7, 6], [5, 7], [8, 8], [6, 10], [9, 10], [7, 12], [10, 12]];

const LIST: Programme[] = [
  {
    id: 'infor-gu', name: 'Inför grundutbildning', from: 'Försvarsmaktens träningsklubb',
    about: 'Försvarsmaktens eget program för den som ska göra värnplikt. Löpning, styrka utan redskap och marsch som byggs på från 6 km utan packning till 10 km med 15 kg.',
    start: 'Du tränar ibland och kan springa 4 km i ett sträck.', weeks: 12, perWeek: '3 till 5 pass', goals: ['monstring', 'amfibie', 'jagare', 'rojdyk'], source: FMTK, archived: true,
    notes: ['Börja 13 veckor innan du rycker in.', 'Varannan vecka upprepar den förra. Fokusera då på tekniken och öka lite om det kändes bra.', 'Uppvärmning och nedvarvning är förkortade här.'],
    periods: [
      { from: 1, to: 2, title: 'Vänj kroppen', purpose: 'Leder, brosk och senor behöver längre tid än musklerna.', sessions: () => ({ l1: gu.run4, s1: gu.bottom, m1: gu.march6 }) },
      { from: 3, to: 4, title: 'Lägg på vikt', purpose: 'Ett pass till, och ryggsäcken kommer på.', sessions: () => ({ l1: gu.run5, s1: gu.corset, m1: gu.march5, s2: gu.legs }) },
      { from: 5, to: 6, title: 'Mer kondition', purpose: 'Två löppass i veckan, ett långt och ett snabbt.', sessions: () => ({ l1: gu.fast5, s1: gu.torso, l2: gu.thousand, m1: gu.march7 }) },
      { from: 7, to: 8, title: 'Fem pass', purpose: 'Mängden ökar, så nu är sömnen en del av träningen.', sessions: () => ({ l1: gu.run6, s1: gu.command, l2: gu.oxa, s2: gu.whole, m1: gu.march8 }) },
      { from: 9, to: 10, title: 'Toppen', purpose: 'De två tuffaste veckorna.', sessions: () => ({ l1: gu.run6, s1: gu.hop, l2: gu.ten400, s2: gu.gyro, m1: gu.march10 }) },
      { from: 11, to: 11, title: 'Trappa ner', purpose: 'Färre pass, och ett test som visar var du står.', sessions: () => ({ s1: gu.light, l1: gu.test3, s2: gu.short, l2: gu.easy6 }) },
      { from: 12, to: 12, title: 'Vila dig i form', purpose: 'Grundutbildningen tar mer än du tror. Kom utvilad.', sessions: () => ({ s1: gu.light, l1: gu.easy6 }) },
    ],
  },
  {
    id: 'tre-pass', name: 'Tre pass i veckan', from: 'Försvarsmaktens träningsklubb',
    about: 'Åtta veckor som gör träningen till en vana: ett löppass, ett styrkepass och ett kortare pass varje vecka. Nästan ingen utrustning.',
    start: 'Du kan springa 4 km i lugn fart.', weeks: 8, perWeek: '3 pass', goals: ['monstring'], source: { ...FMTK, title: 'Försvarsmaktens träningsklubb, programmet 3 pass i veckan' }, archived: true,
    notes: ['Veckorna går i par. Den andra veckan gör du samma pass igen och tänker mer på utförandet.', 'Målet är tre timmars träning i veckan.', 'Uppvärmning och nedvarvning är förkortade här.'],
    periods: [
      { from: 1, to: 2, title: 'Kom in i det', purpose: 'Vänj kroppen vid tre pass. Lägg kraften på att det blir av.', sessions: () => ({ l1: gu.run4, s1: tre.back, r1: tre.morning }) },
      { from: 3, to: 3, title: 'Längre löpning', purpose: 'Sex kilometer i lagom fart, och två korta styrkepass.', sessions: () => ({ l1: tre.easy6, s1: gu.short, s2: tre.bench }) },
      { from: 4, to: 4, title: 'Längre löpning', purpose: 'Samma vecka igen, med rörlighet i stället för bänken.', sessions: () => ({ l1: tre.easy6, s1: gu.short, r1: tre.morning }) },
      { from: 5, to: 6, title: 'Fart', purpose: 'Korta ruscher i löpningen och mer för ben och bål.', sessions: () => ({ l1: tre.wolf, s1: gu.legs, l2: tre.five }) },
      { from: 7, to: 8, title: 'Allt på en gång', purpose: 'Det tyngsta styrkepasset, och löpning med fart i mitten.', sessions: () => ({ l1: gu.run6, s1: tre.all, r1: tre.spine }) },
    ],
  },
  {
    id: 'utmanaren', name: 'Utmanaren', from: 'Försvarsmaktens träningsklubb',
    about: 'Tolv veckor från motionär till att klara tuffa utmaningar med god kontroll. Löpning, styrka utan redskap och rörlighet varje vecka.',
    start: 'Dokumentet säger bara att du är motionär. Räkna med ett test på 3 km första veckan och 5 km den andra.', weeks: 12, perWeek: '4 till 6 pass', goals: ['monstring'], source: { ...FMTK, title: 'Försvarsmaktens träningsklubb, programmet Utmanaren' }, archived: true,
    notes: [
      'I originalet finns de flesta styrkeövningar på tre nivåer med lika många repetitioner. Gör dem på knä eller grundare om det är för tungt, och med fötterna högt eller djupare om det är för lätt.',
      'Ett pass som ska vara jobbigt ska vara just det, inte väldigt jobbigt.',
      'Gör något ondare än träningsvärk: ta en vecka med cykel eller simning, och börja om en eller två veckor tidigare i programmet. Detsamma gäller efter en förkylning.',
      'Dokumentet säger sällan om antalet gäller per ben eller sida. Vi skriver "per sida" bara där det står.',
      'Uppvärmning och nedvarvning är förkortade här.',
    ],
    periods: [
      { from: 1, to: 1, title: 'Var står du?', purpose: 'Två pass testar styrka och kondition. Skriv upp hur det gick, så har du något att jämföra med.', sessions: () => ({ s1: utm.status, l1: gu.test3, l2: utm.alien, r1: utm.calm }) },
      { from: 2, to: 2, title: 'Hitta nivån', purpose: 'Ett pass till. Blir det för lätt eller för tungt byter du nivå på övningarna.', sessions: () => ({ l1: utm.hills, s1: utm.square, s2: utm.gluteus, l2: utm.pushRun, r1: utm.squatMobility }) },
      { from: 3, to: 3, title: 'Känn efter', purpose: 'Träningsvärk är normalt. Smärta som inte ger sig är det inte, så lägg in mer vila om den kommer.', sessions: () => ({ s1: utm.knees, s2: utm.belly, l1: utm.mix23, r1: tre.morning, l2: utm.five }) },
      { from: 4, to: 4, title: 'Sex pass', purpose: 'Programmets första riktigt tunga vecka. Håll dig till den ansträngning som står på varje pass.', sessions: () => ({ s1: utm.adam, s2: utm.behind, l1: tre.easy6, s3: utm.arms, l2: utm.hills2, r1: tre.spine }) },
      { from: 5, to: 5, title: 'Återhämtning', purpose: 'Fyra pass, så att kroppen hinner ta till sig förra veckan.', sessions: () => ({ s1: kom.core, l1: utm.decelerate, s2: utm.oneLeg, r1: utm.mobility }) },
      { from: 6, to: 6, title: 'Halvvägs', purpose: 'Veckan börjar med 15 km, och resten är anpassat efter det. Pröva gärna en nivå upp.', sessions: () => ({ l1: utm.far, s1: tre.back, s2: kom.legs, l2: utm.kilometres, r1: utm.calm, l3: utm.burpee }) },
      { from: 7, to: 7, title: 'Lugnt, hårt, lugnt', purpose: 'Mjuk början och mjukt slut. Lägg kvaliteten i passen däremellan.', sessions: () => ({ l1: gu.run5, s1: utm.rag, s2: utm.bottomUp, l2: gu.oxa, r1: utm.squatMobility }) },
      { from: 8, to: 8, title: 'Två tredjedelar', purpose: 'Nu ska du känna skillnad i både styrka och återhämtning. Hoppa inte över rörligheten.', sessions: () => ({ l1: utm.arena, s1: gu.torso, l2: gu.run6, r1: tre.morning, l3: utm.rounds }) },
      { from: 9, to: 9, title: 'Få men tuffa', purpose: 'Tre hårda pass och ett lugnt. Lägg helst en vilodag mellan de hårda.', sessions: () => ({ l1: utm.extra, s1: utm.different, l2: utm.pyramid, r1: kom.back }) },
      { from: 10, to: 10, title: 'Sex pass igen', purpose: 'Ben, bål, armar och de hårdaste kilometrarna i programmet.', sessions: () => ({ s1: gu.light, l1: utm.thousands, s2: utm.belt, l2: gu.run5, r1: utm.calm, s3: utm.armLadder }) },
      { from: 11, to: 11, title: 'Snabb och explosiv', purpose: 'Högre löpfart, rörligare höfter och mer kraft i benen.', sessions: () => ({ s1: utm.sumo, l1: tre.five, r1: tre.morning, l2: gu.ten400, s2: utm.dynamite }) },
      { from: 12, to: 12, title: 'Kvittot', purpose: 'Samma test på 3 km som i vecka 1, och sedan 600 repetitioner.', sessions: () => ({ l1: gu.run4, r1: utm.squatMobility, l2: gu.test3, s1: utm.reps600 }) },
    ],
  },
  {
    id: 'kom-igang', name: 'Kom igång', from: 'Försvarsmaktens träningsklubb',
    about: 'Från att varva gång och löpning till fem kilometer i ett sträck, med ett kort styrkepass i veckan.',
    start: 'Inget. Här börjar du om du inte springer i dag.', weeks: 10, perWeek: '3 pass', goals: ['monstring'], source: FMTK, archived: true,
    notes: ['Fortsätt med Inför grundutbildning när du är klar.', 'Hellre för långsamt än för fort.'],
    periods: [
      { from: 1, to: 9, title: 'Mot fem kilometer', purpose: 'Löpningen blir längre och gångpauserna färre för varje vecka.', sessions: (w) => { const [laps, metres, minutes, s] = komWeeks[w - 1]!; return { l1: walkRun(laps, metres, minutes), s1: s, l2: walkRun(laps, metres, minutes) }; } },
      { from: 10, to: 10, title: 'Examen', purpose: 'Fem kilometer utan att gå.', aims: [other('Löpning utan paus', '5 km')], sessions: () => ({ l1: run('Fyra kilometer', ['lugnt 3000m', 'tempo 1000m'], { line: 'Lite fortare den sista', why: 'Genrepet.', warm: START, after: LEGS, minutes: 35 }), s1: kom.oneLeg, l2: run('Fem kilometer', ['lugnt 5000m'], { line: 'I ett sträck', why: 'Det är det här du har tränat för. Börja långsammare än du tror.', warm: START, after: LEGS, minutes: 40 }) }) },
    ],
  },
  {
    id: 'a9', name: 'Åtta veckor till marsch', from: 'Försvarshälsan, Bergslagens artilleriregemente A 9',
    about: 'En mjuk väg till 30 minuters löpning och 10 km marsch med 12 kg, för den som ska rycka in.',
    start: 'Du kan gå en timme. Löpningen börjar med en minut i taget.', weeks: 8, perWeek: '4 pass', goals: ['monstring'], archived: true,
    notes: ['Gå minst 10 000 steg om dagen.', 'Efter vecka 8: öka vikt eller sträcka med högst 10 procent i veckan.', 'Är du van tränar du två eller tre styrkeblock i stället för ett.'],
    source: { title: 'Försvarsmakten, Träna inför inryck, A 9', where: 'Sidan är flyttad, länken går till en kopia', date: 'Kopia från 2024', url: 'http://web.archive.org/web/2024/https://www.forsvarsmakten.se/sv/organisation/bergslagens-artilleriregemente-a-9/varnplikten-pa-a-9/trana-infor-inryck/' },
    periods: [{
      from: 1, to: 8, title: 'Öka tåligheten', purpose: 'Stå, gå och spring regelbundet, och öka lite i taget.', aims: [other('Löpning i ett sträck', '30 min'), other('Marsch', '10 km med 12 kg')],
      sessions: (w) => {
        const r = a9Run[w - 1];
        const jog = r
          ? run('Löpning och gång', [[r[2], `lugnt ${r[0] * 60}s`, `gå ${r[1]}`]], { line: `${r[2]} varv`, why: 'Hur fort det går spelar ingen roll. Att du kommer ut gör det.', warm: START })
          : run('Trettio minuter', ['lugnt 30min'], { line: 'I ett sträck', why: 'Nu utan gångpauser.', warm: START });
        const [km, kg] = a9March[w - 1]!;
        const blocks = [['knaboj', 'armhavning', 'situps', 'bergsklattraren'], ['utfall-fram', 'dips', 'plankan', 'sumohopp'], ['enbensknaboj', 'bergsklattraren', 'rygglyft', 'utfall-sida']];
        return { l1: jog, s1: circuits('Grundstyrka', [[3, ...block30(...blocks[(w - 1) % 3]!)]], { why: 'Trettio sekunder per övning, tre varv. De tre blocken går runt.', warm: START, after: LEGS }), l2: jog, m1: march(km, kg, { why: 'Ett marschpass i veckan. Ingångna skor, dubbla strumpor och hudtejp mot skav.' }) };
      },
    }],
  },
  {
    id: 'amf4', name: 'Marsch med packning', from: 'Amfibieregementet, Amf 4',
    about: 'Två marscher i veckan, från 10 kg till 20 km med 20 kg. Amfibieregementet skrev det för sina egna värnpliktiga, men det passar alla som vill vänja sig vid tung packning.',
    start: 'Du är van att gå med ryggsäck. Vecka 1 har redan 10 km med 10 kg.', weeks: 8, perWeek: '5 pass', goals: ['amfibie', 'monstring', 'rojdyk'],
    notes: ['Är marschen för tung, gör Inför grundutbildning först.', 'Ett dygn mellan löpning och marsch.', 'Vattenvana finns inte med i broschyren. Lägg till det om du siktar på amfibie.', 'Missar du ett pass hoppar du fram till rätt vecka. Missar du flera fortsätter du där du slutade.'],
    source: { title: 'Försvarsmakten, Inryck Göteborgs garnison', where: 'Sida 14 till 21', date: 'Länkad från garnisonens sida 7 april 2026', url: 'https://www.forsvarsmakten.se/globalassets/02-om-forsvarsmakten/organisation/forsvarsgrenar-och-forband/marinen/amf-4-inryck-goteborgs-garnison.pdf' },
    periods: [{
      from: 1, to: 8, title: 'Vänj dig vid vikten', purpose: 'Hela kroppen ska vänja sig vid vikten, inte bara musklerna.', aims: [other('Marsch', '20 km med 20 kg')],
      sessions: (w) => {
        const [kg, far, midweek] = amfWeeks[w - 1]!;
        const short = march(w <= 2 ? 5 : 10, kg, { why: 'Måndagens marsch. Kortare, men med samma vikt som den långa.', ground: 'stig eller terrängspår' });
        const longer = march(far, kg, { why: 'Veckans långa. Gå 50 minuter, vila 10.', ground: 'stig eller terrängspår' });
        return midweek
          ? { m1: short, s1: amfS['1']!, m2: longer, s2: amfS['2']!, l1: amfRun, s3: amfS['3']! }
          : { m1: short, s1: amfS['1']!, l1: amfRun, m2: longer, s2: amfS['2']!, s3: amfS['3']! };
      },
    }],
  },
  {
    id: 'karlskrona', name: 'Löpning, styrka och marsch', from: 'Marinbasen',
    about: 'Tre pass som du upprepar i fyra veckor åt gången. Kräver nästan ingen utrustning, och passar var du än ska rycka in.',
    start: 'Du kan jogga 3 km.', weeks: 12, perWeek: '3 pass', goals: ['monstring', 'amfibie'],
    notes: ['Broschyren säger inte hur ofta passen ska göras. Vi har lagt ett av varje per vecka.', 'Orkar du inte sträckan sänker du först farten, sedan avståndet.', 'Du som redan tränar ska inte sluta med det.'],
    source: { title: 'Försvarsmakten, Inryck Karlskrona garnison', where: 'Sida 16 till 21', date: 'Läst 22 december 2026', url: 'https://www.forsvarsmakten.se/contentassets/039626914c254da185753d1170e6ec8c/inryck-i-karlskrona-garnison.pdf' },
    periods: [
      { from: 1, to: 4, title: 'Grunden', purpose: 'Utan packning.', aims: [other('Utmaning', 'nå tårna med raka knän')], sessions: () => ({ a: run('Löpning', ['lugnt 3500m'], { line: '3–4 km, lågintensivt', why: 'Jämn puls hela vägen.', warm: START, after: LEGS }), b: strength('Styrka', ['knaboj 3x12', 'armhavning 3x12', 'situps 3x12', 'cykel 3x30s'], { warm: JOG, after: LEGS, why: 'Orkar du inte alla, gör så många du kan med rätt teknik.' }), c: march(6, 0, { why: 'Vänj fötterna.', ground: 'stig eller terrängspår' }) }) },
      { from: 5, to: 8, title: 'Med ryggsäck', purpose: 'Fem till tio kilo.', aims: [other('Utmaning', 'rita alfabetet med raka ben')], sessions: () => ({ a: run('Löpning', ['lugnt 5000m'], { line: '4–6 km, lågintensivt', why: 'Samma lugna fart, längre sträcka.', warm: START, after: LEGS }), b: strength('Styrka', ['utfall-fram 3x12', 'knaboj-armar 3x12', 'dips 3x12', 'rygglyft 3x12', 'situps 3x12'], { warm: JOG, after: LEGS, why: 'Broschyren anger två varv av hela listan. Börja med ett.' }), c: march(5, 10, { why: 'Börja med 5 kg och öka till 10 under perioden.', ground: 'stig eller terrängspår' }) }) },
      { from: 9, to: 12, title: 'Fart', purpose: 'Marschen byts mot intervaller.', aims: [other('Utmaning', 'hoppa rakt upp, högre varje vecka')], sessions: () => ({ a: run('Löpning', ['lugnt 6500m'], { line: '5–8 km, lågintensivt', why: 'Programmets längsta löpning.', warm: START, after: LEGS }), b: strength('Styrka', ['utfall-bak 3x12', 'knaboj-armar 3x12', 'dips 3x12', 'rygglyft-ben 3x12', 'cykel 3x30s'], { warm: JOG, after: LEGS, why: 'Broschyren anger två varv av hela listan.' }), c: run('Intervaller', [[12, 'hårt 45s', 'vila 60s']], { line: '12 × 45 s, 1 min aktiv vila', why: 'Var ordentligt varm före den första.', warm: [10, 'Lätt jogg med några ökningar.'], after: EASE }) }) },
    ],
  },
  {
    id: 'fjs', name: 'Uttagning till FJS', from: 'Livregementets husarer, K 3',
    about: 'Fallskärmsjägarnas eget program inför uttagningen. Fem pass i veckan som slutar med 15 km i hård terräng med 20 kg.',
    start: '10 km på 48 min, 3 chins, 5 dips, marklyft 60 kg × 15, sidoplanka och statisk rygg 60 s, och jägartestet utan packning.', weeks: 16, perWeek: '5 pass', goals: ['jagare'], archived: true,
    notes: ['Når du inte startnivån: gör Inför grundutbildning först.', 'Orkar du, lägg till ett sjätte pass: Norska intervaller, ett av styrkepassen eller vatten.', 'Sov minst åtta timmar.', 'Slutmålen är programmets egna. Att nå dem ger dig en chans, inte en plats.'],
    source: { title: 'Försvarsmakten, Träningsprogram inför uttagning till FJS', where: 'Sida 1 till 12. Borttaget från myndighetens sida, länken går till en kopia', date: 'Kopia från 29 april 2025', url: 'http://web.archive.org/web/20250429141641/https://www.forsvarsmakten.se/siteassets/5-organisation/k3/livregementets-husarer/traningsprogram_fjs.pdf' },
    periods: [
      { from: 1, to: 4, title: 'Rutin och teknik', purpose: 'Fem pass i veckan ska bli en vana. Marsch i kängor, 10 minuter per kilometer.', aims: [milen('47:00'), chins(5), dips(10), other('Marklyft 70 kg', '15'), other('Sidoplanka', '80 s')],
        sessions: (w) => ({ p1: fjsRun.distance, p2: fjsS['1:1']!, p3: fjsRun.pyramid, p4: fjsS['1:2']!, p5: march(w <= 2 ? 10 : 15, 0, { why: boots, ground: 'terrängspår i kängor' }) }) },
      { from: 5, to: 5, title: 'Återhämtning', purpose: 'Mindre stötar och lägre intensitet.', sessions: fjsWater },
      { from: 6, to: 10, title: 'Högre intensitet', purpose: 'Samma upplägg, hårdare genomfört. Marsch med 10 kg.', aims: [milen('46:00'), chins(8), dips(15), other('Marklyft 80 kg', '15'), { label: 'Statisk rygg', value: '100 s', test: 'rygg', n: 100 }, { label: 'Jägartest 20 kg', value: '75 per ben', test: 'step', n: 75 }],
        sessions: (w) => ({ p1: w === 10 ? fjsRun.distance20 : w % 2 ? fjsRun.norwegian : fjsRun.distance75, p2: fjsS['3:1']!, p3: fjsRun.velodrome, p4: fjsS['3:2']!, p5: march(w <= 7 ? 10 : 15, 10, { why: 'Leta upp långa backar.', ground: w <= 7 ? 'kuperat terrängspår' : 'hårt kuperat terrängspår' }) }) },
      { from: 11, to: 11, title: 'Återhämtning', purpose: 'Mindre stötar och lägre intensitet.', sessions: fjsWater },
      { from: 12, to: 15, title: 'Fältstark', purpose: 'Löpformen görs om till uthållighet med vikt. Marsch med 20 kg.', aims: [milen('45:00'), chins(10), dips(20), other('Marklyft 80 kg', '20')],
        sessions: (w) => ({ p1: fjsRun.fast10, p2: fjsS['5:1']!, p3: fjsRun.olympus, p4: fjsS['5:2']!, p5: march(w <= 13 ? 10 : 15, 20, { why: 'Långa backar, tung säck, jämn fart.', ground: 'hårt kuperat terrängspår' }) }) },
      { from: 16, to: 16, title: 'Ladda', purpose: 'Aktiv vila före uttagningen i vecka 17.', sessions: () => ({ p1: swim(45, 45), p2: run('Lätt jogg', ['lugnt 5000m'], { line: '5 km långsamt', why: 'Bara för att hålla benen vakna.' }), p3: steady('vila', 'Rörlighet', [30, 30], 'Hela kroppen, gärna massage efteråt', 'Kom till uttagningen utvilad.') }) },
    ],
  },
  {
    id: 'sog', name: 'Uttagning till SOG', from: 'Försvarsmaktens specialförband',
    about: 'Ett halvår mot uttagningen till Särskilda operationsgruppen. Erfarenheten är att det oftast är uthålligheten som brister, så det är den som byggs.',
    start: 'Du tränar redan regelbundet. För att söka behöver du ha gjort grundutbildningen.', weeks: 24, perWeek: '3 till 5 pass', goals: ['sog'],
    notes: ['Låt de lätta veckorna vara lätta. Annars orkar du inte de tunga.', 'Lär in tekniken innan du lägger på vikt.', 'Är du inte van att simma har du stor nytta av extra simträning.', 'Uttagningen ligger i vecka 25 och 26. Veckan före är det total vila.'],
    source: { title: 'Försvarsmakten, Förslag på träningsprogram inför uttagningstest till SOG', where: 'Hela dokumentet, och bilagan Styrketräningsprogram som bara finns som kopia', date: 'Läst 22 december 2026', url: 'https://www.forsvarsmakten.se/globalassets/02-om-forsvarsmakten/myndighetsinformation/dokument/infoblad/traningsprogram-infor-uttagningstester---specialforbanden.pdf' },
    periods: [
      { from: 1, to: 6, title: 'Rutin och teknik', purpose: 'Fem pass i veckan ska bli en vana.', aims: [milen('48:00'), chins(8), dips(14), { label: 'Situps', value: '30', test: 'situps', n: 30 }, other('Knäböj, 80 % av kroppsvikten', '10')],
        sessions: (w) => ({ p1: run('Lätt distans', ['lugnt 45-60min'], { line: '45–60 min, till fots eller på skidor', why: 'Lugnt nog att prata.' }), p2: sogS['1:1']!, p3: run('Snabbdistans', ['tempo 30-45min'], { line: '30–45 min, till fots eller på skidor', why: 'Andfådd men kontrollerad.', warm: [10, 'Lätt jogg.'] }), p4: sogS['1:2']!, p5: march(w <= 2 ? 8 : w <= 4 ? 10 : 12, 0, { why: boots, ground: 'slätt underlag i kängor' }) }) },
      { from: 7, to: 8, title: 'Lätta veckor', purpose: 'Mindre intensitet och mindre stötar.', sessions: () => ({ p1: lowImpact(45, 90), p2: sogS['2:1']!, p3: sogS['2:2']!, p4: march(5, 5, { why: 'Kort och lätt, i kängor.', ground: 'lätt kuperat terrängspår' }) }) },
      { from: 9, to: 14, title: 'Bygg uthållighet', purpose: 'Högre intensitet, och marscher över en mil med ryggsäck.', aims: [milen('46:30'), chins(10), dips(17), other('Knäböj med kroppsvikten', '10'), other('Situps på boll', '15')],
        sessions: (w) => ({ p1: w === 13 ? run('Distans 20 km', ['lugnt 20000m'], { line: 'En gång under vecka 12 till 14', why: 'Ta med vatten.' }) : run('Distans', ['lugnt 60-75min'], { line: '60–75 min, till fots eller på skidor', why: 'Lugnt och länge.' }), p2: sogS['3:1']!, p3: inBoots(w <= 10 ? 2.5 : w <= 12 ? 4 : 6), p4: sogS['3:2']!, p5: march(w <= 10 ? 10 : w <= 12 ? 12 : 14, w <= 10 ? 10 : w <= 12 ? 12 : 14, { why: 'Både sträcka och vikt ökar varannan vecka.', ground: w <= 10 ? 'lätt kuperat terrängspår' : w <= 12 ? 'kuperat terrängspår' : 'hårt kuperat terrängspår' }) }) },
      { from: 15, to: 16, title: 'Lätta veckor', purpose: 'Mindre intensitet och mindre stötar.', sessions: () => ({ p1: lowImpact(45, 90), p2: sogS['2:1']!, p3: sogS['2:2']!, p5: march(7.5, 0, { why: 'Utan vikt, i kängor.', ground: 'kuperat terrängspår' }) }) },
      { from: 17, to: 22, title: 'Fältstark', purpose: 'Löpformen görs om till uthållighet i terräng, med vikt.', aims: [milen('45:00'), chins(12), dips(20), other('Enbensböj', '10 per ben'), other('Bänkpress med kroppsvikten', '3'), other('Snabbmarsch 20 km i uniform', '2:20')],
        sessions: (w) => ({ p1: w === 18 ? run('Distans 20 km', ['lugnt 20000m'], { line: 'En gång under vecka 17 till 19', why: 'Gärna i terräng.' }) : run('Orientering', ['lugnt 60-90min'], { line: '60–90 min med karta och kompass', why: 'Du ska kunna tänka när du är trött.' }), p2: sogS['4:1']!, p3: inBoots(w <= 18 ? 6 : w <= 20 ? 7 : 8), p4: sogS['4:2']!, p5: march(w <= 18 ? 14 : w <= 20 ? 16 : 18, w <= 18 ? 16 : w <= 20 ? 18 : 20, { why: w > 20 ? 'Programmet lägger också till stridsutrustning här. Som civil räcker ryggsäcken.' : 'Varje marsch är längre och tyngre än den förra.', ground: w <= 18 ? 'kuperat terrängspår' : w <= 20 ? 'hårt kuperat terrängspår' : 'blandat, även obanat' }) }) },
      { from: 23, to: 23, title: 'Aktiv vila', purpose: 'Ladda utan att stelna till.', sessions: () => ({ p1: lowImpact(45, 45), p2: sogS['2:1']!, p3: run('Lätt jogg och rörlighet', ['lugnt 5000m'], { line: '5 km lätt', why: 'Avsluta med rörlighet.', after: LOOSEN }) }) },
      { from: 24, to: 24, title: 'Ladda', purpose: 'Ät bra, sov minst åtta timmar och ta hand om fötterna.', sessions: () => ({ p1: run('Lätt jogg', ['lugnt 2000m'], { line: '2 km, mjuk stretch och bastu eller varmt bad', why: 'Det sista passet.', after: LOOSEN }), p2: steady('vila', 'Massage, ben', [30, 45], 'Vader, lår och säte', 'Återhämtning som ett pass.'), p3: steady('vila', 'Massage, rygg', [30, 45], 'Rygg och nacke', 'Sedan total vila fram till uttagningen.') }) },
    ],
  },
  ...([
    ['rojdyk-vatten', 'Röjdykare, mer vatten', 'För dig som springer bra men behöver bli tryggare i vattnet.', { d1: bogdan3, d2: rojS, d3: swim(60, 90), d4: rojRun.interval, d5: bogdanMix, d6: rojS }],
    ['rojdyk-lop', 'Röjdykare, mer löpning', 'För dig som är stark i vattnet men behöver bli snabbare på land.', { d1: rojRun.interval, d2: rojS, d3: rojRun.slow, d4: bogdan3, d5: rojS, d6: rojRun.threshold }],
  ] as const).map(([id, name, about, sessions]): Programme => ({
    id, name, about: `${about} Försvarsmaktens exempelvecka inför utökad mönstring.`, from: 'Försvarsmakten, röjdykarna', start: 'Du är vältränad och van vid fem pass i veckan. Annars tar du färre.', weeks: 0, perWeek: '6 pass', goals: ['rojdyk'], notes: rojNotes, source: ROJDYK,
    periods: [{ from: 1, to: 1, title: 'Veckan', purpose: 'Upprepa och justera efter det du är sämst på. Sjunde dagen är vila.', aims: rojAims, sessions: () => sessions }],
  })),
  level('trana1', 1, 'För dig som inte är van vid styrka och löpning.', 'Inget särskilt.', {
    p1: run('Distans', ['lugnt 20-45min'], { line: '20–45 min', why: 'Börja på 20 och lägg till fem i veckan.' }),
    p2: strength('Styrka, överkropp', ['marklyft 3x12 Lätt vikt', 'dips 3x10', 'rygglyft 3x20', 'rotationsdrag 3x10', 'armhavning 3xmax', 'diagonal-golv 3x10'], { ...trana, why: 'Teknik före vikt.' }),
    p3: steady('lopning', 'Kondition utan stötar', [45, 60], 'Simning, cykel eller skidor', 'Vilar benen från löpningen.'),
    p4: strength('Styrka, ben och bål', ['knaboj 3x15', 'stepup 3x15', 'hoftlyft 3x12', 'tahavning 3x20', 'situps 3x12', 'plankan 2x1min', 'sidoplanka 2x1min'], { ...trana, why: 'Benen bär allt.' }),
    p5: march(8, 0, { why: '5 till 10 km. Första timmen alltid utan packning när du är ny.', ground: 'i kängor' }),
  }),
  level('trana2', 2, 'För dig som har tränat både kondition och styrka en tid.', '45 minuters löpning och några chins.', {
    p1: run('Distans', ['lugnt 45min'], { line: '45 min', why: 'Prattempo.' }),
    p2: strength('Styrka, överkropp', ['marklyft 3x10', 'dips 3x10 Raka ben', 'twist-handst 2x10', 'rygglyft 3x20', 'chins 3xmax', 'diagonal-boll 3x10', 'armhavning 3xmax', 'rotationsdrag 3x10 På ett ben'], { ...trana, why: 'Flera övningar kräver nu balans också.' }),
    p3: run('Snabbdistans', ['tempo 45min'], { line: '45 min i tempo', why: 'Andfådd men jämn.' }),
    p4: strength('Styrka, ben och bål', ['utfall-gang 3x15', 'hoftlyft-ett 3x12', 'tahavning-ett 3x20', 'situps-boll 3xmax', 'stepup 3x15', 'plankan 2x2min', 'benlyft-boll 2x10'], { ...trana, why: 'Ett ben i taget.' }),
    p5: march(10, 10, { why: '8 till 12 km med ryggsäck från 10 kg.', ground: 'i kängor' }),
  }),
  level('trana3', 3, 'Målnivån. Klarar du den vecka efter vecka har du en mycket bra grund.', 'En timmes löpning och säker teknik i styrkeövningarna.', {
    p1: run('Distans', ['lugnt 60min'], { line: '60 min', why: 'Prattempo.' }),
    p2: strength('Styrka, överkropp', ['marklyft-ett-arm 3x10', 'dips 3xmax Fritt hängande', 'twist-handst 2x10', 'rygglyft-boll 3x15', 'chins 3xmax', 'armhavning-boll 3xmax', 'diagonal-boll 3x10 Knästående', 'rotationsdrag 3x10 På ett ben'], { ...trana, why: 'Maxset i allt som drar och trycker.' }),
    p3: run('Intervaller', [[5, 'hårt 4min', 'vila 240s']], { line: '30–60 min, till exempel 4 min hårt och 4 min lugnt', why: 'Boken föreslår också 70 sekunder med 20 vila, eller 15 med 15.', warm: [10, 'Lätt jogg.'], after: EASE }),
    p4: strength('Styrka, ben och bål', ['enbensknaboj 3x10', 'utfall-rotation 3x15', 'hoftlyft-boll 3x10', 'tahavning-ett 3x12 Gärna med hantel', 'situps-boll 3x12', 'benlyft-boll 2x10', 'plankan-boll 2xmax', 'korset 2x6'], { ...trana, why: 'Kräver kontroll, inte bara kraft.' }),
    p5: march(12, 15, { why: '10 till 15 km med 15 till 20 kg.', ground: 'i kängor' }),
  }),
  {
    id: 'brak', name: 'Korta pass', from: 'Hemvärnet, BRAK', about: 'Buk, rygg, armar och knän. Fyra pass på 2 till 27 minuter för dagar när du inte hinner mer.', start: 'Inget. Du behöver bara golvyta.', weeks: 0, perWeek: 'när du vill', goals: ['monstring'],
    notes: ['Hemvärnets soldater uppmanas att göra BRAK före varje övningsdag.', 'Kontrollen i Hemvärnets introduktionsutbildning: 5 km marsch med 10 till 15 kg inom 60 minuter.'], source: BRAK,
    periods: [{ from: 1, to: 1, title: 'Passen', purpose: 'Välj det som passar dagen.', sessions: () => ({
      stark: circuits('Stark', [[3, 'knaboj 45s', 'armhavning 45s', 'tahavning 45s', 'situps 45s', 'utfall-bak 45s', 'plankrodd 45s', 'marklyft-ett-ben 30s/', 'bergsklattraren 45s']], { why: 'Eget tempo och god teknik. Ett till tre varv.', line: 'Hela kroppen på tid' }),
      flas: circuits('Flås', [[3, 'sumohopp 30s', 'bergsklattraren 30s']], { why: 'Får upp pulsen på fem minuter. Arbeta 30 sekunder och andas 15 innan du går vidare.', line: 'Två övningar, tre varv' }),
      flex: steady('vila', 'Rörlighet', [10, 10], 'Nacke, rygg och höfter', 'Gör det gärna varje morgon, eller när du har burit länge.', [{ title: 'Böj fram och bak', dose: '30 s' }, { title: 'Böj åt sidorna', dose: '30 s' }, { title: 'Vrid', dose: '30 s' }, { title: 'Cirklar', dose: '30 s' }, { title: 'Fäll fram med armarna bakåt', dose: '30 s' }, { title: 'Djup sumosittning', dose: '1 min' }], 'Låt varje rörelse ta en halv minut.'),
      mikro: circuits('Mikro', [[2, 'knaboj 45s', 'sumohopp 30s', 'armhavning 45s']], { why: 'Efter en lång stund vid skrivbordet.', line: 'Fyra minuter' }),
    }) }],
  },
];
export const PROGRAMMES = Object.fromEntries(LIST.map((p) => [p.id, p])) as Record<ProgrammeId, Programme>;
export const ALL = LIST;

export const forGoal = (goal: GoalId) => LIST.filter((p) => p.goals.includes(goal)).sort((a, b) => a.goals.indexOf(goal) - b.goals.indexOf(goal));
export const periodOf = (p: Programme, week: number) => (p.weeks ? p.periods.find((x) => week >= x.from && week <= x.to)! : p.periods[0]!);
/** The last aims of the programme: what it wants you to be able to do when it ends. */
export const finalAims = (p: Programme) => p.periods.findLast((x) => x.aims)?.aims ?? [];

export function weekOf(p: Programme, week: number): Session[] {
  return Object.entries(periodOf(p, week).sessions(week)).map(([id, draft]) => ({ ...draft, key: `${p.id}:${week}:${id}` }));
}
export function findSession(key: string): { programme: Programme; week: number; session: Session } | null {
  const [id, w] = key.split(':');
  const programme = PROGRAMMES[id as ProgrammeId];
  const week = Number(w);
  if (!programme || !(week >= 1) || (programme.weeks && week > programme.weeks)) return null;
  const session = weekOf(programme, week).find((s) => s.key === key);
  return session ? { programme, week, session } : null;
}
export const KINDS: Record<Kind, string> = { lopning: 'Kondition', styrka: 'Styrka', marsch: 'Marsch', vatten: 'Vatten', vila: 'Återhämtning' };
/** What to reach for now: the aims of this period, or of the next one that has any. */
export const aimsNow = (p: Programme, week: number) => (p.weeks ? p.periods.find((x) => x.to >= week && x.aims) : p.periods[0]) ?? null;
