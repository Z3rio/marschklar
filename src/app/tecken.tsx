import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { HAND_SIGNS, HAND_SOURCE } from '../signs/hand';
import { HandSignView } from '../signs/HandSign';
import { Button } from '../ui/controls';
import { IconButton, Screen } from '../ui/Screen';
import { SourceNote } from '../ui/SourceNote';
import { GUTTER } from '../ui/theme';
import { Type } from '../ui/Type';

/** One sign, as large as the phone allows, repeating until you have it in your arms. */
export default function Sign() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [at, setAt] = useState(() => Math.max(0, HAND_SIGNS.findIndex((x) => x.id === id)));
  const [playing, setPlaying] = useState(true);
  const { width, height } = useWindowDimensions();
  const sign = HAND_SIGNS[at]!;
  const step = (d: number) => {
    setAt((n) => (n + d + HAND_SIGNS.length) % HAND_SIGNS.length);
    setPlaying(true);
  };
  return (
    <Screen
      tone="is"
      leading="back"
      trailing={<View style={s.row}><IconButton name={playing ? 'pause' : 'play'} label={playing ? 'Pausa' : 'Spela'} onPress={() => setPlaying(!playing)} /></View>}
      footer={<View style={s.pair}><Button tall quiet wide label="Förra" onPress={() => step(-1)} /><Button tall wide label="Nästa" onPress={() => step(1)} /></View>}
    >
      <View style={s.figure}><HandSignView key={sign.id} id={sign.id} size={Math.min(width - GUTTER, height * 0.5)} playing={playing} /></View>
      <Type variant="title" accessibilityLiveRegion="polite">{sign.name}</Type>
      <Type variant="option" style={s.how}>{sign.how}</Type>
      <View style={s.source}><SourceNote source={HAND_SOURCE} /></View>
    </Screen>
  );
}
const s = StyleSheet.create({ row: { flexDirection: 'row' }, pair: { flexDirection: 'row', gap: 10 }, figure: { alignItems: 'center', marginBottom: 12 }, how: { marginTop: 6 }, source: { marginTop: 22 } });
