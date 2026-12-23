import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { DAGEN_SOURCES } from '../monstring/dagen';
import { LEVELS, TONES, type Ear } from '../monstring/sinnen';
import { useTestTone } from '../monstring/useTone';
import { Button } from '../ui/controls';
import { PrintBand } from '../ui/Print';
import { Screen } from '../ui/Screen';
import { Section } from '../ui/Section';
import { SourceNote } from '../ui/SourceNote';
import { useColors, useTone } from '../ui/theme';
import { Type } from '../ui/Type';

type Heard = Record<string, number>;
const EARS: Ear[] = ['hoger', 'vanster'];
const NAMES: Record<Ear, string> = { hoger: 'höger', vanster: 'vänster' };
const RUNS = EARS.flatMap((ear) => TONES.map((hz) => ({ ear, hz })));
const label = (hz: number) => (hz < 1000 ? `${hz} Hz` : `${hz / 1000} kHz`);

export default function Hearing() {
  const [mode, setMode] = useState<'start' | 'lyssna' | 'klar'>('start');
  const [heard, setHeard] = useState<Heard>({});
  if (mode === 'lyssna') return <Listen onLeave={() => setMode('start')} onDone={(h) => { setHeard(h); setMode('klar'); }} />;
  if (mode === 'klar') return <Result heard={heard} again={() => setMode('lyssna')} onLeave={() => setMode('start')} />;
  return <Before onStart={() => setMode('lyssna')} />;
}

function Before({ onStart }: { onStart: () => void }) {
  const tone = useTestTone();
  return (
    <Screen
      leading="back"
      hero={<PrintBand print="horsel" title="Hörsel" text="Toner i hörlurar" />} footer={<Button tall label="Börja, cirka 4 minuter" onPress={onStart} />}>
      <Type variant="option" style={s.lead}>Du sitter i ett tyst rum med hörlurar och trycker varje gång du hör en ton, hur svag den än är. Ett öra i taget.</Type>
      <Section title="Gör så här">
        <Type>Sätt på hörlurar åt rätt håll och gå till ett tyst rum. Stäng av brusreducering. Ställ volymen så att provtonerna låter tydligt men inte starkt, och rör den sedan inte.</Type>
        <View style={s.pair}><Button quiet icon="soundOn" label="Vänster" onPress={() => tone(1000, LEVELS[1]!, 'vanster')} /><Button quiet icon="soundOn" label="Höger" onPress={() => tone(1000, LEVELS[1]!, 'hoger')} /></View>
      </Section>
      <Section title="Tips">
        <Type>Blunda, så hör du bättre. Undvik hög musik och buller dagen innan, och använd alltid hörselskydd på konsert.</Type>
      </Section>
      <Type variant="small" color="muted" style={s.lead}>Det här visar hur kontrollen går till. Telefonen vet inte hur starkt dina hörlurar låter, så det är ingen hörselundersökning.</Type>
      <View style={s.lead}><SourceNote source={DAGEN_SOURCES[0]!} /></View>
    </Screen>
  );
}

/** Each tone gets weaker until you no longer answer. The pause before it varies, so that guessing does not pay. */
function Listen({ onDone, onLeave }: { onDone: (h: Heard) => void; onLeave: () => void }) {
  const play = useTestTone();
  const c = useTone('gran');
  const [at, setAt] = useState({ run: 0, level: 0 });
  const [flash, setFlash] = useState(false);
  const heard = useRef<Heard>({});
  const waiting = useRef(false);
  const { ear, hz } = RUNS[at.run]!;

  const step = useCallback((yes: boolean) => {
    const key = `${ear}${hz}`;
    if (yes) heard.current[key] = at.level + 1;
    if (yes && at.level + 1 < LEVELS.length) setAt({ run: at.run, level: at.level + 1 });
    else if (at.run + 1 < RUNS.length) setAt({ run: at.run + 1, level: 0 });
    else onDone({ ...heard.current });
  }, [at, ear, hz, onDone]);

  useEffect(() => {
    let end: ReturnType<typeof setTimeout>;
    const start = setTimeout(() => {
      play(hz, LEVELS[at.level]!, ear);
      waiting.current = true;
      end = setTimeout(() => {
        waiting.current = false;
        step(false);
      }, 2600);
    }, 900 + Math.random() * 1900);
    return () => {
      clearTimeout(start);
      clearTimeout(end);
      waiting.current = false;
    };
    // One tone for each step. `play` and `step` only change together with it.
  }, [at, ear, hz, play, step]);

  const press = () => {
    setFlash(true);
    setTimeout(() => setFlash(false), 160);
    if (waiting.current) step(true);
  };
  return (
    <Screen tone="gran" leading="close" onLeave={onLeave} scroll={false} trailing={<Type variant="value" style={s.count}>{at.run + 1} av {RUNS.length}</Type>}>
      <Type variant="title">{ear === 'hoger' ? 'Höger öra' : 'Vänster öra'}</Type>
      <Type variant="option">Tryck så fort du hör tonerna. De blir svagare.</Type>
      <Pressable onPressIn={press} accessibilityRole="button" accessibilityLabel="Jag hör" style={[s.hear, { borderColor: c.button, backgroundColor: flash ? c.button : 'transparent' }]}>
        <Type variant="title" color={flash ? c.onButton : c.ink}>Jag hör</Type>
      </Pressable>
      <View style={[s.track, { backgroundColor: c.line }]}><View style={{ width: `${(at.run / RUNS.length) * 100}%`, height: 4, backgroundColor: c.button }} /></View>
    </Screen>
  );
}

function Result({ heard, again, onLeave }: { heard: Heard; again: () => void; onLeave: () => void }) {
  const c = useColors();
  const of = (ear: Ear, hz: number) => heard[`${ear}${hz}`] ?? 0;
  const sum = (ear: Ear) => TONES.reduce((t, hz) => t + of(ear, hz), 0);
  const uneven = TONES.filter((hz) => Math.abs(of('hoger', hz) - of('vanster', hz)) >= 3);
  const [r, l] = [sum('hoger'), sum('vanster')];
  return (
    <Screen leading="close" onLeave={onLeave} footer={<Button tall label="Gör om" onPress={again} />}>
      <Type variant="title">{uneven.length ? `Du hörde ${r < l ? 'sämre på höger' : 'sämre på vänster'} öra` : 'Öronen hörde ungefär lika'}</Type>
      <Type style={s.lead}>Strecken visar hur svaga toner du svarade på. Ju fler, desto svagare.</Type>
      {EARS.map((ear) => (
        <Section key={ear} title={`${NAMES[ear][0]!.toUpperCase()}${NAMES[ear].slice(1)} öra`}>
          {TONES.map((hz) => (
            <View key={hz} accessible accessibilityLabel={`${label(hz)}, ${of(ear, hz)} av ${LEVELS.length} steg`} style={s.row}>
              <Type style={s.hz}>{label(hz)}</Type>
              {LEVELS.map((_, i) => <View key={i} style={[s.mark, { backgroundColor: i < of(ear, hz) ? c.ink : c.line }]} />)}
            </View>
          ))}
        </Section>
      ))}
      <Type style={s.lead}>{uneven.length ? 'Byt håll på hörlurarna och gör om det. Följer skillnaden med hörlurarna är det dem det är fel på. Annars kan 1177 eller en audionom hjälpa dig.' : 'Jämför öronen med varandra, inte med någon annan. Volymen och hörlurarna avgör hur många steg du når.'} Resultatet sparas inte.</Type>
    </Screen>
  );
}
const s = StyleSheet.create({
  lead: { marginTop: 18 },
  pair: { flexDirection: 'row', gap: 10, marginTop: 14 },
  count: { marginRight: 10 },
  hear: { flex: 1, marginVertical: 26, borderWidth: 2, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  track: { height: 4, marginBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 34 },
  hz: { width: 72 },
  mark: { flex: 1, height: 12 },
});
