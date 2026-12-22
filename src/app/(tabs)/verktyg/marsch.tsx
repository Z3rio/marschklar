import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { marchSeconds } from '../../../tools/field';
import { Stepper } from '../../../ui/controls';
import { clock, sv } from '../../../ui/format';
import { Screen } from '../../../ui/Screen';
import { Type } from '../../../ui/Type';

export default function March() {
  const [km, setKm] = useState(10);
  const [pace, setPace] = useState(600);
  const [rest, setRest] = useState(10);
  const total = marchSeconds(km, pace, rest);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const arrival = new Date(Date.now() + total * 1000);
  return (
    <Screen leading="back" title="Marschtid">
      <Type variant="number" style={s.big} accessibilityLiveRegion="polite" accessibilityLabel={`${hours} timmar och ${minutes} minuter`}>
        {hours}:{String(minutes).padStart(2, '0')}
      </Type>
      <Type variant="option">Framme {arrival.toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' })} om du går nu</Type>
      <View style={s.steps}>
        <Stepper variant="title" label="Sträcka" value={`${sv(km, km % 1 ? 1 : 0)} km`} onStep={(d, fast) => setKm((v) => Math.min(200, Math.max(0.5, v + d * (fast ? 2 : 0.5))))} />
        <Stepper variant="title" label={`Tempo per kilometer, ${sv(3600 / pace, 1)} km/h`} value={clock(pace)} onStep={(d, fast) => setPace((v) => Math.min(1800, Math.max(240, v + d * (fast ? 30 : 10))))} />
        <Stepper variant="title" label="Vila efter varje timme" value={`${rest} min`} onStep={(d) => setRest((v) => Math.min(60, Math.max(0, v + d * 5)))} />
      </View>
      <Type variant="small">Kuperad terräng, mörker och tung packning tar längre tid.</Type>
    </Screen>
  );
}
const s = StyleSheet.create({
  big: { fontSize: 120, lineHeight: 134, letterSpacing: -4 },
  steps: { gap: 18, marginTop: 28, marginBottom: 26 },
});
