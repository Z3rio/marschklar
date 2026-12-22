import { useKeepAwake } from 'expo-keep-awake';
import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { LISTENING, LISTENING_SOURCES, listenAt, windows, type Listening } from '../../../signal/listening';
import { Choice, Stepper } from '../../../ui/controls';
import { clock } from '../../../ui/format';
import { Screen } from '../../../ui/Screen';
import { SourceNote } from '../../../ui/SourceNote';
import { GUTTER, useColors } from '../../../ui/theme';
import { Type } from '../../../ui/Type';

const point = (minute: number, r: number) => {
  const a = (minute / 60) * 2 * Math.PI - Math.PI / 2;
  return `${100 + r * Math.cos(a)} ${100 + r * Math.sin(a)}`;
};
/** The hour as a clock face, with the minutes to listen filled in. */
function Hour({ l, start, second, size }: { l: Listening; start: number; second: number; size: number }) {
  const c = useColors();
  const always = l.minutes >= 60;
  const [hx, hy] = point(second / 60, 86).split(' ') as [string, string];
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" accessible={false}>
      {always ? <Circle cx={100} cy={100} r={92} fill={c.ink} opacity={0.16} /> : windows(l, start).map(([a, b]) => <Path key={a} d={`M100 100L${point(a, 92)}A92 92 0 0 1 ${point(b, 92)}Z`} fill={c.ink} opacity={0.85} />)}
      <Circle cx={100} cy={100} r={92} fill="none" stroke={c.ink} strokeWidth={1.5} />
      {Array.from({ length: 12 }, (_, i) => <Path key={i} d={`M${point(i * 5, 92)}L${point(i * 5, i % 3 ? 86 : 80)}`} stroke={c.muted} strokeWidth={i % 3 ? 1 : 2} />)}
      <Line x1={100} y1={100} x2={hx} y2={hy} stroke={c.mark} strokeWidth={3} strokeLinecap="round" />
      <Circle cx={100} cy={100} r={5} fill={c.mark} />
    </Svg>
  );
}

export default function Listen() {
  const [id, setId] = useState<string>('2');
  const [start, setStart] = useState(0);
  const [now, setNow] = useState(() => new Date());
  const focused = useIsFocused();
  const { width, height } = useWindowDimensions();
  useKeepAwake();
  useEffect(() => {
    if (!focused) return;
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, [focused]);
  const l = LISTENING.find((x) => String(x.id) === id)!;
  const second = now.getMinutes() * 60 + now.getSeconds();
  const { on, left } = listenAt(l, second, start);
  const always = left === Infinity;
  return (
    <Screen leading="back" title="Passa radion">
      <Choice label="Passningsalternativ" options={LISTENING.map((x) => ({ id: String(x.id), label: `Alt. ${x.id}` }))} value={id} onChange={setId} />
      <Type style={s.text}>{l.text}.</Type>
      <View style={s.face}><Hour l={l} start={start} second={second} size={Math.min(width - GUTTER * 2 - 30, height * 0.36)} /></View>
      <Type variant="heading" color={on ? 'mark' : 'ink'} accessibilityLiveRegion="polite">{on ? 'Lyssna nu' : 'Tyst. Nästa passning om'}</Type>
      <Type variant="number" maxFontSizeMultiplier={1}>{always ? 'Ständigt' : clock(left)}</Type>
      {!always && (
        <View style={s.step}>
          <Stepper variant="title" label="Räkna från minut" value={`xx:${String(start).padStart(2, '0')}`} onStep={(d, fast) => setStart((v) => (v + d * (fast ? 5 : 1) + 60) % 60)} />
        </View>
      )}
      <Type variant="small" color="muted" style={s.note}>Alternativen räknar från hel timme. Er order kan ange en annan starttid. Skärmen är tänd så länge sidan är öppen, och appen larmar inte.</Type>
      <View style={s.end}>{LISTENING_SOURCES.map((x) => <SourceNote key={x.title} source={x} />)}</View>
    </Screen>
  );
}
const s = StyleSheet.create({ text: { marginTop: 14 }, face: { alignItems: 'center', marginVertical: 18 }, step: { marginTop: 10 }, note: { marginTop: 18 }, end: { marginTop: 14, gap: 10 } });
