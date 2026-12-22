import { useState } from 'react';
import { AccessibilityInfo, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { from } from '../../../facts/sources';
import { Button, Row } from '../../../ui/controls';
import { Screen } from '../../../ui/Screen';
import { Section } from '../../../ui/Section';
import { SourceNote } from '../../../ui/SourceNote';
import { GUTTER, useColors } from '../../../ui/theme';
import { Type } from '../../../ui/Type';

/** The front of a building in four parts, clockwise from the bottom left. */
const PARTS = [['A', 'nere till vänster', 0, 1], ['B', 'uppe till vänster', 0, 0], ['C', 'uppe till höger', 1, 0], ['D', 'nere till höger', 1, 1]] as const;
/** Windows in five columns and four rows, without the middle column that belongs to neither side. */
const WINDOWS = [0, 1, 3, 4].flatMap((x) => [0, 1, 2, 3].map((y) => ({ x, y })));
const partOf = (w: { x: number; y: number }) => PARTS.find(([, , x, y]) => (w.x > 2 ? 1 : 0) === x && (w.y > 1 ? 1 : 0) === y)!;
const COLOURS = [
  ['#c8372d', 'Röd', 'Egna täten, eller inte genomsökt'],
  ['#f0c63c', 'Gul', 'Skadade, eller sjuktransport'],
  ['#3f8f4f', 'Grön', 'Genomsökt'],
  ['#3a6fc4', 'Blå', 'Minförsåt eller hinder'],
] as const;

export default function Building() {
  const c = useColors();
  const { width } = useWindowDimensions();
  const w = width - GUTTER * 2;
  const [lit, setLit] = useState(() => Math.floor(Math.random() * WINDOWS.length));
  const [picked, setPicked] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const target = WINDOWS[lit]!;
  const part = partOf(target);
  const ok = picked === part[0];
  const pick = (id: string) => {
    if (picked) return;
    setPicked(id);
    setRight(id === part[0] ? right + 1 : 0);
    AccessibilityInfo.announceForAccessibility(id === part[0] ? 'Rätt' : `Fel. Det är ${part[0]}`);
  };
  const next = () => {
    setPicked(null);
    setLit((lit + 1 + Math.floor(Math.random() * (WINDOWS.length - 1))) % WINDOWS.length);
  };
  return (
    <Screen leading="back" title="Byggnadssidor">
      <Type variant="option">Någon rör sig i ett fönster. Vilken del av fasaden är det?</Type>
      <View accessible accessibilityLabel={`En fasad. Fönstret som är upplyst ligger ${part[1]}`} style={s.house}>
        <Svg width={w} height={w * 0.8} viewBox="0 0 300 240">
          <Path d="M24 40L150 8L276 40Z" fill={c.muted} />
          <Rect x={32} y={40} width={236} height={196} fill={c.sunken} stroke={c.ink} strokeWidth={2} />
          {[0, 1, 2, 3, 4].flatMap((x) => [0, 1, 2, 3].map((y) => {
            const on = x === target.x && y === target.y;
            if (x === 2 && y === 3) return <Rect key="d" x={138} y={190} width={24} height={46} fill={c.ink} />;
            return <Rect key={`${x}${y}`} x={50 + x * 44} y={54 + y * 46} width={24} height={28} fill={on ? c.mark : c.paper} stroke={c.ink} strokeWidth={1.5} />;
          }))}
          {picked && <Path d="M150 40V236M32 138H268" stroke={c.mark} strokeWidth={2} strokeDasharray="7 5" />}
        </Svg>
        {picked && PARTS.map(([id, , x, y]) => <Type key={id} variant="title" color={id === part[0] ? 'mark' : 'muted'} style={[s.letter, { left: w * (x ? 0.91 : 0.02), top: w * 0.8 * (y ? 0.68 : 0.28) }]}>{id}</Type>)}
      </View>
      <View style={s.pair}>
        {picked
          ? <Button tall wide label="Nytt fönster" onPress={next} />
          : PARTS.map(([id]) => <Button key={id} tall quiet wide label={id} onPress={() => pick(id)} />)}
      </View>
      <Type style={s.told} accessibilityLiveRegion="polite">{picked ? (ok ? `Rätt, ${part[1]}.${right > 2 ? ` ${right} i rad.` : ''}` : `Det är ${part[0]}, ${part[1]}.`) : 'A är nere till vänster. Fortsätt sedan medurs.'}</Type>
      <Section title="Färger vid strid i bebyggelse" note="Vimplar eller markeringar som visar vad som gäller.">
        {COLOURS.map(([hex, name, text]) => (
          <Row key={name} trailing={<View style={[s.flag, { backgroundColor: hex }]} />}>
            <Type variant="value">{name}</Type>
            <Type variant="small" color="muted">{text}</Type>
          </Row>
        ))}
      </Section>
      <View style={s.end}>
        <Type variant="small" color="muted">Boken delar in en fasad så här. Vi har inte hittat någon öppen svensk källa för hur husets fyra sidor namnges, så fråga vad som gäller hos er.</Type>
        <SourceNote source={from('soldf', 'Sidorna 296–297')} />
      </View>
    </Screen>
  );
}
const s = StyleSheet.create({
  house: { marginTop: 16 },
  letter: { position: 'absolute' },
  pair: { flexDirection: 'row', gap: 8, marginTop: 16 },
  told: { marginTop: 12 },
  flag: { width: 34, height: 24, borderRadius: 3 },
  end: { marginTop: 28, gap: 10 },
});
