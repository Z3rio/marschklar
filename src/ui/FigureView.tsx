import Svg, { Circle, G, Path } from 'react-native-svg';
import type { Figure } from '../quiz/logic';
import { useColors } from './theme';

export function FigureView({ figure, size }: { figure: Figure; size: number }) {
  const c = useColors();
  const points = Array.from({ length: figure.sides }, (_, i) => {
    const a = (i / figure.sides) * Math.PI * 2 - Math.PI / 2;
    return `${(Math.cos(a) * 42).toFixed(1)} ${(Math.sin(a) * 42).toFixed(1)}`;
  });
  return (
    <Svg width={size} height={size} viewBox="-48 -48 96 96" accessible={false}>
      <G transform={`rotate(${figure.turn})`}>
        <Path d={`M${points.join('L')}Z`} fill={figure.filled ? c.ink : 'none'} stroke={c.ink} strokeWidth={5} strokeLinejoin="miter" />
      </G>
      {Array.from({ length: figure.dots }, (_, i) => {
        const a = (i / figure.dots) * Math.PI * 2 - Math.PI / 2;
        const d = figure.dots === 1 ? 0 : 13;
        return <Circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={4.5} fill={figure.filled ? c.paper : c.ink} />;
      })}
    </Svg>
  );
}
