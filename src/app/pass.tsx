import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { isDone, markDone, unmark } from '../store/state';
import { update, useStore } from '../store/store';
import { showLog } from '../train/loads';
import { findSession, KINDS } from '../train/programmes';
import { Button } from '../ui/controls';
import { isoDate } from '../ui/format';
import { PrintBand, printFor } from '../ui/Print';
import { Screen } from '../ui/Screen';
import { SourceNote } from '../ui/SourceNote';
import { useColors } from '../ui/theme';
import { duration } from '../ui/training';
import { Type } from '../ui/Type';

/** The whole session before you start it: what, how and why. */
export default function SessionPage() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const state = useStore();
  const c = useColors();
  const found = findSession(key);
  if (!found) return <Screen leading="back" title="Passet finns inte längre"><View /></Screen>;
  const { session, programme } = found;
  const print = printFor(session);
  const done = isDone(state, key);
  return (
    <Screen
      leading="back"
      title={print ? undefined : session.title}
      hero={print && <PrintBand print={print} title={session.title} text={`${KINDS[session.kind]}, ${duration(session.minutes)}`} />}
      footer={
        <View style={s.buttons}>
          <Button tall wide label={done ? 'Kör igen' : 'Starta'} onPress={() => router.push({ pathname: '/kor', params: { key } })} />
          <Button tall quiet label={done ? 'Inte gjort' : 'Redan gjort'} onPress={() => { update((x) => (done ? unmark(x, key) : markDone(x, key, isoDate(new Date())))); if (!done) router.back(); }} />
        </View>
      }
    >
      <Type color="muted" style={print ? s.under : s.line}>{print ? '' : `${KINDS[session.kind]}, ${duration(session.minutes)}. `}{session.line}.</Type>
      <Type variant="option">{session.why}</Type>
      {session.warning && <Type variant="value" color="mark" style={s.warning}>{session.warning}</Type>}
      {session.groups.map((g, i) => (
        <View key={i} style={s.group}>
          {g.title && <Type variant="heading">{g.title}</Type>}
          {g.rows.map((r, j) => (
            <View key={j} accessible style={[s.row, { borderBottomColor: c.line }]}>
              <View style={s.head}>
                <Type variant="value" style={s.fill}>{r.title}</Type>
                <Type variant="value">{r.dose}</Type>
              </View>
              {r.move && state.logs[r.move] && <Type variant="small">Senast {showLog(state.logs[r.move]!.at(-1)!)}</Type>}
              {r.how && <Type variant="small" color="muted">{r.how}</Type>}
            </View>
          ))}
        </View>
      ))}
      <View style={s.source}>
        <Type variant="small" color="muted">Ur {programme.name}. Övningarna är beskrivna med våra egna ord.</Type>
        <SourceNote source={programme.source} />
      </View>
    </Screen>
  );
}
const s = StyleSheet.create({
  fill: { flex: 1 },
  buttons: { flexDirection: 'row', gap: 10 },
  under: { marginTop: 16, marginBottom: 6 },
  line: { marginTop: -10, marginBottom: 14 },
  warning: { marginTop: 16 },
  group: { marginTop: 24 },
  row: { paddingVertical: 13, gap: 3, borderBottomWidth: 1 },
  head: { flexDirection: 'row', gap: 14 },
  source: { marginTop: 24, gap: 6 },
});
