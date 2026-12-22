import { useMemo, useRef, useState } from 'react';
import { PanResponder, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text } from 'react-native-svg';
import { FONT, mix, useColors } from '../ui/theme';
import { VIEW, type Landmark, type Range } from './target';

/** Everything stands on one line at 128. One unit across is one mil. */
const FOOT = 128;
function Mark({ l, on }: { l: Landmark; on: boolean }) {
  const c = useColors();
  const dark = on ? c.mark : mix(c.ink, c.paper, 0.78);
  const pale = mix(c.ink, c.paper, 0.3);
  const w = l.width;
  const art = {
    hus: <><Rect x={0} y={-22} width={w} height={22} fill={dark} /><Path d={`M-3 -22L${w / 2} -38L${w + 3} -22Z`} fill={dark} /><Rect x={6} y={-16} width={6} height={7} fill={pale} /><Rect x={20} y={-16} width={6} height={7} fill={pale} /></>,
    lada: <><Path d={`M0 0V-20L8 -30H${w - 8}L${w} -20V0Z`} fill={dark} /><Rect x={w / 2 - 7} y={-16} width={14} height={16} fill={pale} /></>,
    kyrka: <><Rect x={12} y={-20} width={w - 12} height={20} fill={dark} /><Path d={`M12 -20L18 -30H${w - 5}L${w} -20Z`} fill={dark} /><Rect x={0} y={-40} width={13} height={40} fill={dark} /><Path d="M0 -40L6.5 -66L13 -40Z" fill={dark} /></>,
    bjork: <><Rect x={w / 2 - 1.5} y={-26} width={3} height={26} fill={dark} /><Path d={`M${w / 2} -64C${w + 3} -56 ${w + 2} -22 ${w / 2} -20C-2 -22 -3 -56 ${w / 2} -64Z`} fill={dark} /></>,
    sten: <Path d={`M0 0C1 -10 6 -15 11 -14C17 -14 19 -6 ${w} 0Z`} fill={dark} />,
    mast: <Path d={`M0 0L4 -78L8 0M1 -18H7M1.6 -34H6.4M2.4 -50H5.6`} stroke={dark} strokeWidth={1.6} fill="none" />,
  }[l.kind];
  return <G x={l.at} y={FOOT}>{art}</G>;
}
function Target({ name, at }: { name: string; at: number }) {
  const c = useColors();
  return (
    <G x={at} y={FOOT + 2} fill={c.ink}>
      {name === 'Stridsvagn' && <><Rect x={-9} y={-5} width={18} height={5} rx={2.5} /><Rect x={-4} y={-9} width={8} height={4} /><Rect x={3} y={-8} width={11} height={1.4} /></>}
      {name === 'Lastbil' && <><Rect x={-9} y={-10} width={12} height={8} /><Rect x={4} y={-7} width={5} height={5} /><Circle cx={-5} cy={-1} r={2} /><Circle cx={5} cy={-1} r={2} /></>}
      {name === 'Skyttar' && [-6, 0, 6].map((x) => <G key={x}><Circle cx={x} cy={-9} r={1.8} /><Rect x={x - 1.6} y={-7} width={3.2} height={7} rx={1} /></G>)}
    </G>
  );
}

/** What you see from your position, with the scale of a pair of binoculars that you slide sideways to measure. */
export function RangeView({ scene, pick, width, answer }: { scene: Range; pick: number | null; width: number; answer: [number, number] | null }) {
  const c = useColors();
  const k = width / VIEW;
  const [at, setAt] = useState(100);
  const from = useRef(100);
  const latest = useRef(100);
  latest.current = at;
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => { from.current = latest.current; },
    onPanResponderMove: (_, g) => setAt(Math.max(-90, Math.min(VIEW - 10, from.current + g.dx / k))),
  }), [k]);
  const hill = 74 + scene.hills * 14;
  return (
    <View {...pan.panHandlers} accessible accessibilityLabel={`Landskap från vänster till höger: ${[...scene.landmarks.map((l) => [l.at, l.name] as const), [scene.target.at, `målet, ${scene.target.name.toLowerCase()}`] as const].sort((a, b) => a[0] - b[0]).map((x) => x[1]).join(', ')}. En strecksskala kan dras i sidled.`}>
      <Svg width={width} height={150 * k} viewBox={`0 40 ${VIEW} 150`}>
        <Path d={`M0 ${hill}Q60 ${hill - 34} 130 ${hill - 6}T300 ${hill - 18}V${FOOT}H0Z`} fill={mix(c.ink, c.paper, 0.1)} />
        <Path d={`M0 ${hill + 24}Q90 ${hill + 2} 180 ${hill + 20}T300 ${hill + 14}V${FOOT}H0Z`} fill={mix(c.ink, c.paper, 0.17)} />
        <Rect x={0} y={FOOT} width={VIEW} height={62} fill={mix(c.ink, c.paper, 0.09)} />
        {scene.landmarks.map((l, i) => <Mark key={i} l={l} on={i === pick} />)}
        <Target name={scene.target.name} at={scene.target.at} />
        {answer && <Path d={`M${answer[0]} ${FOOT + 8}V${FOOT + 16}M${answer[1]} ${FOOT + 8}V${FOOT + 16}M${answer[0]} ${FOOT + 12}H${answer[1]}`} stroke={c.mark} strokeWidth={2} />}
        <G x={at} y={FOOT + 20}>
          <Rect x={-12} y={-1} width={124} height={34} rx={6} fill={c.paper} stroke={c.ink} strokeWidth={1} />
          {Array.from({ length: 11 }, (_, i) => <Line key={i} x1={i * 10} x2={i * 10} y1={0} y2={i % 5 ? 7 : 13} stroke={c.ink} strokeWidth={1.2} />)}
          {[0, 50, 100].map((n) => <Text key={n} x={n} y={26} fontSize={10} fontFamily={FONT.semibold} textAnchor="middle" fill={c.ink}>{n}</Text>)}
        </G>
      </Svg>
    </View>
  );
}
