import type { Source } from '../signal/alphabets.ts';

const GUIDE = 'https://pliktguiden.pliktverket.se/monstring/';
export const DAGEN_SOURCES: Source[] = [
  { title: 'Plikt- och prövningsverket, Mönstringshandboken för födda 2008', where: 'Sidorna 10–39', date: '2026', url: 'https://www.pliktverket.se/download/18.6a73a8e19d24d2cc457625/1774948808233/Pliktverket_Monstringsboken_f2008_webbversion.pdf' },
  { title: 'Pliktguiden, Testerna på mönstringen', where: 'Alla moment och kraven på syn', date: 'Läst 23 december 2026', url: `${GUIDE}sa-gar-monstringen-till/testerna-pa-monstringen` },
  { title: 'Pliktguiden, När du kommer till mönstringen', where: 'Anmälan, väntan, mat och övernattning', date: 'Läst 23 december 2026', url: `${GUIDE}sa-gar-monstringen-till/nar-du-kommer-till-monstringen` },
];

export type Step = { title: string; text: string; tip?: string; href?: string; go?: string };
/** The day in the order it usually goes. The authority may take some of it in another order. */
export const STEPS: Step[] = [
  { title: 'Ankomst', text: 'Du anmäler dig, visar legitimation och lämnar din läkemedelslista, även om den är tom. Mobil och smartklocka låses in hela dagen.', tip: 'Ha legitimationen på dig. Du visar den flera gånger.' },
  { title: 'I-provet', text: 'Ett prov i datasal om ord, logik och rumsuppfattning. Det påverkar vilka utbildningar som är möjliga, och psykologen har det framför sig.', tip: 'Det kommer först på dagen. Sov ordentligt och ät frukost.', href: '/monstring', go: 'Öva alla sex delarna' },
  { title: 'Förundersökning', text: 'Sjuksköterskan går igenom din hälsodeklaration och tittar på hud, leder, rygg och axlar. Du har bara underkläder på dig.', tip: 'Fyll i hälsodeklarationen hemma, skriv ut den och ta med den.' },
  { title: 'Hjärta och blodtryck', text: 'EKG, puls och blodtryck i vila, med elektroder på bröst, armar och ben. Det gör inte ont.' },
  { title: 'Syn, färgseende och hörsel', text: 'Bokstäver på en tavla, plattor med färgade prickar och toner i hörlurar i ett tyst rum.', tip: 'Ta med glasögon eller linser och receptet. Nattlinser ska du inte ha använt på en vecka.', href: '/syn', go: 'Prova syntestet' },
  { title: 'Styrka', text: 'Ett enda drag i en maskin, från knähöjd till hakan. Du vägs och mäts, får instruktioner och gör provlyft först.', href: '/isokai', go: 'Så räknas lyftet' },
  { title: 'Cykeltestet', text: 'Fem minuter i jämn belastning, sedan tyngre och tyngre tills du inte orkar. Du får inte stå upp.', tip: 'Ta med träningskläder, skor, handduk och duschtvål.', href: '/cykel', go: 'Kör testet med appen' },
  { title: 'Lunch och väntan', text: 'Lunch ingår om du börjar på förmiddagen. Börjar du på eftermiddagen ska du ha ätit innan.', tip: 'Väntan kan bli lång utan mobil. Ta med en bok eller en kortlek.' },
  { title: 'Läkaren', text: 'Läkaren väger ihop undersökningarna till din tjänstbarhet: om du klarar en grundutbildning utan att skada hälsan, och vilken sort.', tip: 'Du är skyldig att svara ärligt. Det skyddar dig och dem du tjänstgör med.' },
  { title: 'Psykologen', text: 'Ett samtal om dig, skolan, familjen och dina intressen. Ibland är psykologen med på distans.', href: '/samtal', go: 'Öva samtalet' },
  { title: 'Inskrivningssamtalet', text: 'Du går igenom resultaten med en handläggare. Du får önska, men myndigheten bestämmer. Du får ett preliminärt besked innan du åker hem.', tip: 'Läs om tre befattningar i förväg, så att du vet vad du vill och varför.' },
  { title: 'Säkerhetsprövningen', text: 'Försvarsmakten intervjuar dig och hämtar uppgifter från en referens. Säkerhetspolisen gör sedan en registerkontroll.', tip: 'Fråga din referens innan: en lärare, tränare eller arbetsgivare, inte en vän eller förälder.' },
];
export const DAY_AFTER = 'Slutligt besked kommer senast fyra månader efter mönstringen. Klarar du inte ett moment kan mönstringen avbrytas samma dag.';

export const PACK: { title: string; items: [id: string, text: string, note?: string][] }[] = [
  { title: 'Måste med', items: [
    ['m-id', 'Giltig legitimation', 'Pass, nationellt id-kort, körkort eller annat godkänt id-kort.'], ['m-halso', 'Ifylld och utskriven hälsodeklaration'], ['m-med', 'Läkemedelslista', 'Även om den är tom.'],
    ['m-glas', 'Glasögon eller linser, och receptet', 'Om du använder det.'], ['m-ref', 'Kontaktuppgifter till en referens'], ['m-betyg', 'Vidimerade kopior av dina betyg', 'Två personer utanför familjen intygar att kopian stämmer.'],
  ] },
  { title: 'Till testerna', items: [['m-klader', 'Träningskläder och träningsskor'], ['m-dusch', 'Handduk och duschtvål'], ['m-under', 'Underkläder du är bekväm i']] },
  { title: 'Bra att ha', items: [['m-bok', 'En bok eller en kortlek', 'Mobilen är inlåst.'], ['m-natt', 'Sovkläder och hygienartiklar', 'Om du ska sova över.']] },
  { title: 'Gör innan', items: [['m-kallelse', 'Bekräfta kallelsen på Min sida'], ['m-resa', 'Boka resan, både dit och hem', 'Den är gratis.'], ['m-befattning', 'Läs om tre befattningar du är nyfiken på']] },
];
