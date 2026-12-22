import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, View } from 'react-native';
import { RULE } from '../memory/rules';
import { shuffle } from '../quiz/logic';
import { learn } from '../store/state';
import { update } from '../store/store';
import { Button } from '../ui/controls';
import { Screen } from '../ui/Screen';
import { useColors } from '../ui/theme';
import { Type } from '../ui/Type';

/** The parts of a rule in a heap. Tap them in the order they are said. */
export default function Order() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const rule = RULE[id] ?? RULE['7s']!;
  const c = useColors();
  const deal = () => shuffle(rule.items.map((_, i) => i), Math.random);
  const [heap, setHeap] = useState(deal);
  const [placed, setPlaced] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const [misses, setMisses] = useState(0);
  const done = placed === rule.items.length;
  const tap = (i: number) => {
    // Two parts may share a word, and then either will do.
    if (rule.items[i]![1] !== rule.items[placed]![1]) {
      setWrong(i);
      setMisses(misses + 1);
      AccessibilityInfo.announceForAccessibility('Inte än');
      return;
    }
    setWrong(null);
    setHeap(heap.filter((x) => x !== i));
    setPlaced(placed + 1);
    if (placed + 1 === rule.items.length) update((x) => learn(x, `ordna:${rule.id}`, misses === 0));
  };
  const again = () => {
    setHeap(deal());
    setPlaced(0);
    setMisses(0);
    setWrong(null);
  };
  return (
    <Screen leading="close" title={rule.name} footer={done ? <Button tall label="En gång till" onPress={again} /> : undefined}>
      <Type variant="option">{done ? (misses ? `Klart, med ${misses} ${misses === 1 ? 'fel' : 'fel'} på vägen.` : 'Rätt ordning på första försöket.') : 'Tryck på delarna i den ordning de kommer.'}</Type>
      <View style={s.list}>
        {rule.items.map(([mark, word], i) => (
          <View key={i} accessible accessibilityLabel={i < placed ? `${mark}. ${word}` : `${mark}. Tom`} style={[s.row, { borderBottomColor: c.line }]}>
            <Type variant="heading" color={i < placed ? 'ink' : 'muted'} style={s.mark}>{mark}</Type>
            <Type variant="value">{i < placed ? word : ''}</Type>
          </View>
        ))}
      </View>
      <View style={s.heap}>
        {heap.map((i) => (
          <Pressable key={i} accessibilityRole="button" onPress={() => tap(i)} style={({ pressed }) => [s.part, { borderColor: wrong === i ? c.mark : c.ink, opacity: pressed ? 0.6 : 1 }]}>
            <Type variant="value" color={wrong === i ? 'mark' : 'ink'}>{rule.items[i]![1]}</Type>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}
const s = StyleSheet.create({
  list: { marginTop: 14 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 42, borderBottomWidth: 1 },
  mark: { width: 44 },
  heap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 24 },
  part: { minHeight: 48, paddingHorizontal: 16, justifyContent: 'center', borderWidth: 1.5, borderRadius: 24 },
});
