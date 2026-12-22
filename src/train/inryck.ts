import type { Source } from '../signal/alphabets.ts';

export const LISTS: { title: string; items: [id: string, text: string, note?: string][] }[] = [
  { title: 'Att göra', items: [
    ['g-lasa', 'Läs broschyren från ditt regemente'], ['g-resa', 'Boka resan', 'Genom Pliktverket.'], ['g-tbe', 'Vaccinera dig mot TBE', 'Spara kvittot, du får ersättning.'],
    ['g-fot', 'Ta hand om fötterna', 'Klipp naglarna, fila förhårdnader och smörj regelbundet.'], ['g-frukost', 'Vänj dig vid frukost'], ['g-somn', 'Vänj dig vid att gå upp vid sex'],
  ] },
  { title: 'Papper', items: [
    ['p-id', 'Giltig id-handling', 'Pass eller körkort.'], ['p-kallelse', 'Kallelsen'], ['p-anhoriga', 'Uppgifter om två anhöriga'], ['p-konto', 'Kontouppgifter'], ['p-tbe', 'Vaccinationskort för TBE'],
  ] },
  { title: 'Hygien', items: [
    ['h-tand', 'Tandborste och tandkräm'], ['h-deo', 'Deodorant'], ['h-tval', 'Duschtvål'], ['h-sax', 'Nagelsax'], ['h-rak', 'Rakhyvel och rakgel'], ['h-har', 'Hårsnoddar och nålar', 'Svarta, gröna eller bruna.'], ['h-mens', 'Mensskydd', 'Finns gratis, men ta med det du är van vid.'],
  ] },
  { title: 'Kläder och annat', items: [
    ['k-lop', 'Löparskor'], ['k-inne', 'Idrottsskor för inomhus'], ['k-klocka', 'Enkelt armbandsur', 'Mobilen får du inte ha i tjänsten.'],
  ] },
];
export const DAY: [time: string, what: string][] = [
  ['06.00', 'Väckning. Frukost, städning och hygien.'],
  ['07.30', 'Tjänsten börjar. Befälen kontrollerar uniform, rakning och rum.'],
  ['Dagen', 'Teori och praktik, växelvis. Lunch och middag i matsalen eller i fält.'],
  ['Kvällen', 'De första två till tre månaderna är många kvällar bokade.'],
];
export const INRYCK_SOURCES: Source[] = [
  { title: 'Försvarsmakten, Inryck Karlskrona garnison', where: 'Vardagen på sida 7 och 8, checklistan på sida 25. Andra regementen kan ha egna listor', date: 'Läst 22 december 2026', url: 'https://www.forsvarsmakten.se/contentassets/039626914c254da185753d1170e6ec8c/inryck-i-karlskrona-garnison.pdf' },
  { title: 'Försvarsmakten, Inryck Göteborgs garnison', where: 'Samma checklista', date: 'Länkad 7 april 2026', url: 'https://www.forsvarsmakten.se/globalassets/02-om-forsvarsmakten/organisation/forsvarsgrenar-och-forband/marinen/amf-4-inryck-goteborgs-garnison.pdf' },
];
