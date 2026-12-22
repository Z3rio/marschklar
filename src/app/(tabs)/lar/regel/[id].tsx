import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { FORMS } from '../../../../forms/forms';
import { RULE } from '../../../../memory/rules';
import { Button, Row } from '../../../../ui/controls';
import { Icon } from '../../../../ui/Icon';
import { Screen } from '../../../../ui/Screen';
import { SourceNote } from '../../../../ui/SourceNote';
import { useColors } from '../../../../ui/theme';
import { Type } from '../../../../ui/Type';

/** A rule to read, then to cover up and say from memory. */
export default function RulePage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const rule = RULE[id] ?? RULE['7s']!;
  const c = useColors();
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState<number[]>([]);
  const form = FORMS.find((f) => f.rule === rule.id);
  return (
    <Screen
      leading="back"
      title={rule.name}
      footer={<View style={s.pair}><Button tall quiet wide label={hidden ? 'Visa allt' : 'Täck över'} onPress={() => { setHidden(!hidden); setOpen([]); }} /><Button tall wide label="Sätt i ordning" onPress={() => router.push(`/ordna?id=${rule.id}` as Href)} /></View>}
    >
      <Type variant="option" style={s.use}>{rule.use}.{hidden ? ' Säg orden, tryck och kontrollera.' : ''}</Type>
      {rule.items.map(([mark, word, text], i) => {
        const shut = hidden && !open.includes(i);
        return (
          <Pressable
            key={i}
            disabled={!shut}
            onPress={() => setOpen([...open, i])}
            accessible
            accessibilityRole={shut ? 'button' : undefined}
            accessibilityLabel={shut ? `${mark}. Dolt, tryck för att visa` : `${mark}. ${word}${text ? `. ${text}` : ''}`}
            style={[s.row, { borderBottomColor: c.line }]}
          >
            <Type variant="title" style={s.mark}>{mark}</Type>
            <View style={s.fill}>
              {shut ? <View style={[s.cover, { backgroundColor: c.line }]} /> : (
                <>
                  <Type variant="value">{word}</Type>
                  {text && <Type variant="small" color="muted">{text}</Type>}
                </>
              )}
            </View>
          </Pressable>
        );
      })}
      {rule.note && <Type variant="small" style={s.note}>{rule.note}</Type>}
      {form && (
        <View style={s.form}>
          <Row last onPress={() => router.push(`/verktyg/skriv/${form.id}` as Href, { withAnchor: true })} trailing={<Icon name="right" size={20} />}>
            <Type variant="value">Använd den</Type>
            <Type variant="small" color="muted">Fyll i och läs upp i rätt ordning</Type>
          </Row>
        </View>
      )}
      <View style={s.source}><SourceNote source={rule.source} /></View>
    </Screen>
  );
}
const s = StyleSheet.create({
  fill: { flex: 1 },
  pair: { flexDirection: 'row', gap: 10 },
  use: { marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 66, paddingVertical: 8, borderBottomWidth: 1 },
  mark: { width: 58 },
  cover: { height: 20, width: '62%', borderRadius: 4 },
  note: { marginTop: 16 },
  form: { marginTop: 14 },
  source: { marginTop: 18 },
});
