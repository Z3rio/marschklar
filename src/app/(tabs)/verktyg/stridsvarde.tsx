import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { COMBAT_AREAS, COMBAT_LEVELS, COMBAT_SOURCES } from '../../../facts/levels';
import { Button } from '../../../ui/controls';
import { Pick } from '../../../ui/Pick';
import { Screen } from '../../../ui/Screen';
import { Section } from '../../../ui/Section';
import { SourceNote } from '../../../ui/SourceNote';
import { Type } from '../../../ui/Type';

type LevelId = (typeof COMBAT_LEVELS)[number]['id'];
const SWATCH: Record<LevelId, string> = { gron: '#3f8f4f', gul: '#f0c63c', rod: '#c8372d' };

export default function CombatValue() {
  const [set, setSet] = useState<Record<string, LevelId>>({});
  const count = Object.keys(set).length;
  const low = COMBAT_AREAS.filter(([id]) => set[id] && set[id] !== 'gron');
  return (
    <Screen leading="back" title="Stridsvärde" footer={count ? <Button tall quiet label="Börja om" onPress={() => setSet({})} /> : undefined}>
      <Type>Kan gruppen lösa sin uppgift just nu? Gå igenom de sex delarna, så vet du vad du ska rapportera. Inget sparas.</Type>
      {COMBAT_AREAS.map(([id, name, text]) => (
        <View key={id} style={s.area}>
          <View style={s.head}>
            <Type variant="heading" style={s.fill}>{name}</Type>
            {set[id] && <View style={[s.dot, { backgroundColor: SWATCH[set[id]] }]} />}
          </View>
          <Type variant="small" color="muted">{text}</Type>
          <Pick label={name} options={COMBAT_LEVELS.map((l) => ({ id: l.id, label: l.name }))} value={set[id] ?? null} onChange={(v) => setSet({ ...set, [id]: v })} />
        </View>
      ))}
      {count === COMBAT_AREAS.length && (
        <Section title="Rapportera">
          <Type variant="option" accessibilityLiveRegion="polite">{low.length ? `${low.map(([id, name]) => `${name} ${COMBAT_LEVELS.find((l) => l.id === set[id])!.name.toLowerCase()}`).join(', ')}. Övrigt grönt.`.replace(low.length === COMBAT_AREAS.length ? ' Övrigt grönt.' : '\0', '') : 'Grönt på alla delar.'}</Type>
          {low.length > 0 && <Type style={s.when}>Säg varför, och när du räknar med att det ändras.</Type>}
        </Section>
      )}
      <Section title="Vad färgerna betyder">
        {COMBAT_LEVELS.map((l) => <View key={l.id} accessible style={s.level}><View style={[s.dot, { backgroundColor: SWATCH[l.id] }]} /><Type style={s.fill}>{l.name}. {l.text}</Type></View>)}
      </Section>
      <View style={s.end}>{COMBAT_SOURCES.map((x) => <SourceNote key={x.title} source={x} />)}</View>
    </Screen>
  );
}
const s = StyleSheet.create({ fill: { flex: 1 }, area: { marginTop: 26 }, head: { flexDirection: 'row', alignItems: 'center' }, dot: { width: 20, height: 20, borderRadius: 10 }, when: { marginTop: 6 }, level: { flexDirection: 'row', gap: 12, marginTop: 10 }, end: { marginTop: 28, gap: 10 } });
