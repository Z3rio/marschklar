import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Path, Polygon, Text as SvgText } from 'react-native-svg';
import type { Session } from '../train/programme';
import { FONT, useDark, useTone } from './theme';

export const MAPS = {
  light: [require('../../assets/images/karta-1.webp'), require('../../assets/images/karta-2.webp')],
  dark: [require('../../assets/images/karta-1-natt.webp'), require('../../assets/images/karta-2-natt.webp')],
};
type Point = [number, number];
const START: Point = [58, 398];
/** Where the controls sit, on a drawing 390 wide. The leg lengths differ, as on a real course. */
const COURSES: Record<number, Point[]> = {
  3: [[104, 236], [250, 186], [318, 338]],
  4: [[84, 244], [204, 172], [334, 226], [250, 366]],
  5: [[76, 256], [170, 168], [322, 176], [336, 314], [212, 376]],
};
export const COURSE_HEIGHT = 452;
const R = 21;

/** Where a control's number goes: as far from its legs as possible, on the map, and clear of the box in the corner. */
function besideLegs([x, y]: Point, legs: (Point | undefined)[]): Point {
  let best: Point = [x + 41, y];
  let room = -1;
  for (let a = 0; a < 360; a += 15) {
    const [dx, dy] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
    const at: Point = [x + dx * 41, y + dy * 41];
    if (at[0] < 18 || at[0] > 372 || at[1] > COURSE_HEIGHT - 24 || at[1] < (at[0] < 300 ? 150 : 120)) continue;
    const gap = Math.min(...legs.filter((l) => !!l).map((l) => 1 - (dx * (l[0] - x) + dy * (l[1] - y)) / Math.hypot(l[0] - x, l[1] - y)));
    if (gap > room) [best, room] = [at, gap];
  }
  return best;
}

/** The week as an orienteering course: one control for each session, taken in any order you like. */
export function Course({ week, sessions, done, selected, onSelect }: {
  week: number;
  sessions: Session[];
  done: string[];
  selected: string;
  onSelect: (key: string) => void;
}) {
  const { width } = useWindowDimensions();
  const dark = useDark();
  const { mark: purple } = useTone('papper');
  const halo = dark ? '#13191a' : '#ffffff';
  const k = width / 390;
  const points = COURSES[sessions.length]!;
  const all = [START, ...points];
  // Four views of two maps, so that a new week looks like new ground.
  const map = MAPS[dark ? 'dark' : 'light'][week % 2];
  const flip = week % 4 > 1 ? -1 : 1;
  const legs = points.map((p, i) => {
    const [x, y] = all[i]!;
    const d = Math.hypot(p[0] - x, p[1] - y);
    const [ux, uy] = [(p[0] - x) / d, (p[1] - y) / d];
    return `M${x + ux * (R + 4)} ${y + uy * (R + 4)}L${p[0] - ux * (R + 4)} ${p[1] - uy * (R + 4)}`;
  }).join('');
  const heading = (Math.atan2(points[0]![1] - START[1], points[0]![0] - START[0]) * 180) / Math.PI + 90;
  const at = points[sessions.findIndex((s) => s.key === selected)] ?? points[0]!;
  return (
    <View style={{ height: COURSE_HEIGHT * k, overflow: 'hidden' }}>
      <Image source={map} resizeMode="cover" accessible={false} style={{ position: 'absolute', width, height: (width * 1700) / 1290, transform: [{ scaleX: flip }] }} />
      <Pulse x={at[0] * k} y={at[1] * k} size={(R * 2 + 4) * k} color={purple} />
      <Svg width={width} height={COURSE_HEIGHT * k} viewBox={`0 0 390 ${COURSE_HEIGHT}`} accessible={false}>
        <Path d={legs} stroke={purple} strokeWidth={3.5} />
        <Polygon points="0,-23 20,11.5 -20,11.5" transform={`translate(${START[0]} ${START[1]}) rotate(${heading})`} fill="none" stroke={purple} strokeWidth={3.5} strokeLinejoin="round" />
        {points.map(([x, y], i) => {
          const session = sessions[i]!;
          const [nx, ny] = besideLegs([x, y], [all[i]!, all[i + 2]]);
          const last = i === points.length - 1;
          const isDone = done.includes(session.key);
          return [
            <Circle key={`c${i}`} cx={x} cy={y} r={R} fill={isDone ? purple : 'none'} stroke={purple} strokeWidth={session.key === selected ? 5 : 3.5} />,
            last && <Circle key={`f${i}`} cx={x} cy={y} r={R - 7} fill="none" stroke={isDone ? halo : purple} strokeWidth={2.5} />,
            isDone && <Path key={`d${i}`} d={`M${x - 8} ${y}l5.500 6l10.500-12`} stroke={halo} strokeWidth={4} fill="none" />,
            <SvgText key={`h${i}`} x={nx} y={ny + 14} textAnchor="middle" fontFamily={FONT.condensed} fontSize={40} fill={halo} stroke={halo} strokeWidth={7} strokeLinejoin="round">{i + 1}</SvgText>,
            <SvgText key={`n${i}`} x={nx} y={ny + 14} textAnchor="middle" fontFamily={FONT.condensed} fontSize={40} fill={purple}>{i + 1}</SvgText>,
          ];
        })}
      </Svg>
      {points.map(([x, y], i) => {
        const session = sessions[i]!;
        return (
          <Pressable
            key={session.key}
            onPress={() => onSelect(session.key)}
            accessibilityRole="button"
            accessibilityState={{ selected: session.key === selected }}
            accessibilityLabel={`Pass ${i + 1}, ${session.title}${done.includes(session.key) ? ', klart' : ''}`}
            style={[s.hit, { left: x * k - 32, top: y * k - 32 }]}
          />
        );
      })}
    </View>
  );
}

/** Three slow rings around the chosen control. They stay away when the phone asks for less motion. */
function Pulse({ x, y, size, color }: { x: number; y: number; size: number; color: string }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let loop: Animated.CompositeAnimation | undefined;
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce || cancelled) return;
      t.setValue(0);
      loop = Animated.loop(Animated.timing(t, { toValue: 1, duration: 1800, easing: Easing.out(Easing.quad), useNativeDriver: true }), { iterations: 3 });
      loop.start();
    });
    return () => {
      cancelled = true;
      loop?.stop();
    };
  }, [t, x, y]);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size / 2, backgroundColor: color,
        opacity: t.interpolate({ inputRange: [0, 1], outputRange: [0.38, 0] }),
        transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [1, 2.1] }) }],
      }}
    />
  );
}
const s = StyleSheet.create({ hit: { position: 'absolute', width: 64, height: 64, borderRadius: 32 } });
