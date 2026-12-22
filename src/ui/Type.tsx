import { Text, type TextProps, type TextStyle } from 'react-native';
import { FONT, useColors, type Colors } from './theme';

const STYLES = {
  display: { fontFamily: FONT.semibold, fontSize: 46, lineHeight: 50, letterSpacing: -1.4 },
  title: { fontFamily: FONT.semibold, fontSize: 34, lineHeight: 38, letterSpacing: -1 },
  heading: { fontFamily: FONT.semibold, fontSize: 24, lineHeight: 29, letterSpacing: -0.6 },
  value: { fontFamily: FONT.semibold, fontSize: 18, lineHeight: 24, letterSpacing: -0.1 },
  body: { fontFamily: FONT.regular, fontSize: 17, lineHeight: 24 },
  button: { fontFamily: FONT.semibold, fontSize: 18, lineHeight: 23 },
  small: { fontFamily: FONT.regular, fontSize: 15, lineHeight: 20 },
} satisfies Record<string, TextStyle>;

type Props = TextProps & { variant?: keyof typeof STYLES; color?: keyof Colors | (string & {}) };

export function Type({ variant = 'body', color = 'ink', style, ...rest }: Props) {
  const colors = useColors();
  const resolved = color in colors ? colors[color as keyof Colors] : color;
  const heading = variant === 'display' || variant === 'title' || variant === 'heading';
  return (
    <Text
      accessibilityRole={heading ? 'header' : undefined}
      maxFontSizeMultiplier={variant === 'display' ? 1.3 : variant === 'title' ? 1.5 : undefined}
      {...rest}
      style={[STYLES[variant], { color: resolved, fontVariant: ['tabular-nums'] }, style]}
    />
  );
}
