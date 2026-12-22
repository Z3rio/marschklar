import { router, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { Insignia } from '../../ranks/Insignia';
import { search } from '../../search/search';
import { Field } from '../../ui/controls';
import { MorseSign } from '../../ui/MorseSign';
import { TabPage } from '../../ui/TabPage';
import { GUTTER, useColors } from '../../ui/theme';
import { Type } from '../../ui/Type';

const TRY = [
  ['R', 'en bokstav'],
  ['kapten', 'en grad'],
  ['34V CL 33035 80767', 'en position'],
  ['... --- ...', 'morse'],
  ['47°', 'en bäring'],
] as const;

export default function Search() {
  const c = useColors();
  const [text, setText] = useState('');
  const hits = useMemo(() => search(text), [text]);
  return (
    <TabPage title="Sök">
      <View style={s.page}>
        <Field label="Ord, bokstav, position eller morse" value={text} onChangeText={setText} returnKeyType="search" autoCapitalize="none" />
        {!text.trim() && (
          <View style={s.list}>
            <Type variant="heading">Prova</Type>
            {TRY.map(([q, what]) => (
              <Pressable key={q} accessibilityRole="button" onPress={() => setText(q)} style={[s.row, { borderBottomColor: c.line }]}>
                <Type variant="option" color="mark" style={s.fill}>{q}</Type>
                <Type color="muted">{what}</Type>
              </Pressable>
            ))}
          </View>
        )}
        {!!text.trim() && !hits.length && <Type style={s.list}>Inget hittades. Prova ett kortare ord.</Type>}
        <View style={s.list}>
          {hits.map((h) => (
            <Pressable
              key={h.id}
              accessibilityRole="button"
              onPress={() => {
                Keyboard.dismiss();
                router.push(h.href as Href, { withAnchor: true });
              }}
              style={({ pressed }) => [s.row, { borderBottomColor: c.line, opacity: pressed ? 0.5 : 1 }]}
            >
              {h.mark && (
                <View style={s.mark}>
                  {'glyph' in h.mark && <Type variant="title">{h.mark.glyph}</Type>}
                  {'rank' in h.mark && <Insignia id={h.mark.rank} width={34} />}
                  {'morse' in h.mark && <MorseSign code={h.mark.morse} size={7} />}
                </View>
              )}
              <View style={s.fill}>
                <Type variant="heading">{h.title}</Type>
                <Type variant="small" color="muted">{h.text}</Type>
              </View>
            </Pressable>
          ))}
        </View>
      </View>
    </TabPage>
  );
}
const s = StyleSheet.create({
  page: { padding: GUTTER },
  list: { marginTop: 22 },
  row: { minHeight: 58, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1 },
  mark: { width: 84 },
  fill: { flex: 1 },
});
