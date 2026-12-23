import type { Source } from '../signal/alphabets.ts';
import { shuffle, type Random } from '../quiz/logic.ts';

/**
 * A conversation to practise aloud. The questions are ours. The authority only says what the talk is about: you, your schooling,
 * your family and your interests, and that it also weighs up who can take on more responsibility.
 */
export const SAMTAL_SOURCES: Source[] = [
  { title: 'Pliktguiden, Testerna på mönstringen', where: 'Avsnittet om psykologintervjun', date: 'Läst 23 december 2026', url: 'https://pliktguiden.pliktverket.se/monstring/sa-gar-monstringen-till/testerna-pa-monstringen' },
  { title: 'Plikt- och prövningsverket, Mönstringshandboken för födda 2008', where: 'Sida 31', date: '2026', url: 'https://www.pliktverket.se/download/18.6a73a8e19d24d2cc457625/1774948808233/Pliktverket_Monstringsboken_f2008_webbversion.pdf' },
];

/** What a full answer holds. When one is missing, the psychologist would ask for it. */
export type Trait = 'exempel' | 'jag' | 'kansla' | 'lart' | 'svagt' | 'andra' | 'varfor';
export const TRAITS: Record<Trait, { said: string; advice: string }> = {
  exempel: { said: 'Jag berättade om en bestämd gång', advice: 'Berätta om en bestämd gång: var du var, vad som hände och hur det slutade.' },
  jag: { said: 'Jag sa vad just jag gjorde', advice: 'Säg ”jag” i stället för ”vi” när du berättar vad du gjorde.' },
  kansla: { said: 'Jag sa hur det kändes', advice: 'Sätt ord på hur det kändes. Det är inte svaghet, det visar att du känner dig själv.' },
  lart: { said: 'Jag sa vad jag lärde mig', advice: 'Avsluta med vad du tog med dig, eller vad du skulle göra annorlunda.' },
  svagt: { said: 'Jag var ärlig om det som inte är bra', advice: 'Nämn en verklig svaghet och vad du gör åt den. ”Jag är för noggrann” säger ingenting.' },
  andra: { said: 'Jag tog med hur andra ser på det', advice: 'Tänk efter hur en vän eller lärare skulle beskriva samma sak.' },
  varfor: { said: 'Jag sa varför', advice: 'Säg skälet, inte bara svaret. Det är ditt eget skäl som är intressant.' },
};
export type Question = { id: string; theme: string; ask: string; follow: Partial<Record<Trait, string>> };

const T = { dig: 'Du själv', skola: 'Skola och arbete', familj: 'Familj och vänner', fritid: 'Fritid', press: 'Motgång och press', grupp: 'I grupp', ansvar: 'Ansvar', tjanst: 'Tjänsten' };
export const THEMES = Object.values(T);
export const QUESTIONS: Question[] = [
  { id: 'vem', theme: T.dig, ask: 'Berätta lite om dig själv. Hur är du som person?', follow: { exempel: 'Du använde några ord om dig själv. När märktes det senast?', svagt: 'Och vad har du svårare för?', andra: 'Hur tror du att din bästa vän skulle beskriva dig?' } },
  { id: 'vecka', theme: T.dig, ask: 'Hur ser en vanlig vecka ut för dig just nu?', follow: { kansla: 'Vilken del av veckan mår du bäst av?', varfor: 'Varför har du valt att lägga tiden på just det?' } },
  { id: 'andra', theme: T.dig, ask: 'Vad skulle du vilja ändra på hos dig själv?', follow: { exempel: 'Kan du berätta om en gång när det ställde till det?', lart: 'Vad har du gjort åt det hittills?', svagt: 'Är det en verklig svaghet, eller en som låter bra?' } },
  { id: 'skola', theme: T.skola, ask: 'Hur har skolan gått för dig?', follow: { varfor: 'Vad beror det på, tror du?', jag: 'Vad gjorde du själv för att det skulle gå så?', svagt: 'Vad har varit svårast?' } },
  { id: 'franvaro', theme: T.skola, ask: 'Berätta om något i skolan eller på ett jobb som du inte hade lust med men gjorde ändå.', follow: { exempel: 'Vilken gång tänker du på?', varfor: 'Vad fick dig att göra det?', lart: 'Hur gör du i dag när lusten saknas?' } },
  { id: 'kritik', theme: T.skola, ask: 'När fick du senast kritik? Vad gjorde du av den?', follow: { exempel: 'Vad var det personen sa?', kansla: 'Hur kändes det just då?', lart: 'Vad har du ändrat sedan dess?' } },
  { id: 'hemma', theme: T.familj, ask: 'Hur är det hemma hos dig? Vilka är viktiga för dig?', follow: { varfor: 'Vad är det som gör dem viktiga?', kansla: 'Hur blir det att vara borta från dem länge?' } },
  { id: 'brak', theme: T.familj, ask: 'Vad händer när du blir osams med någon du tycker om?', follow: { exempel: 'Hur var det senaste gången?', jag: 'Vad gjorde du för att lösa det?', andra: 'Hur såg den andra på saken?' } },
  { id: 'prata', theme: T.familj, ask: 'Vem pratar du med när något är jobbigt?', follow: { exempel: 'När gjorde du det senast?', varfor: 'Varför just den personen?' } },
  { id: 'intresse', theme: T.fritid, ask: 'Vad tycker du mest om att göra när du är ledig?', follow: { varfor: 'Vad är det i det som drar?', exempel: 'Berätta om senaste gången det var riktigt bra.' } },
  { id: 'slutat', theme: T.fritid, ask: 'Berätta om något du har hållit på med länge, eller något du slutade med.', follow: { varfor: 'Vad var det som avgjorde?', lart: 'Hur ser du på det beslutet i dag?', kansla: 'Hur var det att fortsätta när det var tråkigt?' } },
  { id: 'motgang', theme: T.press, ask: 'Berätta om en motgång. Vad hände, och hur tog du dig igenom den?', follow: { exempel: 'Vad var det som hände, från början?', jag: 'Vad gjorde du själv?', kansla: 'Hur mådde du medan det pågick?', lart: 'Vad tog du med dig?' } },
  { id: 'stress', theme: T.press, ask: 'Hur märker andra att du är stressad?', follow: { andra: 'Vad har någon faktiskt sagt till dig?', exempel: 'När var det så senast?', lart: 'Vad gör du för att komma ner i varv?' } },
  { id: 'somn', theme: T.press, ask: 'Tänk dig att du har sovit tre timmar, är kall och våt, och någon ber dig om en sak till. Vad händer?', follow: { exempel: 'När har du varit i närheten av det?', svagt: 'Hur är du när du är som sämst?', jag: 'Vad gör du för att klara det?' } },
  { id: 'regler', theme: T.press, ask: 'Berätta om en gång när du bröt mot en regel.', follow: { exempel: 'Vad var det för regel?', varfor: 'Hur tänkte du?', lart: 'Skulle du göra likadant i dag?' } },
  { id: 'roll', theme: T.grupp, ask: 'Vilken roll brukar du få i en grupp?', follow: { exempel: 'Ta ett grupparbete eller en match. Vad gjorde du?', andra: 'Vad skulle de andra i gruppen säga?', svagt: 'Vad är du sämre på i en grupp?' } },
  { id: 'annorlunda', theme: T.grupp, ask: 'Hur är det för dig att bo tätt inpå människor du inte har valt själv?', follow: { exempel: 'När har du gjort det?', svagt: 'Vad skulle irritera dig mest?', jag: 'Vad gör du då?' } },
  { id: 'utanfor', theme: T.grupp, ask: 'Vad gör du om någon i gruppen hamnar utanför?', follow: { exempel: 'Har du varit med om det?', jag: 'Vad gjorde du då, eller vad lät du bli?', lart: 'Vad skulle du göra i dag?' } },
  { id: 'leda', theme: T.ansvar, ask: 'När har du haft ansvar för andra?', follow: { exempel: 'Berätta om ett tillfälle.', jag: 'Vad bestämde du?', svagt: 'Vad gick mindre bra?', andra: 'Vad tyckte de du ansvarade för?' } },
  { id: 'beslut', theme: T.ansvar, ask: 'Berätta om ett beslut som var svårt att fatta.', follow: { varfor: 'Vad vägde tyngst?', kansla: 'Hur var det efteråt?', lart: 'Var det rätt beslut?' } },
  { id: 'sagaifran', theme: T.ansvar, ask: 'Någon som bestämmer över dig säger åt dig att göra något du tycker är fel. Vad gör du?', follow: { exempel: 'Har det hänt på riktigt?', varfor: 'Var går gränsen för dig?', jag: 'Hur säger du det till personen?' } },
  { id: 'varfor', theme: T.tjanst, ask: 'Hur ser du på att göra värnplikt?', follow: { varfor: 'Vad är ditt eget skäl?', svagt: 'Vad är du mest osäker på?', kansla: 'Hur känns det att det kan bli du?' } },
  { id: 'vapen', theme: T.tjanst, ask: 'I tjänsten kan du behöva använda vapen mot en annan människa. Hur tänker du om det?', follow: { kansla: 'Vad känner du när du tänker på det?', varfor: 'Hur har du kommit fram till det?' } },
  { id: 'svarast', theme: T.tjanst, ask: 'Vad tror du blir svårast för dig under grundutbildningen?', follow: { varfor: 'Varför just det?', exempel: 'När har du klarat något liknande?', lart: 'Vad kan du göra åt det redan nu?' } },
];
/** One question from every theme, in the order a conversation tends to take. */
export const conversation = (r: Random = Math.random): Question[] =>
  THEMES.map((theme) => shuffle(QUESTIONS.filter((q) => q.theme === theme), r)[0]!);
/** The most telling thing that was left out, and the question it leads to. */
export const followUp = (q: Question, said: readonly Trait[]): Trait | null =>
  (Object.keys(q.follow) as Trait[]).find((t) => !said.includes(t)) ?? null;
/** What was left out most often, for the summary. */
export function leftOut(answers: { q: Question; said: Trait[] }[]): { trait: Trait; times: number; of: number }[] {
  return (Object.keys(TRAITS) as Trait[]).map((trait) => {
    const asked = answers.filter((a) => a.q.follow[trait]);
    return { trait, of: asked.length, times: asked.filter((a) => !a.said.includes(trait)).length };
  }).filter((x) => x.times > 0).sort((a, b) => b.times / b.of - a.times / a.of || b.times - a.times);
}
