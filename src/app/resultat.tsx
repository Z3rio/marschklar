import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { addResult } from '../store/state';
import { update } from '../store/store';
import { aimsNow } from '../train/programmes';
import { reached, TESTS, type TestId } from '../train/tests';
import { useTraining } from '../train/useTraining';
import { Button, Stepper } from '../ui/controls';
import { Curve } from '../ui/Curve';
import { isoDate, shortDate } from '../ui/format';
import { Screen } from '../ui/Screen';
import { GUTTER, useColors } from '../ui/theme';
import { Type } from '../ui/Type';
import { showValue, unitAfter } from '../ui/values';

export default function EnterResult() {
  const { test: id } = useLocalSearchParams<{ test: TestId }>();
  const test = TESTS[id] ?? TESTS.armhavningar;
  const { state, goal, programme, week } = useTraining();
  const c = useColors();
  const { width } = useWindowDimensions();
  const floor = goal.floor.find((t) => t.test === test.id);
  const aim = aimsNow(programme, week)?.aims?.find((a) => a.test === test.id);
  const history = state.results[test.id] ?? [];
  const [value, setValue] = useState(history.at(-1)?.v ?? test.start);
  const target = aim?.n;
  const gap = target === undefined ? 0 : Math.abs(target - value);
  const message =
    target === undefined ? 'Jämför med dig själv över tid.'
    : reached(test, value, target) ? 'Du når delmålet.'
    : test.unit === 'tid' ? `${showValue(test, gap)} från delmålet ${showValue(test, target)}.`
    : `${gap}${unitAfter(test)} kvar till delmålet ${target}.`;
  return (
    <Screen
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
      <Type variant="title" style={s.title}>{test.name}{floor?.detail ? ` ${floor.detail}` : ''}</Type>
      <Type style={s.how}>{test.how}</Type>
      <View style={s.enter}>
        <Stepper
          label={test.unit === 'tid' ? 'Minuter och sekunder' : test.unit === 'sekunder' ? 'Sekunder' : test.unit === 'meter' ? 'Meter' : test.unit === 'watt' ? 'Watt' : 'Antal'}
          variant="number"
          value={showValue(test, value)}
          onStep={(d, fast) => setValue((v) => Math.max(0, v + d * test.step * (fast ? (test.unit === 'tid' ? 6 : 3) : 1)))}
        />
        <Type variant="option" accessibilityLiveRegion="polite" style={s.message}>{message}</Type>
        {floor && <Type variant="small" color="muted" style={s.message}>Lägsta krav: {showValue(test, floor.value)}{unitAfter(test)}. {floor.whose}.</Type>}
      </View>
      {history.length > 0 && (
        <View style={s.history}>
          <Type variant="heading">Tidigare</Type>
          <View style={s.curve}><Curve points={history} width={width - GUTTER * 2} height={110} aim={target} lowerIsBetter={test.lowerIsBetter} show={(v) => `${showValue(test, v)}${unitAfter(test)}`} /></View>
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
  curve: { marginTop: 12 },
  history: { marginTop: 44 },
  row: { minHeight: 48, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1 },
});
