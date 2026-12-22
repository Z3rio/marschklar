import type { ReactNode } from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { RANKS, describe, type Rank } from './ranks';

const BRONZE = '#a08a4c';
const starPath = (cx: number, cy: number, r: number, inner = 0.39) =>
  `M${Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const d = i % 2 ? r * inner : r;
    return `${(cx + Math.cos(a) * d).toFixed(2)} ${(cy + Math.sin(a) * d).toFixed(2)}`;
  }).join('L')}Z`;

/** Simplified royal crown: cross, arches, and a jewelled band. `y` is the bottom edge. */
function Crown({ y, round }: { y: number; round?: boolean }) {
  return (
    <G transform={`translate(50 ${y})`} fill={BRONZE}>
      <Path d="M-1.6-40h3.2v2.6h2.8v3h-2.8v2.4h-3.2v-2.4h-2.8v-3h2.8Z" />
      <Circle cy={-30} r={3.2} />
      <Path
        d={round ? 'M-17-9C-28-13-25-27-14-27C-8-27-3-24 0-20C3-24 8-27 14-27C25-27 28-13 17-9Z' : 'M-17-9L-23-15C-22-23-13-28-3-28H3C13-28 22-23 23-15L17-9Z'}
      />
      <G stroke="#40592a" strokeWidth={2.2} fill="none">
        <Path d="M-4-26C-8-22-10-16-10-10M4-26C8-22 10-16 10-10" />
        <Path d="M-11-25C-17-21-18-15-17-11M11-25C17-21 18-15 17-11" />
      </G>
      <Path d="M-17.500-7H17.500L16 0H-16Z" />
      <G fill="#40592a">{[-10, 0, 10].map((x) => <Rect key={x} x={x - 2.6} y={-4.700} width={5.200} height={2.200} rx={1.100} />)}</G>
    </G>
  );
}
function Wreath() {
  const leaf = (x: number, y: number, turn: number) => <Path key={`${x}${turn}`} transform={`translate(${x} ${y}) rotate(${turn})`} d="M0 0C-3-4-2.500-9 0-12C2.500-9 3-4 0 0Z" fill={BRONZE} />;
  const side = [leaf(4, 199, 78), leaf(11, 197.500, 62), leaf(17, 194, 44), leaf(22, 189, 24), leaf(8, 196, 40), leaf(14, 192, 22), leaf(19, 186, 4)];
  return (
    <G>
      <G transform="translate(50 0)">{side}</G>
      <G transform="translate(50 0) scale(-1 1)">{side}</G>
    </G>
  );
}

function marksOf(rank: Rank): ReactNode[] {
  const out: ReactNode[] = [];
  let base = 200;
  for (const [mark, n] of rank.marks) {
    if (mark === 'wreath') {
      out.push(<Wreath key="w" />);
      base -= 17;
    } else if (mark === 'crown' || mark === 'kadett') {
      out.push(<Crown key="c" y={base - (base < 200 ? 4 : 0)} round={mark === 'kadett'} />);
    } else
      for (let i = 0; i < n; i++) {
        const key = `${mark}${i}`;
        if (mark === 'bar') out.push(<Rect key={key} x={20} y={190 - i * 14} width={60} height={10} fill={BRONZE} />);
        if (mark === 'chevron') out.push(<Path key={key} transform={`translate(0 ${-18 * i})`} d="M26 200V190L50 168L74 190V200L50 178Z" fill={BRONZE} />);
        if (mark === 'button')
          out.push(
            <G key={key}>
              <Circle cx={50} cy={base - 16.500 - i * 36} r={15.700} fill="none" stroke={BRONZE} strokeWidth={1.500} strokeDasharray="3.400 1.080" />
              <Path d={starPath(50, base - 15.500 - i * 36, 12.800)} fill={BRONZE} />
            </G>,
          );
        if (mark === 'star') out.push(<Path key={key} d={starPath(50, 180 - i * 33.500, i ? 18.400 : 20)} fill={BRONZE} />);
        if (mark === 'general') {
          const step = n === 4 ? 47 : 54;
          const cy = 112 + ((n - 1) / 2 - i) * step;
          out.push(<Path key={key} d={starPath(50, cy, 23, 0.52)} fill="#121618" stroke="#121618" strokeWidth={5} strokeLinejoin="round" />);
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
      <Rect width={100} height={220} fill="#40592a" />
      {marksOf(rank)}
    </Svg>
  );
}
