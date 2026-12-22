import { from } from '../facts/sources.ts';
import type { Source } from '../signal/alphabets.ts';

/** `items` are in the order they are said or done. The first part is what you remember it by. */
export type Rule = { id: string; name: string; use: string; group: string; items: [mark: string, word: string, text?: string][]; source: Source; note?: string };
const REPORT = 'Rapportera';
const ORDER = 'Ge order';
const TASK = 'Lös uppgiften';
const HURT = 'Skadad';
export const RULE_GROUPS = [REPORT, HURT, ORDER, TASK];

export const RULES: Rule[] = [
  {
    id: '7s', name: '7S', use: 'När du rapporterar något du har sett', group: REPORT, source: from('hv1', 'Sidan 65'),
    items: [['S', 'Stund', 'När det hände'], ['S', 'Ställe', 'Var det hände'], ['S', 'Styrka', 'Hur många'], ['S', 'Slag', 'Vilken sorts motståndare eller objekt'], ['S', 'Sysselsättning', 'Vad de gör'], ['S', 'Symbol', 'Märkning, siffror, förbandstecken och färg'], ['S', 'Sagesman', 'Vem som såg det']],
    note: 'Vid behov lägger du till Sedan: vad du själv gör härnäst.',
  },
  {
    id: 'fors', name: 'FORS', use: 'Lägesrapport till chefen', group: REPORT, source: from('hv1', 'Sidan 65'),
    items: [['F', 'Förbandets position'], ['O', 'Orientering', 'Om motståndaren'], ['R', 'Redogörelse', 'Vad ni har gjort, gör och ska göra'], ['S', 'Slutsatser']],
  },
  {
    id: 'pedars', name: 'PEDARS', use: 'Rapport om vad gruppen har och behöver', group: REPORT, source: from('hv3', 'Sidorna 44–46'),
    items: [['P', 'Personal'], ['E', 'Ersättning', 'Av andra förnödenheter'], ['D', 'Drivmedel'], ['A', 'Ammunition'], ['R', 'Reparationer'], ['S', 'Stridsvärde']],
  },
  {
    id: 'vissstbo', name: 'VISSSTBO', use: 'Målrapport när du begär indirekt eld', group: REPORT, source: from('hv3', 'Sidan 57'),
    items: [['V', 'Vem', 'Din anropssignal'], ['I', 'Indirekt eld erfordras', 'Vad du vill ha'], ['S', 'Ställe', 'Koordinater eller målnummer'], ['S', 'Styrka', 'Typ av motståndare'], ['S', 'Sysselsättning', 'Vad de gör'], ['T', 'Terräng'], ['B', 'Bredd', 'Hur stort målet är'], ['O', 'Observationsriktning', 'Riktningen från dig till målet']],
  },
  {
    id: 'methane', name: 'METHANE', use: 'Första rapporten från en skadeplats', group: HURT, source: from('hv3', 'Sidorna 50–51'),
    items: [['M', 'My call sign', 'Din anropssignal'], ['E', 'Exact location', 'Exakt plats'], ['T', 'Type of incident', 'Vad som har hänt'], ['H', 'Hazards', 'Faror, nu och möjliga'], ['A', 'Access', 'Väg fram och plats för helikopter'], ['N', 'Numbers', 'Antal skadade och prioritet'], ['E', 'Emergency assets', 'Hjälp på plats och hjälp du behöver']],
  },
  {
    id: 'mist', name: 'MIST', use: 'När du lämnar över en skadad', group: HURT, source: from('hv3', 'Kapitel 15, Försvarsmedicin'),
    items: [['M', 'Mechanism of injury', 'Vad som orsakade skadan'], ['I', 'Injuries found', 'Skador du har hittat'], ['S', 'Signs and symptoms', 'Symtom och vitala värden'], ['T', 'Treatment given', 'Vad du har gjort']],
  },
  {
    id: 'fempunkt', name: 'Fempunktsorder', use: 'Ordning för en stridsorder', group: ORDER, source: from('hv3', 'Sidorna 60–61'),
    items: [['1', 'Orientering', 'Motståndaren, civila, egna förband, terrängen och understöd'], ['2', 'Uppgift', 'Vad vi ska göra, och i vilket syfte'], ['3', 'Genomförande', 'Beslut, uppgifter till var och en, insatsregler och samordning'], ['4', 'Logistik', 'Vägar, samlingsplats, ammunition, mat och vatten'], ['5', 'Ledning', 'Var cheferna finns']],
  },
  {
    id: 'obo', name: 'OBO', use: 'Kort order till gruppen', group: ORDER, source: from('hv3', 'Sidan 61'),
    items: [['O', 'Orientering'], ['B', 'Beslut'], ['O', 'Order']],
  },
  {
    id: 'osk', name: 'OSK', use: 'När ni understödjer en sidogrupp', group: ORDER, source: from('hv3', 'Sidan 62'),
    items: [['O', 'Orientering'], ['S', 'Skjutgräns'], ['K', 'Kommando']],
  },
  {
    id: 'eldkommando', name: 'Eldkommando', use: 'Uppgifterna i den ordning de sägs', group: ORDER, source: from('soldf', 'Sidan 212'),
    items: [['1', 'Vilka det gäller', '”1. grupp!”'], ['2', 'Ammunition'], ['3', 'Tempering'], ['4', 'Mål', '”Klockan två, stora stenen, skyttar!”'], ['5', 'Eldfördelning'], ['6', 'Avstånd', '”300!”'], ['7', 'Sidfart'], ['8', 'Eldgivningssätt'], ['9', 'Antal skott', '”Tio skott!”'], ['10', 'Eldöppnande', '”Eld!”']],
    note: 'Säg bara det som behövs. När det är bråttom räcker mål och eldöppnande.',
  },
  {
    id: 'malangivning', name: 'Målangivning', use: 'Få någon annan att se det du ser', group: ORDER, source: from('soldf', 'Sidan 34'),
    items: [['1', 'Utgångspunkt', '”Björken!”'], ['2', 'Riktning', '”Höger!”'], ['3', 'Vinkelmått', '”Tre fingrar!”'], ['4', 'Mål', '”Stridsvagn!”']],
  },
  {
    id: 'obslosa', name: 'OBSLÖSA', use: 'Vad en post måste veta', group: TASK, source: from('soldf', 'Sidan 146'),
    items: [['O', 'Orientering', 'Terrängen, fienden, våra förband och civila'], ['B', 'Bevakningsområde', 'Gräns till vänster och till höger'], ['S', 'Sätt att tillkalla chef'], ['L', 'Lösen'], ['Ö', 'Öppna eld', 'När du får göra det'], ['S', 'Ställning och utrustning'], ['A', 'Avlösning']],
    note: 'En kort instruktion ska alltid ha bevakningsområde, sätt att tillkalla chef och öppna eld.',
  },
  {
    id: 'solo', name: 'SOLO', use: 'När du går som patrullerande post', group: TASK, source: from('soldf', 'Sidan 142'),
    items: [['S', 'Stanna'], ['O', 'Observera'], ['L', 'Lyssna'], ['O', 'Ofta']],
  },
  {
    id: 'rassoika', name: 'RASSOIKA', use: 'Patrullchefens åtgärder innan ni går ut', group: TASK, source: from('soldf', 'Sidan 174'),
    items: [['R', 'Repetera', 'Uppgiften, så att du säkert har förstått'], ['A', 'Avdela', 'Vilka som ska med, och din ställföreträdare'], ['S', 'Samla', 'Patrullen på en skyddad plats'], ['S', 'Stridsberedskapen', 'Höj den. Hämta materiel och maskera'], ['O', 'Orientera', 'Om fienden, uppgiften, lösen och återsamling'], ['I', 'Indela', 'Orienterare, spejare, signalist och uppsikt'], ['K', 'Kontrollera', 'Att alla vet sin uppgift och att inget skramlar'], ['A', 'Anmäl', 'Att patrullen är klar att gå']],
  },
  {
    id: 'eldforb', name: 'Eldförberedelser', use: 'När gruppen intar sin stridsställning', group: TASK, source: from('soldf', 'Sidan 234'),
    items: [['E', 'Eldställning'], ['O', 'Observatör'], ['B', 'Bevakningsområde'], ['U', 'Utgångspunkter', 'För målangivning'], ['S', 'Samband'], ['A', 'Am- och skaderapport'], ['R', 'Rapport till plutonchefen'], ['E', 'Eldställningar förbättras']],
  },
];
export const RULE = Object.fromEntries(RULES.map((r) => [r.id, r]));
/** Rules long enough to ask about with four answers. */
export const ASKED = RULES.filter((r) => r.items.length >= 5);
