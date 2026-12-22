import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CHECKLIST, type Checklist } from '../../../../forms/forms';
import { Button } from '../../../../ui/controls';
import { Screen } from '../../../../ui/Screen';
import { SourceNote } from '../../../../ui/SourceNote';
import { TickRow } from '../../../../ui/TickRow';
import { Type } from '../../../../ui/Type';

/** Ticks last as long as the page is open, because the list is used again from the top each time. */
export default function List() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const list = CHECKLIST[id] ?? CHECKLIST.vb!;
  return <Page key={list.id} list={list} />;
}
function Page({ list }: { list: Checklist }) {
  const [on, setOn] = useState<string[]>([]);
  const total = list.groups.reduce((n, g) => n + g.items.length, 0);
  const toggle = (k: string) => setOn(on.includes(k) ? on.filter((x) => x !== k) : [...on, k]);
  return (
    <Screen leading="back" title={list.name} footer={on.length ? <Button tall quiet label="Börja om" onPress={() => setOn([])} /> : undefined}>
      <Type variant="option">{on.length ? `${on.length} av ${total}` : `${list.text}.`}</Type>
      {list.groups.map((g, n) => (
        <View key={n} style={s.group}>
          {g.title && <Type variant="heading">{g.title}</Type>}
          {g.items.map(([text, note], i) => <TickRow key={i} on={on.includes(`${n}.${i}`)} text={text} note={note} onPress={() => toggle(`${n}.${i}`)} />)}
        </View>
      ))}
      <View style={s.group}><SourceNote source={list.source} /></View>
    </Screen>
  );
}
const s = StyleSheet.create({ group: { marginTop: 24 } });
