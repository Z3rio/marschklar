import { Alert, StyleSheet, View } from 'react-native';
import { deleteEverything } from '../store/store';
import { Button } from '../ui/controls';
import { Logo } from '../ui/Logo';
import { Screen } from '../ui/Screen';
import { useColors } from '../ui/theme';
import { Type } from '../ui/Type';

const PARTS = [
  ['Inget nät', 'Appen skickar och hämtar ingenting. På Android saknar den behörighet att använda internet. På iPhone kan du själv kontrollera det under Inställningar, Integritet och säkerhet, Appintegritetsrapport.'],
  ['Det här sparas', 'Ditt mål, programmet och veckan, datumet du tränar mot, passen du har gjort, träningsdagarna, dina resultat och vikter, utbildningarna du har sparat, packlistorna, vilka frågor du kan och hur det gått i I-provet och simultantestet. Allt ligger krypterat i telefonen och följer inte med i säkerhetskopior.'],
  ['Det här sparas inte', 'Det du skriver i rapporter och order, det du bockar av i fältlistorna, koordinater, din vikt i cykeltestet, resultaten av syn, färg och hörsel, och allt i övningssamtalet. Det försvinner när du lämnar sidan. Skriv ändå aldrig riktiga lägen, namn eller förband i en privat telefon.'],
  ['Ingen position', 'Appen frågar aldrig var du är. Bilderna följer ljuset och ibland årstiden, men det räknas bara ut från datumet. Koordinater skriver du in själv, och de sparas inte.'],
  ['Källor', 'Uppgifterna kommer från öppet publicerade dokument. Källan står där uppgiften visas. Träningsprogrammen är omskrivna med våra egna ord och har inte granskats av den som gjorde dem. Länkarna öppnas i din webbläsare, utanför appen.'],
  ['Fristående', 'Marschklar är ett hobbyprojekt och har ingen koppling till Försvarsmakten eller Plikt- och prövningsverket.'],
] as const;
/** The licences ask for the name, the licence and what was changed. */
const PHOTOS = [
  ['Skymning på Mösseberg', 'Gunnar Creutz', 'CC BY-SA 4.0'],
  ['På Mälarens is', 'Yousef Tavakoli', 'CC BY-SA 4.0'],
  ['Dimma över Svartälven', 'Leonhard Lenz', 'CC BY-SA 4.0'],
  ['Logement', 'I99pema', 'fri att använda'],
  ['Jägare från K 3', 'Reece Heck, U.S. Army National Guard', 'fri att använda'],
  ['Stridsbåt 90 rakt framifrån', 'Paul Ortiz, U.S. Marine Corps', 'fri att använda'],
  ['Stridsbåt 90 i en sväng', 'Jackson Kirkiewicz, U.S. Marine Corps', 'fri att använda'],
  ['Kustjägare övar dykning', 'Frank Sepulveda Torres, U.S. Marine Corps', 'fri att använda'],
  ['Amerikansk specialsoldat i fritt fall över Småland', 'Tim Beery, U.S. Army', 'fri att använda'],
] as const;

export default function Settings() {
  const c = useColors();
  const ask = () =>
    Alert.alert('Radera allt?', 'Mål, program, datum, resultat, pass, packlista och quizframsteg tas bort från telefonen. Det går inte att ångra.', [
      { text: 'Behåll', style: 'cancel' },
      { text: 'Radera allt', style: 'destructive', onPress: deleteEverything },
    ]);
  return (
    <Screen leading="back" title="Om appen">
      <View style={s.stack}>
        <View style={s.logo}><Logo width={220} color={c.ink} /></View>
        {PARTS.map(([title, text]) => (
          <View key={title}>
            <Type variant="heading">{title}</Type>
            <Type style={s.text}>{text}</Type>
          </View>
        ))}
        <View>
          <Type variant="heading">Trycken</Type>
          <Type style={s.text}>De tecknade bilderna under Mönstring och vid passen är gjorda för appen med ChatGPT. Personerna finns inte på riktigt.</Type>
        </View>
        <View>
          <Type variant="heading">Fotografierna</Type>
          <Type style={s.text}>Alla är tagna i Sverige och kommer från Wikimedia Commons. Vi har beskurit dem och ändrat ljus och färg. Bilderna på soldater togs av amerikanska militärfotografer under övningar. Det betyder inte att det amerikanska försvaret, Försvarsmakten eller någon på bilderna står bakom appen.</Type>
          {PHOTOS.map(([title, by, licence]) => <Type key={title} variant="small" color="muted" style={s.text}>{title}. {by}, {licence}</Type>)}
        </View>
        <Button quiet label="Radera allt som sparats" onPress={ask} />
      </View>
    </Screen>
  );
}
const s = StyleSheet.create({ stack: { gap: 24 }, text: { marginTop: 4 }, logo: { alignItems: 'center', paddingVertical: 12 } });
