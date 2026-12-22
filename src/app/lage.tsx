import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, View } from 'react-native';
import { DRILL, drillKey, DRILLS, mixed, type Drill, type Line } from '../drills/drills';
import { learn } from '../store/state';
import { snapshot, update } from '../store/store';
import { Button } from '../ui/controls';
import { Icon } from '../ui/Icon';
import { Screen } from '../ui/Screen';
import { SourceNote } from '../ui/SourceNote';
import { useColors } from '../ui/theme';
import { Type } from '../ui/Type';

export default function Situation() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const drill = DRILL[id] ?? DRILLS[0]!;
  return <Run key={drill.id} drill={drill} />;
}

const Said = ({ line }: { line: Line }) =>
  line.who ? (
    <View accessible style={s.said}>
      <Type variant="small" color="mark">{line.who}</Type>
      <Type variant="heading">”{line.text}”</Type>
    </View>
  ) : <Type variant="option" style={s.told}>{line.text}</Type>;

function Run({ drill }: { drill: Drill }) {
  const c = useColors();
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [misses, setMisses] = useState(0);
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 9999) + 1);
  const step = drill.steps[at];

  if (!step) {
    const following = DRILLS.find((d) => d.topic === drill.topic && d.id !== drill.id && !snapshot().known[drillKey(d.id)]);
    const again = () => {
      setAt(0);
      setMisses(0);
      setPicked(null);
      setSeed(seed + 7);
    };
    return (
      <Screen
        leading="close"
        footer={<View style={s.pair}><Button tall quiet={!!following} wide label="Igen" onPress={again} />{following && <Button tall wide label="Nästa situation" onPress={() => router.setParams({ id: following.id })} />}</View>}
      >
        <Type variant="display" style={s.top}>{misses ? `${drill.steps.length - misses} av ${drill.steps.length} rätt` : 'Du klarade det'}</Type>
        <Type variant="option">{drill.end}</Type>
        {misses > 0 && <Type style={s.why}>Kör den igen, så sitter den. Situationen räknas som klarad när allt är rätt.</Type>}
        <View style={s.source}><SourceNote source={drill.source} /></View>
      </Screen>
    );
  }

  const options = mixed(step.options, seed + at);
  const shown = picked !== null;
  const choose = (i: number) => {
    if (shown) return;
    const o = options[i]!;
    setPicked(i);
    if (!o.right) setMisses(misses + 1);
    AccessibilityInfo.announceForAccessibility(`${o.right ? 'Rätt' : 'Fel'}. ${o.why}`);
  };
  const next = () => {
    if (at + 1 === drill.steps.length) update((x) => learn(x, drillKey(drill.id), misses === 0));
    setPicked(null);
    setAt(at + 1);
  };
  return (
    <Screen
      leading="close"
      trailing={<Type variant="value" style={s.count}>{at + 1} av {drill.steps.length}</Type>}
      footer={<View style={!shown && s.hidden} importantForAccessibility={shown ? 'auto' : 'no-hide-descendants'}><Button tall disabled={!shown} label={at + 1 === drill.steps.length ? 'Se hur det gick' : 'Fortsätt'} onPress={next} /></View>}
    >
      {at === 0 && <Type variant="title" style={s.top}>{drill.title}</Type>}
      {at === 0 && <Type style={s.told}>{drill.text}</Type>}
      {step.lines.map((l, i) => <Said key={i} line={l} />)}
      <Type variant="title" style={s.ask}>{step.ask}</Type>
      <View style={[s.list, { borderTopColor: c.line }]}>
        {options.map((o, i) => {
          const wrong = shown && i === picked && !o.right;
          const lit = shown && (o.right || wrong);
          return (
            <Pressable
              key={o.text}
              accessibilityRole="button"
              accessibilityLabel={`${o.text}${shown && o.right ? ', rätt svar' : wrong ? ', ditt svar, fel' : ''}`}
              disabled={shown}
              onPress={() => choose(i)}
              style={({ pressed }) => [s.option, { borderColor: c.line, backgroundColor: pressed ? c.sunken : 'transparent', opacity: shown && !lit ? 0.45 : 1 }]}
            >
              <View style={s.line}>
                <Type variant="option" bold={shown && !!o.right} color={wrong ? 'mark' : 'ink'} style={s.fill}>{o.text}</Type>
                {shown && o.right && <Icon name="done" size={26} />}
              </View>
              {lit && <Type style={s.because}>{o.why}</Type>}
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}
const s = StyleSheet.create({
  fill: { flex: 1 },
  pair: { flexDirection: 'row', gap: 10 },
  hidden: { opacity: 0 },
  count: { marginRight: 10 },
  top: { marginTop: 8, marginBottom: 8 },
  told: { marginBottom: 12 },
  said: { marginBottom: 14, gap: 2 },
  ask: { marginTop: 8, marginBottom: 14, fontSize: 26, lineHeight: 33 },
  list: { borderTopWidth: 1 },
  option: { minHeight: 64, paddingVertical: 14, justifyContent: 'center', borderBottomWidth: 1 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  because: { marginTop: 6 },
  why: { marginTop: 14 },
  source: { marginTop: 26 },
});
