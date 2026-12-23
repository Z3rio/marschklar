import { StyleSheet, View } from 'react-native';
import { toggleDay } from '../store/state';
import { update } from '../store/store';
import { spread, WEEKDAYS } from '../train/days';
import { useTraining } from '../train/useTraining';
import { Button } from '../ui/controls';
import { PrintBand } from '../ui/Print';
import { Screen } from '../ui/Screen';
import { TickRow } from '../ui/TickRow';
import { Type } from '../ui/Type';

/** Which days you train. The sessions keep their order, whatever day you do them. */
export default function TrainingDays() {
  const { state, sessions, programme } = useTraining();
  const n = sessions.length;
  const chosen = state.days.length;
  const hard = state.days.some((d) => state.days.includes((d + 1) % 7) && state.days.includes((d + 2) % 7) && state.days.includes((d + 3) % 7));
  return (
    <Screen leading="back" hero={<PrintBand print="vila" title="Träningsdagar" text="Och dagar för vila" />}>
      <Type variant="option" style={s.note}>{programme.weeks ? `Den här veckan har ${n} pass.` : `Veckan har ${n} pass.`} Välj dagar som passar ditt liv. De andra är för vila.</Type>
      <View style={s.list}>
        {WEEKDAYS.map((name, i) => <TickRow choice key={name} on={state.days.includes(i)} text={name} onPress={() => update((x) => toggleDay(x, i))} />)}
      </View>
      <Type style={s.note} accessibilityLiveRegion="polite">
        {!chosen ? 'Inga dagar valda. Då visar appen alltid nästa pass.' : chosen < n ? `Du har valt ${chosen} av ${n} dagar. Veckan tar då längre tid, och det går bra.` : hard ? 'Fyra dagar i rad är mycket. Lägg helst en vilodag emellan.' : 'Passen kommer i programmets ordning på de här dagarna.'}
      </Type>
      <View style={s.row}>
        <Button quiet label="Föreslå dagar" onPress={() => update((x) => ({ ...x, days: spread(n) }))} />
        {chosen > 0 && <Button quiet label="Rensa" onPress={() => update((x) => ({ ...x, days: [] }))} />}
      </View>
    </Screen>
  );
}
const s = StyleSheet.create({
  list: { marginTop: 18 },
  note: { marginTop: 18 },
  row: { flexDirection: 'row', gap: 10, marginTop: 18 },
});
