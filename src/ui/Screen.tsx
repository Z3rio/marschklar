import { StatusBar } from 'expo-status-bar';
import { router, useIsFocused } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from './Icon';
import { GUTTER, ToneContext, useTone, type Tone } from './theme';
import { Type } from './Type';

export function IconButton({ name, label, onPress }: { name: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6} style={({ pressed }) => [s.icon, pressed && s.pressed]}>
      <Icon name={name} size={26} />
    </Pressable>
  );
}
const leave = () => (router.canGoBack() ? router.back() : router.replace('/idag'));

/** One screen on one ground. `leading` is a back arrow for places and a cross for things you finish. */
export function Screen({ tone = 'papper', leading, onLeave = leave, trailing, title, hero, footer, scroll = true, children }: {
  tone?: Tone;
  leading?: 'back' | 'close';
  onLeave?: () => void;
  trailing?: ReactNode;
  title?: string;
  /** A print from edge to edge. The bar above it takes the ground of the print. */
  hero?: ReactNode;
  /** Stays at the bottom, within reach of the thumb. */
  footer?: ReactNode;
  scroll?: boolean;
  children: ReactNode;
}) {
  const c = useTone(tone);
  const spruce = useTone('gran');
  const { top, bottom } = useSafeAreaInsets();
  const focused = useIsFocused();
  const pad = { paddingHorizontal: GUTTER, paddingBottom: footer ? 16 : bottom + 28 };
  const inner = (
    <>
      {hero && <View style={s.hero}>{hero}</View>}
      {title && <Type variant="title" style={s.title}>{title}</Type>}
      {children}
    </>
  );
  const body = (
    <View style={s.fill}>
      <ToneContext.Provider value={hero ? 'gran' : tone}>
        <View style={{ paddingTop: top, backgroundColor: hero ? spruce.paper : undefined }}>
          {(leading || trailing) && (
            <View style={s.bar}>
              {leading ? <IconButton name={leading} label={leading === 'back' ? 'Tillbaka' : 'Stäng'} onPress={onLeave} /> : <View />}
              {trailing}
            </View>
          )}
        </View>
      </ToneContext.Provider>
      {scroll ? (
        <ScrollView
          style={s.fill}
          automaticallyAdjustKeyboardInsets
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[s.grow, pad]}
        >
          {inner}
        </ScrollView>
      ) : (
        <View style={[s.fill, pad]}>{inner}</View>
      )}
      {footer && <View style={[s.footer, { paddingBottom: Math.max(bottom, 12) + 12 }]}>{footer}</View>}
    </View>
  );
  return (
    <ToneContext.Provider value={tone}>
      {focused && <StatusBar style={c.light && !hero ? 'dark' : 'light'} />}
      <View style={[s.fill, { backgroundColor: c.paper }]}>
        {body}
      </View>
    </ToneContext.Provider>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  grow: { flexGrow: 1 },
  hero: { marginHorizontal: -GUTTER },
  bar: { height: 52, paddingHorizontal: GUTTER - 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  icon: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.5 },
  title: { marginTop: 10, marginBottom: 16 },
  footer: { paddingHorizontal: GUTTER, paddingTop: 8 },
});
