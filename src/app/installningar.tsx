import { Alert, StyleSheet, View } from 'react-native';
import { deleteEverything } from '../store/store';
import { Button } from '../ui/controls';
import { Screen } from '../ui/Screen';
import { Type } from '../ui/Type';

const PARTS = [
  ['Inget nät', 'Appen skickar och hämtar ingenting. På Android saknar den behörighet att använda internet. På iPhone kan du själv kontrollera det under Inställningar, Integritet och säkerhet, Appintegritetsrapport.'],
  ['Det här sparas', 'Ditt mål, dina testresultat, vilka pass du har gjort och vilka frågor du kan. Allt ligger krypterat i telefonen och följer inte med i säkerhetskopior.'],
  ['Ingen position', 'Appen frågar aldrig var du är. Koordinater skriver du in själv, och de sparas inte.'],
  ['Källor', 'Uppgifterna kommer från öppet publicerade dokument. Källan står där uppgiften visas. Länkarna öppnas i din webbläsare, utanför appen.'],
  ['Fristående', 'Marschklar är ett hobbyprojekt och har ingen koppling till Försvarsmakten eller Plikt- och prövningsverket.'],
] as const;

export default function Settings() {
  const ask = () =>
    Alert.alert('Radera allt?', 'Mål, resultat, pass och quizframsteg tas bort från telefonen. Det går inte att ångra.', [
      { text: 'Behåll', style: 'cancel' },
      { text: 'Radera allt', style: 'destructive', onPress: deleteEverything },
    ]);
  return (
    <Screen leading="back" title="Om appen">
      <View style={s.stack}>
        {PARTS.map(([title, text]) => (
          <View key={title}>
            <Type variant="heading">{title}</Type>
            <Type style={s.text}>{text}</Type>
          </View>
        ))}
        <Button quiet label="Radera allt som sparats" onPress={ask} />
      </View>
    </Screen>
  );
}
const s = StyleSheet.create({ stack: { gap: 24 }, text: { marginTop: 4 } });
