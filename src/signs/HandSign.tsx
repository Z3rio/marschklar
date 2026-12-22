import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { mix, useColors } from '../ui/theme';
import { bend, ends, handTurn, HANDS, moves, poseAt, REST, SHOULDER, type Arm, type Pose } from './hand';
import { CLOTH, FINGERS } from './shapes';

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
