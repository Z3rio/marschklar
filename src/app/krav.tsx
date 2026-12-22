import { StyleSheet, View } from 'react-native';
import { latest } from '../store/state';
import { finalAims, forGoal } from '../train/programmes';
import { TESTS } from '../train/tests';
import { useTraining } from '../train/useTraining';
import { Row } from '../ui/controls';
import { Screen } from '../ui/Screen';
import { Section } from '../ui/Section';
import { SourceNote } from '../ui/SourceNote';
import { AimRow, enterResult } from '../ui/training';
import { Type } from '../ui/Type';
import { showValue, unitAfter } from '../ui/values';

/** What sorts people out, kept well apart from what to aim for. */
export default function Requirements() {
  const { state, goal } = useTraining();
  const programme = forGoal(goal.id).find((p) => finalAims(p).some((a) => a.test));
  return (
    <Screen leading="back" title="Lägsta krav">
      <Type variant="option">{goal.meaning}</Type>
      {goal.floor.length > 0 && (
        <Section title={goal.name}>
          {goal.floor.map((f) => {
            const test = TESTS[f.test];
            const own = latest(state, f.test);
            const name = f.detail ? `${test.name}, ${f.detail}` : test.name;
            const value = `${showValue(test, f.value)}${unitAfter(test)}`;
            const mine = own ? `Du: ${showValue(test, own.v)}${unitAfter(test)}` : '';
            return (
              <Row key={f.test} onPress={() => enterResult(f.test)} accessibilityLabel={`${name}, lägsta krav ${value}, ${f.whose}. ${mine}`} trailing={<View style={s.right}><Type>{value}</Type>{!!mine && <Type variant="small" color="muted">{mine}</Type>}</View>}>
                <Type>{name}</Type>
                <Type variant="small" color="muted">{f.whose}</Type>
              </Row>
            );
          })}
        </Section>
      )}
      {programme && (
        <Section title="Sikta på det här i stället" note={`Slutmålen i ${programme.name}, ${programme.from}.`}>
          {finalAims(programme).map((a) => <AimRow key={a.label} aim={a} state={state} />)}
        </Section>
      )}
      {goal.also && <Section title="Det som inte syns i siffrorna"><Type style={s.also}>{goal.also}</Type></Section>}
      <View style={s.sources}>{[...goal.sources, ...(programme ? [programme.source] : [])].filter((x, i, all) => all.findIndex((y) => y.url === x.url) === i).map((x) => <SourceNote key={x.url} source={x} />)}</View>
    </Screen>
  );
}
const s = StyleSheet.create({ right: { alignItems: 'flex-end' }, also: { marginTop: 8 }, sources: { marginTop: 28, gap: 10 } });
