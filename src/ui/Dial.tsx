import { useRef } from 'react';
import { PanResponder, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';
import { FONT, useColors } from './theme';

/** A compass card with a needle at the bearing and a dashed line at the back bearing. */
export function DialFace({ size, degrees }: { size: number; degrees: number }) {
  const c = useColors();
  return (
    <Svg width={size} height={size} viewBox="-120 -120 240 240" accessible={false}>
      <Circle r={116} fill="none" stroke={c.ink} strokeWidth={4} />
      {Array.from({ length: 120 }, (_, i) => (
        <Line key={i} transform={`rotate(${i * 3})`} y1={-114} y2={i % 30 === 0 ? -92 : i % 10 === 0 ? -98 : -106} stroke={c.ink} strokeWidth={i % 10 === 0 ? 3 : 1.2} />
      ))}
      {(['N', 'Ö', 'S', 'V'] as const).map((d, i) => (
        <SvgText key={d} x={[0, 74, 0, -74][i]} y={[-60, 13, 87, 13][i]} textAnchor="middle" fontFamily={FONT.condensed} fontSize={36} fill={c.ink}>{d}</SvgText>
      ))}
      <G transform={`rotate(${degrees})`}>
        <Line y1={0} y2={88} stroke={c.ink} strokeWidth={2.5} strokeDasharray="5 5" />
        <Path d="M-7 6L0 -112L7 6Z" fill={c.mark} />
      </G>
      <Circle r={8} fill={c.ink} />
    </Svg>
  );
}

/** Turn it with a finger. */
export function Dial({ size, degrees, onTurn }: { size: number; degrees: number; onTurn: (degrees: number) => void }) {
  const turn = useRef(onTurn);
  turn.current = onTurn;
  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => point(e.nativeEvent.locationX, e.nativeEvent.locationY),
      onPanResponderMove: (e) => point(e.nativeEvent.locationX, e.nativeEvent.locationY),
    }),
  ).current;
  const point = (x: number, y: number) => {
    const a = (Math.atan2(x - size / 2, size / 2 - y) * 180) / Math.PI;
    turn.current(Math.round((a + 360) % 360) % 360);
  };
  return (
    <View {...responder.panHandlers} style={{ width: size, height: size, alignSelf: 'center' }}>
      <View pointerEvents="none"><DialFace size={size} degrees={degrees} /></View>
    </View>
  );
}
