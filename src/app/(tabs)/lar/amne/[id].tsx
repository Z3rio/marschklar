import { router, useLocalSearchParams, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { DRILLS, drillKey } from '../../../../drills/drills';
import { ATTENTION, SCALES, type Level } from '../../../../facts/levels';
import { TOPIC } from '../../../../facts/topics';
import { DECKS, ROUND } from '../../../../quiz/quiz';
import { LISTENING } from '../../../../signal/listening';
import { useStore } from '../../../../store/store';
import { Button, Row } from '../../../../ui/controls';
import { Icon } from '../../../../ui/Icon';
import { Screen } from '../../../../ui/Screen';
import { Section } from '../../../../ui/Section';
import { SourceNote } from '../../../../ui/SourceNote';
import { useColors } from '../../../../ui/theme';
import { Type } from '../../../../ui/Type';

/** Where a subject can be put to use. */
const USE: Record<string, [title: string, text: string, href: string][]> = {
  radio: [['Skriv ett meddelande', 'Fyll i en rapport och läs upp den', '/verktyg/skriv/7s'], ['Passa radion', 'Se när du ska lyssna', '/verktyg/passning'], ['Signaleringsuttryck', 'Vad orden betyder', '/lar/uttryck']],
  post: [['OBSLÖSA', 'Det en post måste veta', '/lar/regel/obslosa'], ['Skriv en postinstruktion', 'Fyll i och läs upp', '/verktyg/skriv/post']],
  patrull: [['RASSOIKA', 'Ordningen innan ni går', '/lar/regel/rassoika'], ['Bocka av innan patrullen går', 'Samma steg som lista', '/verktyg/lista/patrull']],
  hygien: [['Hygien varje dag i fält', 'Lista att bocka av', '/verktyg/lista/hygien']],
  avstand: [['Räkna med streck', 'När du vet hur stort målet är', '/verktyg/avstand'], ['Öva målangivning', 'Mät och peka ut ett mål', '/verktyg/malangivning']],
  beredskap: [['Passa radion', 'Klocka för de fyra alternativen', '/verktyg/passning']],
};

/** Levels as rungs: the darkest is the highest. */
function Ladder({ levels }: { levels: Level[] }) {
  const c = useColors();
  return (
    <View style={s.ladder}>
      {levels.map((l, i) => (
        <View key={l.name} accessible style={[s.rung, { borderBottomColor: c.line }]}>
          <View style={[s.bar, { backgroundColor: c.ink, opacity: 1 - (i / levels.length) * 0.85 }]} />
          <View style={s.fill}>
            <Type variant="value">{l.name}</Type>
            <Type variant="small" color="muted">{l.text}.</Type>
          </View>
        </View>
      ))}
    </View>
  );
}

export default function TopicPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const topic = TOPIC[id] ?? TOPIC.radio!;
  const { known } = useStore();
  const drills = DRILLS.filter((d) => d.topic === topic.id);
  const first = drills.find((d) => !known[drillKey(d.id)]) ?? drills[0];
  const footer = topic.deck
    ? <Button tall label={`Öva, ${Math.min(ROUND, DECKS[topic.deck].keys.length)} frågor`} onPress={() => router.push({ pathname: '/quiz', params: { deck: topic.deck! } })} />
    : first && <Button tall label={`Börja: ${first.title}`} onPress={() => router.push(`/lage?id=${first.id}` as Href)} />;
  return (
    <Screen leading="back" title={topic.title} footer={footer}>
      {topic.lead && <Type variant="option">{topic.lead}</Type>}
      {drills.length > 0 && (
        <View style={s.drills}>
          {drills.map((d) => (
            <Row key={d.id} onPress={() => router.push(`/lage?id=${d.id}` as Href)} trailing={known[drillKey(d.id)] ? <Icon name="done" size={26} /> : <Icon name="right" size={20} />}>
              <Type variant="heading">{d.title}</Type>
              <Type variant="small" color="muted">{d.text}</Type>
            </Row>
          ))}
        </View>
      )}
      {topic.id === 'lystring' && <Ladder levels={ATTENTION} />}
      {topic.id === 'beredskap' && (
        <>
          {SCALES.map((x) => <Section key={x.id} title={x.name} note={x.about}><Ladder levels={x.levels} /></Section>)}
          <Section title="Passning av radion" note="Hur ofta någon ska lyssna."><Ladder levels={LISTENING.map((l) => ({ mark: String(l.id), name: l.name, text: l.text }))} /></Section>
        </>
      )}
      {topic.facts?.map((f) => (
        <Section key={f.title} title={f.title}>
          {f.items.map(([head, text]) => (
            <Row key={head}>
              <Type variant="value">{head}</Type>
              {text && <Type variant="small" color="muted">{text}</Type>}
            </Row>
          ))}
        </Section>
      ))}
      {USE[topic.id] && (
        <Section title="Använd det">
          {USE[topic.id]!.map(([title, text, href]) => (
            <Row key={href} onPress={() => router.push(href as Href, { withAnchor: true })} trailing={<Icon name="right" size={20} />}>
              <Type variant="value">{title}</Type>
              <Type variant="small" color="muted">{text}</Type>
            </Row>
          ))}
        </Section>
      )}
      <View style={s.end}>
        {topic.gap && <Type variant="small" color="muted">{topic.gap}</Type>}
        {topic.sources?.map((x) => <SourceNote key={x.title + x.where} source={x} />)}
      </View>
    </Screen>
  );
}
const s = StyleSheet.create({
  fill: { flex: 1 },
  drills: { marginTop: 12 },
  ladder: { marginTop: 8 },
  rung: { flexDirection: 'row', gap: 14, paddingVertical: 12, borderBottomWidth: 1 },
  bar: { width: 8, borderRadius: 2 },
  end: { marginTop: 28, gap: 10 },
});
