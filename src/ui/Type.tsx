import { Text, type TextProps, type TextStyle } from 'react-native';
import { FONT, useColors, type Colors } from './theme';

/** Tall, narrow lettering in the manner of map titles. */
const poster = (fontSize: number): TextStyle => ({ fontFamily: FONT.condensed, fontSize, lineHeight: Math.round(fontSize * 1.02), includeFontPadding: false });
const STYLES = {
  giant: poster(300),
  number: poster(108),
  display: poster(68),
  title: poster(54),
  heading: poster(34),
  option: { fontFamily: FONT.semibold, fontSize: 21, lineHeight: 27 },
  value: { fontFamily: FONT.bold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: FONT.regular, fontSize: 17, lineHeight: 24 },
  small: { fontFamily: FONT.regular, fontSize: 15, lineHeight: 20 },
} satisfies Record<string, TextStyle>;
export type Variant = keyof typeof STYLES;
const SCALE: Partial<Record<Variant, number>> = { giant: 1, number: 1.1, display: 1.3, title: 1.4, option: 1.5 };
type Ink = Exclude<keyof Colors, 'light'>;

export function Type({ variant = 'body', color = 'ink', bold, style, ...rest }: TextProps & {
  variant?: Variant;
  color?: Ink | (string & {});
  bold?: boolean;
}) {
  const colors = useColors();
  const resolved = color in colors ? (colors[color as Ink] as string) : color;
  return (
    <Text
      accessibilityRole={variant === 'display' || variant === 'title' || variant === 'heading' ? 'header' : undefined}
      maxFontSizeMultiplier={SCALE[variant]}
      {...rest}
      style={[STYLES[variant], { color: resolved }, bold && { fontFamily: FONT.bold }, style]}
    />
  );
}
