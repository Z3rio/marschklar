import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { from } from '../../../facts/sources';
import { judge, measure, range, type Verdict } from '../../../tools/target';
import { RangeView } from '../../../tools/RangeView';
import { Button, Row, Stepper } from '../../../ui/controls';
import { Pick } from '../../../ui/Pick';
import { Screen } from '../../../ui/Screen';
import { Section } from '../../../ui/Section';
import { SourceNote } from '../../../ui/SourceNote';
import { GUTTER } from '../../../ui/theme';
import { Type } from '../../../ui/Type';

const TIPS = [
  ['Räkna från närmaste kanten', 'Av utgångspunkten, till målet.'],
  ['Handen räcker', 'Med rak arm är ett finger ungefär 30 streck och fyra fingrar 100.'],
  ['Klockan går också', 'Klockan 12 är framåt i marschriktningen, klockan 3 åt höger.'],
  ['Välj det som inte kan förväxlas', 'En ensam björk, inte en gran i skogen.'],
] as const;

export default function Pointing() {
  const { width } = useWindowDimensions();
  const [scene, setScene] = useState(() => range(Math.random));
  const [pick, setPick] = useState<number | null>(null);
  const [side, setSide] = useState<'Vänster' | 'Höger' | null>(null);
  const [mils, setMils] = useState(50);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const mark = pick === null ? null : scene.landmarks[pick]!;
  const edge = mark && (measure(mark, scene.target.at).side === 'Höger' ? mark.at + mark.width : mark.at);
  const change = (f: () => void) => { f(); setVerdict(null); };
  const deal = () => {
    setScene(range(Math.random));
    setPick(null);
    setSide(null);
    setMils(50);
    setVerdict(null);
  };
  const ready = pick !== null && side !== null;
  return (
    <Screen
      leading="back"
      title="Målangivning"
      footer={verdict?.ok ? <Button tall label="Nytt mål" onPress={deal} /> : <Button tall disabled={!ready} label="Kontrollera" onPress={() => ready && setVerdict(judge(scene, pick, side, mils))} />}
    >
      <Type>Få din kamrat att se målet: {scene.target.name.toLowerCase()}. Dra skalan i sidled för att mäta.</Type>
      <View style={s.view}><RangeView scene={scene} pick={pick} width={width} answer={verdict && edge !== null ? [edge, scene.target.at] : null} /></View>
      <Type variant="heading" accessibilityLiveRegion="polite" style={s.said}>”{[mark?.name ?? '…', side ?? '…', `${mils} streck`, scene.target.name].join('! ')}!”</Type>
      {verdict && <Type color={verdict.ok ? 'ink' : 'mark'} accessibilityLiveRegion="polite" style={s.verdict}>{verdict.ok ? 'Din kamrat ser det. ' : 'Din kamrat hittar det inte. '}{verdict.text}</Type>}
      <Section title="1. Utgångspunkt"><Pick label="Utgångspunkt" options={scene.landmarks.map((l, i) => ({ id: String(i), label: l.name }))} value={pick === null ? null : String(pick)} onChange={(v) => change(() => setPick(Number(v)))} /></Section>
      <Section title="2. Riktning"><Pick label="Riktning" options={[{ id: 'Vänster', label: 'Vänster' }, { id: 'Höger', label: 'Höger' }]} value={side} onChange={(v) => change(() => setSide(v as 'Höger'))} /></Section>
      <View style={s.step}><Stepper variant="title" label="3. Vinkelmått" value={`${mils} streck`} onStep={(d) => change(() => setMils((v) => Math.min(300, Math.max(10, v + d * 10))))} /></View>
      <Section title="Bra att veta">{TIPS.map(([a, b]) => <Row key={a}><Type variant="value">{a}</Type><Type variant="small" color="muted">{b}</Type></Row>)}</Section>
      <View style={s.end}><SourceNote source={from('soldf', 'Sidorna 30–34')} /></View>
    </Screen>
  );
}
const s = StyleSheet.create({ view: { marginHorizontal: -GUTTER, marginTop: 14 }, said: { marginTop: 14 }, verdict: { marginTop: 6 }, step: { marginTop: 28 }, end: { marginTop: 24 } });
