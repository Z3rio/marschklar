import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { addResult } from '../store/state';
import { update, useStore } from '../store/store';
import { GOALS, reached, TESTS, type TestId } from '../train/tests';
import { Button, Stepper } from '../ui/controls';
import { isoDate, shortDate } from '../ui/format';
import { Screen } from '../ui/Screen';
import { useTone } from '../ui/theme';
import { Type } from '../ui/Type';
import { showValue, unitAfter } from '../ui/values';

export default function EnterResult() {
  const { test: id } = useLocalSearchParams<{ test: TestId }>();
  const test = TESTS[id] ?? TESTS.armhavningar;
  const state = useStore();
  const c = useTone('sjo');
  const target = GOALS[state.goal ?? 'monstring'].targets.find((t) => t.test === test.id);
  const history = state.results[test.id] ?? [];
  const [value, setValue] = useState(history.at(-1)?.v ?? test.start);
  const goal = target?.value ?? null;
  const gap = goal === null ? 0 : Math.abs(goal - value);
  const message =
    goal === null ? 'Jämför med dig själv över tid.'
    : reached(test, value, goal) ? 'Du når målet.'
    : test.unit === 'tid' ? `${showValue(test, gap)} från målet.`
    : `${gap}${unitAfter(test)} kvar till målet.`;
  return (
    <Screen
      tone="sjo"
      leading="close"
      footer={
        <Button
          tall
          label="Spara dagens resultat"
          onPress={() => {
            update((s) => addResult(s, test.id, value, isoDate(new Date())));
            router.back();
          }}
        />
      }
    >
      <Type variant="title" style={s.title}>{test.name}{target?.detail ? ` ${target.detail}` : ''}</Type>
      <Type style={s.how}>{test.how}</Type>
      <View style={s.enter}>
        <Stepper
          label={test.unit === 'tid' ? 'Minuter och sekunder' : test.unit === 'sekunder' ? 'Sekunder' : test.unit === 'meter' ? 'Meter' : 'Antal'}
          variant="number"
          value={showValue(test, value)}
          onStep={(d, fast) => setValue((v) => Math.max(0, v + d * test.step * (fast ? (test.unit === 'tid' ? 6 : 3) : 1)))}
        />
        <Type variant="option" accessibilityLiveRegion="polite" style={s.message}>{message}</Type>
      </View>
      {history.length > 0 && (
        <View style={s.history}>
          <Type variant="heading">Tidigare</Type>
          {[...history].reverse().map((e) => (
            <View key={e.d} style={[s.row, { borderBottomColor: c.line }]}>
              <Type>{shortDate(e.d)}</Type>
              <Type variant="value">{showValue(test, e.v)}{unitAfter(test)}</Type>
            </View>
          ))}
        </View>
      )}
    </Screen>
  );
}
const s = StyleSheet.create({
  title: { marginTop: 18 },
  how: { marginTop: 8 },
  enter: { marginTop: 44 },
  message: { marginTop: 8 },
  history: { marginTop: 44 },
  row: { minHeight: 48, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1 },
});
