import { Children } from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';
import { FONT, useColors, type Colors } from './theme';

const tight = (fontSize: number, leading = 1.1): TextStyle => ({ fontFamily: FONT.semibold, fontSize, lineHeight: Math.round(fontSize * leading), letterSpacing: -0.025 * fontSize });
const STYLES = {
  giant: tight(150, 1.24),
  number: tight(76, 1.24),
  display: tight(39, 1.24),
  title: tight(33, 1.26),
  heading: { fontFamily: FONT.semibold, fontSize: 21, lineHeight: 27, letterSpacing: -0.2 },
  option: { fontFamily: FONT.medium, fontSize: 19, lineHeight: 26 },
  value: { fontFamily: FONT.semibold, fontSize: 17, lineHeight: 23 },
  body: { fontFamily: FONT.regular, fontSize: 17, lineHeight: 25 },
  small: { fontFamily: FONT.regular, fontSize: 15, lineHeight: 21 },
} satisfies Record<string, TextStyle>;
export type Variant = keyof typeof STYLES;
const SCALE: Partial<Record<Variant, number>> = { giant: 1, number: 1.1, display: 1.3, title: 1.4, option: 1.5 };
type Ink = Exclude<keyof Colors, 'light'>;

/** A number and its unit stay on the same line. */
const joined = <T,>(x: T): T | string =>
  typeof x === 'string' ? x.replace(/(\d) (?=(?:kg|km|m|min|s|%|h|dagar|veckor|pass)(?![a-zåäö]))/g, '$1\u00a0') : x;

export function Type({ variant = 'body', color = 'ink', bold, style, children, ...rest }: TextProps & {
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
      style={[STYLES[variant], { color: resolved }, bold && { fontFamily: FONT.semibold }, style]}
    >
      {Children.map(children, joined)}
    </Text>
  );
}
