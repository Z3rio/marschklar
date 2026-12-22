import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { distanceFromMils, roughMetres } from '../../../tools/field';
import { Row, Stepper } from '../../../ui/controls';
import { sv } from '../../../ui/format';
import { Icon } from '../../../ui/Icon';
import { Screen } from '../../../ui/Screen';
import { Type } from '../../../ui/Type';

const KNOWN = [['Person', 1.8], ['Soldat, bredd', 0.5], ['Pansarskyttefordon, längd', 7], ['Dörr', 2], ['Personbil, längd', 4.5], ['Älg, mankhöjd', 1.9]] as const;

export default function Range() {
  const [size, setSize] = useState(1.8);
  const [mils, setMils] = useState(6);
  const metres = roughMetres(distanceFromMils(size, mils));
  return (
    <Screen leading="back" title="Avstånd">
      <Type>Mät hur många streck målet täcker i kikaren. Vet du hur stort det är vet du också hur långt bort det är.</Type>
      <Type variant="small" style={s.label}>Ungefärligt avstånd</Type>
      <Type variant="number" style={s.big} accessibilityLiveRegion="polite" numberOfLines={1} adjustsFontSizeToFit>{sv(metres)} m</Type>
      <View style={s.steps}>
        <Stepper variant="title" label="Målets storlek" value={`${sv(size, 1)} m`} onStep={(d, fast) => setSize((v) => Math.min(200, Math.max(0.1, Math.round((v + d * (fast ? 0.5 : 0.1)) * 10) / 10)))} />
        <Stepper variant="title" label="Streck i kikaren" value={String(mils)} onStep={(d, fast) => setMils((v) => Math.min(400, Math.max(1, v + d * (fast ? 5 : 1))))} />
      </View>
      <Type variant="heading">Ungefärliga storlekar</Type>
      {KNOWN.map(([name, m]) => (
        <View key={name} style={s.known}>
          <Type>{name}</Type>
          <Type variant="value">{sv(m, 1)} m</Type>
        </View>
      ))}
      <Row onPress={() => router.push('/lar/amne/avstand' as Href, { withAnchor: true })} trailing={<Icon name="right" size={20} />}>
        <Type variant="value">Utan kikare</Type>
        <Type variant="small" color="muted">Öva på det som lurar ögat</Type>
      </Row>
      <Type variant="small" style={s.note}>Räknat med 6400 streck per varv. Minnesregel: ett streck är ungefär en meter på tusen meters håll.</Type>
    </Screen>
  );
}
const s = StyleSheet.create({
  label: { marginTop: 24 },
  big: { fontSize: 96, lineHeight: 108, letterSpacing: -3 },
  steps: { gap: 18, marginTop: 10, marginBottom: 34 },
  known: { flexDirection: 'row', justifyContent: 'space-between', minHeight: 40, alignItems: 'center' },
  note: { marginTop: 18 },
});
