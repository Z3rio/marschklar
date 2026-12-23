import { Pressable, StyleSheet, View } from 'react-native';
import { Icon } from './Icon';
import { useColors } from './theme';
import { Type } from './Type';

/** One line of a checklist. */
export function TickRow({ on, text, note, choice, onPress }: { on: boolean; text: string; note?: string; /** Something chosen, not something finished. */ choice?: boolean; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={note ? `${text}. ${note}` : text} onPress={onPress} style={[s.row, { borderBottomColor: c.line }]}>
      {on ? <Icon name="done" size={28} /> : <View style={[s.ring, { borderColor: c.muted }]} />}
      <View style={s.fill}>
        <Type color={on && !choice ? 'muted' : 'ink'}>{text}</Type>
        {note && <Type variant="small" color="muted">{note}</Type>}
      </View>
    </Pressable>
  );
}
const s = StyleSheet.create({
  fill: { flex: 1 },
  row: { minHeight: 56, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', gap: 14, borderBottomWidth: 1 },
  ring: { width: 22, height: 22, margin: 3, borderRadius: 11, borderWidth: 1.5 },
});
