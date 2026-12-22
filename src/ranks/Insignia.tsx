import type { ReactNode } from 'react';
import Svg, { Circle, Defs, G, Path, Pattern, Rect } from 'react-native-svg';
import { RANKS, describe, type Rank } from './ranks';

const CLOTH = '#4b553a';
const THREAD = '#bfa566';
type Paint = { fill: string; gap: string };
const starPath = (cx: number, cy: number, r: number, inner = 0.39) =>
  `M${Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const d = i % 2 ? r * inner : r;
    return `${(cx + Math.cos(a) * d).toFixed(2)} ${(cy + Math.sin(a) * d).toFixed(2)}`;
  }).join('L')}Z`;

/** Simplified royal crown: cross, arches, and a jewelled band. `y` is the bottom edge. */
function Crown({ y, round, fill, gap }: { y: number; round?: boolean } & Paint) {
  return (
    <G transform={`translate(50 ${y})`} fill={fill}>
      <Path d="M-1.6-40h3.2v2.6h2.8v3h-2.8v2.4h-3.2v-2.4h-2.8v-3h2.8Z" />
      <Circle cy={-30} r={3.2} />
      <Path
        d={round ? 'M-17-9C-28-13-25-27-14-27C-8-27-3-24 0-20C3-24 8-27 14-27C25-27 28-13 17-9Z' : 'M-17-9L-23-15C-22-23-13-28-3-28H3C13-28 22-23 23-15L17-9Z'}
      />
      <G stroke={gap} strokeWidth={2.2} fill="none">
        <Path d="M-4-26C-8-22-10-16-10-10M4-26C8-22 10-16 10-10" />
        <Path d="M-11-25C-17-21-18-15-17-11M11-25C17-21 18-15 17-11" />
      </G>
      <Path d="M-17.500-7H17.500L16 0H-16Z" />
      <G fill={gap}>{[-10, 0, 10].map((x) => <Rect key={x} x={x - 2.6} y={-4.700} width={5.200} height={2.200} rx={1.100} />)}</G>
    </G>
  );
}
function Wreath({ fill }: { fill: string }) {
  const leaf = (x: number, y: number, turn: number) => <Path key={`${x}${turn}`} transform={`translate(${x} ${y}) rotate(${turn})`} d="M0 0C-3-4-2.500-9 0-12C2.500-9 3-4 0 0Z" fill={fill} />;
  const side = [leaf(4, 199, 78), leaf(11, 197.500, 62), leaf(17, 194, 44), leaf(22, 189, 24), leaf(8, 196, 40), leaf(14, 192, 22), leaf(19, 186, 4)];
  return (
    <G>
      <G transform="translate(50 0)">{side}</G>
      <G transform="translate(50 0) scale(-1 1)">{side}</G>
    </G>
  );
}

function marksOf(rank: Rank, paint: Paint): ReactNode[] {
  const { fill } = paint;
  const out: ReactNode[] = [];
  let base = 200;
  for (const [mark, n] of rank.marks) {
    if (mark === 'wreath') {
      out.push(<Wreath key="w" fill={fill} />);
      base -= 17;
    } else if (mark === 'crown' || mark === 'kadett') {
      out.push(<Crown key="c" y={base - (base < 200 ? 4 : 0)} round={mark === 'kadett'} {...paint} />);
    } else
      for (let i = 0; i < n; i++) {
        const key = `${mark}${i}`;
        if (mark === 'bar') out.push(<Rect key={key} x={20} y={190 - i * 14} width={60} height={10} fill={fill} />);
        if (mark === 'chevron') out.push(<Path key={key} transform={`translate(0 ${-18 * i})`} d="M26 200V190L50 168L74 190V200L50 178Z" fill={fill} />);
        if (mark === 'button')
          out.push(
            <G key={key}>
              <Circle cx={50} cy={base - 16.500 - i * 36} r={15.700} fill="none" stroke={fill} strokeWidth={1.500} strokeDasharray="3.400 1.080" />
              <Path d={starPath(50, base - 15.500 - i * 36, 12.800)} fill={fill} />
            </G>,
          );
        if (mark === 'star') out.push(<Path key={key} d={starPath(50, 180 - i * 33.500, i ? 18.400 : 20)} fill={fill} />);
        if (mark === 'general') {
          const step = n === 4 ? 47 : 54;
          const cy = 112 + ((n - 1) / 2 - i) * step;
          out.push(<Path key={key} d={starPath(50, cy, 23, 0.52)} fill={paint.fill === THREAD || paint.fill.startsWith('url') ? '#15191a' : paint.fill} stroke={paint.fill === THREAD || paint.fill.startsWith('url') ? '#15191a' : paint.fill} strokeWidth={5} strokeLinejoin="round" />);
        }
      }
    if (mark === 'button') base -= n * 36;
    if (mark === 'star') base -= n * 33.500 + 2;
  }
  return out;
}

/** The rank as worn on the field uniform. */
export function Insignia({ id, width }: { id: string; width: number }) {
  const rank = RANKS.find((x) => x.id === id)!;
  return (
    <Svg width={width} height={width * 2.2} viewBox="0 0 100 220" accessible accessibilityRole="image" accessibilityLabel={describe(rank)}>
      <Rect width={100} height={220} rx={3} fill={CLOTH} />
      {marksOf(rank, { fill: THREAD, gap: CLOTH })}
    </Svg>
  );
}

/** The mark close up, sewn on cloth: woven ground, slanting thread, and the small shadow the stitches throw. */
export function Sewn({ ids, width, height, size, inset = 0 }: { ids: string[]; width: number; height: number; size: number; inset?: number }) {
  const ranks = ids.map((id) => RANKS.find((x) => x.id === id)!);
  const edges = ranks.map(edgesOf);
  // As large as asked for, unless the tallest one needs more room than there is below `inset`.
  const scale = Math.min(size / 100, (height - inset - 36) / Math.max(1, ...edges.map(([a, b]) => b - a)));
  const step = width / ranks.length;
  // Marks sit low on the slide, so centre on the part that is used.
  const top = (i: number) => (inset + height) / 2 - ((edges[i]![0] + edges[i]![1]) / 2) * scale;
  return (
    <Svg width={width} height={height} accessible accessibilityRole="image" accessibilityLabel={ranks.map(describe).join(' ')}>
      <Defs>
        <Pattern id="weave" width={5} height={5} patternUnits="userSpaceOnUse">
          <Rect width={5} height={5} fill={CLOTH} />
          <Path d="M0 0h2.5v2.5H0zM2.5 2.5H5V5H2.5z" fill="#424b33" />
          <Path d="M0 .4h2.5M2.5 2.9H5" stroke="#596449" strokeWidth={0.7} />
        </Pattern>
        <Pattern id="thread" width={1.3} height={1.3} patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
          <Rect width={1.3} height={1.3} fill="#c4aa6b" />
          <Rect width={0.45} height={1.3} fill="#9a8248" />
        </Pattern>
      </Defs>
      <Rect width={width} height={height} fill="url(#weave)" />
      {ranks.map((rank, i) => (
        <G key={rank.id} transform={`translate(${step * (i + 0.5) - 50 * scale} ${top(i)}) scale(${scale})`}>
          <G transform="translate(1.1 1.6)" opacity={0.45}>{marksOf(rank, { fill: '#12160c', gap: '#12160c' })}</G>
          <G transform="translate(-.45 -.6)">{marksOf(rank, { fill: '#e5cf97', gap: CLOTH })}</G>
          {marksOf(rank, { fill: 'url(#thread)', gap: '#3f4830' })}
        </G>
      ))}
    </Svg>
  );
}
/** The highest and lowest edge of the marks on the slide, which is 220 high. */
function edgesOf(rank: Rank): [number, number] {
  const general = rank.marks.find(([m]) => m === 'general')?.[1];
  if (general) {
    const reach = ((general - 1) / 2) * (general === 4 ? 47 : 54) + 26;
    return [112 - reach, 112 + reach];
  }
  let height = 0;
  for (const [mark, n] of rank.marks)
    height += mark === 'star' ? n * 34 : mark === 'button' ? n * 36 : mark === 'bar' ? n * 14 - 4 : mark === 'chevron' ? 14 + n * 18 : mark === 'wreath' ? 17 : 42;
  return [200 - height, 200];
}
