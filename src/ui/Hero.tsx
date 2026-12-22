import { StatusBar } from 'expo-status-bar';
import { useIsFocused } from 'expo-router';
import type { ReactNode } from 'react';
import { ImageBackground, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from './controls';
import { GUTTER, HERO, useColors } from './theme';
import { Type } from './Type';

const TERRAIN = {
  spruce: require('../../assets/images/terrain-spruce.jpg'),
  lingon: require('../../assets/images/terrain-lingon.jpg'),
};

/** A section's start screen: terrain with the main action, and a sheet with everything else. */
export function Hero({ tone, title, text, action, onPress, children }: {
  tone: keyof typeof HERO;
  title: string;
  text: string;
  action: string;
  onPress: () => void;
  children: ReactNode;
}) {
  const c = useColors();
  const { top, bottom } = useSafeAreaInsets();
  const focused = useIsFocused();
  return (
    <ScrollView
      style={{ backgroundColor: c.paper }}
      contentInsetAdjustmentBehavior="never"
      contentContainerStyle={{ paddingBottom: bottom + 24 }}
      bounces={false}
      overScrollMode="never"
    >
      {focused && <StatusBar style="light" />}
      <ImageBackground
        source={TERRAIN[tone]}
        resizeMode="cover"
        accessible={false}
        style={{ backgroundColor: HERO[tone], paddingTop: top + 92, paddingHorizontal: GUTTER, paddingBottom: 56 }}
      >
        <Type variant="display" color="#ffffff">{title}</Type>
        <Type color="#ffffff" style={s.text}>{text}</Type>
        <View style={s.action}>
          <Button tone="white" label={action} onPress={onPress} />
        </View>
      </ImageBackground>
      <View style={[s.sheet, { backgroundColor: c.paper }]}>{children}</View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  text: { marginTop: 8, fontSize: 18 },
  action: { marginTop: 20, alignItems: 'flex-start' },
  sheet: { marginTop: -24, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 20, paddingHorizontal: GUTTER },
});
