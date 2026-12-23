import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { shortDate } from './format';
import { useColors } from './theme';
import { Type } from './Type';

type Point = { v: number; d: string };
/** One measure over time. Up is always better, so a faster time also rises. The list beside it holds every number. */
export function Curve({ points, width, height, aim, lowerIsBetter, show }: { points: Point[]; width: number; height: number; aim?: number; lowerIsBetter?: boolean; show: (v: number) => string }) {
  const c = useColors();
  if (points.length < 2) return null;
  const values = [...points.map((p) => p.v), ...(aim === undefined ? [] : [aim])];
  const [low, high] = [Math.min(...values), Math.max(...values)];
  const at = points.map((p) => Date.parse(p.d));
  const [from, to] = [at[0]!, at.at(-1)!];
  const [edge, room] = [7, height - 14];
  const x = (t: number) => edge + ((t - from) / (to - from || 1)) * (width - 2 * edge);
  const y = (v: number) => { const part = high === low ? 0.5 : (v - low) / (high - low); return edge + (lowerIsBetter ? part : 1 - part) * room; };
  const last = points.at(-1)!;
  const first = points[0]!;
  return (
    <View accessible accessibilityLabel={`Från ${show(first.v)} till ${show(last.v)}, ${points.length} tillfällen.${aim === undefined ? '' : ` Delmålet är ${show(aim)}.`}`}>
      <Svg width={width} height={height}>
        {aim !== undefined && <Line x1={0} x2={width} y1={y(aim)} y2={y(aim)} stroke={c.muted} strokeWidth={1} strokeDasharray="4 4" />}
        <Path d={points.map((p, i) => `${i ? 'L' : 'M'}${x(at[i]!).toFixed(1)} ${y(p.v).toFixed(1)}`).join('')} stroke={c.ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" fill="none" />
        <Circle cx={x(to)} cy={y(last.v)} r={5} fill={c.ink} stroke={c.paper} strokeWidth={2} />
      </Svg>
      <View style={s.ends}>
        <Type variant="small" color="muted">{show(first.v)}, {shortDate(first.d)}</Type>
        <Type variant="small" color="muted">{aim === undefined ? show(last.v) : `Streckat: ${show(aim)}`}</Type>
      </View>
    </View>
  );
}
const s = StyleSheet.create({ ends: { flexDirection: 'row', justifyContent: 'space-between' } });
