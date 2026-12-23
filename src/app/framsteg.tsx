import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, useWindowDimensions, View } from 'react-native';
import { removeLog } from '../store/state';
import { update } from '../store/store';
import { kilos, showLog } from '../train/loads';
import { MOVES, type MoveId } from '../train/moves';
import { aimsNow } from '../train/programmes';
import { TESTS, type TestId } from '../train/tests';
import { totals } from '../train/progress';
import { useTraining } from '../train/useTraining';
import { Row } from '../ui/controls';
import { Curve } from '../ui/Curve';
import { shortDate, sv } from '../ui/format';
import { Icon } from '../ui/Icon';
import { PrintBand } from '../ui/Print';
import { Screen } from '../ui/Screen';
import { Section } from '../ui/Section';
import { GUTTER } from '../ui/theme';
import { enterResult } from '../ui/training';
import { Type } from '../ui/Type';
import { showValue, unitAfter } from '../ui/values';

/** Everything that can be compared with an earlier day. */
export default function Progress() {
  const { state, programme, week } = useTraining();
  const width = useWindowDimensions().width - GUTTER * 2;
  const [open, setOpen] = useState<MoveId | null>(null);
  const aims = aimsNow(programme, week)?.aims ?? [];
  const tests = (Object.keys(TESTS) as TestId[]).filter((id) => state.results[id]?.length);
  const moves = (Object.keys(state.logs) as MoveId[]).sort((a, b) => state.logs[b]!.at(-1)!.d.localeCompare(state.logs[a]!.at(-1)!.d) || MOVES[a].name.localeCompare(MOVES[b].name, 'sv'));
  const untested = aims.flatMap((a) => (a.test && !tests.includes(a.test) ? [a.test] : []));
  const sum = totals(state);
  const forget = (id: MoveId, d: string) =>
    Alert.alert('Ta bort?', `${MOVES[id].name}, ${shortDate(d)}`, [{ text: 'Avbryt', style: 'cancel' }, { text: 'Ta bort', style: 'destructive', onPress: () => update((s) => removeLog(s, id, d)) }]);
  return (
    <Screen leading="back" hero={<PrintBand print="uppsteg" title="Framsteg" text="Tester och vikter" />}>
      {sum.sessions > 0 ? <Type variant="option" style={s.lead}>{sv(sum.sessions)} pass, ungefär {sv(sum.hours)} timmar.</Type>
        : !tests.length && !moves.length && <Type variant="option" style={s.lead}>Här samlas dina resultat och vikter när du har tränat.</Type>}
      {tests.length > 0 && (
        <Section title="Test">
          {tests.map((id) => {
            const test = TESTS[id];
            const list = state.results[id]!;
            const show = (v: number) => `${showValue(test, v)}${unitAfter(test)}`;
            return (
              <View key={id} style={s.item}>
                <Row onPress={() => enterResult(id)} trailing={<Type variant="heading">{show(list.at(-1)!.v)}</Type>}>
                  <Type variant="value">{test.name}</Type>
                  <Type variant="small" color="muted">{shortDate(list.at(-1)!.d)}</Type>
                </Row>
                {list.length > 1 && <View style={s.curve}><Curve points={list} width={width} height={86} aim={aims.find((a) => a.test === id)?.n} lowerIsBetter={test.lowerIsBetter} show={show} /></View>}
              </View>
            );
          })}
        </Section>
      )}
      {moves.length > 0 && (
        <Section title="Styrka" note="Dagens bästa set i varje övning.">
          {moves.map((id) => {
            const list = state.logs[id]!;
            const last = list.at(-1)!;
            const weights = !!last.kg;
            const points = list.filter((l) => !!l.kg === weights).map((l) => ({ v: l.kg ?? l.n, d: l.d }));
            return (
              <View key={id} style={s.item}>
                <Row onPress={() => setOpen(open === id ? null : id)} trailing={<Type variant="heading">{showLog(last)}</Type>}>
                  <Type variant="value">{MOVES[id].name}</Type>
                  <Type variant="small" color="muted">{shortDate(last.d)}</Type>
                </Row>
                {open === id && (
                  <View style={s.curve}>
                    <Curve points={points} width={width} height={86} show={(v) => (weights ? kilos(v) : `${v} st`)} />
                    {[...list].reverse().map((l) => (
                      <Row key={l.d} onPress={() => forget(id, l.d)} accessibilityLabel={`${shortDate(l.d)}, ${showLog(l)}. Ta bort`} trailing={<><Type variant="value">{showLog(l)}</Type><Icon name="clear" size={18} /></>}>
                        <Type>{shortDate(l.d)}</Type>
                      </Row>
                    ))}
                  </View>
                )}
              </View>
            );
          })}
        </Section>
      )}
      {untested.length > 0 && (
        <Section title="Testa dig" note="Programmet har delmål för de här, men du har inget resultat.">
          {untested.map((id) => <Row key={id} onPress={() => enterResult(id)} trailing={<Icon name="right" size={20} />}><Type variant="value">{TESTS[id].name}</Type></Row>)}
        </Section>
      )}
      {!moves.length && (
        <Section title="Så sparar du vikter">
          <Type>Starta ett styrkepass. Under övningar med vikt eller så många du orkar kan du skriva in vad du klarade, och nästa gång står det kvar.</Type>
          <Row onPress={() => router.navigate('/program')} trailing={<Icon name="right" size={20} />}><Type variant="value">Till programmen</Type></Row>
        </Section>
      )}
    </Screen>
  );
}
const s = StyleSheet.create({ lead: { marginTop: 18 }, item: { gap: 4 }, curve: { marginTop: 10, marginBottom: 18 } });
