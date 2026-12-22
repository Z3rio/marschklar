import { useState } from 'react';
import Svg, { Rect } from 'react-native-svg';
import { StyleSheet, View } from 'react-native';
import { useColors } from '../ui/theme';
import type { Pulse } from './morse';

/** Sound as ink along a line of time. What has been played turns rust. */
export function AlarmPattern({ pulses, part = 0, height = 34 }: { pulses: Pulse[]; part?: number; height?: number }) {
  const c = useColors();
  const [width, setWidth] = useState(0);
  const total = pulses.reduce((t, p) => t + p.seconds, 0);
  let x = 0;
  return (
    <View style={s.fill} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} importantForAccessibility="no" accessibilityElementsHidden>
      <Svg width={width} height={height}>
        {pulses.map((p, i) => {
          const at = x;
          const w = (p.seconds / total) * width;
          x += w;
          if (!p.on) return <Rect key={i} x={at} y={height / 2 - 0.5} width={w} height={1} fill={c.line} />;
          const done = Math.max(0, Math.min(w, part * width - at));
          return [<Rect key={i} x={at} y={2} width={w} height={height - 4} fill={c.ink} />, done > 0 && <Rect key={`${i}d`} x={at} y={2} width={done} height={height - 4} fill={c.mark} />];
        })}
      </Svg>
    </View>
  );
}
const s = StyleSheet.create({ fill: { alignSelf: 'stretch' } });
