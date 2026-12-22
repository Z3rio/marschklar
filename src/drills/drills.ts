import { from } from '../facts/sources.ts';
import type { Source } from '../signal/alphabets.ts';

/** A situation you act your way through. Every answer says why, also the wrong ones. */
export type Line = { who?: string; text: string };
export type Choice = { text: string; right?: true; why: string };
export type Step = { lines: Line[]; ask: string; options: Choice[] };
export type Drill = { id: string; topic: string; title: string; text: string; steps: Step[]; end: string; source: Source; radio?: true };

const yes = (text: string, why: string): Choice => ({ text, right: true, why });
const no = (text: string, why: string): Choice => ({ text, why });

export const DRILLS: Drill[] = [
  {
    id: 'anrop', topic: 'radio', radio: true, title: 'Första anropet', text: 'Du är Viktor Johan. Ropa upp Bertil Adam och lämna en kort rapport.',
    source: from('tfn', 'Sidorna 26–29'),
    steps: [
      { lines: [{ text: 'Du ska rapportera att vägspärren är klar. Kanalen verkar ledig.' }], ask: 'Vad gör du först?', options: [
        yes('Tänker igenom exakt vad jag ska säga', 'Tänk, tryck, tala. Då blir sändningen kort och du slipper staka dig.'),
        no('Trycker in sändknappen direkt', 'Tänk först. Varje sekund du sänder kan någon pejla dig.'),
        no('Frågar om någon hör mig', 'En förbindelse räknas som fungerande tills motsatsen är visad. Extra prov hjälper bara den som lyssnar på er.')] },
      { lines: [], ask: 'Det är första gången i dag du ropar upp dem. Vad säger du?', options: [
        yes('Bertil Adam, Bertil Adam, från Viktor Johan', 'Mottagaren först, sedan ”från” och din egen signal. Första gången säger du mottagarens signal två gånger.'),
        no('Viktor Johan till Bertil Adam, kom', 'Mottagaren ska komma först, så att rätt person börjar lyssna.'),
        no('Hallå Bertil Adam, det är Viktor Johan här', 'Bara fasta uttryck. ”Hallå” och ”här” tar tid och säger ingenting.')] },
      { lines: [{ who: 'BA', text: 'Från Bertil Adam, kom.' }], ask: 'De hör dig. Hur fortsätter du?', options: [
        yes('Vägspärren klar 1430. Kom.', 'Kort och tydligt, och ”kom” visar att du är klar och vill ha svar.'),
        no('Vägspärren vid Åbybron på väg 47 är klar, tredje gruppen är där. Kom.', 'Plats och förband i klartext berättar för motståndaren var ni är och vilka ni är.'),
        no('Vägspärren klar 1430.', 'Utan ”kom” vet de inte om du har talat klart.')] },
      { lines: [{ who: 'BA', text: 'Uppfattat. Klart slut.' }], ask: 'Vad gör du nu?', options: [
        yes('Ingenting. Trafiken är avslutad', '”Klart slut” betyder att samtalet är över och att inget svar väntas.'),
        no('Svarar ”uppfattat, klart slut”', 'De har redan avslutat. Ytterligare en sändning gör er bara lättare att hitta.'),
        no('Säger ”tack, hej”', 'Trafiken är slut. Radion är tyst tills någon har något viktigt.')] },
    ],
    end: 'Mottagare, från, avsändare. Säg det korta. Kom när du vill ha svar, klart slut när det är över.',
  },
  {
    id: 'tyst', topic: 'radio', radio: true, title: 'Ingen svarar', text: 'Du ropar, men det är tyst. Och när de väl hörs är det svårt att uppfatta.',
    source: from('tfn', 'Sidorna 29 och 52–54, bilaga 1'),
    steps: [
      { lines: [{ who: 'Du', text: 'Viktor Johan, från Bertil Adam.' }, { text: 'Inget svar.' }], ask: 'Vad gör du?', options: [
        yes('Ropar en gång till på samma sätt', 'Gör ett nytt försök innan du drar en slutsats.'),
        no('Säger ”klart slut”', 'Ett försök är för lite. Ropa igen.'),
        no('Byter kanal och ropar där', 'Då tappar du nätet, och de som lyssnar på rätt kanal vet inte var du är.')] },
      { lines: [{ who: 'Du', text: 'Viktor Johan, från Bertil Adam.' }, { text: 'Fortfarande tyst.' }], ask: 'Hur avslutar du försöket?', options: [
        yes('Från Bertil Adam, Viktor Johan inget svar, klart slut', 'Alla på nätet vet nu att du har försökt, och att kanalen är ledig.'),
        no('Fortsätter att ropa tills de svarar', 'Du blockerar nätet och röjer dig. Avsluta och försök senare eller på annat sätt.'),
        no('Bara slutar sända', 'Då vet ingen om du är klar.')] },
      { lines: [{ text: 'En stund senare ropar de upp dig, men det brusar.' }, { who: 'VJ', text: 'Bertil Adam, från Viktor Johan … bron … tretti… kom.' }], ask: 'Du hörde bara delar. Vad säger du?', options: [
        yes('Repetera, kom', 'Ber dem sända om allt. Du kan också begära en del, till exempel ”repetera allt efter bron”.'),
        no('Uppfattat, kom', 'Kvittera aldrig något du inte har uppfattat. De tror att du vet vad som gäller.'),
        no('Va?', 'De vet inte om du vill ha om allt eller en del. Använd uttrycket.')] },
      { lines: [{ who: 'VJ', text: 'Jag repeterar. Bron öppen klockan … tio, kom.' }], ask: 'Fortfarande svårt att höra. Vad ber du om?', options: [
        yes('Sänd två gånger, kom', 'Då sänds allt två gånger, och du kan fylla i det du missade.'),
        no('Tala högre, kom', 'Högre röst ger ofta sämre ljud. ”Tala långsammare”, ”tala tydligare” och ”sänd två gånger” är uttrycken som finns.'),
        no('Vänta, kom', 'Det löser inget. ”Vänta” betyder att du själv behöver ett uppehåll.')] },
    ],
    end: 'Två försök, sedan ”inget svar, klart slut”. Kvittera bara det du verkligen har uppfattat.',
  },
  {
    id: 'alarm', topic: 'radio', radio: true, title: 'Bryt in med alarm', text: 'Nätet är upptaget, och du har något som inte kan vänta.',
    source: from('tfn', 'Sidorna 39–40'),
    steps: [
      { lines: [{ who: 'BA', text: 'Viktor Johan, Viktor Niklas, från Bertil Adam.' }, { text: 'Samtidigt skadas en kamrat allvarligt och måste hämtas.' }], ask: 'Får du bryta in?', options: [
        yes('Ja, alarm går före all annan trafik', 'Alarm ska bryta trafik med lägre företräde.'),
        no('Nej, jag väntar tills de är klara', 'Vid alarm ska du inte vänta. Det är just det som företrädet är till för.'),
        no('Bara om jag har högre grad', 'Meddelandet avgör, inte graden. Du beslutar själv om du ska bryta.')] },
      { lines: [], ask: 'Hur bryter du?', options: [
        yes('Alarm, alarm, alarm, Bertil Adam från Viktor Ludvig', 'Företrädet tre gånger. Alla andra ska då genast tystna.'),
        no('Bryt, bryt, jag måste få komma in', 'Uttrycket är företrädet självt, tre gånger. Då vet alla hur viktigt det är.'),
        no('Bertil Adam från Viktor Ludvig, det är bråttom', 'Säg företrädet först, annars hörs du inte genom trafiken.')] },
      { lines: [{ who: 'Du', text: 'Begär medicinsk evakuering. Slut, kom.' }, { who: 'BA', text: 'Bertil Adam uppfattat, klart slut.' }], ask: 'Vad gör de andra stationerna nu?', options: [
        yes('Börjar om med det samtal som bröts', 'Efter en kort paus tar den station som blev avbruten upp trafiken igen.'),
        no('Är tysta resten av dagen', 'Bara om huvudstationen beordrar radiotystnad.'),
        no('Frågar dig vad som har hänt', 'Nätet är till för det som är nödvändigt. De som behöver veta får veta.')] },
      { lines: [{ text: 'Ni hade övat hela dagen, men skadan var på riktigt.' }], ask: 'Vilket uttryck gör att ingen tror att det är spelat?', options: [
        yes('Skarpt meddelande', 'Det säger att det som följer är verkligt och inte del av övningen.'),
        no('Alarm', 'Alarm används också i övning. Det säger inte att det är på riktigt.'),
        no('Prioritet', 'Det är ett lägre företräde och säger inget om övning eller verklighet.')] },
    ],
    end: 'Alarm bryter allt, sagt tre gånger. Under övning: ”skarpt meddelande” när det är på riktigt.',
  },
  {
    id: 'okand', topic: 'post', title: 'Någon närmar sig', text: 'Du står post i mörker. Det prasslar framför dig.',
    source: from('soldf', 'Sidorna 135–139'),
    steps: [
      { lines: [{ text: 'En gestalt kommer gående mot poststället. Du känner inte igen den.' }], ask: 'Vad gör du?', options: [
        yes('Gör anläggning, visar mig inte och säger lågt ”Halt!”', 'Så lågt som möjligt men så att det hörs. Du ska inte röja var du står.'),
        no('Lyser med ficklampan och ropar ”Vem är det?”', 'Då ser du sämre, och alla andra ser var du är. Post får inte visa ljus.'),
        no('Väntar tills personen är riktigt nära', 'Släpp aldrig någon okänd inpå dig.')] },
      { lines: [{ who: 'Du', text: 'Halt! Lägg vapen! Upp med händerna!' }, { text: 'Personen stannar och lyder, men säger inget.' }], ask: 'Vad säger du nu?', options: [
        yes('”Vem där?”', 'Den som har stannat ska själv uppge vem den är. Gör den inte det frågar du.'),
        no('”Lösen!”', 'Lösen används sparsamt, och din chef avgör när. Fråga först vem det är.'),
        no('Inget, jag släpper fram personen', 'Att någon lyder betyder inte att den är behörig.')] },
      { lines: [{ who: 'Okänd', text: 'Ordonnans Lind, från tredje pluton.' }, { text: 'Du känner inte igen vare sig namnet eller rösten.' }], ask: 'Vad gör du?', options: [
        yes('Håller personen under bevakning och tillkallar chefen', 'Bara den du känner igen och vet är behörig får passera. Annars avgör chefen.'),
        no('Låter Lind passera, svaret lät rätt', 'Vem som helst kan säga ett namn och en pluton.'),
        no('Går fram och kontrollerar legitimationen själv', 'Då kan du inte längre bevaka. Chefen ordnar kontrollen med minst två till.')] },
      { lines: [{ text: 'Chefen kommer och för personen åt sidan. Allt stämde. Lind suckar över att det tog tid.' }], ask: 'Var du för hård?', options: [
        yes('Nej. Hellre hundra behöriga som får vänta än en obehörig som kommer in', 'Smidighet är inte en posts viktigaste egenskap.'),
        no('Ja, nästa gång släpper jag in den som verkar vettig', 'Just det räknar en angripare med.'),
        no('Ja, jag borde ha småpratat för att avgöra', 'För post gäller alltid manöver: inget prat utom i tjänsten.')] },
      { lines: [{ text: 'Chefen har tagit över.' }], ask: 'Vad gör du?', options: [
        yes('Återgår genast till att bevaka mitt område', 'Så fort chefen har tagit över är din uppgift bevakningen igen.'),
        no('Hjälper till med visitationen', 'Då bevakar ingen. En avledning är ett bra sätt att ta sig förbi en post.'),
        no('Tar en paus', 'Du är post tills du blir avlöst.')] },
    ],
    end: 'Halt. Vem där? Okänd: håll under bevakning och tillkalla chefen. Reglerna gäller i krig. I fred gäller det ditt befäl har bestämt.',
  },
  {
    id: 'losen', topic: 'post', title: 'Lösen', text: 'I kväll gäller lösen. Orden är Sten och Kaffe.',
    source: from('soldf', 'Sidan 139'),
    steps: [
      { lines: [{ text: 'Någon har stannat på ditt haltrop.' }], ask: 'Vad säger du för att pröva lösen?', options: [
        yes('”Lösen! Sten!”', 'Den som anropar säger det första ordet.'),
        no('”Vad är lösen? Sten och vad?”', 'Säg bara ordet. Resten ska den andra kunna.'),
        no('”Sten, Kaffe?”', 'Då har du sagt båda orden högt, och lösen är förbrukad.')] },
      { lines: [{ who: 'Okänd', text: 'Kaffe.' }], ask: 'Stämmer det?', options: [
        yes('Ja, det är rätt svar', 'Den som blir anropad svarar med det andra ordet.'),
        no('Nej, svaret ska vara ”Sten”', 'Att upprepa ditt ord visar ingenting.')] },
      { lines: [{ text: 'Nästa kväll gäller siffror: summan ska alltid bli 29.' }, { who: 'Post', text: 'Halt! Lösen! 13!' }], ask: 'Nu är det du som kommer gående. Vad svarar du?', options: [
        yes('16', '13 och 16 är 29. Posten kan välja ett nytt tal varje gång.'),
        no('29', 'Då avslöjar du summan för alla som hör.'),
        no('13', 'Du ska svara med det som fattas till 29.')] },
      { lines: [{ text: 'Du är post igen. Du säger 20, och personen svarar 11.' }], ask: 'Vad gör du?', options: [
        yes('Tillkallar chefen', '20 och 11 är 31. Fel eller uteblivet svar betyder alltid: tillkalla chefen.'),
        no('Ger ett försök till med ett annat tal', 'Den som gissar får inte fler försök. Chefen tar över.'),
        no('Rättar: ”det ska vara 9”', 'Då har du lärt ut summan.')] },
      { lines: [{ text: 'Chefen vill byta ord och ber dig föreslå ett par.' }], ask: 'Vilket är bäst?', options: [
        yes('Björk och Tröja', 'Svenska ord utan samband, så att det andra inte går att gissa.'),
        no('Kaffe och Kopp', 'Orden hör ihop. Den som hör det första gissar det andra.'),
        no('Alpha och Bravo', 'Välj typiskt svenska ord. De här hör ihop och är lätta för alla.')] },
    ],
    end: 'Första ordet frågar, andra svarar. Fel svar: tillkalla chefen. Byt ofta och använd lösen sparsamt.',
  },
  {
    id: 'fordon', topic: 'post', title: 'En bil vid spärren', text: 'Dubbelpost vid en väg i krig. Du är postetta, Sara är tvåa.',
    source: from('soldf', 'Sidorna 143–144'),
    steps: [
      { lines: [{ text: 'Ett fordon närmar sig i mörkret.' }], ask: 'Hur stoppar ni det?', options: [
        yes('Jag ger tydligt stopptecken, Sara ligger eldberedd i sin ställning', 'Ettan sköter kontrollen. Tvåan skyddar hela tiden.'),
        no('Vi går ut båda två på vägen', 'Då skyddar ingen er.'),
        no('Sara stoppar och jag går fram bakifrån', 'Då kan ni hamna i varandras skottriktning.')] },
      { lines: [{ text: 'Bilen stannar. Strålkastarna bländar dig.' }], ask: 'Vad beordrar du?', options: [
        yes('”Tänd innerbelysningen och släck strålkastarna!”', 'Nu ser du in, och de ser sämre ut.'),
        no('”Kör fram till mig!”', 'Stå kvar och låt föraren komma ut till dig. Du styr situationen.'),
        no('”Stäng av radion!”', 'Inte det viktigaste. Först måste du se dem.')] },
      { lines: [{ text: 'Föraren kliver ur och räcker fram ett passerkort.' }], ask: 'Hur tar du emot det?', options: [
        yes('Föraren lägger det på en bestämd plats och ställer sig framför bilen', 'Ta aldrig emot något ur handen. Då är ni för nära varandra.'),
        no('Tar kortet ur handen', 'Då har du händerna fulla och står inom räckhåll.'),
        no('Tittar på det genom rutan', 'Du måste kunna granska det i lugn och ro, med föraren på avstånd.')] },
      { lines: [{ text: 'Kortet är äkta. Föraren är den han säger.' }], ask: 'Får han passera?', options: [
        yes('Inte av det skälet. Jag måste veta att han är behörig också', 'Identitet och behörighet är två olika saker.'),
        no('Ja, vi vet vem han är', 'Att du vet vem någon är betyder inte att den får komma in.'),
        no('Ja, om bilen ser militär ut', 'Fordon kan stjälas eller målas om.')] },
      { lines: [{ text: 'Passagerarna har inga papper alls.' }], ask: 'Vad gör ni?', options: [
        yes('Håller dem kvar under bevakning och rapporterar till chefen', 'Oklara papper avgör inte du. Ställ dig inte i Saras skottfält.'),
        no('Släpper föraren och ber passagerarna gå', 'Då vet ni inte var de tar vägen.'),
        no('Låter dem passera med en varning', 'Den som inte kan visa vem den är passerar inte.')] },
    ],
    end: 'Ettan kontrollerar, tvåan skyddar. Skilj på vem någon är och vad den får.',
  },
  {
    id: 'patrull', topic: 'patrull', title: 'Du blir patrullchef', text: 'Fyra man ska spana mot en gård och vara tillbaka före gryningen.',
    source: from('soldf', 'Sidorna 173–177'),
    steps: [
      { lines: [{ who: 'Plutonchef', text: 'Ta tre man och ta reda på om gården är bevakad. Tillbaka 0400.' }], ask: 'Vad gör du allra först?', options: [
        yes('Repeterar uppgiften', 'Första R i RASSOIKA. Missförstånd ska upptäckas här och inte vid gården.'),
        no('Samlar patrullen', 'Snart. Först måste du veta att du har förstått uppgiften.'),
        no('Hämtar extra ammunition', 'Det kommer när ni höjer stridsberedskapen.')] },
      { lines: [{ text: 'Du har valt ut tre kamrater.' }], ask: 'Vad glöms lätt men måste bestämmas nu?', options: [
        yes('Vem som tar över om jag skadas', 'Ställföreträdaren utses redan när du avdelar patrullen.'),
        no('Vem som rapporterar när ni är hemma', 'Det gör du. Viktigare är vem som leder om du inte kan.'),
        no('Vem som går sist', 'Det hör till indelningen, som kommer senare.')] },
      { lines: [{ text: 'Alla är maskerade och redo. Du går igenom uppgiften på en skiss.' }], ask: 'Vad måste alla veta om ni skingras?', options: [
        yes('Var vi samlas igen', 'Återsamlingsplatser hör till orienteringen, tillsammans med lösen och in- och utpassering.'),
        no('Vems fel det var', 'Ta upp det efteråt.'),
        no('Att de ska ropa på mig', 'Då hörs ni av alla andra också.')] },
      { lines: [{ text: 'Du kontrollerar utrustningen. En kamrat har en karta med era lägen inritade.' }], ask: 'Vad gör ni med den?', options: [
        yes('Lämnar kvar den', 'Kartor med inritade lägen, brev och anteckningar kan avslöja uppgiften eller förbandet.'),
        no('Viker ihop den väl', 'Den går lika bra att läsa om någon tar den.'),
        no('Ger den till den som går först', 'Den ska inte med alls.')] },
      { lines: [{ text: 'Vid gården ser ni en vaktpost. Ingen har sett er.' }], ask: 'Ni är en spaningspatrull. Vad gäller?', options: [
        yes('Undvik strid, observera och rapportera', 'Uppgiften avgör. En spaningspatrull ska se utan att synas.'),
        no('Slå ut posten', 'Då är uppgiften förlorad, och alla vet att ni är där.'),
        no('Gå närmare tills ni är helt säkra', 'Har ni svaret på frågan är uppgiften löst. Kom hem med det.')] },
    ],
    end: 'RASSOIKA i ordning, och uppgiften avgör om ni strider. Se men inte synas.',
  },
  {
    id: 'dygnet', topic: 'hygien', title: 'Tredje dygnet', text: 'Blött, kallt och lite sömn. Små beslut avgör vad du orkar i morgon.',
    source: from('soldf', 'Sidorna 390–394'),
    steps: [
      { lines: [{ text: 'Tio minuters rast under en lång fotmarsch. Strumporna är fuktiga.' }], ask: 'Vad gör du?', options: [
        yes('Byter till torra strumpor', 'Torra strumpor minskar risken för skoskav. Det är viktigare att de är torra än att de är rena.'),
        no('Behåller dem på, det är snart framme', 'Skavsåret märks först när det redan är för sent.'),
        no('Tvättar fötterna i en bäck', 'Tvätta gärna fötterna ofta, men inte precis före en längre marsch.')] },
      { lines: [{ text: 'De blöta strumporna då?' }], ask: 'Hur får du dem torra ute?', options: [
        yes('Innanför jackan eller byxan', 'Kroppsvärmen torkar dem. I sol kan de hänga på ryggsäcken, även när det är minusgrader.'),
        no('Hoprullade i ryggsäcken', 'Där torkar inget.'),
        no('Nära elden så fort som möjligt', 'Det går fort att bränna dem, och tekniken i boken är att bära dem nära kroppen.')] },
      { lines: [{ text: 'Du har ont i huvudet, är trött och kissar mörkt. Törstig är du inte.' }], ask: 'Vad är det troligaste?', options: [
        yes('Jag har druckit för lite', 'Mörk urin, huvudvärk och trötthet är varningstecken. Vid två procents vätskeförlust sjunker förmågan med ungefär en femtedel.'),
        no('Jag har ätit för mycket', 'Tecknen pekar på vätskebrist.'),
        no('Det är bara kylan', 'Du måste dricka också när det är kallt och du inte känner törst.')] },
      { lines: [{ text: 'Vattnet är slut. I närheten finns en bäck nedanför en gård, en vattenpöl och en liten myrtjärn med gult vatten.' }], ask: 'Vilket väljer du?', options: [
        yes('Myrtjärnen, och renar vattnet', 'Gulfärgat och med svag lukt av humus, men ofta användbart efter rening.'),
        no('Bäcken, den rinner ju', 'Nedanför bebyggelse och jordbruk kan det finnas avlopp och kemikalier i den.'),
        no('Pölen, den är närmast', 'Stillastående vatten och vatten vid vägar kan vara förorenat.')] },
      { lines: [], ask: 'Hur renar du det säkrast på plats?', options: [
        yes('Kokar kraftigt i minst två minuter', 'Eller använd vattenreningstabletter: en per fältflaska, två om det är grumligt, och vänta 30 minuter.'),
        no('Silar det genom en strumpa', 'Då blir det klarare men inte rent.'),
        no('Låter det stå en stund', 'Då sjunker grumset, men bakterierna är kvar.')] },
      { lines: [{ text: 'Kväll. Du är för trött för att äta.' }], ask: 'Vad gör du?', options: [
        yes('Äter ändå, diskar och tvättar händerna', 'Du vet inte när nästa mål kommer. Ett odiskat kokkärl räcker för att bli magsjuk.'),
        no('Sover direkt och äter i morgon', 'Då är du ännu tröttare i morgon.'),
        no('Äter kallt ur burken och sover', 'Kall mat kan göra dig magsjuk. Värm den.')] },
    ],
    end: 'Torra fötter, varm mat, rena händer, och drick innan du är törstig. Rådet om kokning är från 2001. Fråga ditt sjukvårdsbefäl vad som gäller nu.',
  },
  {
    id: 'fangen', topic: 'folkratt', title: 'Någon ger upp', text: 'Striden avtar. En fientlig soldat kommer ut med händerna över huvudet.',
    source: from('svsold', 'Sidorna 178–181 och 185'),
    steps: [
      { lines: [{ text: 'Soldaten har lagt ifrån sig vapnet och visar tydligt att han vill ge upp.' }], ask: 'Får han bekämpas?', options: [
        yes('Nej, han är försatt ur stridbart skick', 'Den som tydligt ger upp är skyddad, så länge han inte försöker fly eller angripa.'),
        no('Ja, han är fortfarande kombattant', 'Han var ett tillåtet mål nyss. I samma stund som han ger upp är han det inte.'),
        no('Ja, om chefen ger order om det', 'En sådan order är ett brott mot krigets lagar. Du ska ingripa mot den.')] },
      { lines: [], ask: 'Vad gör ni med honom?', options: [
        yes('Avväpnar honom och överlämnar honom till chefen', 'En av er skyddar medan den andra avväpnar.'),
        no('Skickar iväg honom', 'Han är krigsfånge och ska tas om hand.'),
        no('Tar hans hjälm och varma jacka', 'Han har rätt att behålla kläder, hjälm och skyddsutrustning.')] },
      { lines: [{ text: 'Han blöder från armen. En av era egna har en lindrigare skada.' }], ask: 'Vem får vård först?', options: [
        yes('Den som är svårast skadad', 'Sårade behandlas lika oavsett sida. Behovet avgör.'),
        no('Den egna, alltid', 'Sida får inte avgöra.'),
        no('Ingen, det får sjukvården ta senare', 'Alla sårade ska få den vård som tillståndet kräver, så snart det går.')] },
      { lines: [{ text: 'En kamrat vill veta var hans förband ligger.' }], ask: 'Vad måste fången berätta?', options: [
        yes('Namn, grad, födelsedatum och registreringsnummer', 'Mer behöver han inte säga, och han får inte hotas eller tvingas för att han vägrar.'),
        no('Allt han vet om sitt förband', 'Nej. Den som inte svarar får inte behandlas sämre för det.'),
        no('Ingenting alls', 'Fyra uppgifter är han skyldig att lämna.')] },
      { lines: [{ text: 'Kamraten tar upp telefonen för att filma honom.' }], ask: 'Vad gör du?', options: [
        yes('Säger ifrån och rapporterar om det inte räcker', 'Fångar ska skyddas mot allmänhetens nyfikenhet, och du ska ingripa mot brott mot reglerna.'),
        no('Låter det vara, det är bara en film', 'Att visa upp en fånge är förbjudet.'),
        no('Ber om en kopia', 'Då är ni två som bryter mot reglerna.')] },
    ],
    end: 'Den som ger upp är skyddad. Avväpna, vårda, lämna över, och ingrip om någon annan gör fel.',
  },
  {
    id: 'byn', topic: 'folkratt', title: 'Byn vid vägen', text: 'Fienden finns i en by där det också bor människor.',
    source: from('soldf', 'Sidorna 10–14'),
    steps: [
      { lines: [{ text: 'En fientlig stridsvagn står på torget. I husen runt om finns civila.' }], ask: 'Vad måste vägas innan ni öppnar eld?', options: [
        yes('Om den militära vinsten står i rimlig proportion till risken för de civila', 'Det är proportionalitetsprincipen. Välj också medel som kan riktas mot just det målet.'),
        no('Ingenting, stridsvagnen är ett militärt mål', 'Målet är tillåtet, men sättet måste också vara det.'),
        no('Om någon ser det', 'Reglerna gäller alltid.')] },
      { lines: [{ text: 'I byns kyrka finns en värdefull altartavla, och på taket syns ett skydd för kulturföremål.' }], ask: 'Någon föreslår att ni grupperar intill. Bra idé?', options: [
        yes('Nej, då kan eld mot oss träffa den skyddade byggnaden', 'Ni får inte gruppera nära skyddade byggnader, utom för att bevaka dem.'),
        no('Ja, där vågar fienden inte skjuta', 'Att använda skyddet på det sättet sätter det i fara.'),
        no('Ja, om vi tar ner märket först', 'Skyddet försvinner inte för att märket gör det.')] },
      { lines: [{ text: 'Ett fordon med rött kors kör genom byn.' }], ask: 'Vad gäller?', options: [
        yes('Det får inte bekämpas', 'Sjukvårdens personal och transporter är skyddade.'),
        no('Det får stoppas med eld eftersom det är fientligt', 'Skyddet gäller båda sidors sjukvård.'),
        no('Det får bekämpas om föraren har pistol', 'Sjukvårdspersonal får bära personliga vapen för att skydda sig och de sårade.')] },
      { lines: [{ text: 'Fienden har dragit sig ur. En affär står öppen och övergiven.' }], ask: 'Ni är hungriga. Vad gäller?', options: [
        yes('Vi tar ingenting. Plundring är förbjuden', 'Civil egendom ska respekteras också när ägaren är borta.'),
        no('Vi tar bara det vi behöver', 'Behovet gör det inte tillåtet för dig att ta det.'),
        no('Vi tar det som ändå blir dåligt', 'Det är fortfarande plundring.')] },
      { lines: [{ text: 'En man går mot er med vit flagga.' }], ask: 'Vem är han?', options: [
        yes('En parlamentär, som vill förhandla', 'Han får inte bekämpas och inte heller avväpnas.'),
        no('Någon som ger upp', 'Vit flagga betyder att han vill förhandla.'),
        no('Ett lagligt mål tills han är framme', 'Han är skyddad.')] },
    ],
    end: 'Skilj på militärt och civilt. Väg vinsten mot skadan. Rör inte det som är skyddat.',
  },
  {
    id: 'mobilen', topic: 'sakerhet', title: 'Mobilen på övning', text: 'Du vill visa familjen hur du har det.',
    source: from('svsold', 'Sidorna 147–153'),
    steps: [
      { lines: [{ text: 'Du har tagit en bild vid förläggningen. I bakgrunden syns fordon.' }], ask: 'Kan du lägga upp den?', options: [
        yes('Nej, den kan visa materiel, antal och plats', 'Uppgifter om övningar, utrustning och plats kan omfattas av sekretess. Vid många skyddsobjekt är det dessutom fotoförbud.'),
        no('Ja, i en sluten grupp', 'Den som vill tar sig in i slutna grupper.'),
        no('Ja, om jag suddar mitt ansikte', 'Det är bakgrunden som är problemet.')] },
      { lines: [{ text: 'Du vill skriva något i stället.' }], ask: 'Vilket är säkrast?', options: [
        yes('”Tufft men kul. Hör av mig när jag är hemma.”', 'Du berättar hur du har det utan tid, plats eller vad ni gör.'),
        no('”Ligger utanför Skövde till fredag.”', 'Plats och tid är just det som inte ska ut.'),
        no('”Halva plutonen är magsjuk.”', 'Det berättar om förbandets förmåga.')] },
      { lines: [{ text: 'Syrran frågar vilken dag ni kommer hem.' }], ask: 'Vad svarar du i chatten?', options: [
        yes('”Snart. Ska bli skönt att vara ledig.”', 'Exakt tid och plats för en förflyttning lämnar du inte ut.'),
        no('”Vi landar i Luleå den 12 klockan 16.”', 'Nu vet alla som läser tråden när och var ni är samlade.'),
        no('”Får inte säga, det är hemligt!”', 'Då väcker du bara nyfikenhet. Svara vanligt men allmänt.')] },
      { lines: [{ text: 'En kompis tipsar om en träningsapp som visar rutter på karta.' }], ask: 'Vad kollar du först?', options: [
        yes('Om den kommer åt min position och delar den', 'Kontrollera vad appen kommer åt, till exempel position, mikrofon, kontakter och bilder, och vem den delar med.'),
        no('Om den är gratis', 'Gratisappar betalas ofta med uppgifter om dig.'),
        no('Om många använder den', 'Antalet säger inget om vad den gör med din position.')] },
      { lines: [{ text: 'Du har muckat. En vän undrar hur ert vapensystem egentligen fungerade.' }], ask: 'Får du berätta nu?', options: [
        yes('Inte det som omfattas av sekretess. Tystnadsplikten gäller även efteråt', 'Den upphör inte när tjänstgöringen gör det.'),
        no('Ja, jag är civil igen', 'Tystnadsplikten följer uppgiften och inte din anställning.'),
        no('Ja, om hen lovar att inte säga något', 'Den som inte behöver uppgiften i sin tjänst ska inte ha den.')] },
    ],
    end: 'Ingen plats, ingen tid, ingen materiel. Tystnadsplikten gäller också sedan du har slutat.',
  },
  {
    id: 'kontakten', topic: 'sakerhet', title: 'En trevlig främling', text: 'Någon har börjat skriva till dig.',
    source: from('svsold', 'Sidorna 146–153'),
    steps: [
      { lines: [{ who: 'Alex', text: 'Hej! Såg att du gillar terränglöpning. Var brukar du springa?' }, { text: 'Ni har inga gemensamma vänner.' }], ask: 'Vad gör du?', options: [
        yes('Är försiktig. Jag vet inte vem det är', 'Kontakter börjar ofta med vardagliga frågor. Det kan vara helt oskyldigt, men du vet inte.'),
        no('Delar min vanliga runda', 'Då vet en okänd var du är och när.'),
        no('Skickar en lista på alla lopp förbandet har anmält sig till', 'Då har du redan börjat berätta om förbandet.')] },
      { lines: [{ text: 'Några veckor senare.' }, { who: 'Alex', text: 'Du är ju i lumpen, coolt! Hur många är ni på din pluton? Får ni åka de nya vagnarna?' }], ask: 'Vad har ändrats?', options: [
        yes('Frågorna handlar nu om Försvarsmakten', 'Det är ett känt mönster: först vardag, sedan verksamheten.'),
        no('Inget, Alex är bara nyfiken', 'Kanske. Men det är precis så ett försök att samla uppgifter ser ut.'),
        no('Alex har blivit otrevlig', 'Tonen är lika trevlig som förut. Det är innehållet som är nytt.')] },
      { lines: [], ask: 'Vad gör du med det?', options: [
        yes('Svarar inte på frågorna och berättar för min chef eller säkerhetsmannen', 'Rapportera snarast, även om du är osäker. De avgör om det är något.'),
        no('Blockerar och glömmer det', 'Då får ingen veta, och Alex skriver till nästa.'),
        no('Ljuger för att lura Alex', 'Spela inte agent. Rapportera.')] },
      { lines: [{ text: 'Chefen frågar hur du skyddar dina konton.' }], ask: 'Vad är bäst?', options: [
        yes('Långa, olika lösenord och tvåfaktorsinloggning', 'Och installera säkerhetsuppdateringar så snart de kommer.'),
        no('Ett riktigt svårt lösenord överallt', 'Läcker det på ett ställe är allt öppet.'),
        no('Byter lösenord varje vecka', 'Olika lösenord och tvåfaktor betyder mer.')] },
    ],
    end: 'Var trevlig, men svara inte på frågor om förbandet. Rapportera hellre en gång för mycket.',
  },
];
export const DRILL = Object.fromEntries(DRILLS.map((d) => [d.id, d]));
/** A drill counts as done when it has been finished once without a mistake. */
export const drillKey = (id: string) => `lage:${id}`;
/** The one offered today: the first that is not done, otherwise a new one each day. */
export function drillFor(iso: string, known: Record<string, number>): Drill {
  const day = Math.floor(Date.parse(iso) / 86_400_000);
  const left = DRILLS.filter((d) => !known[drillKey(d.id)]);
  const pool = left.length ? left : DRILLS;
  return pool[day % pool.length]!;
}
/** Answers in an order that does not give the right one away, but stays the same while the step is shown. */
export const mixed = <T,>(list: T[], seed: number): T[] => {
  const out = [...list];
  let n = (seed * 16807 + 11) % 2147483647;
  for (let i = out.length - 1; i > 0; i--) {
    n = (n * 16807) % 2147483647;
    const j = n % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};
