import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { capacity, CYCLE_LEVELS, FYSIK_SOURCE, NEED, startWatt, STEADY, wattAt, wattFor, type Habit } from '../monstring/fysik';
import { addResult } from '../store/state';
import { update, useStore } from '../store/store';
import { useCue } from '../train/useCue';
import { Button, Choice, Stepper } from '../ui/controls';
import { clock, isoDate, shortDate } from '../ui/format';
import { PrintBand } from '../ui/Print';
import { Screen } from '../ui/Screen';
import { Section } from '../ui/Section';
import { SourceNote } from '../ui/SourceNote';
import { useColors, useTone } from '../ui/theme';
import { Type } from '../ui/Type';
import { useBackGuard } from '../ui/useBackGuard';

const HABITS = [{ id: 'sallan', label: 'Sällan' }, { id: 'ibland', label: 'Ibland' }, { id: 'ofta', label: 'Flera ggr/v' }] as const;

/** The bicycle test. The weight is only used on this page and is never saved. */
export default function BicycleTest() {
  const [kg, setKg] = useState(70);
  const [habit, setHabit] = useState<Habit>('ibland');
  const [mode, setMode] = useState<'start' | 'kor' | 'klar'>('start');
  const [seconds, setSeconds] = useState(0);
  const start = startWatt(kg, habit);
  if (mode === 'kor') return <Ride kg={kg} start={start} onStop={(t) => { setSeconds(t); setMode(t < 60 ? 'start' : 'klar'); }} />;
  if (mode === 'klar') return <Done kg={kg} start={start} seconds={seconds} onClose={() => setMode('start')} />;
  return <Before kg={kg} setKg={setKg} habit={habit} setHabit={setHabit} start={start} onStart={() => setMode('kor')} />;
}

function Before({ kg, setKg, habit, setHabit, start, onStart }: { kg: number; setKg: (f: (v: number) => number) => void; habit: Habit; setHabit: (h: Habit) => void; start: number; onStart: () => void }) {
  const c = useColors();
  const { results } = useStore();
  const history = [...(results.cykel ?? [])].reverse();
  return (
    <Screen
      leading="back"
      hero={<PrintBand print="cykel" title="Cykeltestet" text="Fysiskt arbetsprov" />} footer={<Button tall label="Starta testet" onPress={onStart} />}>
      <Type variant="option" style={s.lead}>Fem minuter i jämn belastning. Sedan 25 watt mer varje minut, tills benen tar slut.</Type>
      <View style={s.enter}>
        <Stepper label="Din vikt, sparas inte" value={`${kg} kg`} variant="title" onStep={(d, fast) => setKg((v) => Math.min(150, Math.max(40, v + d * (fast ? 5 : 1))))} />
        <View><Type variant="small" color="muted">Konditionsträning</Type><Choice label="Konditionsträning" options={HABITS} value={habit} onChange={setHabit} /></View>
      </View>
      <Section title={`Du börjar på ${start} W`} note="Sjuksköterskan bestämmer på plats. Ställ in samma belastning på en motionscykel som visar watt.">
        {CYCLE_LEVELS.map((l) => {
          const w = wattFor(l, kg);
          return (
            <View key={l} accessible accessibilityLabel={`Kapacitet ${l}, från ${w} watt`} style={[s.level, { borderBottomColor: c.line }]}>
              <Type variant="heading" style={s.number}>{l}</Type>
              <Type style={s.fill}>från {w} W</Type>
              {l === NEED.cycle && <Type variant="small" color="muted">lägst för värnplikt</Type>}
              {l === 7 && <Type variant="small" color="muted">de tuffaste befattningarna</Type>}
            </View>
          );
        })}
      </Section>
      <Section title="Så lyckas du">
        <Type>Håll 60 till 70 varv i minuten hela tiden och sitt ner. Pedalerna har inga remmar, så öva utan. Börja inte för tungt, och sluta först när du inte får runt pedalerna.</Type>
      </Section>
      <Section title="Träna för det">
        <Type>Fyra gånger fyra minuter på cykel, så hårt att du inte kan prata, med två till fyra minuters vila emellan. Eller fyra gånger femton minuter i en fart du kan hålla.</Type>
      </Section>
      {history.length > 0 && (
        <Section title="Dina test">
          {history.map((e) => <View key={e.d} style={[s.level, { borderBottomColor: c.line }]}><Type style={s.fill}>{shortDate(e.d)}</Type><Type variant="value">{e.v} W</Type></View>)}
        </Section>
      )}
      <Type variant="small" color="muted" style={s.lead}>Testet är maximalt. Kör det bara när du är frisk, gärna med någon i närheten, och sluta om du får ont i bröstet eller blir yr. Har du hjärtproblem eller är osäker, fråga en läkare först.</Type>
      <View style={s.lead}><SourceNote source={FYSIK_SOURCE} /></View>
    </Screen>
  );
}

function Ride({ kg, start, onStop }: { kg: number; start: number; onStop: (seconds: number) => void }) {
  const [from] = useState(() => Date.now());
  const [t, setT] = useState(0);
  const c = useTone('gran');
  const { sound } = useStore();
  const cue = useCue();
  const cued = useRef(-1);
  useEffect(() => {
    activateKeepAwakeAsync('cykel');
    const id = setInterval(() => setT((Date.now() - from) / 1000), 200);
    return () => {
      clearInterval(id);
      void deactivateKeepAwake('cykel');
    };
  }, [from]);
  // Three short tones before the first rise and before every new minute after it.
  const next = t < STEADY ? STEADY : STEADY + (Math.floor((t - STEADY) / 60) + 1) * 60;
  useEffect(() => {
    if (sound && next - t <= 3 && cued.current !== next) {
      cued.current = next;
      cue();
    }
  }, [t, next, sound, cue]);
  const stop = () => Alert.alert('Avsluta testet?', undefined, [{ text: 'Fortsätt cykla', style: 'cancel' }, { text: 'Avsluta', style: 'destructive', onPress: () => onStop(0) }]);
  useBackGuard(true, stop);
  const watt = wattAt(start, t);
  const steady = t < STEADY;
  const level = capacity(watt, kg);
  const goal = level < 9 ? wattFor(Math.max(level + 1, 3), kg) : null;
  return (
    <Screen tone="gran" leading="close" onLeave={stop} scroll={false} trailing={<Type variant="heading" style={s.count}>{clock(t)}</Type>} footer={<Button tall label="Jag orkar inte mer" onPress={() => onStop(t)} />}>
      <Type variant="option">{steady ? 'Jämn belastning. Hitta takten.' : 'Nu ökar det hela tiden.'}</Type>
      <Type variant="giant" numberOfLines={1} adjustsFontSizeToFit accessibilityLabel={`${watt} watt`}>{watt}</Type>
      <Type variant="title">watt</Type>
      <View style={[s.track, { backgroundColor: c.line }]}><View style={{ width: `${steady ? (t / STEADY) * 100 : (((t - STEADY) % 60) / 60) * 100}%`, height: 6, backgroundColor: c.mark }} /></View>
      <Type variant="option" style={s.lead}>{steady ? `${clock(STEADY - t)} tills det börjar öka` : `${start + (Math.floor((t - STEADY) / 60) + 1) * 25} W om ${clock(next - t)}`}</Type>
      <View style={s.fill} />
      {!steady && <Type variant="option">Kapacitet {level}{level === 2 ? ' eller lägre' : ''}{goal ? `. Nästa vid ${goal} W` : ''}</Type>}
      <Type variant="option" style={s.beat}>60 till 70 varv i minuten. Sitt ner.</Type>
    </Screen>
  );
}

function Done({ kg, start, seconds, onClose }: { kg: number; start: number; seconds: number; onClose: () => void }) {
  const watt = wattAt(start, seconds);
  const level = capacity(watt, kg);
  return (
    <Screen
      leading="close"
      onLeave={onClose}
      footer={<Button tall label="Spara resultatet" onPress={() => { update((s2) => addResult(s2, 'cykel', watt, isoDate(new Date()))); onClose(); }} />}
    >
      <Type variant="giant" numberOfLines={1} adjustsFontSizeToFit>{watt}</Type>
      <Type variant="title">watt på {clock(seconds)}</Type>
      <Type variant="option" style={s.lead}>Vid {kg} kg motsvarar det kapacitet {level}{level === 2 ? ' eller lägre' : ''}. {level < NEED.cycle ? `Till kapacitet ${NEED.cycle}, det lägsta för värnplikt, är det ${wattFor(NEED.cycle, kg) - watt} W kvar.` : level < 9 ? `Till ${level + 1} är det ${wattFor(level + 1, kg) - watt} W kvar.` : 'Högre går inte skalan.'}</Type>
      <Type style={s.lead}>Trampa lätt i fem minuter innan du kliver av. En motionscykel på gymmet är inte kalibrerad som myndighetens, så jämför mest med dig själv på samma cykel.</Type>
    </Screen>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  lead: { marginTop: 18 },
  enter: { marginTop: 22, gap: 18 },
  level: { minHeight: 46, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1 },
  number: { width: 40 },
  count: { marginRight: 10 },
  track: { height: 6, marginTop: 28 },
  beat: { marginTop: 6, marginBottom: 10 },
});
