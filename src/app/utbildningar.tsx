import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { NEED } from '../monstring/fysik';
import { AFTER, branchesOf, CHOICE, find, hasMore, lengthOf, LEVEL_NAMES, REGISTER, ROLES, type Level, type Role } from '../roles/roles';
import { useStore } from '../store/store';
import { Button, Choice, Field, Row } from '../ui/controls';
import { Icon } from '../ui/Icon';
import { Screen } from '../ui/Screen';
import { Section } from '../ui/Section';
import { SourceNote } from '../ui/SourceNote';
import { Type } from '../ui/Type';

const BRANCH = [{ id: 'alla', label: 'Alla' }, { id: 'A', label: 'Armén' }, { id: 'M', label: 'Marinen' }, { id: 'F', label: 'Flyget' }] as const;
const LEVEL = [{ id: 'alla', label: 'Alla' }, ...(Object.keys(LEVEL_NAMES) as Level[]).map((id) => ({ id, label: LEVEL_NAMES[id] }))] as const;
const more = <Icon name="right" size={20} />;
const STEP = 40;

export function RoleRow({ role, saved }: { role: Role; saved?: boolean }) {
  const facts = [branchesOf(role), lengthOf(role), role.seats ? (role.seats === 1 ? '1 plats' : `${role.seats} platser`) : ''].filter(Boolean).join(', ');
  const note = [saved && 'Sparad', hasMore(role) && 'Extra tester'].filter(Boolean).join('. ');
  return (
    <Row onPress={() => router.push(`/utbildning?kod=${role.code}`)} trailing={more} accessibilityLabel={`${role.name}. ${facts}. ${role.places.join(', ')}. ${note}`}>
      <Type variant="value">{role.name}</Type>
      <Type variant="small" color="muted">{facts}</Type>
      <Type variant="small" color="muted" numberOfLines={1}>{role.places.join(', ')}</Type>
      {!!note && <Type variant="small" color="mark">{note}</Type>}
    </Row>
  );
}

export default function Roles() {
  const { roles } = useStore();
  const [text, setText] = useState('');
  const [branch, setBranch] = useState<(typeof BRANCH)[number]['id']>('alla');
  const [level, setLevel] = useState<'alla' | Level>('alla');
  const [shown, setShown] = useState(STEP);
  const hits = useMemo(() => find(text, branch, level), [text, branch, level]);
  const reset = <T,>(set: (x: T) => void) => (x: T) => { setShown(STEP); set(x); };
  return (
    <Screen leading="back" title="Utbildningar">
      <Type variant="option">Alla {ROLES.length} utbildningar som Pliktverket skriver in till, med längd, ort och antal platser.</Type>
      <View style={s.field}><Field label="Befattning, ort eller förband" value={text} onChangeText={reset(setText)} returnKeyType="search" autoCapitalize="none" /></View>
      <Choice label="Försvarsgren" options={BRANCH} value={branch} onChange={reset(setBranch)} />
      <Choice label="Nivå" options={LEVEL} value={level} onChange={reset(setLevel)} />
      <Type variant="small" color="muted" style={s.count} accessibilityLiveRegion="polite">{hits.length === 1 ? 'En utbildning' : `${hits.length} utbildningar`}</Type>
      {hits.slice(0, shown).map((r) => <RoleRow key={r.code} role={r} saved={roles.includes(r.code)} />)}
      {hits.length > shown && <View style={s.more}><Button quiet wide label={`Visa ${Math.min(STEP, hits.length - shown)} till`} onPress={() => setShown(shown + STEP)} /></View>}
      {!hits.length && <Type style={s.count}>Ingen utbildning stämmer. Prova ett kortare ord, eller en ort.</Type>}

      <Section title="Så fördelas platserna">
        <Type>Vid inskrivningssamtalet får du en preliminär placering och ett eller två alternativ. Sedan tävlar du med dina resultat från mönstringen mot andra som vill samma sak. Den som är godkänd men inte får plats hamnar i utbildningsreserven.</Type>
        <Type style={s.lead}>Vilka resultat varje befattning kräver är inte offentligt. Det lägsta för alla är kapacitet {NEED.cycle} på cykeln och {NEED.lift} i styrka, och ju bättre du gör ifrån dig, desto fler utbildningar står öppna.</Type>
      </Section>
      <Section title="Efter grundutbildningen" note="De här söker du till när du har gjort värnplikten. Kraven kommer från Försvarsmaktens befattningsguide.">
        {AFTER.map((a) => (
          <View key={a.name} style={s.after}>
            <Type variant="value">{a.name}</Type>
            <Type variant="small" color="muted">{a.where}</Type>
            {a.needs.map((n) => <Type key={n} style={s.need}>{n}</Type>)}
            <View style={s.source}><SourceNote source={a.source} /></View>
          </View>
        ))}
      </Section>
      <View style={s.sources}><SourceNote source={REGISTER} /><SourceNote source={CHOICE} /></View>
    </Screen>
  );
}
const s = StyleSheet.create({
  field: { marginTop: 18, marginBottom: 6 },
  count: { marginTop: 14, marginBottom: 2 },
  more: { marginTop: 16 },
  lead: { marginTop: 12 },
  after: { paddingVertical: 12 },
  need: { marginTop: 6 },
  source: { marginTop: 10 },
  sources: { marginTop: 28, gap: 10 },
});
