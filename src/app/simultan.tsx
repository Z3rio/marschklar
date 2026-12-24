import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { DAGEN_SOURCES } from '../monstring/dagen';
import { asks, line, SECONDS, verdict, WAIT, type Mark, type Round } from '../monstring/simultan';
import { addDual } from '../store/state';
import { update, useStore } from '../store/store';
import { Button } from '../ui/controls';
import { clock, isoDate } from '../ui/format';
import { Screen } from '../ui/Screen';
import { Section } from '../ui/Section';
import { SourceNote } from '../ui/SourceNote';
import { useColors } from '../ui/theme';
import { Type } from '../ui/Type';

export default function DualTask() {
  const [mode, setMode] = useState<'start' | 'kor' | 'klar'>('start');
  const [round, setRound] = useState<Round | null>(null);
  const { dual } = useStore();
  if (mode === 'kor')
    return (
      <Play
        onLeave={() => setMode('start')}
        onDone={(r) => {
          update((s) => addDual(s, r.lines, r.asked ? Math.round((r.right / r.asked) * 100) : 0, isoDate(new Date())));
          setRound(r);
          setMode('klar');
        }}
      />
    );
  if (mode === 'klar' && round) {
    const before = dual.at(-2);
    return (
      <Screen leading="close" onLeave={() => setMode('start')} footer={<Button tall label="En gång till" onPress={() => setMode('kor')} />}>
        <Type variant="giant">{round.lines}</Type>
        <Type variant="title">rader på tre minuter</Type>
        <Type variant="option" style={s.lead}>{verdict(round)}</Type>
        <Section title="Så gick det">
          <Fact label="Tryck på fel märke" value={String(round.slips)} />
          <Fact label="Frågor" value={`${round.right} av ${round.asked} rätt`} />
          {round.toKeep > 0 && <Fact label="Tal att minnas" value={`${round.kept} av ${round.toKeep}`} />}
          {before && <Fact label="Förra gången" value={`${before.n} rader, ${before.v} procent rätt`} />}
        </Section>
        <Type variant="small" color="muted" style={s.lead}>Det finns inga publicerade gränser för det här provet. Jämför med dig själv.</Type>
      </Screen>
    );
  }
  return (
    <Screen leading="back" title="Simultantestet" footer={<Button tall label="Börja, tre minuter" onPress={() => setMode('kor')} />}>
      <Type variant="option">Två uppgifter på samma gång. Den ena är enkel och enformig, den andra kräver att du tänker. Provet visar om du kan hålla i gång båda.</Type>
      <Section title="Så går det till här">
        <Type>Överst ser du sex visare. De flesta pekar åt samma håll. Tryck på dem, men inte på dem som avviker. När raden är klar kommer en ny.</Type>
        <Type style={s.lead}>Under tiden kommer frågor längst ner. Svara innan strecket har runnit ut. Ibland får du ett tal att minnas, och det frågas efter senare.</Type>
      </Section>
      <Section title="På mönstringen">
        <Type>Vissa får göra ett prov i simultanförmåga, beroende på vilka befattningar som är aktuella. Pliktverket beskriver det som en rutinuppgift där avvikande symboler ska lämnas, samtidigt som du svarar på frågor och ibland ska minnas svaret.</Type>
        <Type style={s.lead}>Symbolerna och frågorna här är våra egna. Det riktiga provet ser annorlunda ut, men det prövar samma sak.</Type>
      </Section>
      <View style={s.source}><SourceNote source={DAGEN_SOURCES[1]!} /></View>
    </Screen>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  const c = useColors();
  return (
    <View accessible style={[s.fact, { borderBottomColor: c.line }]}>
      <Type style={s.fill}>{label}</Type>
      <Type variant="value">{value}</Type>
    </View>
  );
}

function Hand({ mark, done, onPress }: { mark: Mark; done: boolean; onPress: () => void }) {
  const c = useColors();
  const a = (mark.turn * Math.PI) / 4;
  return (
    <Pressable onPress={onPress} disabled={done} accessibilityRole="button" accessibilityLabel={`Visare, läge ${mark.turn + 1} av 8${done ? ', tryckt' : ''}`} style={({ pressed }) => [s.hand, pressed && s.pressed]}>
      <Svg width={76} height={76} viewBox="-50 -50 100 100" opacity={done ? 0.22 : 1}>
        <Circle r={42} fill="none" stroke={c.ink} strokeWidth={6} />
        <Line x1={0} y1={0} x2={Math.sin(a) * 42} y2={-Math.cos(a) * 42} stroke={c.ink} strokeWidth={8} strokeLinecap="round" />
      </Svg>
    </Pressable>
  );
}

function Play({ onDone, onLeave }: { onDone: (r: Round) => void; onLeave: () => void }) {
  const c = useColors();
  const list = useMemo(() => asks(Math.random, 60), []);
  const [marks, setMarks] = useState(() => line(Math.random));
  const [tapped, setTapped] = useState<number[]>([]);
  const [slip, setSlip] = useState(false);
  const [now, setNow] = useState(0);
  // Which question, whether it is showing, and when that ends.
  const [q, setQ] = useState({ at: -1, on: false, until: 2 });
  const score = useRef<Round>({ lines: 0, slips: 0, right: 0, asked: 0, kept: 0, toKeep: 0 });
  const started = useRef(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow((Date.now() - started.current) / 1000), 200);
    return () => clearInterval(id);
  }, []);
  const next = (at: number, t: number) => setQ({ at, on: false, until: t + WAIT.gap });
  useEffect(() => {
    if (now >= SECONDS) return onDone(score.current);
    if (now < q.until) return;
    if (!q.on) {
      const ask = list[q.at + 1];
      if (!ask) return;
      if (ask.kind !== 'minns') score.current.asked++;
      if (ask.kind === 'aterge') score.current.toKeep++;
      setQ({ at: q.at + 1, on: true, until: now + (ask.kind === 'minns' ? WAIT.show : WAIT.ask) });
    } else next(q.at, now);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now]);

  const ask = q.on ? list[q.at] : null;
  const answer = (o: string) => {
    if (!ask || ask.kind === 'minns') return;
    if (o === ask.right) {
      score.current.right++;
      if (ask.kind === 'aterge') score.current.kept++;
    }
    next(q.at, now);
  };
  const tap = (i: number) => {
    if (marks[i]!.odd) {
      score.current.slips++;
      setSlip(true);
      setTimeout(() => setSlip(false), 250);
      return;
    }
    const all = [...tapped, i];
    if (all.length < marks.filter((m) => !m.odd).length) return setTapped(all);
    score.current.lines++;
    setTapped([]);
    setMarks(line(Math.random));
  };
  const left = ask ? Math.max(0, (q.until - now) / (ask.kind === 'minns' ? WAIT.show : WAIT.ask)) : 0;

  return (
    <Screen tone="is" scroll={false} leading="close" onLeave={onLeave} trailing={<Type variant="value" style={s.count}>{clock(Math.max(0, Math.ceil(SECONDS - now)))}</Type>}>
      <Type variant="small" color="muted">Tryck på alla som pekar åt samma håll</Type>
      <View style={[s.marks, slip && { backgroundColor: c.sunken }]}>
        {marks.map((m, i) => <Hand key={i} mark={m} done={tapped.includes(i)} onPress={() => tap(i)} />)}
      </View>
      <View style={[s.ask, { borderTopColor: c.line }]} accessibilityLiveRegion="polite">
        {ask ? (
          <>
            <View style={[s.track, { backgroundColor: c.line }]}><View style={[s.bar, { backgroundColor: c.mark, width: `${left * 100}%` }]} /></View>
            <Type variant={ask.kind === 'minns' ? 'title' : 'heading'} style={s.text}>{ask.text}</Type>
            {ask.kind !== 'minns' && <View style={s.options}>{ask.options.map((o) => <View key={o} style={s.fill}><Button quiet wide label={o} onPress={() => answer(o)} /></View>)}</View>}
          </>
        ) : (
          <Type color="muted" style={s.text}>Fortsätt med visarna.</Type>
        )}
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  lead: { marginTop: 18 },
  source: { marginTop: 28 },
  fill: { flex: 1 },
  fact: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1 },
  count: { marginRight: 10 },
  marks: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14, marginTop: 14, paddingVertical: 10, borderRadius: 14 },
  hand: { width: '31%', alignItems: 'center', paddingVertical: 8 },
  pressed: { opacity: 0.5 },
  ask: { flex: 1, marginTop: 18, paddingTop: 16, paddingBottom: 28, borderTopWidth: 1, justifyContent: 'flex-end' },
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  bar: { height: 4 },
  text: { marginTop: 16 },
  options: { flexDirection: 'row', gap: 10, marginTop: 18 },
});
