import { useKeepAwake } from 'expo-keep-awake';
import { router, Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { addResult } from '../store/state';
import { update } from '../store/store';
import { MOMENTS, POOLS, type Pool } from '../train/bogdan';
import { BOGDAN } from '../train/programmes';
import { WATER } from '../train/session';
import { Button, Choice } from '../ui/controls';
import { clock, isoDate } from '../ui/format';
import { Screen } from '../ui/Screen';
import { Section } from '../ui/Section';
import { SourceNote } from '../ui/SourceNote';
import { useColors } from '../ui/theme';
import { Type } from '../ui/Type';
import { useBackGuard } from '../ui/useBackGuard';

const SIZES = [{ id: '16', label: '16 m bassäng' }, { id: '12', label: '12 m bassäng' }] as const;

/** For the person on land: reads out each part and sees how the swimmer is doing against the times. */
export default function Bogdan() {
  useKeepAwake();
  const c = useColors();
  const [pool, setPool] = useState<Pool>('16');
  const [since, setSince] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [splits, setSplits] = useState<number[]>([]);
  const at = splits.length;
  const done = at === MOMENTS.length;
  const running = since !== null && !done;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [running]);
  const seconds = done ? splits.at(-1)! : since === null ? 0 : Math.max(0, (now - since) / 1000);
  const start = () => {
    setSplits([]);
    setNow(Date.now());
    setSince(Date.now());
  };
  const reset = () => {
    setSince(null);
    setSplits([]);
  };
  const cancel = () => Alert.alert('Avbryta varvet?', 'Tiden sparas inte.', [{ text: 'Fortsätt', style: 'cancel' }, { text: 'Avbryt varvet', style: 'destructive', onPress: reset }]);
  useBackGuard(running, cancel);
  const required = (i: number) => MOMENTS[i]!.split[pool]?.[1];

  if (since === null)
    return (
      <Screen leading="back" title="Bogdanklockan" footer={<Button tall label="Vi är redo, starta" onPress={start} />}>
        <Type variant="value" color="mark">{WATER}</Type>
        <Type style={s.gap}>Klockan är till för dig på land. Läs upp varje moment, tryck när det är klart och släpp aldrig blicken från den som simmar. Avbryt direkt om något ser fel ut.</Type>
        <View style={s.gap}><Choice label="Bassäng" options={SIZES} value={pool} onChange={setPool} /></View>
        <Type style={s.gap}>Bassängen är {POOLS[pool].size}. Kravet är {clock(required(MOMENTS.length - 1)!)}. Sikta på {clock(POOLS[pool].aim)}.</Type>
        <Section title="Momenten" note="Kravtid efter varje moment, där dokumentet anger den.">
          {MOMENTS.map((m, i) => (
            <View key={i} accessible style={[s.row, { borderBottomColor: c.line }]}>
              <View style={s.fill}><Type variant="value">{m.title}</Type><Type variant="small" color="muted">{m.how}</Type></View>
              <Type>{required(i) ? clock(required(i)!) : ''}</Type>
            </View>
          ))}
        </Section>
        <View style={s.gap}><SourceNote source={BOGDAN} /></View>
      </Screen>
    );

  const moment = MOMENTS[at];
  const need = required(at);
  const before = at ? required(at - 1) : undefined;
  const margin = at && before ? Math.round(before - splits[at - 1]!) : null;
  return (
    <Screen
      leading="close"
      onLeave={running ? cancel : () => router.back()}
      footer={
        done ? (
          <View style={s.buttons}>
            {pool === '16' ? <Button tall wide label="Spara tiden" onPress={() => { update((x) => addResult(x, 'bogdan', Math.round(seconds), isoDate(new Date()))); router.back(); }} /> : <Button tall wide label="Klar" onPress={() => router.back()} />}
            <Button tall quiet label="Ett varv till" onPress={reset} />
          </View>
        ) : (
          <Button tall label={at + 1 === MOMENTS.length ? 'Klart, stoppa klockan' : 'Klart, nästa'} onPress={() => setSplits([...splits, (Date.now() - since) / 1000])} />
        )
      }
    >
      <Stack.Screen options={{ gestureEnabled: !running }} />
      <Type variant="number">{clock(Math.floor(seconds))}</Type>
      {done ? (
        <Type variant="title">{seconds <= POOLS[pool].aim ? 'Under målet. Starkt.' : seconds <= required(MOMENTS.length - 1)! ? 'Godkänt, men utan marginal.' : 'Över kravtiden.'}</Type>
      ) : (
        <>
          <Type variant="title" style={s.gap} accessibilityLiveRegion="assertive">{moment!.title}</Type>
          <Type variant="option" style={s.how}>{moment!.how}</Type>
          <Type style={s.gap}>{need ? `Kravtid när det är klart: ${clock(need)}.` : 'Ingen mellantid för det här momentet.'}</Type>
          {margin !== null && <Type variant="value" color={margin < 0 ? 'mark' : 'ink'} style={s.how}>{clock(Math.abs(margin))} {margin < 0 ? 'efter' : 'före'} kravet</Type>}
          {MOMENTS[at + 1] && <Type color="muted" style={s.gap}>Sedan: {MOMENTS[at + 1]!.title.toLowerCase()}</Type>}
        </>
      )}
    </Screen>
  );
}
const s = StyleSheet.create({
  fill: { flex: 1 },
  gap: { marginTop: 18 },
  how: { marginTop: 6 },
  buttons: { flexDirection: 'row', gap: 10 },
  row: { minHeight: 56, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 14, borderBottomWidth: 1 },
});
