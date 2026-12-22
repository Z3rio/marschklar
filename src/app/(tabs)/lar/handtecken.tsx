import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { ROUND } from '../../../quiz/quiz';
import { HAND_GROUPS, HAND_SIGNS, HAND_SOURCE } from '../../../signs/hand';
import { HandSignView } from '../../../signs/HandSign';
import { useStore } from '../../../store/store';
import { Button } from '../../../ui/controls';
import { Icon } from '../../../ui/Icon';
import { Screen } from '../../../ui/Screen';
import { Section } from '../../../ui/Section';
import { SourceNote } from '../../../ui/SourceNote';
import { GUTTER } from '../../../ui/theme';
import { Type } from '../../../ui/Type';

export default function HandSigns() {
  const { known } = useStore();
  const { width, fontScale } = useWindowDimensions();
  const columns = fontScale > 1.3 ? 2 : 3;
  const cell = Math.floor((width - GUTTER * 2 - (columns - 1) * 10) / columns);
  return (
    <Screen leading="back" title="Handtecken" footer={<Button tall label={`Öva, ${ROUND} frågor`} onPress={() => router.push({ pathname: '/quiz', params: { deck: 'tecken' } })} />}>
      <Type variant="option">Tryck på ett tecken för att se det i rörelse.</Type>
      {HAND_GROUPS.map((g) => (
        <Section key={g} title={g}>
          <View style={s.grid}>
            {HAND_SIGNS.filter((x) => x.group === g).map((x) => (
              <Pressable key={x.id} accessibilityRole="button" accessibilityLabel={`${x.name}. ${x.how}`} onPress={() => router.push(`/tecken?id=${x.id}` as Href)} style={({ pressed }) => [{ width: cell }, pressed && s.pressed]}>
                <HandSignView id={x.id} size={cell} />
                <View style={s.name}>
                  <Type variant="small" style={s.fill}>{x.name}</Type>
                  {(known[`tecken:${x.id}`] ?? 0) >= 2 && <Icon name="done" size={16} />}
                </View>
              </Pressable>
            ))}
          </View>
        </Section>
      ))}
      <View style={s.end}>
        <Type variant="small" color="muted">Boken visar också några tecken som görs med vapnet, till exempel för fienden synlig och behov av ammunition. Dem har vi inte ritat. Boken är från 2001 och ditt förband kan ha egna tecken.</Type>
        <SourceNote source={HAND_SOURCE} />
      </View>
    </Screen>
  );
}
const s = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: 18, marginTop: 12 },
  name: { flexDirection: 'row', gap: 4, alignItems: 'flex-start', paddingTop: 4 },
  fill: { flex: 1 },
  pressed: { opacity: 0.5 },
  end: { marginTop: 32, gap: 12 },
});
