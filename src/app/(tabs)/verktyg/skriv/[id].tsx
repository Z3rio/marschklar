import { useKeepAwake } from 'expo-keep-awake';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { FORM, type Form } from '../../../../forms/forms';
import { Button } from '../../../../ui/controls';
import { Pick } from '../../../../ui/Pick';
import { Screen } from '../../../../ui/Screen';
import { SourceNote } from '../../../../ui/SourceNote';
import { FONT, useColors } from '../../../../ui/theme';
import { Type } from '../../../../ui/Type';
import { useBackGuard } from '../../../../ui/useBackGuard';

const clockNow = () => {
  const d = new Date();
  return [d.getHours(), d.getMinutes()].map((n) => String(n).padStart(2, '0')).join('');
};

/** Kept only while the page is open. Nothing written here is saved, copied or sent. */
export default function Write() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const form = FORM[id] ?? FORM['7s']!;
  return <Sheet key={form.id} form={form} />;
}
function Sheet({ form }: { form: Form }) {
  const c = useColors();
  const [values, setValues] = useState<string[]>(() => form.fields.map(() => ''));
  const [reading, setReading] = useState<number | null>(null);
  const filled = values.some((v) => v.trim());
  const set = (i: number, v: string) => setValues((all) => all.map((x, n) => (n === i ? v : x)));
  const leave = () => router.back();
  const ask = () => {
    if (reading !== null) return setReading(null);
    if (!filled) return leave();
    Alert.alert('Kasta det du har skrivit?', 'Det sparas ingenstans.', [{ text: 'Fortsätt skriva', style: 'cancel' }, { text: 'Kasta', style: 'destructive', onPress: leave }]);
  };
  useBackGuard(filled || reading !== null, ask);
  const options = <Stack.Screen options={{ gestureEnabled: !filled && reading === null }} />;
  if (reading !== null) {
    const lines = form.fields.map((f, i) => ({ label: f.label, text: values[i]!.trim() })).filter((x) => x.text);
    if (form.end) lines.push({ label: 'Avsluta', text: form.end });
    return <>{options}<Read lines={lines} at={Math.min(reading, lines.length - 1)} onMove={setReading} onLeave={() => setReading(null)} /></>;
  }
  return (
    <>
      {options}
      <Screen leading="back" onLeave={ask} title={form.name} footer={<Button tall disabled={!filled} label="Läs upp" onPress={() => setReading(0)} />}>
        <Type>{form.text}. Öva med påhittade uppgifter. Skriv aldrig riktiga lägen, namn eller förband här. Texten försvinner när du lämnar sidan.</Type>
        {form.fields.map((f, i) => (
          <View key={f.label} style={s.field}>
            <View style={s.head}>
              <Type variant="heading" style={s.fill}>{f.label}</Type>
              {f.now && <Pressable accessibilityRole="button" accessibilityLabel="Fyll i klockslaget nu" hitSlop={12} onPress={() => set(i, clockNow())}><Type variant="value" color="mark">Nu</Type></Pressable>}
            </View>
            {f.hint && <Type variant="small" color="muted">{f.hint}</Type>}
            {f.choices ? (
              <Pick label={f.label} options={f.choices.map((x) => ({ id: x, label: x }))} value={values[i]!} onChange={(v) => set(i, v === values[i] ? '' : v)} />
            ) : (
              <TextInput
                accessibilityLabel={f.label}
                value={values[i]}
                onChangeText={(v) => set(i, v)}
                multiline
                scrollEnabled={false}
                autoCorrect={false}
                autoComplete="off"
                importantForAutofill="no"
                selectionColor={c.mark}
                cursorColor={c.mark}
                style={[s.input, { color: c.ink, borderBottomColor: values[i] ? c.ink : c.line }]}
              />
            )}
          </View>
        ))}
        <View style={s.source}><SourceNote source={form.source} /></View>
      </Screen>
    </>
  );
}
/** One line at a time and large, so you can lift your eyes between them. */
function Read({ lines, at, onMove, onLeave }: { lines: { label: string; text: string }[]; at: number; onMove: (n: number) => void; onLeave: () => void }) {
  useKeepAwake();
  const last = at === lines.length - 1;
  return (
    <Screen
      tone="natt"
      leading="close"
      onLeave={onLeave}
      trailing={<Type variant="value" style={s.count}>{at + 1} av {lines.length}</Type>}
      footer={<View style={s.pair}><Button tall quiet wide label="Förra" disabled={!at} onPress={() => onMove(at - 1)} /><Button tall wide label={last ? 'Klar' : 'Nästa'} onPress={() => (last ? onLeave() : onMove(at + 1))} /></View>}
    >
      <View style={s.read} accessible accessibilityLiveRegion="polite">
        <Type variant="heading" color="mark">{lines[at]!.label}</Type>
        <Type variant="display">{lines[at]!.text}</Type>
        {!last && <Type color="muted" style={s.next}>Sedan: {lines[at + 1]!.label.toLowerCase()}</Type>}
      </View>
    </Screen>
  );
}
const s = StyleSheet.create({
  fill: { flex: 1 },
  field: { marginTop: 24 },
  head: { flexDirection: 'row', alignItems: 'center' },
  input: { fontFamily: FONT.medium, fontSize: 19, lineHeight: 26, minHeight: 48, paddingVertical: 10, paddingHorizontal: 0, borderBottomWidth: 1.5, textAlignVertical: 'top' },
  source: { marginTop: 28 },
  count: { marginRight: 10 },
  pair: { flexDirection: 'row', gap: 10 },
  read: { flex: 1, justifyContent: 'center', gap: 8, paddingBottom: 40 },
  next: { marginTop: 24 },
});
