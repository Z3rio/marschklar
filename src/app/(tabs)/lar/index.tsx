import { router, useIsFocused, type Href } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { DRILLS, drillKey } from '../../../drills/drills';
import { TOPIC_GROUPS, TOPICS, type Topic } from '../../../facts/topics';
import { DECKS, mastered, ROUND } from '../../../quiz/quiz';
import { Sewn } from '../../../ranks/Insignia';
import { HandSignView } from '../../../signs/HandSign';
import { useStore } from '../../../store/store';
import { Button, Row } from '../../../ui/controls';
import { Icon } from '../../../ui/Icon';
import { Section } from '../../../ui/Section';
import { TabPage } from '../../../ui/TabPage';
import { GUTTER, ToneContext, useColors, useTone } from '../../../ui/theme';
import { Type } from '../../../ui/Type';

/** How far you have come with a subject, or null when there is nothing to count. */
function progressOf(t: Topic, known: Record<string, number>): string | null {
  const drills = DRILLS.filter((d) => d.topic === t.id);
  const done = drills.filter((d) => known[drillKey(d.id)]).length;
  if (drills.length) return `${done} av ${drills.length} situationer klarade`;
  if (!t.deck || t.deck === 'logik') return null;
  const n = mastered(t.deck, known);
  return n ? `${n} av ${DECKS[t.deck].keys.length} sitter` : null;
}

export default function Learn() {
  const { known } = useStore();
  const { width } = useWindowDimensions();
  const grades = progressOf(TOPICS.find((t) => t.id === 'grader')!, known) ?? 'Från menig till general';
  return (
    <TabPage title="Lär dig">
      <Banner title="Grader" text={grades} href="/lar/grader">
        <Sewn ids={['krp', 'lt', 'ovlt']} width={width} height={240} size={120} />
      </Banner>
      <Waving text={progressOf(TOPICS[0]!, known) ?? `${DECKS.tecken.keys.length} tecken, i rörelse`} />
      <View style={s.page}>
        <View style={s.mix}>
          <Button tall label={`Öva det du kan sämst, ${ROUND} frågor`} onPress={() => router.push({ pathname: '/quiz', params: { deck: 'blandat' } })} />
        </View>
        {TOPIC_GROUPS.map((group) => (
          <Section key={group} title={group}>
            {TOPICS.filter((t) => t.group === group && t.id !== 'tecken' && t.id !== 'grader').map((t) => (
              <Row key={t.id} onPress={() => router.push(t.href as Href)} trailing={<Icon name="right" size={20} />} accessibilityLabel={`${t.title}. ${progressOf(t, known) ?? t.text}`}>
                <Type variant="value">{t.title}</Type>
                <Type variant="small" color="muted">{progressOf(t, known) ?? t.text}</Type>
              </Row>
            ))}
          </Section>
        ))}
      </View>
    </TabPage>
  );
}
function Banner({ title, text, href, children }: { title: string; text: string; href: Href; children: ReactNode }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${title}. ${text}`} onPress={() => router.push(href)} style={({ pressed }) => pressed && { opacity: 0.85 }}>
      {children}
      <ToneContext.Provider value="tyg">
        <View style={s.over}>
          <Type variant="title">{title}</Type>
          <Type>{text}</Type>
        </View>
      </ToneContext.Provider>
    </Pressable>
  );
}
const SHOWN = ['samling', 'halt', 'framat', 'ner'];
/** Someone is always signalling, a new sign every few seconds. */
function Waving({ text }: { text: string }) {
  const [at, setAt] = useState(0);
  const focused = useIsFocused();
  const c = useTone('is');
  const ids = SHOWN.filter((id) => DECKS.tecken.keys.includes(id));
  const list = ids.length ? ids : DECKS.tecken.keys.slice(0, 4);
  useEffect(() => {
    if (!focused) return;
    const t = setInterval(() => setAt((n) => n + 1), 4200);
    return () => clearInterval(t);
  }, [focused]);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Handtecken. ${text}`} onPress={() => router.push('/lar/handtecken' as Href)} style={({ pressed }) => [s.wave, { backgroundColor: c.paper, opacity: pressed ? 0.85 : 1 }]}>
      <ToneContext.Provider value="is">
        <View style={s.fill}>
          <Type variant="title">Handtecken</Type>
          <Type>{text}</Type>
        </View>
        <Figure id={list[at % list.length]!} playing={focused} />
      </ToneContext.Provider>
    </Pressable>
  );
}
const Figure = ({ id, playing }: { id: string; playing: boolean }) => {
  useColors();
  return <HandSignView key={id} id={id} size={190} playing={playing} />;
};
const s = StyleSheet.create({
  over: { position: 'absolute', left: GUTTER, bottom: 16 },
  fill: { flex: 1 },
  page: { paddingHorizontal: GUTTER },
  mix: { marginTop: 24 },
  wave: { flexDirection: 'row', alignItems: 'center', paddingLeft: GUTTER, minHeight: 180, overflow: 'hidden' },
});
