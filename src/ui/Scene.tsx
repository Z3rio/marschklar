import { Image, StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { SceneId } from '../scene/scenes';

const PHOTOS: Record<SceneId, number> = {
  dusk: require('../../assets/images/foton/dusk.webp'),
  ice: require('../../assets/images/foton/ice.webp'),
  fells: require('../../assets/images/foton/fells.webp'),
  abisko: require('../../assets/images/foton/abisko.webp'),
  skerries: require('../../assets/images/foton/skerries.webp'),
  river: require('../../assets/images/foton/river.webp'),
  lake: require('../../assets/images/foton/lake.webp'),
};

/** A photograph that settles into the ground below it. */
export function Scene({ id, height, ground, style }: { id: SceneId; height: number; ground: string; style?: ViewStyle }) {
  return (
    <View style={[s.scene, { height }, style]} pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Image source={PHOTOS[id]} style={s.photo} resizeMode="cover" fadeDuration={0} />
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          <LinearGradient id="g" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0.6" stopColor={ground} stopOpacity={0} />
            <Stop offset="0.8" stopColor={ground} stopOpacity={0.62} />
            <Stop offset="1" stopColor={ground} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#g)" />
      </Svg>
    </View>
  );
}
const s = StyleSheet.create({
  scene: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden' },
  photo: { width: '100%', height: '100%' },
});
