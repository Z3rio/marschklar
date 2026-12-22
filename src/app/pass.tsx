import { useKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Alert, BackHandler, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { latestValues } from '../store/state';
import { snapshot, update, useStore } from '../store/store';
import type { Phase } from '../train/programme';
import { begin, pause, resume, skip, tick } from '../train/timer';
import { useCue } from '../train/useCue';
import { findSession } from '../train/useTraining';
import { Button } from '../ui/controls';
import { clock } from '../ui/format';
import { Ground, GROUND, GroundLine } from '../ui/Ground';
import { IconButton, Screen } from '../ui/Screen';
import { FONT, GUTTER, ToneContext, useColors, useTone, type Tone } from '../ui/theme';
import { Type } from '../ui/Type';

const planned = (p: Phase) => (p.kind === 'time' ? p.seconds : p.reps * 4);
/** Hard work is in daylight and everything else at dusk, so a glance in mid-stride is enough. */
const toneOf = (p?: Phase): Tone => (p?.hard ? 'is' : 'natt');

export default function Workout() {
  useKeepAwake();
  const { key } = useLocalSearchParams<{ key: string }>();
  const { sound } = useStore();
  // Fixed when the session starts, so saving a result elsewhere cannot change it halfway.
  const [session] = useState(() => {
    const s = snapshot();
    return findSession(key, s.goal, s.days, latestValues(s));
  });
  const phases = session?.phases ?? [];
  const [timer, setTimer] = useState(() => begin(phases, Date.now()));
  const { width, height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const tone = toneOf(timer.finished ? undefined : phases[timer.index]);
  const c = useTone(tone);
  const cue = useCue();
  const cued = useRef(-1);

  useEffect(() => {
    const id = setInterval(() => setTimer((t) => tick(phases, t, Date.now())), 200);
    return () => clearInterval(id);
  }, [phases]);
  useEffect(() => {
    if (sound && timer.endsAt !== null && timer.left <= 3000 && timer.left > 2000 && cued.current !== timer.index) {
      cued.current = timer.index;
      cue();
    }
  }, [timer, sound, cue]);

  const close = () =>
    Alert.alert('Avsluta passet?', 'Passet räknas inte som gjort.', [
      { text: 'Fortsätt träna', style: 'cancel' },
      { text: 'Avsluta', style: 'destructive', onPress: () => router.back() },
    ]);
  const active = !!session && !timer.finished;
  useEffect(() => {
    if (!active) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      close();
      return true;
    });
    return () => back.remove();
  }, [active]);

  if (!session) return <Screen leading="close"><Type variant="title">Passet finns inte längre</Type></Screen>;

  const finish = () => {
    update((s) => ({ ...s, done: s.done.includes(session.key) ? s.done : [...s.done, session.key] }));
    router.back();
  };
  if (timer.finished)
    return (
      <ToneContext.Provider value={tone}>
        <View style={[s.fill, { backgroundColor: c.paper }]}>
          <StatusBar style="light" />
          <Ground light={false} />
          <View style={[s.page, { paddingTop: top + 64 }]}>
            <Type variant="number">Klart.</Type>
            <Type variant="option" style={s.hint}>{session.title}, {session.minutes} minuter.</Type>
            <Type variant="option" style={s.hint}>Drick, ät något och ta det lugnt en stund.</Type>
          </View>
          <View style={[s.below, { bottom: Math.max(bottom, 12) + 16 }]}><Button tall label="Spara passet" onPress={finish} /></View>
        </View>
      </ToneContext.Provider>
    );

  const phase = phases[timer.index]!;
  const next = phases[timer.index + 1];
  const running = timer.endsAt !== null;
  const left = Math.ceil(timer.left / 1000);
  const total = phases.reduce((t, p) => t + planned(p), 0);
  const before = phases.slice(0, timer.index).reduce((t, p) => t + planned(p), 0);
  const elapsed = before + (phase.kind === 'time' ? phase.seconds - left : 0);
  const big = phase.kind === 'time' ? clock(left) : String(phase.reps);
  const skipAhead = () => setTimer((t) => skip(phases, t, Date.now()));

  return (
    <ToneContext.Provider value={tone}>
      <View style={[s.fill, { backgroundColor: c.paper }]}>
        <StatusBar style={c.light ? 'dark' : 'light'} />
        <Ground light={tone === 'is'} />
        <View style={[s.bar, { marginTop: top }]}>
          <IconButton name="close" label="Avsluta passet" onPress={close} />
          <Type maxFontSizeMultiplier={1.2}>{session.title}</Type>
          <IconButton
            name={sound ? 'soundOn' : 'soundOff'}
            label={sound ? 'Stäng av ljudet' : 'Sätt på ljudet'}
            onPress={() => update((x) => ({ ...x, sound: !x.sound }))}
          />
        </View>
        <View style={s.page} accessible accessibilityLabel={`${phase.title}, ${big}${phase.kind === 'reps' ? ' gånger' : ''}. ${phase.hint}`}>
          <Type variant="title" maxFontSizeMultiplier={1.2}>{phase.title}</Type>
          <Digits text={big} width={width - 2 * GUTTER} />
          <Type variant="option" maxFontSizeMultiplier={1.2} style={s.hint}>{phase.hint.replace(/\.?$/, '.')}</Type>
        </View>
        <View style={[s.ground, { top: height * GROUND - 2.5 }]}>
          <GroundLine parts={phases.map((p) => ({ size: planned(p), hard: p.hard }))} done={before + (phase.kind === 'time' ? phase.seconds - timer.left / 1000 : 0)} />
          <View style={s.between}>
            <Type maxFontSizeMultiplier={1.2}>{clock(elapsed)}</Type>
            <Type maxFontSizeMultiplier={1.2}>{clock(total - elapsed)} kvar</Type>
          </View>
        </View>
        <View style={[s.below, { bottom: Math.max(bottom, 12) + 16 }]}>
          <Type maxFontSizeMultiplier={1.2} numberOfLines={1} style={s.next}>
            {next ? `Sedan: ${next.title.toLowerCase()}, ${next.kind === 'time' ? clock(next.seconds) : `${next.reps} st`}` : 'Sista delen.'}
          </Type>
          <View style={s.buttons}>
            {phase.kind === 'reps' ? (
              <Button tall wide label="Klart" onPress={skipAhead} />
            ) : (
              <>
                <Button tall wide label={running ? 'Pausa' : 'Fortsätt'} onPress={() => setTimer((t) => (running ? pause(t, Date.now()) : resume(phases, t, Date.now())))} />
                <Button tall quiet label="Hoppa över" onPress={skipAhead} />
              </>
            )}
          </View>
        </View>
      </View>
    </ToneContext.Provider>
  );
}

/** Each figure stands in a space of its own, so the clock does not shiver as it counts. */
function Digits({ text, width }: { text: string; width: number }) {
  const units = [...text].reduce((t, ch) => t + (ch === ':' ? 0.3 : 0.62), 0);
  const size = Math.min(150, Math.floor(width / units));
  const c = useColors();
  return (
    <View style={s.digits}>
      {[...text].map((ch, i) => (
        <Text key={i} allowFontScaling={false} style={{ width: size * (ch === ':' ? 0.3 : 0.62), textAlign: 'center', fontFamily: FONT.semibold, fontSize: size, lineHeight: Math.round(size * 1.12), color: c.ink, includeFontPadding: false }}>{ch}</Text>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  bar: { height: 52, paddingHorizontal: GUTTER - 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  page: { paddingHorizontal: GUTTER, paddingTop: 20 },
  digits: { flexDirection: 'row', marginLeft: -5 },
  hint: { marginTop: 4, maxWidth: 320 },
  ground: { position: 'absolute', left: 0, right: 0 },
  between: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: GUTTER, marginTop: 8 },
  below: { position: 'absolute', left: GUTTER, right: GUTTER },
  next: { marginBottom: 14 },
  buttons: { flexDirection: 'row', gap: 10 },
});
