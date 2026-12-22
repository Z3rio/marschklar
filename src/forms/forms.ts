import { from } from '../facts/sources.ts';
import type { Source } from '../signal/alphabets.ts';

/** Something to fill in and read out, in the order it is said. Nothing written here is ever saved. */
export type FormField = { label: string; hint?: string; choices?: string[]; now?: true };
export type Form = { id: string; name: string; text: string; fields: FormField[]; end?: string; source: Source; rule?: string };

export const FORMS: Form[] = [
  {
    id: '7s', name: '7S-rapport', text: 'Det du har sett, i rätt ordning', rule: '7s', source: from('hv1', 'Sidan 65'),
    fields: [
      { label: 'Stund', hint: 'När hände det?', now: true }, { label: 'Ställe', hint: 'Var?' }, { label: 'Styrka', hint: 'Hur många?' }, { label: 'Slag', hint: 'Vilken sort?' },
      { label: 'Sysselsättning', hint: 'Vad gör de?' }, { label: 'Symbol', hint: 'Märkning, siffror, färg' }, { label: 'Sagesman', hint: 'Vem såg det?' }, { label: 'Sedan', hint: 'Vad gör du nu? Vid behov' },
    ],
  },
  {
    id: 'order', name: 'Fempunktsorder', text: 'Order till gruppen, punkt för punkt', rule: 'fempunkt', source: from('hv3', 'Sidorna 60–61'), end: 'Slut! Frågor? Repetera! Verkställ!',
    fields: [
      { label: 'Orientering, motståndaren', hint: 'Styrka, plats och vad de gör' }, { label: 'Orientering, egna och civila', hint: 'Plutonens uppgift, grannar, civila' }, { label: 'Orientering, terräng och understöd', hint: 'Terräng, väder och vem som stöttar' },
      { label: 'Uppgift', hint: 'Vår grupp ska …, i syfte att …' }, { label: 'Beslut', hint: 'Inledningsvis …, därefter …, slutligen …' }, { label: 'Order till var och en', hint: 'Första omgången …, andra omgången …' },
      { label: 'Insatsregler och samordning', hint: 'Regler, gränser, tider och igenkänning' }, { label: 'Logistik', hint: 'Väg, samlingsplats, ammunition, mat, vatten' }, { label: 'Ledning', hint: 'Var är chefen och ställföreträdaren?' },
    ],
  },
  {
    id: 'post', name: 'Postinstruktion', text: 'OBSLÖSA, till den som ska stå post', rule: 'obslosa', source: from('soldf', 'Sidan 146'),
    fields: [
      { label: 'Orientering', hint: 'Terräng, fienden, våra förband, civila' }, { label: 'Bevakningsområde', hint: 'Gräns till vänster och till höger' }, { label: 'Sätt att tillkalla chef' }, { label: 'Lösen', hint: 'Säg den muntligt. Skriv inte en riktig här' },
      { label: 'Öppna eld', hint: 'När?' }, { label: 'Ställning och utrustning' }, { label: 'Avlösning', hint: 'När och hur?' },
    ],
  },
  {
    id: 'eld', name: 'Målrapport för indirekt eld', text: 'VISSSTBO, från observatör till eldledare', rule: 'vissstbo', source: from('hv3', 'Sidorna 56–58'), end: 'Klart slut',
    fields: [
      { label: 'Vem', hint: 'Din anropssignal' }, { label: 'Indirekt eld erfordras', choices: ['Indirekt eld erfordras'] }, { label: 'Ställe', hint: 'Koordinater eller målnummer' }, { label: 'Styrka', hint: 'Typ av motståndare' }, { label: 'Sysselsättning' },
      { label: 'Terräng', choices: ['Öppen terräng', 'Skog', 'Bebyggelse'] }, { label: 'Bredd', hint: 'Till exempel 50 gånger 50 meter' }, { label: 'Observationsriktning', hint: 'I streck' },
    ],
  },
  {
    id: 'skada', name: 'Skaderapport', text: 'METHANE, den första rapporten', rule: 'methane', source: from('hv3', 'Sidorna 50–51'),
    fields: [
      { label: 'Anropssignal' }, { label: 'Exakt plats' }, { label: 'Typ av händelse' }, { label: 'Faror', hint: 'Nu och möjliga' }, { label: 'Väg fram', hint: 'Och plats för helikopter' },
      { label: 'Antal skadade och prioritet', hint: 'T1 mycket brådskande, T2 brådskande, T3 ej brådskande, T4 expektans' }, { label: 'Hjälp på plats och hjälp du behöver' },
    ],
  },
  {
    id: 'medevac', name: 'Hämtning av skadade', text: 'MEDEVAC, nio rader i fast ordning', source: from('hv3', 'Sidorna 51–52'),
    fields: [
      { label: '1. Hämtplats', hint: 'Exakt position' }, { label: '2. Frekvens och anropssignal', hint: 'Vid hämtplatsen' }, { label: '3. Antal och prioritet', hint: 'A mycket brådskande, B med kirurgi, C brådskande, D rutin, E kan vänta' }, { label: '4. Särskild utrustning' },
      { label: '5. Liggande och sittande', hint: 'L liggande, A sittande' }, { label: '6. Säkerhet på platsen', choices: ['N, ingen motståndare', 'P, möjlig motståndare', 'E, bekräftad motståndare', 'X, i strid'] }, { label: '7. Märkning av platsen' },
      { label: '8. Tillhörighet', choices: ['A, allierad militär', 'B, allierad civil', 'C, annan militär', 'D, annan civil', 'E, krigsfånge', 'F, dignitär'] }, { label: '9. Terräng och hinder' },
    ],
  },
  {
    id: 'fors', name: 'Lägesrapport', text: 'FORS, till din chef', rule: 'fors', source: from('hv1', 'Sidan 65'),
    fields: [{ label: 'Förbandets position' }, { label: 'Orientering om motståndaren' }, { label: 'Redogörelse', hint: 'Gjort, gör och ska göra' }, { label: 'Slutsatser' }],
  },
];
export const FORM = Object.fromEntries(FORMS.map((f) => [f.id, f]));

export type Checklist = { id: string; name: string; text: string; groups: { title?: string; items: [text: string, note?: string][] }[]; source: Source };
export const CHECKLISTS: Checklist[] = [
  {
    id: 'vb', name: 'VB-överlämning', text: 'Tio punkter som alltid ska med', source: from('stab', 'Sidorna 38–39'),
    groups: [{ items: [
      ['Läget i stort'], ['Läget i detalj', 'Egna förband, sidoförband, fienden, andra aktörer, egen verksamhet och färdrapporter'], ['Beredskap'], ['Sambandsläget'], ['Underrättelse- och säkerhetsläget'],
      ['Ärenden som pågår'], ['Var chefer och nyckelpersoner är'], ['Övrigt'], ['Verksamhetsjournalen', 'Hur den förs'], ['Kvittens i journalen', 'Att överlämningen är gjord'],
    ] }],
  },
  {
    id: 'stab', name: 'Stabsorientering', text: 'Förbered, och håll den under en timme', source: from('stab', 'Sidorna 39–41'),
    groups: [
      { title: 'Innan', items: [['Kalla deltagarna och säg vad målet är'], ['Bestäm metod'], ['Ordna lokal, utrustning och samband'], ['Säkra att stabens arbete går vidare', 'Ett vaktbefäl är avdelat'], ['Kontrollera underlaget'], ['Gör en agenda'], ['Kontrollera att nyckelpersonerna är redo'], ['Anmäl till chefen att ni kan börja']] },
      { title: 'Agenda, välj det som behövs', items: [['Närvaro och tid'], ['Läget i stort vid våra förband'], ['Mål, sätt och agenda'], ['Väder'], ['Bakgrund till chefens inriktning'], ['Händelser och inkomna ärenden'], ['Sektionernas verksamhet'], ['Motståndarens läge och stridsvärde'], ['Säkerhetshot och säkerhetsskydd'], ['Underrättelse- och säkerhetsläget'], ['Civilläget'], ['CBRN-läget'], ['Sambandsläget'], ['Fältarbeten'], ['Underhåll och försörjning'], ['Transporter'], ['Logistik'], ['Personalläget'], ['Stabschefens sammanfattning'], ['Viktigare beslut av chefen'], ['Riktlinjer för fortsatt arbete'], ['Kommendanturfrågor']] },
      { title: 'Efter', items: [['Lös de frågor som blev kvar']] },
    ],
  },
  {
    id: 'ledningsplats', name: 'Ledningsplatsorientering', text: 'Tjugo punkter, tätare än stabsorienteringen', source: from('stab', 'Sidan 42'),
    groups: [{ items: [
      ['Eget läge i detalj'], ['Fiendens läge i stort'], ['Fiendens läge i detalj'], ['Underrättelse- och säkerhetsläget'], ['Civilläget'], ['Bedömningar'], ['Sidoförband'], ['Understöd'], ['Luftläget'], ['Samverkan mark, sjö och flyg'],
      ['Egna logistikförband'], ['Stridsvärdet'], ['Begränsningar'], ['Bedömningar, igen', 'Nu med stridsvärde och begränsningar'], ['Beslutstillfällen'], ['Slutsatser'], ['Behov av samverkan'], ['Rapporter till högre chef'], ['Order för fortsatt arbete'], ['Nästa ledningsplatsorientering'],
    ] }],
  },
  {
    id: 'patrull', name: 'Innan patrullen går', text: 'RASSOIKA att bocka av', source: from('soldf', 'Sidan 174'),
    groups: [{ items: [
      ['Repetera uppgiften', 'Fråga om fienden, mineringar, egna förband, in- och utpassering, lösen och rapportering'], ['Avdela kamrater', 'Och en ställföreträdare'], ['Samla på skyddad plats'], ['Höj stridsberedskapen', 'Hämta materiel, maskera, märk vid behov uniformen'],
      ['Orientera', 'Fienden, uppgiften, lösen, tecken och återsamlingsplatser'], ['Indela', 'Orienterare, rapportkarl, spejare, signalist och uppsikt'], ['Kontrollera', 'Alla kan uppgiften. Inget skramlar eller blänker. Inget röjande följer med'], ['Anmäl att patrullen är klar'],
    ] }],
  },
  {
    id: 'hygien', name: 'Hygien varje dag i fält', text: 'Fem minuter som håller dig igång', source: from('soldf', 'Sidorna 391–394'),
    groups: [
      { title: 'Kroppen', items: [['Tvättat mig', 'Händer, armhålor och skrev'], ['Borstat tänderna'], ['Rakat mig', 'Skyddsmasken ska sluta tätt. Bäst på kvällen'], ['Bytt underkläder', 'När det går']] },
      { title: 'Fötterna', items: [['Tagit av skorna och masserat fötterna'], ['Bytt till torra strumpor'], ['Hängt de blöta på tork'], ['Letat efter skav och missfärgning', 'Gå aldrig på en fot som värker eller har ändrat färg. Säg till']] },
      { title: 'Mat och vatten', items: [['Ätit varje mål', 'Helst något var fjärde timme'], ['Druckit regelbundet', '1,5–5 liter om dagen, också när det är kallt'], ['Diskat kokkärlet direkt'], ['Tvättat händerna före maten och efter toaletten']] },
    ],
  },
];
export const CHECKLIST = Object.fromEntries(CHECKLISTS.map((l) => [l.id, l]));
