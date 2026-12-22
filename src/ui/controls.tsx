import * as Clipboard from 'expo-clipboard';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { Icon, type IconName } from './Icon';
import { FONT, useColors } from './theme';
import { Type, type Variant } from './Type';

/** A quiet choice between a few views: the chosen word is underlined in the ground's own ink. */
export function Choice<T extends string>({ options, value, onChange, label }: {
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  label: string;
}) {
  const c = useColors();
  return (
    <View style={[s.choice, { borderBottomColor: c.line }]} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable
            key={o.id}
            onPress={() => onChange(o.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            style={[s.choiceItem, { borderBottomColor: on ? c.ink : 'transparent' }]}
          >
            <Type variant="value" color={on ? 'ink' : 'muted'} maxFontSizeMultiplier={1.3}>{o.label}</Type>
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
      <View style={[s.field, { borderColor: error ? c.mark : c.ink }]}>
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
        <Type variant="small" color="mark" accessibilityLiveRegion="polite" style={s.error}>{error}</Type>
      ) : null}
    </View>
  );
}

export function Button({ label, icon, onPress, disabled, quiet, wide, tall }: {
  label: string;
  icon?: IconName;
  onPress: () => void;
  disabled?: boolean;
  quiet?: boolean;
  wide?: boolean;
  tall?: boolean;
}) {
  const c = useColors();
  const [bg, fg] = quiet ? ['transparent', c.ink] : [c.button, c.onButton];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [s.button, tall && s.tall, wide && s.fill, quiet && { borderWidth: 1.5, borderColor: c.ink }, { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.82 : 1 }]}
    >
      {icon && <Icon name={icon} size={18} color={fg} />}
      <Type variant="value" color={fg} maxFontSizeMultiplier={1.3} style={s.label}>{label}</Type>
    </Pressable>
  );
}

/** A large value with minus and plus. Hold to go faster. */
export function Stepper({ label, value, onStep, variant = 'number' }: {
  label: string;
  value: string;
  onStep: (direction: 1 | -1, fast: boolean) => void;
  variant?: Variant;
}) {
  const c = useColors();
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const step = useRef(onStep);
  step.current = onStep;
  const stop = () => clearInterval(timer.current);
  useEffect(() => stop, []);
  const hold = (d: 1 | -1) => () => {
    let n = 0;
    timer.current = setInterval(() => step.current(d, ++n > 12), 90);
  };
  return (
    <View
      style={s.stepper}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: value }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => onStep(e.nativeEvent.actionName === 'increment' ? 1 : -1, false)}
    >
      <View style={s.fill}>
        <Type variant="small" color="muted">{label}</Type>
        <Type variant={variant} numberOfLines={1} adjustsFontSizeToFit>{value}</Type>
      </View>
      {([-1, 1] as const).map((d) => (
        <Pressable
          key={d}
          onPress={() => onStep(d, false)}
          onLongPress={hold(d)}
          onPressOut={stop}
          delayLongPress={350}
          style={({ pressed }) => [s.round, { borderColor: c.ink, backgroundColor: pressed ? c.sunken : 'transparent' }]}
        >
          <Icon name={d > 0 ? 'plus' : 'minus'} size={22} />
        </Pressable>
      ))}
    </View>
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
  choice: { flexDirection: 'row', gap: 24, borderBottomWidth: 1 },
  choiceItem: { minHeight: 46, justifyContent: 'center', borderBottomWidth: 2, marginBottom: -1 },
  field: { borderWidth: 1.5, borderRadius: 16, paddingLeft: 16, paddingTop: 10, flexDirection: 'row', alignItems: 'center' },
  input: { fontFamily: FONT.semibold, fontSize: 21, paddingVertical: 6, paddingHorizontal: 0, marginBottom: 4, minHeight: 40 },
  hit: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  error: { marginTop: 8, marginHorizontal: 2 },
  button: { minHeight: 52, borderRadius: 32, paddingHorizontal: 24, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  label: { flexShrink: 1, textAlign: 'center' },
  tall: { minHeight: 58 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  round: { width: 56, height: 56, borderRadius: 28, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  row: { minHeight: 60, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1 },
});
