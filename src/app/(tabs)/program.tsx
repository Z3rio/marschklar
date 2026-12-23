import { router } from 'expo-router';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { useStore } from '../../store/store';
import { LISTS } from '../../train/inryck';
import { ALL, forGoal, PROGRAMMES, type Programme } from '../../train/programmes';
import { GOALS } from '../../train/tests';
import { Row } from '../../ui/controls';
import { Icon } from '../../ui/Icon';
import { GOAL_PHOTO } from '../../ui/places';
import { Section } from '../../ui/Section';
import { TabPage } from '../../ui/TabPage';
import { GUTTER, ToneContext } from '../../ui/theme';
import { lengthOf } from '../../ui/training';
import { Type } from '../../ui/Type';

const open = (p: Programme) => router.push(`/program/${p.id}`);
const more = <Icon name="right" size={20} />;

function ProgrammeRow({ p }: { p: Programme }) {
  return (
    <Row onPress={() => open(p)} trailing={more} accessibilityLabel={`${p.name}. ${p.from}. ${lengthOf(p)}`}>
      <Type variant="value">{p.name}</Type>
      <Type variant="small" color="muted">{p.from}</Type>
      <Type variant="small" color="muted">{lengthOf(p)}</Type>
    </Row>
  );
}

export default function Programmes() {
  const state = useStore();
  const goal = GOALS[state.goal ?? 'monstring'];
  const current = state.programme && PROGRAMMES[state.programme];
  const here = forGoal(goal.id).filter((p) => p !== current);
  const rest = ALL.filter((p) => p !== current && !here.includes(p));
  const all = LISTS.flatMap((l) => l.items);
  const packed = all.filter(([id]) => state.ticks.includes(id)).length;
  const { photo, tone } = GOAL_PHOTO[goal.id];
  return (
    <TabPage title="Program">
      <ToneContext.Provider value={tone}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={current ? `Du följer ${current.name}, vecka ${state.week}` : `Ditt mål är ${goal.name}. Byt`}
          onPress={() => (current ? open(current) : router.push('/mal'))}
          style={({ pressed }) => [s.band, pressed && s.pressed]}
        >
          <View style={StyleSheet.absoluteFill}><Image source={photo} style={s.photo} resizeMode="cover" fadeDuration={0} /></View>
          <Type>{current ? 'Du följer' : 'Börja här'}</Type>
          <Type variant="title">{current ? current.name : 'Välj mål'}</Type>
          <Type>{!current ? 'Fem vägar, med program för varje' : current.weeks ? `Vecka ${state.week} av ${current.weeks}. ${current.from}` : current.from}</Type>
        </Pressable>
      </ToneContext.Provider>
      <View style={s.page}>
        <Section title={state.goal ? `Till ${goal.name.toLowerCase()}` : 'Mönstring och inryck'} note="Från Försvarsmakten och Pliktverket, omskrivet för telefonen. Källan står i varje program.">
          {here.map((p) => <ProgrammeRow key={p.id} p={p} />)}
          <Row onPress={() => router.push('/krav')} trailing={more}>
            <Type variant="value">Lägsta krav</Type>
            <Type variant="small" color="muted">Vad som sorterar bort dig, och varför det inte är ett mål</Type>
          </Row>
          <Row onPress={() => router.push('/mal')} trailing={more}><Type variant="value">Byt mål</Type></Row>
        </Section>
        <Section title="Pröva dig">
          <Row onPress={() => router.push('/framsteg')} trailing={more}>
            <Type variant="value">Framsteg</Type>
            <Type variant="small" color="muted">Dina tester och vikter över tid</Type>
          </Row>
          <Row onPress={() => router.push('/takt')} trailing={more}>
            <Type variant="value">I takt</Type>
            <Type variant="small" color="muted">Armhävningar, situps och ryggresningar som på röjdykarnas uttagning</Type>
          </Row>
          <Row onPress={() => router.push('/bogdan')} trailing={more}>
            <Type variant="value">Bogdanklockan</Type>
            <Type variant="small" color="muted">Vattenövningen, för den som står på land</Type>
          </Row>
          <Row onPress={() => router.push('/atlet')} trailing={more}>
            <Type variant="value">FM-Atlet</Type>
            <Type variant="small" color="muted">Bänkpress, chins och en mil inom ett dygn</Type>
          </Row>
        </Section>
        <Section title="När du är antagen">
          <Row onPress={() => router.push('/inryck')} trailing={more}>
            <Type variant="value">Inför inryck</Type>
            <Type variant="small" color="muted">{packed ? `${packed} av ${all.length} klart` : 'Packlista och första dagen'}</Type>
          </Row>
        </Section>
        {rest.length > 0 && <Section title="Fler program">{rest.map((p) => <ProgrammeRow key={p.id} p={p} />)}</Section>}
      </View>
    </TabPage>
  );
}
const s = StyleSheet.create({
  band: { minHeight: 200, paddingHorizontal: GUTTER, paddingVertical: 16, justifyContent: 'flex-end', overflow: 'hidden' },
  photo: { width: '100%', height: '100%' },
  pressed: { opacity: 0.85 },
  page: { paddingHorizontal: GUTTER },
});
