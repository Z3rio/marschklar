import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { follow, isDone } from '../../store/state';
import { update, useStore } from '../../store/store';
import { finalAims, periodOf, PROGRAMMES, weekOf, type ProgrammeId } from '../../train/programmes';
import { Button } from '../../ui/controls';
import { Screen } from '../../ui/Screen';
import { Section } from '../../ui/Section';
import { SourceNote } from '../../ui/SourceNote';
import { GUTTER, useColors } from '../../ui/theme';
import { AimRow, lengthOf, SessionRow } from '../../ui/training';
import { Type } from '../../ui/Type';

export default function ProgrammePage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = PROGRAMMES[id as ProgrammeId];
  const state = useStore();
  const c = useColors();
  const mine = state.programme === p?.id;
  const [week, setWeek] = useState(mine ? state.week : 1);
  if (!p) return <Screen leading="back" title="Programmet finns inte"><View /></Screen>;

  const period = periodOf(p, week);
  const sessions = weekOf(p, week);
  const aims = finalAims(p);
  const go = () => {
    update((s) => follow(s, p.id, week));
    router.dismissTo('/idag');
  };
  // Leaving a programme halfway is worth a second thought, but nothing is lost.
  const start = () =>
    state.programme && !mine && state.done.some((x) => x.k.startsWith(`${state.programme}:`))
      ? Alert.alert(`Byta till ${p.name}?`, `Du lämnar ${PROGRAMMES[state.programme].name}. Det du har gjort finns kvar.`, [{ text: 'Avbryt', style: 'cancel' }, { text: 'Byt', onPress: go }])
      : go();
  const label = !mine ? (week > 1 ? `Börja på vecka ${week}` : 'Följ programmet') : week !== state.week ? `Gå till vecka ${week}` : null;

  return (
    <Screen leading="back" title={p.name} footer={label && <Button tall label={label} onPress={start} />}>
      <Type color="muted" style={s.from}>Källa: {p.from}</Type>
      <Type variant="option">{p.about}</Type>
      <View style={[s.facts, { borderColor: c.line }]}>
        <Fact label="Längd" text={lengthOf(p)} />
        <Fact label="Börja när" text={p.start} />
      </View>
      {p.archived && <Type variant="small" color="muted">Dokumentet ligger inte längre kvar hos myndigheten. Uppgifterna kommer från en arkiverad kopia och kan ha ersatts av nyare.</Type>}

      {p.weeks > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.weeks} contentContainerStyle={s.weekRow} contentOffset={{ x: Math.max(0, (week - 3) * 50), y: 0 }} accessibilityRole="radiogroup" accessibilityLabel="Vecka">
          {Array.from({ length: p.weeks }, (_, i) => i + 1).map((w) => {
            const on = w === week;
            const all = weekOf(p, w).every((x) => isDone(state, x.key));
            return (
              <Pressable key={w} onPress={() => setWeek(w)} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`Vecka ${w}${all ? ', klar' : ''}`} style={[s.week, { backgroundColor: on ? c.button : all ? c.sunken : 'transparent', borderColor: on ? c.button : c.line }]}>
                <Type variant="value" color={on ? c.onButton : 'ink'} maxFontSizeMultiplier={1.2}>{w}</Type>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
      <Type variant="heading" style={s.period}>{p.weeks ? `Vecka ${week}. ${period.title}` : period.title}</Type>
      <Type color="muted" style={s.purpose}>{period.purpose}</Type>
      {sessions.map((x) => <SessionRow key={x.key} session={x} state={state} />)}

      {period.aims && period.aims !== aims && (
        <Section title={`Delmål till vecka ${period.to}`}>{period.aims.map((a) => <AimRow key={a.label} aim={a} state={state} />)}</Section>
      )}
      {aims.length > 0 && <Section title={p.weeks ? 'Slutmål' : 'Sikta på'}>{aims.map((a) => <AimRow key={a.label} aim={a} state={state} />)}</Section>}
      <Section title="Bra att veta">
        {[...p.notes, 'Sluta om det gör ont, och vila när du är sjuk.'].map((n) => <Type key={n} style={s.note}>{n}</Type>)}
      </Section>
      <View style={s.source}><SourceNote source={p.source} /></View>
    </Screen>
  );
}
const Fact = ({ label, text }: { label: string; text: string }) => (
  <View accessible style={s.fact}>
    <Type variant="small" color="muted">{label}</Type>
    <Type>{text}</Type>
  </View>
);
const s = StyleSheet.create({
  from: { marginTop: -12, marginBottom: 14 },
  facts: { borderTopWidth: 1, borderBottomWidth: 1, marginTop: 18, marginBottom: 14, paddingVertical: 12, gap: 10 },
  fact: { gap: 1 },
  weeks: { marginHorizontal: -GUTTER, marginTop: 18, flexGrow: 0 },
  weekRow: { paddingHorizontal: GUTTER, gap: 6 },
  week: { minWidth: 46, height: 46, borderRadius: 23, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  period: { marginTop: 20 },
  purpose: { marginTop: 3, marginBottom: 6 },
  note: { marginTop: 10 },
  source: { marginTop: 24 },
});
