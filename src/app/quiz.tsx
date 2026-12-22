import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { daily, DECKS, mixedRound, round, type DeckId, type Prompt, type Question } from '../quiz/quiz';
import { Insignia, Sewn } from '../ranks/Insignia';
import { AlarmPattern } from '../signal/AlarmPattern';
import { ALARMS } from '../signal/alarms';
import { useMorsePlayer } from '../signal/useMorsePlayer';
import { RULE } from '../memory/rules';
import { HandSignView } from '../signs/HandSign';
import { MapSignView, SizeMark, SymbolView } from '../signs/SymbolView';
import { learn } from '../store/state';
import { snapshot, update } from '../store/store';
import { Button } from '../ui/controls';
import { isoDate } from '../ui/format';
import { FigureView } from '../ui/FigureView';
import { Icon } from '../ui/Icon';
import { MorseSign } from '../ui/MorseSign';
import { Screen } from '../ui/Screen';
import { GUTTER, useTone } from '../ui/theme';
import { Type } from '../ui/Type';

type Deal = DeckId | 'dagens' | 'blandat';

export default function Quiz() {
  const { deck: param } = useLocalSearchParams<{ deck: string }>();
  const deck = (param === 'dagens' || param === 'blandat' || param in DECKS ? param : 'sv') as Deal;
  return <Round key={deck} deck={deck} />;
}

function Round({ deck }: { deck: Deal }) {
  const c = useTone('papper');
  const deal = () => (deck === 'dagens' ? daily(snapshot().known) : deck === 'blandat' ? mixedRound(snapshot().known) : round(deck, snapshot().known));
  const [questions, setQuestions] = useState(deal);
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [missed, setMissed] = useState<Question[]>([]);
  const morse = useMorsePlayer();
  const enter = useEntrance(at);
  const q = questions[at];

  const answer = (i: number) => {
    if (picked !== null || !q) return;
    setPicked(i);
    const right = i === q.answer;
    AccessibilityInfo.announceForAccessibility(right ? 'Rätt' : `Fel. Rätt svar är ${q.options[q.answer]!.text}`);
    if (!right) setMissed((m) => [...m, q]);
    if (q.key) update((s) => learn(s, q.key!, right));
  };
  const next = () => {
    if (deck === 'dagens' && at + 1 === questions.length) update((s) => ({ ...s, daily: isoDate(new Date()) }));
    morse.stop();
    setPicked(null);
    setAt(at + 1);
  };
  const again = () => {
    setQuestions(deal());
    setMissed([]);
    setAt(0);
  };

  if (!q) {
    const right = questions.length - missed.length;
    return (
      <Screen
        leading="close"
        footer={
          <View style={s.pair}>
            <Button tall wide label="En runda till" onPress={again} />
          </View>
        }
      >
        <Type variant="giant" numberOfLines={1} adjustsFontSizeToFit accessibilityLabel={`${right} av ${questions.length} rätt`} style={s.score}>{right}</Type>
        <Type variant="title">{right === questions.length ? 'Alla rätt' : `av ${questions.length} rätt`}</Type>
        {missed.length > 0 && (
          <View style={s.missed}>
            <Type variant="heading">Att öva mer på</Type>
            {missed.map((m, i) => (
              <View key={i} accessible style={[s.miss, { borderBottomColor: c.line }]}>
                <View style={s.missPrompt}><Small prompt={m.prompt} /></View>
                {m.options[m.answer]!.figure ? <FigureView figure={m.options[m.answer]!.figure!} size={44} /> : <Type variant="option">{m.options[m.answer]!.text}</Type>}
              </View>
            ))}
          </View>
        )}
      </Screen>
    );
  }

  const shown = picked !== null;
  const figures = q.options.some((o) => o.figure);
  return (
    <Screen
      leading="close"
      trailing={<Type variant="value" style={s.count}>{at + 1} av {questions.length}</Type>}
      footer={<View style={!shown && s.hidden} importantForAccessibility={shown ? 'auto' : 'no-hide-descendants'}><Button tall label={at + 1 === questions.length ? 'Se resultatet' : 'Nästa fråga'} disabled={!shown} onPress={next} /></View>}
    >
      <Animated.View style={[s.prompt, enter]}>
        <Big prompt={q.prompt} />
      </Animated.View>
      {q.prompt.kind === 'morse' && (
        <View style={s.listen}>
          <Button quiet icon={morse.playing ? 'stop' : 'soundOn'} label={morse.playing ? 'Stoppa' : 'Lyssna'} onPress={() => (morse.playing ? morse.stop() : morse.play((q.prompt as { code: string }).code, 12))} />
        </View>
      )}
      <Type variant="option" style={s.ask}>{q.ask}</Type>
      <View style={figures ? [s.grid, { borderColor: c.line }] : [s.list, { borderTopColor: c.line }]}>
        {q.options.map((o, i) => {
          const right = shown && i === q.answer;
          const wrong = shown && i === picked && !right;
          return (
            <Pressable
              key={i}
              onPress={() => answer(i)}
              disabled={shown}
              accessibilityRole="button"
              accessibilityLabel={`${o.text}${right ? ', rätt svar' : wrong ? ', ditt svar, fel' : ''}`}
              style={({ pressed }) => [
                figures ? s.figure : s.option,
                { borderColor: c.line, backgroundColor: pressed ? c.sunken : 'transparent', opacity: shown && !right && !wrong ? 0.45 : 1 },
              ]}
            >
              {o.figure ? (
                <>
                  <FigureView figure={o.figure} size={74} />
                  {(right || wrong) && <View style={s.badge}><Icon name={right ? 'done' : 'clear'} size={30} color={c.mark} /></View>}
                </>
              ) : (
                <>
                  <Type variant={right ? 'heading' : 'option'} color={wrong ? 'mark' : 'ink'}>{o.text}</Type>
                  {right && <Icon name="done" size={28} />}
                  {wrong && <Type variant="small" style={s.note}>{o.note ? `Ditt svar. ${o.note}` : 'Ditt svar'}</Type>}
                </>
              )}
            </Pressable>
          );
        })}
      </View>
      {shown && q.why && <Type style={s.why}>{q.why}</Type>}
    </Screen>
  );
}

function Big({ prompt }: { prompt: Prompt }) {
  const { width } = useWindowDimensions();
  const c = useTone('natt');
  if (prompt.kind === 'glyph') return <Type variant="giant" style={s.glyph}>{prompt.text}</Type>;
  if (prompt.kind === 'morse') return <View style={s.sign}><MorseSign code={prompt.code} size={24} color={c.mark} /></View>;
  if (prompt.kind === 'rank') return <View style={s.cloth}><Sewn ids={[prompt.id]} width={width} height={300} size={168} /></View>;
  if (prompt.kind === 'series') return <Type variant="display" style={s.series}>{prompt.numbers.join('  ')}  ?</Type>;
  if (prompt.kind === 'hand') return <View style={s.centre}><HandSignView id={prompt.id} size={Math.min(width - GUTTER * 2, 320)} playing /></View>;
  if (prompt.kind === 'symbol') return <View style={s.centre}><SymbolView symbol={prompt.symbol} size={190} /></View>;
  if (prompt.kind === 'map') return <View style={s.centre}><MapSignView id={prompt.id} size={250} /></View>;
  if (prompt.kind === 'mark') return <View style={s.centre}><SizeMark mark={prompt.mark} size={170} /></View>;
  if (prompt.kind === 'alarm') return <Listening id={prompt.id} />;
  if (prompt.kind === 'rule') return <Letters id={prompt.id} at={prompt.at} />;
  if (prompt.kind === 'text') return <Type variant="title" style={s.series}>{prompt.text}</Type>;
  return <View style={s.figures}>{prompt.figures.map((f, i) => <FigureView key={i} figure={f} size={92} />)}</View>;
}
function Small({ prompt }: { prompt: Prompt }) {
  if (prompt.kind === 'glyph') return <Type variant="heading">{prompt.text}</Type>;
  if (prompt.kind === 'morse') return <MorseSign code={prompt.code} />;
  if (prompt.kind === 'rank') return <Insignia id={prompt.id} width={30} />;
  if (prompt.kind === 'series') return <Type variant="value">{prompt.numbers.join(', ')}</Type>;
  if (prompt.kind === 'hand') return <HandSignView id={prompt.id} size={84} />;
  if (prompt.kind === 'symbol') return <SymbolView symbol={prompt.symbol} size={52} />;
  if (prompt.kind === 'map') return <MapSignView id={prompt.id} size={72} />;
  if (prompt.kind === 'mark') return <SizeMark mark={prompt.mark} size={46} />;
  if (prompt.kind === 'alarm') return <View style={s.smallAlarm}><AlarmPattern pulses={ALARMS.find((a) => a.id === prompt.id)!.pulses} height={18} /></View>;
  if (prompt.kind === 'rule') return <Type variant="value">{RULE[prompt.id]!.name}, {RULE[prompt.id]!.items[prompt.at]![0]}</Type>;
  if (prompt.kind === 'text') return <Type variant="small" style={s.smallText}>{prompt.text}</Type>;
  return <View style={s.figuresSmall}>{prompt.figures.map((f, i) => <FigureView key={i} figure={f} size={30} />)}</View>;
}

/** The rhythm to look at and to play, so it also works with the sound off. */
function Listening({ id }: { id: string }) {
  const sound = useMorsePlayer();
  const { pulses } = ALARMS.find((a) => a.id === id)!;
  return (
    <View style={s.alarm}>
      <AlarmPattern pulses={pulses} part={sound.part} height={70} />
      <View style={s.listen}><Button quiet icon={sound.playing ? 'stop' : 'soundOn'} label={sound.playing ? 'Stoppa' : 'Lyssna'} onPress={() => (sound.playing ? sound.stop() : sound.playPulses(pulses, 8000))} /></View>
    </View>
  );
}
/** The rule's letters in a row, with the one that is asked for in rust. */
function Letters({ id, at }: { id: string; at: number }) {
  const rule = RULE[id]!;
  return (
    <View accessible accessibilityLabel={`${rule.name}. Del ${at + 1}, ${rule.items[at]![0]}`}>
      <Type color="muted">{rule.name}</Type>
      <View style={s.letters}>
        {rule.items.map(([m], i) => <Type key={i} variant={i === at ? 'number' : 'title'} color={i === at ? 'mark' : 'muted'} maxFontSizeMultiplier={1}>{m}</Type>)}
      </View>
    </View>
  );
}

/** Each new question slides in from the right, the way the next card is dealt. */
function useEntrance(key: number) {
  const t = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce || !live) return;
      t.setValue(0);
      Animated.timing(t, { toValue: 1, duration: 340, easing: Easing.out(Easing.exp), useNativeDriver: true }).start();
    });
    return () => {
      live = false;
    };
  }, [key, t]);
  return { transform: [{ translateX: t.interpolate({ inputRange: [0, 1], outputRange: [90, 0] }) }] };
}

const s = StyleSheet.create({
  pair: { flexDirection: 'row' },
  hidden: { opacity: 0 },
  count: { marginRight: 10 },
  score: { marginTop: 0 },
  missed: { marginTop: 34 },
  miss: { minHeight: 58, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1 },
  missPrompt: { width: 150 },
  prompt: { minHeight: 200, justifyContent: 'center' },
  glyph: { marginVertical: 0 },
  sign: { height: 170, justifyContent: 'center' },
  series: { marginVertical: 40 },
  figures: { flexDirection: 'row', gap: 20, marginVertical: 30 },
  figuresSmall: { flexDirection: 'row', gap: 6 },
  centre: { alignItems: 'center' },
  alarm: { gap: 18 },
  smallAlarm: { width: 130 },
  smallText: { paddingRight: 14 },
  letters: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 12 },
  listen: { alignItems: 'flex-start', marginBottom: 14 },
  cloth: { marginHorizontal: -GUTTER },
  ask: { marginTop: 18, marginBottom: 14 },
  list: { borderTopWidth: 1 },
  option: { minHeight: 62, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderBottomWidth: 1 },
  note: { flexShrink: 1, textAlign: 'right' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', borderTopWidth: 1, borderLeftWidth: 1 },
  figure: { width: '50%', height: 108, alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderBottomWidth: 1 },
  badge: { position: 'absolute', right: 8, top: 8 },
  why: { marginTop: 14 },
});
