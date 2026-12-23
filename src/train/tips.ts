/** One piece of advice for each day, in our own words, with the document it comes from. */
export const TIPS: [text: string, from: string][] = [
  ['Gå 50 minuter och vila 10. Byt strumpor och drick i pausen.', 'Pliktverket, Träna'],
  ['Ingångna skor, dubbla strumpor och hudtejp. Gör det innan marschen, inte när det redan gör ont.', 'Försvarshälsan, A 9'],
  ['Lägg minst ett dygn mellan löpning och marsch.', 'Försvarsmakten, Amfibieregementet'],
  ['Missar du ett pass, hoppa fram till rätt vecka. Missar du flera, fortsätt där du slutade.', 'Försvarsmakten, Amfibieregementet'],
  ['Öka löpningen med högst 10 procent i veckan.', 'Försvarshälsan, A 9'],
  ['Muskler blir starka snabbare än senor och skelett. Öka långsammare än du orkar.', 'Pliktverket, Träna'],
  ['Välj en ryggsäck med avbärarbälte.', 'Försvarshälsan, A 9'],
  ['Prioritera det du är sämst på. Når du inte konditionsmålet är det konditionen du ska träna.', 'Försvarsmakten, Livregementets husarer'],
  ['Du ska klara proven också en dålig dag. Därför behövs marginalen.', 'En tidigare specialförbandsoperatör'],
  ['Sov minst åtta timmar per natt när du tränar hårt.', 'Försvarsmakten, Livregementets husarer'],
  ['Låt de lätta veckorna vara lätta. Annars orkar du inte de tunga.', 'Försvarsmaktens specialförband'],
  ['Soldater bär i snitt 24 kg. Det vanligaste rådet från dem som har gjort det: börja gå med ryggsäck tidigt.', 'Försvarsmakten'],
  ['Håll distanspassen i en fart där du kan prata.', 'Pliktverket, Träna'],
  ['Stressa inte under vattnet. Ta stora tag och glid mellan dem.', 'Försvarsmakten, Livregementets husarer'],
  ['Klipp naglarna, fila förhårdnader och smörj fötterna regelbundet. Det minskar risken för skav i nya kängor.', 'Försvarsmakten, Marinbasen'],
  ['Ät inom någon timme efter passet, och drick lite hela dagen.', 'Försvarsmakten, Livregementets husarer'],
  ['Skriv träningsdagbok. Då ser du vad som faktiskt händer.', 'Röjdykarna'],
];
export const tipFor = (iso: string) => TIPS[Math.floor(Date.parse(iso) / 86_400_000) % TIPS.length]!;
