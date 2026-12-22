import Svg, { Circle, ClipPath, Defs, G, Path, Rect, Text } from 'react-native-svg';
import { FONT, mix, useColors } from '../ui/theme';
import { MAPS, type Branch, type Side, type Symbol } from './symbols';

/** The colours are part of the sign, so they stay the same in dark mode. */
const FRAMES: Record<Side, { d: string; fill: string }> = {
  egen: { d: 'M10 40H160V140H10Z', fill: '#8fcdea' },
  fiende: { d: 'M85 10L165 90L85 170L5 90Z', fill: '#f39a92' },
  neutral: { d: 'M30 35H140V145H30Z', fill: '#a8dca0' },
  okand: { d: 'M50 55C50 5 120 5 120 55C170 55 170 125 120 125C120 175 50 175 50 125C0 125 0 55 50 55Z', fill: '#f5e58a' },
};
const LINE = '#10181b';
const CROSS = 'M10 40L160 140M10 140L160 40';
const TRACK = 'M58 66H112A24 24 0 0 1 112 114H58A24 24 0 0 1 58 66Z';
const SIGNS: Record<Branch, string> = {
  infanteri: CROSS, pansar: TRACK, mek: CROSS + TRACK, spaning: 'M10 140L160 40', artilleri: '',
  ingenjor: 'M52 112V74H118V112M85 74V112', samband: 'M10 40L96 106V74L160 140', sjukvard: 'M85 0V180M0 90H170',
};
/** Signs that reach the edges follow the frame they stand in. */
const EDGES: Partial<Record<Side, string>> = { neutral: 'M30 35L140 145M30 145L140 35' };

export function SymbolView({ symbol, size }: { symbol: Symbol; size: number }) {
  const c = useColors();
  const frame = FRAMES[symbol.side];
  const top = { egen: 40, fiende: 10, neutral: 35, okand: 14 }[symbol.side];
  const id = `f-${symbol.side}`;
  let sign = SIGNS[symbol.branch];
  if (symbol.side === 'neutral' && sign.includes(CROSS)) sign = sign.replace(CROSS, EDGES.neutral!);
  if (symbol.side === 'neutral' && symbol.branch === 'spaning') sign = 'M30 145L140 35';
  const marks = [...(symbol.mark ?? '')];
  return (
    <Svg width={size} height={(size * 212) / 176} viewBox="-3 -36 176 212" accessible={false}>
      <Defs><ClipPath id={id}><Path d={frame.d} /></ClipPath></Defs>
      <Path d={frame.d} fill={frame.fill} />
      <G clipPath={`url(#${id})`}>
        {!!sign && <Path d={sign} stroke={LINE} strokeWidth={4} fill="none" strokeLinejoin="round" />}
        {symbol.branch === 'artilleri' && <Circle cx={85} cy={90} r={15} fill={LINE} />}
      </G>
      <Path d={frame.d} fill="none" stroke={c.light ? LINE : mix(c.ink, c.paper, 0.85)} strokeWidth={4} strokeLinejoin="round" />
      {marks.map((m, i) => {
        const x = 85 + (i - (marks.length - 1) / 2) * 21;
        const y = top - 20;
        if (m === 'o') return <Circle key={i} cx={x} cy={y} r={7} fill={c.ink} />;
        if (m === 'I') return <Path key={i} d={`M${x} ${y - 11}V${y + 11}`} stroke={c.ink} strokeWidth={5} />;
        return <Path key={i} d={`M${x - 8} ${y - 10}L${x + 8} ${y + 10}M${x - 8} ${y + 10}L${x + 8} ${y - 10}`} stroke={c.ink} strokeWidth={4.5} />;
      })}
    </Svg>
  );
}

export function MapSignView({ id, size }: { id: string; size: number }) {
  const c = useColors();
  const m = MAPS[id]!;
  const w = 2.6;
  return (
    <Svg width={size} height={size * 0.6} viewBox="0 0 100 60" accessible={false}>
      {!!m.d && <Path d={m.d} stroke={c.ink} strokeWidth={w} fill="none" strokeLinejoin="round" strokeLinecap="round" />}
      {m.dash && <Path d={m.dash} stroke={c.ink} strokeWidth={w} strokeDasharray="4 3.5" fill="none" />}
      {m.fill && <Path d={m.fill} fill={c.ink} />}
      {m.text && <Text x={50} y={36} textAnchor="middle" fontSize={16} fontFamily={FONT.semibold} fill={c.ink}>{m.text}</Text>}
    </Svg>
  );
}

/** A size mark on its own, or a plain frame when there is none. */
export function SizeMark({ mark, size, color }: { mark: string | null; size: number; color?: string }) {
  const c = useColors();
  const ink = color ?? c.ink;
  const marks = [...(mark ?? '')];
  return (
    <Svg width={size} height={size * 0.92} viewBox="0 0 76 70" accessible={false}>
      <Rect x={5} y={25} width={66} height={42} fill="none" stroke={ink} strokeWidth={3} />
      {marks.map((m, i) => {
        const x = 38 + (i - (marks.length - 1) / 2) * 15;
        if (m === 'o') return <Circle key={i} cx={x} cy={12} r={5} fill={ink} />;
        if (m === 'I') return <Path key={i} d={`M${x} 3V20`} stroke={ink} strokeWidth={4} />;
        return <Path key={i} d={`M${x - 5.5} 4L${x + 5.5} 19M${x - 5.5} 19L${x + 5.5} 4`} stroke={ink} strokeWidth={3.4} />;
      })}
    </Svg>
  );
}
