import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { latest } from '../store/state';
import { snapshot } from '../store/store';
import { ATLET_SOURCES, atlet, GRADES, LIMITS, RULES, type AtletClass } from '../train/atlet';
import { Choice, Stepper } from '../ui/controls';
import { clock } from '../ui/format';
import { Screen } from '../ui/Screen';
import { Section } from '../ui/Section';
import { SourceNote } from '../ui/SourceNote';
import { Type } from '../ui/Type';

const CLASSES = [{ id: 'herr', label: 'Herrklass' }, { id: 'dam', label: 'Damklass' }] as const;
const between = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function Athlete() {
  const [cls, setCls] = useState<AtletClass>('herr');
  const [time, setTime] = useState(() => latest(snapshot(), 'lopning10')?.v ?? 2820);
  const [kg, setKg] = useState(80);
  const [chins, setChins] = useState(() => Math.max(1, latest(snapshot(), 'chins')?.v ?? 8));
  const { points, grade } = atlet(cls, time, kg, chins);
  const next = grade === 1 ? null : grade === 2 ? 1 : grade === 3 ? 2 : 3;
  return (
    <Screen leading="back" title="FM-Atlet">
      <Type>Ett frivilligt prov för anställda i Försvarsmakten: stark och snabb samma dygn. Lägre poäng är bättre.</Type>
      <View style={s.choice}><Choice label="Klass" options={CLASSES} value={cls} onChange={setCls} /></View>
      <View accessible accessibilityLiveRegion="polite" accessibilityLabel={`${points} poäng. ${grade ? GRADES[grade] : 'Ingen grad än'}`}>
        <Type variant="giant" style={s.points} numberOfLines={1} adjustsFontSizeToFit>{points}</Type>
        <Type variant="option">{grade ? GRADES[grade] : 'Ingen grad än'}{next ? `. ${points - LIMITS[next]} poäng till ${GRADES[next].toLowerCase()}` : ''}.</Type>
      </View>
      <View style={s.steps}>
        <Stepper variant="title" label="Bänkpress" value={`${kg} kg`} onStep={(d, fast) => setKg((v) => between(v + d * (fast ? 5 : 1), 20, 300))} />
        <Stepper variant="title" label="Chins" value={String(chins)} onStep={(d) => setChins((v) => between(v + d, 1, 80))} />
        <Stepper variant="title" label="10 km, bara hela minuter räknas" value={clock(time)} onStep={(d, fast) => setTime((v) => between(v + d * (fast ? 60 : 10), 1560, 5400))} />
      </View>
      <Section title="Så går det till">
        {RULES.map(([title, text]) => (
          <View key={title} style={s.rule}>
            <Type variant="value">{title}</Type>
            <Type>{text}</Type>
          </View>
        ))}
        <Type style={s.rule}>Första graden är högst {LIMITS[1]} poäng, andra högst {LIMITS[2]} och tredje högst {LIMITS[3]}.</Type>
        <Type variant="small" color="muted" style={s.rule}>Vi har inte hittat reglerna hos Försvarsmakten själv. Två fristående sidor anger samma poäng, men äldre uppgifter om damklassen skiljer sig. Fråga förbandet innan du räknar med ett märke.</Type>
      </Section>
      <View style={s.sources}>{ATLET_SOURCES.map((x) => <SourceNote key={x.url} source={x} />)}</View>
    </Screen>
  );
}
const s = StyleSheet.create({
  choice: { marginTop: 18 },
  points: { fontSize: 120, lineHeight: 140, letterSpacing: -4 },
  steps: { gap: 18, marginTop: 26 },
  rule: { marginTop: 12, gap: 1 },
  sources: { marginTop: 28, gap: 10 },
});
