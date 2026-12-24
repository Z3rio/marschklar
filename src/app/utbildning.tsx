import { router, useLocalSearchParams } from 'expo-router';
import { Linking, StyleSheet, View } from 'react-native';
import { branchesOf, lengthOf, LEVEL_NAMES, REGISTER, registerUrl, roleOf, type Guide } from '../roles/roles';
import { toggleRole } from '../store/state';
import { update, useStore } from '../store/store';
import { Button } from '../ui/controls';
import { shortDate } from '../ui/format';
import { Screen } from '../ui/Screen';
import { Section } from '../ui/Section';
import { SourceNote } from '../ui/SourceNote';
import { useColors } from '../ui/theme';
import { Type } from '../ui/Type';

const DEMANDS = ['Fysiskt', 'Tekniskt', 'Teoretiskt', 'Mentalt'];

function Fact({ label, text }: { label: string; text: string }) {
  const c = useColors();
  return (
    <View accessible style={[s.fact, { borderBottomColor: c.line }]}>
      <Type variant="small" color="muted">{label}</Type>
      <Type>{text}</Type>
    </View>
  );
}

/** Five steps, filled up to the mark. */
function Marks({ guide }: { guide: Guide }) {
  const c = useColors();
  return (
    <>
      {DEMANDS.map((d, i) => (
        <View key={d} accessible accessibilityLabel={`${d}: ${guide.ratings[i]} av 5`} style={[s.mark, { borderBottomColor: c.line }]}>
          <Type style={s.fill}>{d}</Type>
          <View style={s.steps}>{[1, 2, 3, 4, 5].map((n) => <View key={n} style={[s.step, { backgroundColor: n <= guide.ratings[i]! ? c.ink : c.line }]} />)}</View>
        </View>
      ))}
    </>
  );
}

export default function RolePage() {
  const { kod } = useLocalSearchParams<{ kod?: string }>();
  const { roles } = useStore();
  const role = roleOf(kod);
  if (!role) return <Screen leading="back" title="Utbildningen finns inte"><Type>Den kan ha tagits bort ur registret.</Type></Screen>;
  const saved = roles.includes(role.code);
  const g = role.guide;
  const needs = [...(g?.tests ?? []), g?.licence && 'B-körkort', g?.fur && 'Du får inte vara allergisk mot pälsdjur'].filter((x): x is string => !!x);
  return (
    <Screen leading="back" title={role.name} footer={<Button tall quiet={saved} icon={saved ? 'done' : undefined} label={saved ? 'Sparad. Ta bort' : 'Spara utbildningen'} onPress={() => update((x) => toggleRole(x, role.code))} />}>
      <Type color="muted" style={s.sub}>{[LEVEL_NAMES[role.level], branchesOf(role)].filter(Boolean).join(', ')}</Type>
      <View style={s.facts}>
        {!!lengthOf(role) && <Fact label="Längd" text={lengthOf(role)} />}
        {!!role.places.length && <Fact label={role.places.length > 1 ? 'Orter' : 'Ort'} text={role.places.join(', ')} />}
        {!!role.units.length && <Fact label="Förband" text={role.units.join(', ')} />}
        {role.seats > 0 && <Fact label="Platser" text={role.seats === 1 ? 'En i hela landet' : `${role.seats} i hela landet`} />}
        {!!role.start && <Fact label="Första start" text={shortDate(role.start)} />}
        <Fact label="Kod" text={role.code} />
      </View>

      {role.extended && (
        <Section title="Utökad mönstring">
          <Type>Den som är aktuell för den här utbildningen kallas till fler tester, ofta på förbandet. Blir du inte godkänd där skrivs du inte in till den.</Type>
        </Section>
      )}
      {needs.length > 0 && (
        <Section title="Utöver mönstringen" note={`Enligt Försvarsmaktens sida om ${g!.name.toLowerCase()}.`}>
          {needs.map((n) => <Type key={n} style={s.need}>{n}</Type>)}
          {g!.slug === 'stridsbatsforare' && <View style={s.sources}><Button quiet wide label="Öva simultankapacitet" onPress={() => router.push('/simultan')} /></View>}
        </Section>
      )}
      {g && (
        <Section title="Så krävande är den" note={`Försvarsmaktens egen bedömning av ${g.name.toLowerCase()}, på en skala till fem. Den säger inget om vilka resultat du behöver på mönstringen.`}>
          <Marks guide={g} />
        </Section>
      )}
      <Section title="Kraven">
        <Type>Varje utbildning har en kravprofil, men den är inte offentlig. {g ? 'Bedömningen ovan' : 'Namnet och längden'} ger en bild av vad som väger tyngst. Fråga vid inskrivningssamtalet vad som krävs för just den här.</Type>
      </Section>

      <View style={s.sources}>
        <Button quiet wide label="Läs om utbildningen hos Pliktverket" onPress={() => Linking.openURL(registerUrl(role))} />
        <SourceNote source={REGISTER} />
        {g && <SourceNote source={{ title: `Försvarsmakten, Befattningsguiden: ${g.name}`, where: 'Bedömning och krav. Sidan har ändrats sedan dess, länken går till en arkiverad kopia', date: shortDate(g.day), url: g.url }} />}
      </View>
    </Screen>
  );
}
const s = StyleSheet.create({
  sub: { marginTop: -6, marginBottom: 6 },
  facts: { marginTop: 8 },
  fact: { paddingVertical: 10, borderBottomWidth: 1, gap: 1 },
  fill: { flex: 1 },
  mark: { minHeight: 48, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1 },
  steps: { flexDirection: 'row', gap: 5 },
  step: { width: 22, height: 8, borderRadius: 2 },
  need: { marginTop: 8 },
  sources: { marginTop: 28, gap: 12 },
});
