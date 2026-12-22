import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';
import { FONT, useColors } from './theme';

/** A compass rose with a needle at the bearing and a dashed line at the back bearing. */
export function Dial({ degrees }: { degrees: number | null }) {
  const c = useColors();
  return (
    <Svg width="100%" height={248} viewBox="-124 -124 248 248" accessible={false}>
      <Circle r={118} fill={c.sunken} />
      {Array.from({ length: 72 }, (_, i) => (
        <Line
          key={i}
          transform={`rotate(${i * 5})`}
          y1={-118}
          y2={i % 18 === 0 ? -100 : i % 2 === 0 ? -107 : -112}
          stroke={i % 18 === 0 ? c.ink : c.grid}
          strokeWidth={i % 18 === 0 ? 2.5 : 1.2}
        />
      ))}
      {(['N', 'Ö', 'S', 'V'] as const).map((d, i) => (
        <SvgText
          key={d}
          x={[0, 84, 0, -84][i]}
          y={[-76, 7, 90, 7][i]}
          textAnchor="middle"
          fontFamily={FONT.semibold}
          fontSize={20}
          fill={c.ink}
        >
          {d}
        </SvgText>
      ))}
      {degrees !== null && (
        <G transform={`rotate(${degrees})`}>
          <Line y1={0} y2={98} stroke={c.muted} strokeWidth={2} strokeDasharray="4 5" />
          <Line y1={0} y2={-90} stroke={c.mark} strokeWidth={4} />
          <Path d="M0 -112L9 -88H-9Z" fill={c.mark} />
        </G>
      )}
      <Circle r={6} fill={c.ink} />
    </Svg>
  );
}
