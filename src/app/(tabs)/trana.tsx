import { StatusBar } from 'expo-status-bar';
import { router, useIsFocused } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { lightLeft } from '../../scene/daylight';
import { useScene } from '../../scene/useScene';
import { latest } from '../../store/state';
import { WEEKS } from '../../train/programme';
import { reached, TESTS, type Target } from '../../train/tests';
import { useTraining } from '../../train/useTraining';
import { report } from '../../train/words';
import { Button, Row } from '../../ui/controls';
import { Icon } from '../../ui/Icon';
import { Scene } from '../../ui/Scene';
import { IconButton } from '../../ui/Screen';
import { SourceNote } from '../../ui/SourceNote';
import { TAB_HEIGHT } from '../../ui/TabBar';
import { GUTTER, ToneContext, useTone } from '../../ui/theme';
import { Type } from '../../ui/Type';
import { showValue, unitAfter } from '../../ui/values';

const START_HEIGHT = 68;

export default function Train() {
  const { scene, tone, now } = useScene();
  const c = useTone(tone);
  const { top, bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const focused = useIsFocused();
  const [scrolled, setScrolled] = useState(false);
  const { state, goal, index, sessions, next } = useTraining();
  const [picked, setPicked] = useState<string | null>(null);
  const session = sessions.find((x) => x.key === picked) ?? next;
  const { headline, body, focus } = report(state, goal);

  const page = height - TAB_HEIGHT - Math.max(bottom - 8, 4);
  const photo = Math.round(height * 0.64);
  const outdoors = /-(int|lugn|marsch)$/.test(session.key);
  const left = lightLeft(now);
  // Only when there is time to finish. The sun is worked out from the date, never from where you are.
  const beforeDark = outdoors && left > session.minutes / 60 && left < 4;
  const enter = (test: Target['test']) => router.push({ pathname: '/resultat', params: { test } });

  return (
    <ToneContext.Provider value={tone}>
      <View style={{ flex: 1, backgroundColor: c.paper }}>
        {focused && <StatusBar style={c.light ? 'dark' : 'light'} />}
        <ScrollView
          scrollEventThrottle={32}
          onScroll={(e) => setScrolled(e.nativeEvent.contentOffset.y > 24)}
          bounces={false}
          overScrollMode="never"
          contentContainerStyle={{ paddingBottom: START_HEIGHT + 34 }}
          showsVerticalScrollIndicator={false}
        >
          <Scene id={scene} height={photo} ground={c.paper} />
          <View style={{ minHeight: page - START_HEIGHT - 6, paddingTop: top + 2, paddingHorizontal: GUTTER }}>
            <View style={s.top}>
              <Pressable accessibilityRole="button" accessibilityLabel={`${goal.name}, vecka ${(index % WEEKS) + 1} av ${WEEKS}. Byt mål`} onPress={() => router.push('/mal')} hitSlop={8} style={s.goal}>
                <Type style={s.goalText} maxFontSizeMultiplier={1.4}>{goal.name}, vecka {(index % WEEKS) + 1}</Type>
                <Icon name="right" size={16} />
              </Pressable>
              <IconButton name="settings" label="Om appen" onPress={() => router.push('/installningar')} />
            </View>
            <Type variant="display" style={s.headline}>{headline}</Type>
            <View style={s.push} />
            <Standing target={focus} onPress={() => enter(focus.test)} />
            <Type style={[s.report, { borderTopColor: c.line }]}>{body}</Type>
          </View>

          <View style={s.section}>
            <Type variant="heading">Veckan</Type>
            {sessions.map((x) => {
              const done = state.done.includes(x.key);
              const on = x.key === session.key;
              return (
                <Pressable
                  key={x.key}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={`${x.title}, ${x.summary}, ${x.minutes} minuter${done ? ', gjort' : ''}`}
                  onPress={() => setPicked(x.key)}
                  style={[s.line, { borderBottomColor: c.line }]}
                >
                  <View style={s.fill}>
                    <Type variant={on ? 'value' : 'body'} color={done && !on ? 'muted' : 'ink'}>{x.title}</Type>
                    {on && <Type variant="small" color="muted">{x.summary}</Type>}
                  </View>
                  {done ? <Icon name="check" size={20} /> : <Type color={on ? 'ink' : 'muted'}>{x.minutes} min</Type>}
                </Pressable>
              );
            })}
          </View>

          <View style={s.section}>
            <Type variant="heading">Dina test</Type>
            <Type variant="small" color="muted" style={s.label}>{goal.label}</Type>
            {goal.targets.map((t) => {
              const test = TESTS[t.test];
              const own = latest(state, t.test);
              const met = !!own && t.value !== null && reached(test, own.v, t.value);
              const name = t.detail ? `${test.name}, ${t.detail}` : test.name;
              const aim = t.value === null ? '' : `${showValue(test, t.value)}${unitAfter(test)}`;
              return (
                <Row
                  key={t.test}
                  onPress={() => enter(t.test)}
                  accessibilityLabel={`${name}. ${own ? `Ditt resultat ${showValue(test, own.v)}` : 'Inget resultat'}${aim && `, målet är ${aim}`}${met ? ', nått' : ''}. Skriv in resultat`}
                  trailing={
                    <View style={s.values}>
                      {!!aim && <Type color="muted">mål {aim}</Type>}
                      <Type variant={own ? 'value' : 'body'} style={s.own}>{own ? `${showValue(test, own.v)}${aim ? '' : unitAfter(test)}` : 'Testa'}</Type>
                      {met && <Icon name="check" size={20} />}
                    </View>
                  }
                >
                  <Type>{name}</Type>
                </Row>
              );
            })}
            <Type variant="small" color="muted" style={s.note}>
              Träningsprogrammet är vårt eget och har inte granskats av någon tränare. Vila när kroppen behöver det, och sluta om det gör ont.
            </Type>
            {goal.sources.map((x) => <SourceNote key={x.url} source={x} />)}
          </View>
        </ScrollView>
        {scrolled && <View style={[s.clock, { height: top, backgroundColor: c.paper }]} />}
        <View style={s.dock} pointerEvents="box-none">
          <View style={[s.under, { backgroundColor: c.paper }]} />
          <View style={[s.start, { backgroundColor: c.button }]}>
            <View style={s.fill}>
              <Type variant="value" color={c.onButton} numberOfLines={1} maxFontSizeMultiplier={1.2}>{session.title}</Type>
              <Type variant="small" color={c.onButton} style={s.sub} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                {session.minutes} min{beforeDark ? ', bäst innan det mörknar' : ''}
              </Type>
            </View>
            <ToneContext.Provider value={tone === 'natt' ? 'is' : 'natt'}>
              <Button label={state.done.includes(session.key) ? 'Gör igen' : 'Starta'} onPress={() => router.push({ pathname: '/pass', params: { key: session.key } })} />
            </ToneContext.Provider>
          </View>
        </View>
      </View>
    </ToneContext.Provider>
  );
}

/** Your result to the left, the level to the right with the words that say whose level it is. */
function Standing({ target, onPress }: { target: Target; onPress: () => void }) {
  const { state } = useTraining();
  const test = TESTS[target.test];
  const own = latest(state, target.test);
  const name = target.detail ? `${test.name}, ${target.detail}` : test.name;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityHint="Skriv in resultat" style={({ pressed }) => [s.standing, pressed && { opacity: 0.6 }]}>
      <View>
        <Type color="ink">{name}</Type>
        <Type variant="title">{own ? `${showValue(test, own.v)}${unitAfter(test)}` : 'Testa'}</Type>
      </View>
      {target.value !== null && (
        <View style={s.right}>
          <Type color="ink">{target.whose}</Type>
          <Type variant="title">{showValue(test, target.value)}{unitAfter(test)}</Type>
        </View>
      )}
    </Pressable>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  push: { flex: 1, minHeight: 90 },
  /** Keeps the phone's own clock readable once the page has moved. */
  clock: { position: 'absolute', top: 0, left: 0, right: 0 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginRight: -10 },
  goal: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 46, flexShrink: 1 },
  goalText: { flexShrink: 1 },
  headline: { marginTop: 2, maxWidth: 330 },
  standing: { flexDirection: 'row', justifyContent: 'space-between', gap: 16 },
  right: { alignItems: 'flex-end', flexShrink: 1 },
  report: { borderTopWidth: 1, marginTop: 14, paddingTop: 14, paddingBottom: 20 },
  section: { paddingHorizontal: GUTTER, paddingTop: 30, gap: 0 },
  label: { marginTop: 4, marginBottom: 6 },
  line: { minHeight: 60, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1 },
  values: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  own: { minWidth: 58, textAlign: 'right' },
  note: { marginTop: 18, marginBottom: 12 },
  dock: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 14, paddingBottom: 8 },
  /** Nothing shows between the button and the tabs as the page moves behind them. */
  under: { position: 'absolute', left: 0, right: 0, bottom: 0, height: START_HEIGHT / 2 + 8 },
  start: { height: START_HEIGHT, borderRadius: START_HEIGHT / 2, paddingLeft: 24, paddingRight: 8, flexDirection: 'row', alignItems: 'center', gap: 12 },
  sub: { opacity: 0.8 },
});
