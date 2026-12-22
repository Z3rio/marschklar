import { StatusBar } from 'expo-status-bar';
import { router, useIsFocused } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { latest } from '../../store/state';
import { WEEKS } from '../../train/programme';
import { TESTS, reached } from '../../train/tests';
import { useTraining } from '../../train/useTraining';
import { Button } from '../../ui/controls';
import { Course, COURSE_HEIGHT } from '../../ui/Course';
import { Icon } from '../../ui/Icon';
import { SourceNote } from '../../ui/SourceNote';
import { GUTTER, useColors, useDark } from '../../ui/theme';
import { Type } from '../../ui/Type';
import { showValue, unitAfter } from '../../ui/values';

export default function Train() {
  const c = useColors();
  const dark = useDark();
  const { top } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [pastMap, setPastMap] = useState(false);
  const focused = useIsFocused();
  const { state, goal, index, sessions, next } = useTraining();
  const [picked, setPicked] = useState<string | null>(null);
  const session = sessions.find((x) => x.key === picked) ?? next;
  const done = state.done.includes(session.key);
  const hasAims = goal.targets.some((t) => t.value !== null);
  const box = { backgroundColor: c.paper, borderColor: c.ink };
  return (
    <View style={{ flex: 1, backgroundColor: c.paper }}>
      {focused && <StatusBar style={dark ? 'light' : 'dark'} />}
      <ScrollView
        scrollEventThrottle={32}
        onScroll={(e) => setPastMap(e.nativeEvent.contentOffset.y > (COURSE_HEIGHT * width) / 390 - top)}
        bounces={false}
        overScrollMode="never"
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        <View>
          <Course week={index} sessions={sessions} done={state.done} selected={session.key} onSelect={setPicked} />
          <View style={[s.top, { top: top + 8 }]} pointerEvents="box-none">
            <Pressable accessibilityRole="button" accessibilityHint="Byt mål" onPress={() => router.push('/mal')} style={[s.legend, box]}>
              <Type variant="heading">{goal.toward}</Type>
              <Type variant="small">Vecka {(index % WEEKS) + 1} av {WEEKS}</Type>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Om appen" onPress={() => router.push('/installningar')} style={[s.gear, box]}>
              <Icon name="settings" size={26} />
            </Pressable>
          </View>
        </View>

        <View style={[s.panel, { borderTopColor: c.ink }]}>
          <Type variant="display" numberOfLines={2} adjustsFontSizeToFit>{session.title}</Type>
          <Type style={s.summary}>{session.summary}</Type>
          <Button
            tall
            icon="play"
            label={done ? `Gör igen, ${session.minutes} min` : `Starta, ${session.minutes} min`}
            onPress={() => router.push({ pathname: '/pass', params: { key: session.key } })}
          />
        </View>

        <View style={s.body}>
          <Type variant="heading">Dina resultat</Type>
          <Type variant="small" color="muted" style={s.label}>{goal.label}</Type>
          <View style={[s.table, { borderColor: c.ink }]}>
            <View style={[s.row, { borderBottomColor: c.ink }]} importantForAccessibility="no-hide-descendants">
              <View style={s.name} />
              <View style={[s.cell, { borderLeftColor: c.ink }]}><Type variant="small">Du</Type></View>
              {hasAims && <View style={[s.cell, { borderLeftColor: c.ink }]}><Type variant="small">Mål</Type></View>}
            </View>
            {goal.targets.map(({ test: id, value: target, detail }, i) => {
              const test = TESTS[id];
              const own = latest(state, id);
              const met = !!own && target !== null && reached(test, own.v, target);
              const name = detail ? `${test.name} ${detail}` : test.name;
              const aim = target === null ? '' : `${showValue(test, target)}${unitAfter(test)}`;
              return (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  accessibilityLabel={`${name}. ${own ? `Ditt resultat ${showValue(test, own.v)}` : 'Inget resultat'}${aim && `, målet är ${aim}`}${met ? ', nått' : ''}. Skriv in resultat`}
                  onPress={() => router.push({ pathname: '/resultat', params: { test: id } })}
                  style={({ pressed }) => [s.row, { borderBottomColor: c.ink, opacity: pressed ? 0.5 : 1 }, i === goal.targets.length - 1 && s.lastRow]}
                >
                  <View style={s.name}><Type variant="value">{name}</Type></View>
                  <View style={[s.cell, { borderLeftColor: c.ink }, met && { backgroundColor: dark ? '#2c6a3a' : '#96d284' }]}>
                    {own ? <Type variant="heading" maxFontSizeMultiplier={1.1}>{showValue(test, own.v)}</Type> : <Icon name="plus" size={18} color={c.mark} />}
                  </View>
                  {hasAims && (
                    <View style={[s.cell, { borderLeftColor: c.ink }]}><Type variant="heading" maxFontSizeMultiplier={1.1}>{aim}</Type></View>
                  )}
                </Pressable>
              );
            })}
          </View>
          <Type variant="small" color="muted">
            Träningsprogrammet är vårt eget och har inte granskats av någon tränare. Vila när kroppen behöver det, och sluta om det gör ont. Kartan är påhittad.
          </Type>
          {goal.sources.map((x) => <SourceNote key={x.url} source={x} />)}
        </View>
      </ScrollView>
      {pastMap && <View style={[s.clock, { height: top, backgroundColor: c.paper }]} />}
    </View>
  );
}

const s = StyleSheet.create({
  /** Keeps the phone's own clock readable once the map has scrolled away. */
  clock: { position: 'absolute', top: 0, left: 0, right: 0 },
  top: { position: 'absolute', left: GUTTER, right: GUTTER, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  legend: { borderWidth: 2, paddingHorizontal: 12, paddingTop: 6, paddingBottom: 9 },
  gear: { borderWidth: 2, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  panel: { borderTopWidth: 2, paddingHorizontal: GUTTER, paddingTop: 16 },
  summary: { fontSize: 18, marginTop: 2, marginBottom: 18 },
  body: { paddingHorizontal: GUTTER, paddingTop: 40, gap: 12 },
  label: { marginTop: -8 },
  table: { borderWidth: 2 },
  row: { flexDirection: 'row', borderBottomWidth: 1, minHeight: 34 },
  lastRow: { borderBottomWidth: 0 },
  name: { flex: 1, paddingLeft: 12, justifyContent: 'center', paddingVertical: 11 },
  cell: { width: 84, borderLeftWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
