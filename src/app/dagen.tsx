import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { DAGEN_SOURCES, DAY_AFTER, PACK, STEPS } from '../monstring/dagen';
import { toggleTick } from '../store/state';
import { update, useStore } from '../store/store';
import { Choice } from '../ui/controls';
import { Screen } from '../ui/Screen';
import { Section } from '../ui/Section';
import { SourceNote } from '../ui/SourceNote';
import { useColors } from '../ui/theme';
import { TickRow } from '../ui/TickRow';
import { Type } from '../ui/Type';

const VIEWS = [{ id: 'dagen', label: 'Dagen' }, { id: 'packa', label: 'Packlistan' }] as const;

export default function AssessmentDay() {
  const { visa } = useLocalSearchParams<{ visa?: string }>();
  const [view, setView] = useState<'dagen' | 'packa'>(visa === 'packa' ? 'packa' : 'dagen');
  const { ticks } = useStore();
  const c = useColors();
  return (
    <Screen leading="back" title="Mönstringsdagen">
      <Choice label="Visa" options={VIEWS} value={view} onChange={setView} />
      {view === 'dagen' ? (
        <>
          <Type style={s.lead}>Räkna med ungefär åtta timmar. Några moment kan komma i en annan ordning.</Type>
          {STEPS.map((x, i) => (
            <View key={x.title} style={s.step}>
              <View style={s.rail}>
                <View style={[s.stop, { borderColor: c.ink }, x.href && { backgroundColor: c.ink }]} />
                {i < STEPS.length - 1 && <View style={[s.line, { backgroundColor: c.line }]} />}
              </View>
              <View style={s.fill}>
                <Type variant="heading">{x.title}</Type>
                <Type>{x.text}</Type>
                {x.tip && <Type variant="small" color="muted">{x.tip}</Type>}
                {x.href && (
                  <Pressable accessibilityRole="link" onPress={() => router.push(x.href as Href)} style={({ pressed }) => [s.go, pressed && s.pressed]}>
                    <Type variant="value" style={s.link}>{x.go}</Type>
                  </Pressable>
                )}
              </View>
            </View>
          ))}
          <Type variant="option">{DAY_AFTER}</Type>
        </>
      ) : (
        PACK.map((l) => (
          <Section key={l.title} title={l.title}>
            {l.items.map(([id, text, note]) => <TickRow key={id} on={ticks.includes(id)} text={text} note={note} onPress={() => update((x) => toggleTick(x, id))} />)}
          </Section>
        ))
      )}
      <View style={s.sources}>{DAGEN_SOURCES.map((x) => <SourceNote key={x.url} source={x} />)}</View>
    </Screen>
  );
}
const s = StyleSheet.create({
  fill: { flex: 1, paddingBottom: 26, gap: 4 },
  lead: { marginTop: 18, marginBottom: 22 },
  step: { flexDirection: 'row', gap: 16 },
  rail: { width: 14, alignItems: 'center', paddingTop: 7 },
  stop: { width: 14, height: 14, borderRadius: 7, borderWidth: 2 },
  line: { flex: 1, width: 2, marginTop: 5, marginBottom: -2 },
  go: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  link: { textDecorationLine: 'underline' },
  pressed: { opacity: 0.5 },
  sources: { marginTop: 30, gap: 10 },
});
