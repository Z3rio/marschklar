import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { mix, useColors } from '../ui/theme';
import { bend, ends, handTurn, HANDS, moves, poseAt, REST, SHOULDER, type Arm, type HandShape, type Pose } from './hand';

/** Hands point up from the wrist at 0,0. Fingers and thumbs are strokes, the palm is a filled shape. */
const PALM = 'M-6.5 1C-7.5 -4 -7.5 -8 -6.5 -11H6.5C7.5 -8 7.5 -4 6.5 1Z';
const FIST = 'M-7 1C-8.5 -4 -8.5 -10 -5.5 -12.5C-2 -14.5 3 -14.5 6 -12.5C8.5 -10 8.5 -4 7 1Z';
const FINGERS: Record<HandShape, { fill: string; lines?: string; width?: number }> = {
  open: { fill: PALM, lines: 'M-5 -10V-19M-1.7 -10V-21.5M1.7 -10V-21M5 -10V-18M6 -3L10.5 -10' },
  spread: { fill: PALM, lines: 'M-5 -9L-12 -18M-2 -10L-4.5 -22M2 -10L4 -22M5 -9L11.5 -18M6 -2L14 -7' },
  flat: { fill: 'M-4 1C-4.6 -7 -3.6 -17 -1.6 -22C-.6 -24 1 -24 1.8 -22C3.4 -16 4.6 -7 4 1Z' },
  cup: { fill: 'M-4.5 1C-8 -6 -8 -15 -1 -20C1.5 -21.5 3.5 -19.5 2 -17.5C-.5 -13 1 -8 5 -4L4.5 1Z' },
  fist: { fill: FIST },
  side: { fill: 'M-4.5 1C-5.5 -4 -5.5 -10 -3.5 -12.5C-1.5 -14.5 2 -14.5 4 -12.5C5.5 -10 5.5 -4 4.5 1Z' },
  point: { fill: FIST, lines: 'M-4 -11V-23' },
  two: { fill: FIST, lines: 'M-4.5 -10L-7 -23M3.5 -10L6 -23' },
  thumb: { fill: 'M-8 1V-9.5C-8 -12 -6 -13 -4 -13H5C7.5 -13 8.5 -11 8.5 -9V1Z', lines: 'M5 -11V-22' },
  cloth: { fill: FIST },
};
/** A scarf held at one end. */
const CLOTH = 'M-5 -11C-9 -22 -2 -30 -7 -42C-9 -48 -6 -54 -8 -58C-1 -56 6 -60 13 -57C11 -50 15 -44 11 -36C7 -27 9 -19 5 -11Z';

function Limb({ arm, side, color, hand, gap }: { arm: Arm; side: 1 | -1; color: string; hand: string; gap: string | null }) {
  const { elbow, hand: at } = bend(arm);
  const d = `M${SHOULDER.x * side} ${SHOULDER.y}L${elbow.x * side} ${elbow.y}L${at.x * side} ${at.y}`;
  const shape = FINGERS[arm.hand];
  const place = `translate(${at.x * side} ${at.y}) scale(${side} 1) rotate(${handTurn(arm)}) scale(1.28)`;
  return (
    <>
      {gap && <Path d={d} stroke={gap} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
      <Path d={d} stroke={color} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <G transform={place}>
        {gap && <Path d={shape.fill} fill={gap} stroke={gap} strokeWidth={5} strokeLinejoin="round" />}
        {gap && shape.lines && <Path d={shape.lines} stroke={gap} strokeWidth={8} strokeLinecap="round" />}
        {arm.hand === 'cloth' && <Path d={CLOTH} fill={hand} opacity={0.75} />}
        <Path d={shape.fill} fill={hand} />
        {shape.lines && <Path d={shape.lines} stroke={hand} strokeWidth={3.6} strokeLinecap="round" />}
      </G>
    </>
  );
}

export function Figure({ pose, ghost, size }: { pose: Pose; ghost?: Pose | null; size: number }) {
  const c = useColors();
  const body = mix(c.ink, c.paper, c.light ? 0.86 : 0.62);
  const face = mix(c.ink, c.paper, c.light ? 0.34 : 0.94);
  const faint = mix(body, c.paper, 0.26);
  const faintHand = mix(c.mark, c.paper, 0.42);
  const limb = (arm: Arm | undefined, side: 1 | -1, gap: boolean) =>
    <Limb arm={arm ?? REST} side={side} color={body} hand={arm ? c.mark : body} gap={gap && arm ? c.paper : null} />;
  return (
    <Svg width={size} height={size * 0.815} viewBox="-146 -46 292 238" accessible={false}>
      {ghost?.a && <Limb arm={ghost.a} side={-1} color={faint} hand={faintHand} gap={null} />}
      {ghost?.b && <Limb arm={ghost.b} side={1} color={faint} hand={faintHand} gap={null} />}
      {!pose.b && limb(undefined, 1, false)}
      {!pose.a && limb(undefined, -1, false)}
      <Path d="M-13 60H13V69C22 71 36 69 39 82L31 118L32 192H-32L-31 118L-39 82C-36 69 -22 71 -13 69Z" fill={body} />
      <Path d="M-15 38H15V52C15 63 7 69 0 69C-7 69 -15 63 -15 52Z" fill={face} />
      <Path d="M-23 43C-25 18 -13 11 0 11C13 11 25 18 23 43C24 46 23 47 21 47C8 42 -8 42 -21 47C-23 47 -24 46 -23 43Z" fill={body} />
      {limb(pose.a, -1, true)}
      {pose.b && limb(pose.b, 1, true)}
    </Svg>
  );
}

/** A signal, still with its other end shown faintly, or moving at its real pace. */
export function HandSignView({ id, size, playing }: { id: string; size: number; playing?: boolean }) {
  const sign = HANDS[id]!;
  const [pose, setPose] = useState<Pose | null>(null);
  useEffect(() => {
    if (!playing || !moves(sign)) return setPose(null);
    let live = true;
    let frame = 0;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce || !live) return;
      const start = Date.now();
      const tick = () => {
        setPose(poseAt(sign, Date.now() - start));
        frame = requestAnimationFrame(tick);
      };
      tick();
    });
    return () => {
      live = false;
      cancelAnimationFrame(frame);
    };
  }, [sign, playing]);
  const [one, other] = ends(sign);
  return pose ? <Figure pose={pose} size={size} /> : <Figure pose={one} ghost={other} size={size} />;
}
