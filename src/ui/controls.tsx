import * as Clipboard from 'expo-clipboard';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { Icon } from './Icon';
import { FONT, useColors } from './theme';
import { Type } from './Type';

export function Segmented<T extends string>({ options, value, onChange, label }: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  label: string;
}) {
  const c = useColors();
  return (
    <View style={[s.segments, { backgroundColor: c.sunken }]} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable
            key={o.id}
            onPress={() => onChange(o.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            style={[s.segment, on && { backgroundColor: c.spruce }]}
          >
            <Type variant="small" color={on ? 'onSpruce' : 'ink'} style={s.segmentText} maxFontSizeMultiplier={1.4}>
              {o.label}
            </Type>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Field({ label, error, value, onChangeText, ...rest }: TextInputProps & {
  label: string;
  error?: string | null;
  value: string;
  onChangeText: (text: string) => void;
}) {
  const c = useColors();
  return (
    <View>
      <View style={[s.field, { borderColor: error ? c.error : c.field }]}>
        <View style={s.fill}>
          <Type variant="small" color="muted">{label}</Type>
          <TextInput
            accessibilityLabel={label}
            autoCorrect={false}
            spellCheck={false}
            autoComplete="off"
            importantForAutofill="no"
            placeholderTextColor={c.muted}
            selectionColor={c.mark}
            cursorColor={c.mark}
            value={value}
            onChangeText={onChangeText}
            {...rest}
            style={[s.input, { color: c.ink }, rest.style]}
          />
        </View>
        {value !== '' && (
          <Pressable onPress={() => onChangeText('')} accessibilityRole="button" accessibilityLabel="Rensa" style={s.hit}>
            <Icon name="clear" color={c.muted} />
          </Pressable>
        )}
      </View>
      {error ? (
        <Type variant="small" color="error" accessibilityLiveRegion="polite" style={s.error}>{error}</Type>
      ) : null}
    </View>
  );
}

export function Button({ label, icon, onPress, disabled, tone = 'spruce' }: {
  label: string;
  icon?: 'play' | 'stop';
  onPress: () => void;
  disabled?: boolean;
  tone?: 'spruce' | 'white';
}) {
  const c = useColors();
  const [bg, fg] = tone === 'white' ? ['#ffffff', '#14241f'] : [c.spruce, c.onSpruce];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [s.button, { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.8 : 1 }]}
    >
      {icon && <Icon name={icon} size={18} color={fg} />}
      <Type variant="button" color={fg}>{label}</Type>
    </Pressable>
  );
}

/** A labelled result that can be copied. */
export function Result({ label, value, note, children }: {
  label: string;
  value: string | null;
  note?: string;
  /** Shown instead of the text value, which is still what gets copied. */
  children?: ReactNode;
}) {
  const c = useColors();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    await Clipboard.setStringAsync(value!);
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1500);
  };
  return (
    <Row
      onPress={value ? copy : undefined}
      accessibilityLabel={value ? `${label}: ${value}. ${copied ? 'Kopierat' : 'Kopiera'}` : `${label}: ${note}`}
      trailing={value ? <Icon name={copied ? 'check' : 'copy'} color={copied ? c.ink : c.muted} /> : null}
    >
      <Type variant="small" color="muted">{copied ? 'Kopierat' : label}</Type>
      {(value && children) || (
        <Type variant={value ? 'value' : 'body'} color={value ? 'ink' : 'muted'}>{value ?? note}</Type>
      )}
    </Row>
  );
}

export function Row({ children, trailing, onPress, last, accessibilityLabel, role = 'button' }: {
  children: ReactNode;
  trailing?: ReactNode;
  onPress?: () => void;
  last?: boolean;
  accessibilityLabel?: string;
  role?: 'button' | 'link';
}) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessible
      accessibilityRole={onPress ? role : undefined}
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [s.row, { borderBottomColor: last ? 'transparent' : c.line, opacity: pressed ? 0.55 : 1 }]}
    >
      <View style={s.fill}>{children}</View>
      {trailing}
    </Pressable>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  segments: { flexDirection: 'row', borderRadius: 14, padding: 3 },
  segment: { flex: 1, minHeight: 44, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  segmentText: { fontFamily: FONT.semibold, textAlign: 'center' },
  field: { borderWidth: 1.5, borderRadius: 14, paddingLeft: 14, paddingTop: 10, flexDirection: 'row', alignItems: 'center' },
  input: { fontFamily: FONT.semibold, fontSize: 23, letterSpacing: -0.3, paddingVertical: 6, paddingHorizontal: 0, marginBottom: 4, minHeight: 40 },
  hit: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  error: { marginTop: 8, marginHorizontal: 2 },
  button: { minHeight: 54, borderRadius: 27, paddingHorizontal: 26, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  row: { minHeight: 60, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1 },
});
