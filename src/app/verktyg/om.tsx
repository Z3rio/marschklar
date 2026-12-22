import { View } from 'react-native';
import { Screen } from '../../ui/Screen';
import { Type } from '../../ui/Type';

const PARTS = [
  ['Inget nät', 'Appen skickar och hämtar ingenting. På Android saknar den behörighet att använda internet. På iPhone kan du själv kontrollera det under Inställningar, Integritet och säkerhet, Appintegritetsrapport.'],
  ['Inget sparas', 'Det du skriver försvinner när du stänger appen. Det finns inga konton, ingen statistik och inga kraschrapporter.'],
  ['Ingen position', 'Appen frågar aldrig efter din plats. Koordinater skriver du in själv.'],
  ['Källor', 'Uppgifterna kommer från öppet publicerade dokument. Källan står där uppgiften visas. Länkarna öppnas i din webbläsare, utanför appen.'],
  ['Fristående', 'Marschklar är ett hobbyprojekt och har ingen koppling till Försvarsmakten eller Plikt- och prövningsverket.'],
] as const;

export default function About() {
  return (
    <Screen title="Om appen">
      {PARTS.map(([title, text]) => (
        <View key={title}>
          <Type variant="heading">{title}</Type>
          <Type style={{ marginTop: 4 }}>{text}</Type>
        </View>
      ))}
    </Screen>
  );
}
