import { from } from './sources.ts';
import { ATTENTION_SOURCE, SCALES } from './levels.ts';
import { LISTENING_SOURCES } from '../signal/listening.ts';
import type { Source } from '../signal/alphabets.ts';
import type { DeckId } from '../quiz/quiz.ts';

/** One subject on the learning page. `deck` is what can be practised with questions, `drills` with situations. */
export type Topic = { id: string; title: string; text: string; group: string; href: string; words: string; deck?: DeckId; lead?: string; facts?: { title: string; items: [head: string, text?: string][] }[]; sources?: Source[]; gap?: string };

const SEE = 'Tecken och signaler';
const TALK = 'På radion';
const FIELD = 'Soldat i fält';
const FORCE = 'Förbandet';
const LAW = 'Regler och skydd';
const TEST = 'Inför mönstringen';
export const TOPIC_GROUPS = [SEE, TALK, FIELD, FORCE, LAW, TEST];
const page = (id: string) => `/lar/amne/${id}`;

export const TOPICS: Topic[] = [
  { id: 'tecken', title: 'Handtecken', text: 'Se dem i rörelse', group: SEE, href: '/lar/handtecken', words: 'tecken arm handsignaler halt samling', deck: 'tecken' },
  { id: 'taktiska', title: 'Taktiska tecken', text: 'Bygg och läs förbandstecken', group: SEE, href: '/lar/taktiska', words: 'karta symboler app-6 nato lägeskarta förbandstecken skiss', deck: 'taktiska' },
  { id: 'larm', title: 'Larm och signaler', text: 'Lyssna och känn igen', group: SEE, href: '/lar/larm', words: 'flyglarm gaslarm vma hesa fredrik beredskapslarm viktigt meddelande faran över', deck: 'larm' },

  { id: 'radio', title: 'Radiotelefoni', text: 'Öva samtal, svar för svar', group: TALK, href: page('radio'), words: 'samband anrop radio signalering telefonering', lead: 'Öva samtalen som de låter. Du väljer vad du säger.',
    facts: [
      { title: 'Tänk, tryck, tala', items: [['Behövs det?', 'Sänd bara det som är nödvändigt. Allt du sänder kan pejlas och avlyssnas.'], ['Aldrig i klartext', 'Frekvens, förband, plats eller namn på personer.'], ['Lyssna först', 'Vänta tills kanalen är ledig.']] },
      { title: 'Siffror', items: [['0 nolla, 1 ett, 2 tvåa, 7 sju', '”Ett” och ”sju” får inget a på slutet, så att de inte låter som åtta och fyra.'], ['40–49 och 70–79', 'Säg siffra för siffra: 47 blir ”fyra sju”.'], ['1002', '”Ettusentvå”. Ettan sägs alltid ut.']] },
      { title: 'Företräde', items: [['Alarm, Z', 'Högst. Ska bryta allt annat.'], ['Brådskande, O', 'Får bryta prioritet och rutin.'], ['Prioritet, P', 'Får bara bryta långa rutinmeddelanden.'], ['Rutin, R', 'Det vanliga. Sägs inte ut.']] },
    ],
    sources: [from('tfn', 'Sidorna 14, 26–31 och 39–54')] },
  { id: 'uttryck', title: 'Signaleringsuttryck', text: 'Kom, klart slut, repetera …', group: TALK, href: '/lar/uttryck', words: 'radio samband kom klart slut uppfattat repetera', deck: 'uttryck' },
  { id: 'sv', title: 'Svenska alfabetet', text: 'Adam, Bertil, Cesar', group: TALK, href: '/lar/sv', words: 'bokstavera', deck: 'sv' },
  { id: 'nato', title: 'Natos alfabet', text: 'Alfa, Bravo, Charlie', group: TALK, href: '/lar/nato', words: 'bokstavera', deck: 'nato' },
  { id: 'morse', title: 'Morse', text: 'Se och lyssna', group: TALK, href: '/lar/morse', words: 'telegrafi', deck: 'morse' },

  { id: 'minne', title: 'Minnesregler', text: '7S, OBSLÖSA, RASSOIKA …', group: FIELD, href: '/lar/minne', words: 'ramsa 7s obslösa rassoika methane mist fors pedars solo', deck: 'minne' },
  { id: 'post', title: 'Post och lösen', text: 'Halt! Vem där?', group: FIELD, href: page('post'), words: 'vakt posttjänst lösenord obslösa visitation', lead: 'Någon närmar sig i mörkret. Vad säger du?',
    facts: [
      { title: 'Som post', items: [['Stå stilla och lyssna', 'Inget ljus, ingen rökning, inget småprat. Manöver gäller alltid.'], ['Nära först', 'Börja observera närmast dig och arbeta dig utåt. Kontrollera ibland sidorna och bakom dig.'], ['Patrullerar du', 'SOLO: stanna, observera, lyssna, ofta. Rör dig oregelbundet.']] },
      { title: 'Lösen', items: [['Två ord utan samband', 'Eller två tal med en bestämd summa.'], ['Första frågar, andra svarar', 'Fel svar eller inget svar: tillkalla chefen.'], ['Sparsamt', 'Chefen avgör när lösen används. Byt ofta.']] },
    ],
    sources: [from('soldf', 'Sidorna 131–146')], gap: 'Boken gäller krig och är från 2001. I fred och under beredskap gäller de regler ditt befäl ger.' },
  { id: 'patrull', title: 'Patrull', text: 'Från uppgift till rapport', group: FIELD, href: page('patrull'), words: 'spaning rassoika spejare förpatrull flankpatrull', lead: 'Du blir patrullchef. Ta dig igenom uppgiften.',
    facts: [
      { title: 'Fyra sorter', items: [['Förpatrull', 'Går före och skyddar mot överraskning framifrån.'], ['Flankpatrull', 'Skyddar sidan.'], ['Efterpatrull', 'Skyddar bakåt, till exempel vid tillbakaryckning.'], ['Spaningspatrull', 'Hämtar uppgifter dolt och undviker strid.']] },
      { title: 'Som patrullkarl', items: [['Ögonkontakt', 'Med den framför och den bakom dig.'], ['Var är vi?', 'Håll hela tiden reda på platsen och på vad som har rapporterats.'], ['Var beredd att ta över', 'Känn till uppgiften lika bra som chefen.']] },
      { title: 'Om ni möter fienden', items: [['Ni ska spana', 'Undvik strid och rapportera.'], ['Ni ska skydda', 'Ta upp striden för att lösa uppgiften.'], ['Alltid', 'Rapportera stridskontakt.']] },
    ],
    sources: [from('soldf', 'Sidorna 168–192')] },
  { id: 'avstand', title: 'Bedöma avstånd', text: 'För kort eller för långt?', group: FIELD, href: page('avstand'), words: 'avståndsbedömning avstånd gaffling stega mas formeln', deck: 'avstand', lead: 'Ögat blir lurat på samma sätt varje gång. Lär dig åt vilket håll.',
    facts: [
      { title: 'Sätt att bedöma', items: [['Gaffla', 'Hur långt är det minst? Hur långt är det mest? Ta mitten.'], ['Dela upp', 'Hitta en sträcka på 100 meter som du känner igen och räkna hur många som får plats.'], ['Räkna stolpar', 'Bokens exempel: sex mellanrum på 50 meter är 300 meter.'], ['Stega', 'Räkna dubbelsteg på 100 meter en gång, i terräng och på väg, och kom ihåg talet.'], ['Fråga gruppen', 'Medelvärdet av allas gissning är bättre än en enskild.']] },
      { title: 'Räkna med streck', items: [['Meter delat med streck', 'Blir avståndet i kilometer. En soldat är ungefär 0,5 meter bred och 1,8 meter hög, ett pansarskyttefordon ungefär 7 meter långt.']] },
    ],
    sources: [from('soldf', 'Sidorna 35–39')] },
  { id: 'byggnad', title: 'Byggnadssidor', text: 'Peka ut rätt fönster', group: FIELD, href: '/lar/byggnad', words: 'hus fasad sektor markering vimpel strid i bebyggelse färger' },
  { id: 'hygien', title: 'Fälthygien', text: 'Fötter, vatten och mat', group: FIELD, href: page('hygien'), words: 'skavsår tvätta vatten rena koka strumpor kylfot', lead: 'Tredje dygnet, blött och kallt. Vad gör du?',
    facts: [
      { title: 'Siffror att minnas', items: [['Var 20:e minut', 'Drick då, om det går. Kroppen hinner ta upp ungefär 4 dl.'], ['2 procent', 'Tappar du så mycket av kroppsvikten i vätska sjunker förmågan med ungefär 20 procent.'], ['20 liter', 'Vatten per person och dygn till mat, dryck, disk och hygien. 5 liter räcker i några få dygn.'], ['Var fjärde timme', 'Ät då, när du är vaken.']] },
      { title: 'Kylfot', items: [['Så märks den', 'Först blek och skrynklig hud, sedan ingen känsel, till slut svullnad och svår värk.'], ['Så undviks den', 'Torra strumpor, inget som stramar, och ett golv i värnet så att du inte står i vatten.']] },
    ],
    sources: [from('soldf', 'Sidorna 390–394')], gap: 'Boken är från 2001. Följ de råd du får av din sjukvårdspersonal.' },
  { id: 'lystring', title: 'Lystringsgrader', text: 'Från Giv akt till Rast', group: FIELD, href: page('lystring'), words: 'giv akt manöver fältlystring rast lediga', deck: 'lystring', lead: 'Hur uppmärksam ska du vara? Högst upp mest, längst ner minst.', sources: [ATTENTION_SOURCE] },

  { id: 'grader', title: 'Grader', text: 'Från menig till general', group: FORCE, href: '/lar/grader', words: 'gradbeteckningar', deck: 'grader' },
  { id: 'forband', title: 'Truppstorlekar', text: 'Från stridspar till kår', group: FORCE, href: '/lar/forband', words: 'grupp pluton kompani bataljon brigad division förband organisation', deck: 'forband' },
  { id: 'beredskap', title: 'Beredskapsgrader', text: 'Strid, marsch, stab och radio', group: FORCE, href: page('beredskap'), words: 'stridsberedskap marschberedskap stabsberedskap givakt skärpt högsta', deck: 'beredskap', lead: 'Hur snabbt ska ni vara redo, och hur många?',
    sources: [...SCALES.map((s) => s.source), LISTENING_SOURCES[0]!] },

  { id: 'folkratt', title: 'Folkrätt', text: 'Var går gränsen?', group: LAW, href: page('folkratt'), words: 'krigets lagar soldatregler genevekonventionen kombattant krigsfånge civila', lead: 'Reglerna är lätta att läsa och svåra att följa när det gäller. Öva på det svåra.',
    facts: [
      { title: 'Åtta soldatregler', items: [['1. Bara militära mål', 'Bekämpa kombattanter och mål av militär betydelse.'], ['2. Inget onödigt lidande', 'Inte mer skada än uppgiften kräver.'], ['3. Skona den som är ur strid', 'Den som gett upp, är skadad eller inte kan försvara sig.'], ['4. Avväpna fångar', 'Och lämna över dem till chefen.'], ['5. Vårda alla lika', 'Egna, fiender och civila.'], ['6. Skydda civila', 'Skona civil egendom. Plundra aldrig.'], ['7. Respektera skyddsmärken', 'Till exempel röda korset.'], ['8. Ingrip', 'Mot den som bryter mot reglerna, och rapportera.']] },
      { title: 'Tre ord', items: [['Kombattant', 'Den som har rätt att delta i striden, och som därför får bekämpas.'], ['Distinktion', 'Skilj alltid på militärt och civilt.'], ['Proportionalitet', 'Skadan på civila måste stå i rimlig proportion till vinsten.']] },
    ],
    sources: [from('svsold', 'Sidorna 176–181 och 185'), from('soldf', 'Sidorna 10–14')] },
  { id: 'sakerhet', title: 'Säkerhetsskydd', text: 'Mobil, bilder och främlingar', group: LAW, href: page('sakerhet'), words: 'sekretess tystnadsplikt sociala medier telefon fotoförbud säkerhetstjänst', lead: 'Det mesta läcker av misstag. Hitta misstagen här i stället.',
    facts: [
      { title: 'Att hålla fast vid', items: [['Tystnadsplikten', 'Gäller i tal, skrift och på nätet, och även när du har slutat.'], ['Fotoförbud', 'Finns vid många skyddsobjekt. Ibland får mobilen inte ens vara med.'], ['Osäker?', 'Fråga din chef innan du berättar.'], ['Märker du något?', 'Rapportera genast till chefen, säkerhetsmannen eller säkerhetschefen.']] },
      { title: 'Din telefon', items: [['Ta bort platsen', 'Ur bilder innan du delar dem.'], ['Uppdatera', 'Så fort det kommer en säkerhetsuppdatering.'], ['Olika lösenord', 'Långa, och med tvåfaktorsinloggning.']] },
    ],
    sources: [from('svsold', 'Sidorna 146–153')] },

  { id: 'logik', title: 'Logik', text: 'Talserier och figurer, nya varje gång', group: TEST, href: '/lar/logik', words: 'i-prov iprov begåvning mönster', deck: 'logik' },
];
export const TOPIC = Object.fromEntries(TOPICS.map((t) => [t.id, t]));
