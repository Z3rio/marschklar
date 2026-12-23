/**
 * Our own word lists, none of them taken from the test. One line per word: the word, the right answer, then four wrong ones.
 * They get harder further down.
 */
const SYNONYMS = `
modig: tapper / stark, snabb, klok, envis
trött: utmattad / hungrig, ledsen, långsam, frusen
ihärdig: uthållig / högljudd, hastig, ärlig, härdad
påföljd: straff / fortsättning, börda, eskort, tillägg
varsam: försiktig / vaken, vänlig, tacksam, varm
antyda: låta ana / förneka, avbryta, bevisa, bestämma
hinder: spärr / olycka, avstånd, regel, svaghet
granska: undersöka / förbättra, godkänna, ångra, bevaka
fiffig: påhittig / slarvig, glad, dyr, vacker
bistå: hjälpa / vänta, närvara, bevittna, tillåta
rädsla: fruktan / ilska, skam, ensamhet, avsky
ofta: titt som tätt / då och då, förr eller senare, till sist, på en gång
tydlig: klar / ljus, kort, riktig, vanlig
avsikt: syfte / utsikt, resultat, avsked, åsikt
bestrida: förneka / bekosta, anfalla, beundra, bevisa
frikostig: generös / gratis, öppenhjärtig, rik, fräck
gagna: vara till nytta / skrika, vinna över, hota, ge igen
karg: ofruktbar / kall, kantig, brant, tyst
omgående: genast / ungefär, omvänt, tillbaka, i förväg
tvist: oenighet / tvekan, brist, knut, tävling
förslagen: listig / skadad, föreslagen, trött, besegrad
belåten: nöjd / skuldsatt, mätt, berömd, avslappnad
ödmjuk: anspråkslös / mjuk, ledsen, artig av tvång, känslig
undvara: klara sig utan / vara rädd för, vänta på, se upp med, komma undan
sporadisk: enstaka / smittsam, snabb, hemlig, planerad
adekvat: ändamålsenlig / dyrbar, modern, exakt lika, överdriven
kringgå: undvika / omringa, passera nära, besöka, förfölja
häva: upphäva / kräva, dölja, förlänga, påstå
sakna motstycke: vara enastående / vara ensam, vara trasig, vara orättvis, vara oenig
vidmakthålla: bevara / utöka, erövra, övertala, förbjuda
påtaglig: märkbar / tillfällig, påhittad, personlig, avtalad
diskret: som inte väcker uppmärksamhet / blygsam i pris, ytterst noggrann, gammaldags, bestämd
flitig: arbetsam / hastig, smidig, ordentlig, rastlös
koncis: kortfattad / skarp, noggrann, bestämd, enhetlig
fallenhet: begåvning / snubbel, nedgång, svaghet, fördom
uppenbar: självklar / offentlig, plötslig, modig, genomskinlig
frånsäga sig: avstå från / förneka, ångra, glömma, berätta om
lakonisk: ordknapp / sorgsen, likgiltig, gammaldags, bitter
eftersatt: försummad / förföljd, försenad, eftertraktad, underlägsen
överlagd: planerad / täckt, orolig, överdriven, överenskommen
pragmatisk: inriktad på det praktiska / envis, regelstyrd, sparsam, känslostyrd
prekär: besvärlig / tillfälligt anställd, dyrbar, föråldrad, hemlig
jäv: partiskhet / lögn, brott, motstånd, lättja
imponera på: göra intryck på / pressa, härma, ta befäl över, skrämma
tillstå: erkänna / tillåta, närvara, lova, tillhöra
avvärja: hindra / avsluta, bevaka, överge, varna för
obstinat: motsträvig / besatt, slarvig, orolig, oartig
insinuera: antyda något elakt / smita in, övertyga, förolämpa öppet, överdriva
dogmatisk: som inte ifrågasätter sin lära / lärd, religiös, bestämd men rättvis, våldsam
latent: dold men närvarande / försenad, slapp, ständig, avtagande
notorisk: ökänd / noggrann, regelbunden, nervös, anmärkningsvärd
förtäckt: dold / skyddad, instängd, bortglömd, antagen
eftergiven: medgörlig / övergiven, efterlämnad, efterlyst, tacksam
emfatisk: eftertrycklig / medkännande, överdriven, känslig, dramatisk
ringakta: förakta / underskatta avståndet till, respektera, bry sig om, varna
kongenial: helt i samma anda / medfödd, snillrik, trevlig, jämnårig
vederlägga: motbevisa / ersätta, lägga åt sidan, tillbakavisa ett anbud, bekräfta
stoisk: orubbligt lugn / stolt, envis, känslokall mot andra, kraftfull
subversiv: samhällsomstörtande / undergiven, underjordisk, omväxlande, hemlighetsfull
tentativ: preliminär / frestande, uppmärksam, noggrann, svävande
rigorös: ytterst sträng / kraftfull, stel, omfattande, tillförlitlig
erodera: nötas ned / rosta, explodera, avta i styrka, spricka
ambivalent: kluven / tvåspråkig, likgiltig, osäker på sig själv, skicklig med båda händerna
kuva: tvinga till lydnad / böja, avrätta, överraska, förödmjuka
avog: ovilligt inställd / avlägsen, felvänd, ovanlig, trög
`;
const ANTONYMS = `
modig: feg / tapper, svag, klok, blyg
frikostig: snål / rik, generös, fattig, elak
tillfällig: varaktig / kortvarig, försenad, sällsynt, slumpmässig
höja: sänka / lyfta, minska farten, vända, skaka
anfall: försvar / strid, vapenvila, seger, flykt
tillåta: förbjuda / godkänna, ångra, avråda, undvika
riklig: knapp / överflödande, tom, billig, liten till växten
öka: avta / växa, stanna, börja, försvinna
otålig: tålmodig / rastlös, uttråkad, trött, tyst
föregå: följa efter / gå före, avbryta, överträffa, fortsätta
ytlig: djupgående / grund, noggrann med utseendet, falsk, sluten
tillgång: brist / resurs, avgång, skuldebrev, uppgång
avvisa: godta / neka, bjuda in till strid, visa runt, bortse från
självsäker: osäker / kaxig, beroende, ensam, försiktig
vaken: sovande / pigg, trött, döv, frånvarande från jobbet
gles: tät / tunn, bred, smal, jämn
ena: splittra / förena, ensa, ersätta, dela rättvist
nykter: berusad / klar, törstig, slarvig, oren
samtycke: vägran / medgivande, oenighet om priset, tystnad, tvekan
allmän: enskild / vanlig, sällsynt, hemlig, offentlig
föråldrad: tidsenlig / omodern, ung, ny på jobbet, hållbar
frivillig: obligatorisk / valfri, ivrig, betald, spontan
bifalla: avslå / godkänna, resa sig, hoppa av, undra
mångsidig: ensidig / varierad, liksidig, enkel, ovanlig
slösa: spara / förbruka, tjäna, räkna, låna
utvidga: inskränka / förstora, avsluta, tömma, flytta
barmhärtig: skoningslös / medlidsam, otacksam, likgiltig, nedstämd
försumma: vårda / missa, glömma, överdriva, skynda på
förmildrande: försvårande / lindrande, bevisande, avgörande, överraskande
sparsmakad: överdådig / enkel, aptitlig, osmaklig, snål
underlägsen: överlägsen / svagare, jämbördig, ovetande, undergiven
hövlig: ohyfsad / artig, blyg, falsk, självupptagen
konkret: abstrakt / påtaglig, osann, otydlig till formen, flytande
förkasta: anta / avvisa, behålla för sig själv, samla, laga
påskynda: fördröja / driva på, vila, stoppa helt, förbereda
permanent: provisorisk / bestående, återkommande, rörlig, ny
fientlig: vänskaplig / avog, neutral, feg, obekant
eftergift: krav / medgivande, gåva, hot, belöning
avfolka: befolka / utrymma, besegra, invandra, bevaka
glesna: förtätas / tunnas ut, svalna, ljusna, växa på höjden
medfödd: förvärvad / ärftlig, sällsynt, dödlig, inbillad
introvert: utåtriktad / inåtvänd, självisk, lättlurad, bekymrad
minutiös: slarvig / noggrann, långvarig, stor, tidlös
explicit: underförstådd / uttrycklig, oanständig, felaktig, kortfattad
expansiv: krympande / växande, billig, instängd, sparsam
homogen: heterogen / enhetlig, ojämn till ytan, främmande, ensam
förringa: framhäva / förminska, efterlikna, försköna sig, förstora en bild
progressiv: bakåtsträvande / fortskridande, avtagande i styrka, orörlig, ordningsam
antagonist: bundsförvant / motståndare, huvudperson, åskådare, ledare
dölja sig: ge sig till känna / gömma sig, ge sig av, ge efter, ge sig in i
trivial: betydelsefull / alldaglig, hemlig, sorglig, ovanligt vacker
altruistisk: självisk / osjälvisk, ensam, självständig, hårdhjärtad av vana
sanktionera: förbjuda / godkänna, bestraffa, undanhålla, undersöka
vag: precis / otydlig, stark, modig, trygg
volatil: stabil / rörlig, tung, riskfri för hälsan, ohörbar
`;

export type Word = { word: string; right: string; wrong: string[]; level: number };
const parse = (text: string): Word[] => {
  const lines = text.trim().split('\n');
  return lines.map((line, i) => {
    const [, word, right, rest] = /^(.+?): (.+?) \/ (.+)$/.exec(line)!;
    return { word: word!, right: right!, wrong: rest!.split(', '), level: 1 + Math.floor((i / lines.length) * 3) };
  });
};
export const WORDS = { synonymer: parse(SYNONYMS), antonymer: parse(ANTONYMS) };
