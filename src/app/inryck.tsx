import { Pressable, StyleSheet, View } from 'react-native';
import { toggleTick } from '../store/state';
import { update, useStore } from '../store/store';
import { DAY, INRYCK_SOURCES, LISTS } from '../train/inryck';
import { Icon } from '../ui/Icon';
import { Screen } from '../ui/Screen';
import { Section } from '../ui/Section';
import { SourceNote } from '../ui/SourceNote';
import { useColors } from '../ui/theme';
import { Type } from '../ui/Type';

export default function JoiningUp() {
  const { ticks } = useStore();
  const c = useColors();
  return (
    <Screen leading="back" title="Inför inryck">
      <Type variant="option">Uniform och kängor får du där. Det här tar du med själv, och gör innan.</Type>
      {LISTS.map((l) => (
        <Section key={l.title} title={l.title}>
          {l.items.map(([id, text, note]) => {
            const on = ticks.includes(id);
            return (
              <Pressable key={id} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={note ? `${text}. ${note}` : text} onPress={() => update((x) => toggleTick(x, id))} style={[s.row, { borderBottomColor: c.line }]}>
                {on ? <Icon name="done" size={28} /> : <View style={[s.ring, { borderColor: c.muted }]} />}
                <View style={s.fill}>
                  <Type color={on ? 'muted' : 'ink'}>{text}</Type>
                  {note && <Type variant="small" color="muted">{note}</Type>}
                </View>
              </Pressable>
            );
          })}
        </Section>
      ))}
      <Section title="En vanlig dag">
        {DAY.map(([time, what]) => (
          <View key={time} accessible style={[s.row, { borderBottomColor: c.line }]}>
            <Type variant="value" style={s.time}>{time}</Type>
            <Type style={s.fill}>{what}</Type>
          </View>
        ))}
      </Section>
      <View style={s.sources}>{INRYCK_SOURCES.map((x) => <SourceNote key={x.url} source={x} />)}</View>
    </Screen>
  );
}
const s = StyleSheet.create({
  fill: { flex: 1 },
  row: { minHeight: 56, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', gap: 14, borderBottomWidth: 1 },
  ring: { width: 22, height: 22, margin: 3, borderRadius: 11, borderWidth: 1.5 },
  time: { width: 68 },
  sources: { marginTop: 28, gap: 10 },
});
