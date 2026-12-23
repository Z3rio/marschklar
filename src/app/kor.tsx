import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Alert, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { addResult, logSet, markDone } from '../store/state';
import { update, useStore } from '../store/store';
import { before as lastTime, kilos, showLog, WEIGHTED } from '../train/loads';
import type { MoveId } from '../train/moves';
import { findSession } from '../train/programmes';
import type { Phase } from '../train/session';
import { TESTS } from '../train/tests';
import { begin, isRunning, pause, resume, skip, tick } from '../train/timer';
import { useCue } from '../train/useCue';
import { Button, Stepper } from '../ui/controls';
import { clock, isoDate } from '../ui/format';
import { Ground, GROUND, GroundLine } from '../ui/Ground';
import { IconButton, Screen } from '../ui/Screen';
import { FONT, GUTTER, ToneContext, useColors, useTone, type Tone } from '../ui/theme';
import { Type } from '../ui/Type';
import { useBackGuard } from '../ui/useBackGuard';

const planned = (p: Phase) => (p.kind === 'reps' ? 40 : p.seconds);
/** What comes next, in a few words. */
const amount = (p: Phase) => (p.kind === 'time' ? (p.half ? 'halva tiden' : clock(p.seconds)) : p.kind === 'open' ? p.goal : /\d/.test(p.reps) ? `${p.reps} st` : 'max');
/** Hard work is in daylight and everything else at dusk, so a glance in mid-stride is enough. */
const toneOf = (p?: Phase): Tone => (p?.hard ? 'is' : 'natt');

export default function Workout() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const { sound, logs } = useStore();
  const [session] = useState(() => findSession(key)?.session);
  const [phases] = useState(() => session?.phases ?? []);
  const [timer, setTimer] = useState(() => begin(phases, Date.now()));
  const { width, height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const tone = toneOf(timer.finished ? undefined : phases[timer.index]);
  const c = useTone(tone);
  const cue = useCue();
  const cued = useRef(-1);
  // What you have written in during this session. Nothing is saved for an exercise you never touched.
  const [written, setWritten] = useState<Partial<Record<MoveId, number>>>({});

  // A march can take three hours in a pocket. The clock is right anyway, so the screen may go dark.
  const awake = session?.kind !== 'marsch';
  useEffect(() => {
    if (!awake) return;
    activateKeepAwakeAsync('pass');
    return () => void deactivateKeepAwake('pass');
  }, [awake]);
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
  useBackGuard(active, close);

  if (!session) return <Screen leading="close"><Type variant="title">Passet finns inte längre</Type></Screen>;

  const today = isoDate(new Date());
  const work = timer.laps.filter((l) => phases[l.index]?.hard).map((l) => Math.round(l.ms / 1000));
  const result = session.test && (work[0] ?? 0) > 300 ? { test: session.test, seconds: work[0]! } : null;
  const finish = () => {
    update((s) => {
      const marked = markDone(s, session.key, today);
      return result ? addResult(marked, result.test, result.seconds, today) : marked;
    });
    router.dismissTo('/idag');
  };
  if (timer.finished)
    return (
      <ToneContext.Provider value={tone}>
        <View style={[s.fill, { backgroundColor: c.paper }]}>
          <StatusBar style="light" />
          <Ground light={false} />
          <View style={[s.page, { paddingTop: top + 64 }]}>
            <Type variant="number">Klart.</Type>
            <Type variant="option" style={s.hint}>{session.title}.{result ? ` ${TESTS[result.test].name} på ${clock(result.seconds)}, som sparas bland dina resultat.` : work.length ? ` ${work.length > 1 ? 'Dina tider' : 'Din tid'}: ${work.map(clock).join(', ')}.` : ''}</Type>
            <Type variant="option" style={s.hint}>Drick, ät något och ta det lugnt en stund.</Type>
          </View>
          <View style={[s.below, { bottom: Math.max(bottom, 12) + 16 }]}><Button tall label="Spara passet" onPress={finish} /></View>
        </View>
      </ToneContext.Provider>
    );

  const phase = phases[timer.index]!;
  const next = phases[timer.index + 1];
  const running = isRunning(timer);
  const left = Math.ceil(timer.left / 1000);
  const total = phases.reduce((t, p) => t + planned(p), 0);
  const before = phases.slice(0, timer.index).reduce((t, p) => t + planned(p), 0);
  // An open step may take longer than expected, but never moves the line past its own part.
  const within = phase.kind === 'time' ? Math.max(0, phase.seconds - left) : phase.kind === 'open' ? Math.min(phase.seconds, timer.left / 1000) : 0;
  const elapsed = before + within;
  const big = phase.kind === 'time' ? clock(left) : phase.kind === 'open' ? clock(Math.floor(timer.left / 1000)) : phase.reps;
  const title = phase.kind === 'open' ? `${phase.title} ${phase.goal}` : phase.title;
  const toggle = () => setTimer((t) => (isRunning(t) ? pause(t, Date.now()) : resume(phases, t, Date.now())));
  const skipAhead = () => setTimer((t) => skip(phases, t, Date.now()));
  const log = phase.kind === 'reps' ? phase.log : undefined;
  const past = log && lastTime(logs, log.move, today);
  const [lightest, stepBy] = (log?.what === 'kg' && WEIGHTED[log.move]) || [1, 1];
  const value = log && (written[log.move] ?? (log.what === 'kg' ? past?.kg : past?.kg ? undefined : past?.n));
  const write = (d: 1 | -1, fast: boolean) => log && setWritten((w) => ({ ...w, [log.move]: value === undefined ? (log.what === 'kg' ? lightest : 5) : Math.max(stepBy, value + d * stepBy * (fast ? 4 : 1)) }));
  const setDone = () => {
    if (log && phase.kind === 'reps' && value !== undefined && (log.what === 'kg' || written[log.move] !== undefined)) {
      const n = Number(phase.reps.split('–').at(-1));
      update((x) => logSet(x, log.move, log.what === 'kg' ? { kg: value, n: n || 1, d: today } : { n: value, d: today }));
    }
    skipAhead();
  };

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
        <View style={s.page} accessible accessibilityLabel={`${title}, ${big}${phase.kind === 'reps' && big !== 'Max' ? ' gånger' : ''}. ${phase.hint}`}>
          <Type variant="title" maxFontSizeMultiplier={1.2}>{title}</Type>
          <Digits text={big} width={width - 2 * GUTTER} />
          <Type variant={phase.hint.length > 110 ? 'body' : 'option'} maxFontSizeMultiplier={1.2} style={s.hint}>{phase.hint.replace(/\.?$/, '.')}</Type>
        </View>
        <View style={[s.ground, { top: height * GROUND - 2.5 }]}>
          <GroundLine parts={phases.map((p) => ({ size: planned(p), hard: p.hard }))} done={elapsed} />
          <View style={s.between}>
            <Type maxFontSizeMultiplier={1.2}>{clock(elapsed)}</Type>
            <Type maxFontSizeMultiplier={1.2}>cirka {Math.max(1, Math.round((total - elapsed) / 60))} min kvar</Type>
          </View>
        </View>
        <View style={[s.below, { bottom: Math.max(bottom, 12) + 16 }]}>
          {log && (
            <View style={s.log}>
              <Stepper
                variant="title"
                label={past ? `Senast ${showLog(past)}` : log.what === 'kg' ? 'Vikt' : 'Så många klarade du'}
                value={value === undefined ? 'Skriv in' : log.what === 'kg' ? kilos(value) : `${value} st`}
                onStep={write}
              />
            </View>
          )}
          <Type maxFontSizeMultiplier={1.2} numberOfLines={1} style={s.next}>
            {next ? `Sedan: ${next.title.toLowerCase()}, ${amount(next)}` : 'Sista delen.'}
          </Type>
          <View style={s.buttons}>
            {phase.kind === 'reps' ? (
              <Button tall wide label="Klart" onPress={setDone} />
            ) : phase.kind === 'open' ? (
              <>
                <Button tall wide label="Klart" onPress={skipAhead} />
                <Button tall quiet label={running ? 'Pausa' : 'Fortsätt'} onPress={toggle} />
              </>
            ) : (
              <>
                <Button tall wide label={running ? 'Pausa' : 'Fortsätt'} onPress={toggle} />
                <Button tall quiet label="Hoppa över" onPress={skipAhead} />
              </>
            )}
          </View>
        </View>
      </View>
    </ToneContext.Provider>
  );
}

const wide = (ch: string) => (ch === ':' ? 0.3 : ch === 'M' ? 0.95 : 0.62);
/** Each figure stands in a space of its own, so the clock does not shiver as it counts. */
function Digits({ text, width }: { text: string; width: number }) {
  const units = [...text].reduce((t, ch) => t + wide(ch), 0);
  const size = Math.min(150, Math.floor(width / units));
  const c = useColors();
  return (
    <View style={s.digits}>
      {[...text].map((ch, i) => (
        <Text key={i} allowFontScaling={false} style={{ width: size * wide(ch), textAlign: 'center', fontFamily: FONT.semibold, fontSize: size, lineHeight: Math.round(size * 1.12), color: c.ink, includeFontPadding: false }}>{ch}</Text>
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
  log: { marginBottom: 12 },
  next: { marginBottom: 14 },
  buttons: { flexDirection: 'row', gap: 10 },
});
