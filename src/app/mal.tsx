import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { update, useStore } from '../store/store';
import type { Days } from '../train/programme';
import { GOALS } from '../train/tests';
import { Button, Choice } from '../ui/controls';
import { Icon } from '../ui/Icon';
import { Screen } from '../ui/Screen';
import { GUTTER, useTone } from '../ui/theme';
import { Type } from '../ui/Type';

const DAYS = [3, 4, 5].map((n) => ({ id: String(n), label: `${n} pass` }));

export default function PickGoal() {
  const state = useStore();
  const c = useTone('aker');
  const goal = state.goal ?? 'monstring';
  return (
    <Screen tone="aker" leading="close" title="Vad siktar du mot?" footer={<Button tall label="Klar" onPress={() => router.back()} />}>
      <View accessibilityRole="radiogroup" style={[s.list, { borderTopColor: c.ink }]}>
        {Object.values(GOALS).map((g) => {
          const on = g.id === goal;
          return (
            <Pressable
              key={g.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => update((x) => ({ ...x, goal: g.id }))}
              style={[s.goal, { borderBottomColor: c.ink, backgroundColor: on ? c.ink : 'transparent' }]}
            >
              <View style={s.fill}>
                <Type variant="title" color={on ? c.paper : 'ink'}>{g.name}</Type>
                <Type color={on ? c.paper : 'ink'}>{g.about}</Type>
              </View>
              {on && <Icon name="check" size={30} color={c.paper} />}
            </Pressable>
          );
        })}
      </View>
      <Type variant="heading" style={s.days}>Hur ofta i veckan?</Type>
      <Choice label="Pass i veckan" options={DAYS} value={String(state.days)} onChange={(d) => update((x) => ({ ...x, days: Number(d) as Days }))} />
    </Screen>
  );
}
const s = StyleSheet.create({
  fill: { flex: 1 },
  list: { marginHorizontal: -GUTTER, borderTopWidth: 2, marginTop: 6 },
  goal: { paddingHorizontal: GUTTER, paddingTop: 8, paddingBottom: 14, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 2 },
  days: { marginTop: 30 },
});
