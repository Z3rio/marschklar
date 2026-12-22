import { useKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, BackHandler, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { latestValues } from '../store/state';
import { snapshot, update, useStore } from '../store/store';
import type { Phase } from '../train/programme';
import { begin, pause, resume, skip, tick } from '../train/timer';
import { useCue } from '../train/useCue';
import { findSession } from '../train/useTraining';
import { Button } from '../ui/controls';
import { clock } from '../ui/format';
import { Icon } from '../ui/Icon';
import { IconButton, Screen } from '../ui/Screen';
import { FONT, GUTTER, useColors, type Tone } from '../ui/theme';
import { Type } from '../ui/Type';

const planned = (p: Phase) => (p.kind === 'time' ? p.seconds : p.reps * 4);
/** The whole screen changes colour, so a glance from the ground or in mid-stride is enough. */
const toneOf = (p: Phase): Tone => (p.hard ? 'aker' : p.kind === 'time' && p.rest ? 'sjo' : 'skog');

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
  const { width } = useWindowDimensions();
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

  if (!session) return <Screen tone="skog" leading="close"><Type variant="title">Passet finns inte längre</Type></Screen>;

  const finish = () => {
    update((s) => ({ ...s, done: s.done.includes(session.key) ? s.done : [...s.done, session.key] }));
    router.back();
  };
  if (timer.finished)
    return (
      <Screen tone="lila" leading="close" footer={<Button tall label="Spara passet" onPress={finish} />}>
        <View style={s.main}>
          <Type variant="number">I mål</Type>
          <Type variant="option" style={s.hint}>{session.title}, {session.minutes} minuter.</Type>
          <Type style={s.hint}>Drick, ät något och ta det lugnt en stund.</Type>
        </View>
      </Screen>
    );

  const phase = phases[timer.index]!;
  const next = phases[timer.index + 1];
  const running = timer.endsAt !== null;
  const left = Math.ceil(timer.left / 1000);
  const total = phases.reduce((t, p) => t + planned(p), 0);
  const before = phases.slice(0, timer.index).reduce((t, p) => t + planned(p), 0);
  const elapsed = before + (phase.kind === 'time' ? phase.seconds - left : 0);
  const big = phase.kind === 'time' ? clock(left) : String(phase.reps);

  return (
    <Screen
      tone={toneOf(phase)}
      scroll={false}
      leading="close"
      onLeave={close}
      trailing={
        <IconButton
          name={sound ? 'soundOn' : 'soundOff'}
          label={sound ? 'Stäng av ljudet' : 'Sätt på ljudet'}
          onPress={() => update((x) => ({ ...x, sound: !x.sound }))}
        />
      }
    >
      <View style={s.main} accessible accessibilityLabel={`${phase.title}, ${big}${phase.kind === 'reps' ? ' gånger' : ''}. ${phase.hint}`}>
        <Type variant="title">{phase.title}</Type>
        <Type maxFontSizeMultiplier={1} numberOfLines={1} style={[s.big, bigText(big, width - 2 * GUTTER)]}>{big}</Type>
        <Type variant="option" style={s.hint}>{phase.hint}</Type>
      </View>
      <View>
        <Profile phases={phases} index={timer.index} part={phase.kind === 'time' ? 1 - timer.left / (phase.seconds * 1000) : 0} />
        <View style={s.between}>
          <Type variant="small">{clock(elapsed)}</Type>
          <Type variant="small">{clock(total - elapsed)} kvar</Type>
        </View>
        <View style={[s.between, s.next]}>
          <Type style={s.fill} numberOfLines={1}>{next ? `Härnäst: ${next.title.toLowerCase()}` : 'Sista delen'}</Type>
          {next && <Type variant="value">{next.kind === 'time' ? clock(next.seconds) : `${next.reps} st`}</Type>}
        </View>
        <View style={s.buttons}>
          {phase.kind === 'reps' ? (
            <Button tall wide icon="check" label="Klart" onPress={() => setTimer((t) => skip(phases, t, Date.now()))} />
          ) : (
            <>
              <Button
                tall wide
                icon={running ? 'pause' : 'play'}
                label={running ? 'Pausa' : 'Fortsätt'}
                onPress={() => setTimer((t) => (running ? pause(t, Date.now()) : resume(phases, t, Date.now())))}
              />
              <Pressable
                onPress={() => setTimer((t) => skip(phases, t, Date.now()))}
                accessibilityRole="button"
                accessibilityLabel="Hoppa till nästa del"
                style={({ pressed }) => [s.skip, pressed && { opacity: 0.6 }]}
              >
                <Icon name="skip" size={24} />
              </Pressable>
            </>
          )}
        </View>
      </View>
    </Screen>
  );
}

/** As large as the width allows. Even-width figures are 0.46 of the font size, and the colon 0.215. */
function bigText(text: string, width: number) {
  const units = [...text].reduce((t, ch) => t + (ch === ':' ? 0.23 : 0.47), 0);
  const fontSize = Math.min(300, Math.floor(width / units));
  return { fontFamily: FONT.condensed, fontVariant: ['tabular-nums' as const], fontSize, lineHeight: Math.round(fontSize * 0.98) };
}

/** The whole session as one line: hard parts are taller, and the filled part is behind you. */
function Profile({ phases, index, part }: { phases: Phase[]; index: number; part: number }) {
  const c = useColors();
  return (
    <View style={s.profile} accessible={false}>
      {phases.map((p, i) => (
        <View key={i} style={[s.segment, { flex: planned(p), height: p.hard ? 34 : 14, borderColor: c.ink }]}>
          {i <= index && <View style={{ width: `${i < index ? 100 : Math.min(100, part * 100)}%`, height: '100%', backgroundColor: c.ink }} />}
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  main: { flex: 1, paddingTop: 20 },
  big: { includeFontPadding: false },
  hint: { fontSize: 19, lineHeight: 26, marginTop: 8 },
  profile: { flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: 34, marginBottom: 8 },
  segment: { borderWidth: 1.5, minWidth: 3 },
  between: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  next: { marginTop: 26, marginBottom: 20 },
  buttons: { flexDirection: 'row', gap: 12 },
  skip: { width: 64, height: 64, borderRadius: 6, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
