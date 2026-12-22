import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { update } from '../store/store';
import { daysUntil, fits } from '../train/progress';
import { useTraining } from '../train/useTraining';
import { Button, Stepper } from '../ui/controls';
import { isoDate, longDate } from '../ui/format';
import { Screen } from '../ui/Screen';
import { Type } from '../ui/Type';

/** Noon, so that changing to and from summer time never moves the day. */
const noon = (iso: string) => new Date(`${iso}T12:00:00`);

export default function PickDay() {
  const { state, programme, week } = useTraining();
  const today = isoDate(new Date());
  const [date, setDate] = useState(() => (state.date && state.date >= today ? state.date : isoDate(new Date(Date.now() + 12 * 7 * 86_400_000))));
  const move = (days: number, months: number) => {
    const d = noon(date);
    if (months) {
      const day = d.getDate();
      d.setDate(1);
      d.setMonth(d.getMonth() + months);
      d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
    } else d.setDate(d.getDate() + days);
    const next = isoDate(d);
    setDate(next < today ? today : next);
  };
  const save = (value: string | null) => {
    update((s) => ({ ...s, date: value }));
    router.back();
  };
  const days = daysUntil(date, today);
  return (
    <Screen
      leading="close"
      title="När gäller det?"
      footer={<View style={s.buttons}><Button tall wide label="Spara" onPress={() => save(date)} />{state.date && <Button tall quiet label="Ta bort" onPress={() => save(null)} />}</View>}
    >
      <Type color="muted">Mönstring, inryck eller uttagning. Datumet sparas bara i telefonen.</Type>
      <View style={s.steps}>
        <Stepper variant="title" label="Månad" value={noon(date).toLocaleDateString('sv-SE', { month: 'long', year: 'numeric' })} onStep={(d) => move(0, d)} />
        <Stepper variant="title" label="Dag" value={longDate(noon(date)).replace(/ \S+$/, '')} onStep={(d, fast) => move(d * (fast ? 2 : 1), 0)} />
      </View>
      <Type variant="option" accessibilityLiveRegion="polite">{days} {days === 1 ? 'dag' : 'dagar'} kvar. {state.goal ? fits(programme, week, days) : ''}</Type>
    </Screen>
  );
}
const s = StyleSheet.create({ buttons: { flexDirection: 'row', gap: 10 }, steps: { gap: 22, marginTop: 30, marginBottom: 28 } });
