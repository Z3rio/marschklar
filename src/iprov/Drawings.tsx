import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';
import { mix, useColors, type Colors } from '../ui/theme';
import { cross, type Cell, type Cube, type Sign, type V } from './cube';
import type { Region, Shape } from './paper';

type Loop = [number, number][];
const round = (radius: number): Loop => Array.from({ length: 28 }, (_, i) => [Math.cos((i / 14) * Math.PI) * radius, Math.sin((i / 14) * Math.PI) * radius]);
const box = (r: number): Loop => [[-r, -r], [r, -r], [r, r], [-r, r]];
/** The signs, one unit from the middle to the edge of the side, with up as positive. Loops inside loops become holes. */
const SHAPES: Record<Sign, Loop[]> = {
  pil: [[[0, 0.64], [0.5, 0.08], [0.19, 0.08], [0.19, -0.62], [-0.19, -0.62], [-0.19, 0.08], [-0.5, 0.08]]],
  ring: [round(0.56), round(0.3)],
  ruta: [box(0.52), box(0.28)],
  streck: [[[-0.62, -0.17], [0.62, -0.17], [0.62, 0.17], [-0.62, 0.17]]],
  kors: [[[-0.17, 0.6], [0.17, 0.6], [0.17, 0.17], [0.6, 0.17], [0.6, -0.17], [0.17, -0.17], [0.17, -0.6], [-0.17, -0.6], [-0.17, -0.17], [-0.6, -0.17], [-0.6, 0.17], [-0.17, 0.17]]],
  trekant: [[[0, 0.62], [0.56, -0.48], [-0.56, -0.48]]],
  krok: [[[-0.45, 0.6], [-0.1, 0.6], [-0.1, -0.24], [0.5, -0.24], [0.5, -0.58], [-0.45, -0.58]]],
  halv: [box(0.54), [[-0.4, 0], [0.4, 0], [0.4, 0.4], [-0.4, 0.4]]],
  prick: [round(0.34)],
  hus: [[[0, 0.62], [0.52, 0.16], [0.52, -0.56], [0.18, -0.56], [0.18, -0.14], [-0.18, -0.14], [-0.18, -0.56], [-0.52, -0.56], [-0.52, 0.16]]],
};
const draw = (loops: [number, number][][]) => loops.map((l) => `M${l.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}Z`).join('');

const [CX, CY] = [Math.cos(Math.PI / 6), 0.5];
/** From the corner above: right comes towards us on the right, and front towards us on the left. */
const flat = (v: V | number[]): [number, number] => [(v[0]! - v[2]!) * CX * 50, ((v[0]! + v[2]!) * CY - v[1]!) * 50];
const point = (n: V, right: V, up: V, a: number, b: number) => flat([0, 1, 2].map((i) => (n[i]! + right[i]! * a + up[i]! * b) / 2));

const shades = (c: Colors) => (c.light ? [mix(c.ink, c.paper, 0.03), mix(c.ink, c.paper, 0.12), mix(c.ink, c.paper, 0.21)] : [mix(c.ink, c.paper, 0.27), mix(c.ink, c.paper, 0.18), mix(c.ink, c.paper, 0.1)]);

/** A cube seen from a corner, with the signs lying flat on its sides. */
export function CubeView({ cube, size }: { cube: Cube; size: number }) {
  const c = useColors();
  const shade = shades(c);
  return (
    <Svg width={size} height={size} viewBox="-52 -54 104 108" accessible={false}>
      {cube.map((s) => {
        const right = cross(s.up, s.n);
        const side = s.n[1] ? 0 : s.n[2] ? 1 : 2;
        return (
          <G key={side}>
            <Path d={draw([box(1).map(([a, b]) => point(s.n, right, s.up, a, b))])} fill={shade[side]} stroke={c.ink} strokeWidth={2} strokeLinejoin="round" />
            <Path d={draw(SHAPES[s.sign].map((l) => l.map(([a, b]) => point(s.n, right, s.up, a, b))))} fill={c.ink} fillRule="evenodd" />
          </G>
        );
      })}
    </Svg>
  );
}

/** The flat paper, with a dashed line where it is folded. */
export function NetView({ net, width, height }: { net: Cell[]; width: number; height: number }) {
  const c = useColors();
  const [w, h] = [Math.max(...net.map((k) => k.x)) + 1, Math.max(...net.map((k) => k.y)) + 1];
  const has = (x: number, y: number) => net.some((k) => k.x === x && k.y === y);
  const [outer, folds] = [[] as string[], [] as string[]];
  for (const { x, y } of net) {
    const edge = (dx: number, dy: number, d: string) => (has(x + dx, y + dy) ? (dx + dy > 0 ? folds : null) : outer)?.push(d);
    edge(0, -1, `M${x} ${y}h1`);
    edge(0, 1, `M${x} ${y + 1}h1`);
    edge(-1, 0, `M${x} ${y}v1`);
    edge(1, 0, `M${x + 1} ${y}v1`);
  }
  const scale = Math.min(width / (w + 0.08), height / (h + 0.08));
  return (
    <Svg width={(w + 0.08) * scale} height={(h + 0.08) * scale} viewBox={`-0.04 -0.04 ${w + 0.08} ${h + 0.08}`} accessible={false}>
      {net.map((k) => <Rect key={`${k.x}${k.y}`} x={k.x} y={k.y} width={1.004} height={1.004} fill={shades(c)[c.light ? 0 : 1]} />)}
      <Path d={folds.join('')} stroke={c.muted} strokeWidth={0.022} strokeDasharray="0.09 0.07" fill="none" />
      <Path d={outer.join('')} stroke={c.ink} strokeWidth={0.036} strokeLinecap="square" fill="none" />
      {net.map((k) => k.sign && (
        <G key={`s${k.x}${k.y}`} transform={`translate(${k.x + 0.5} ${k.y + 0.5}) rotate(${k.turn * 90}) scale(0.5 -0.5)`}>
          <Path d={draw(SHAPES[k.sign])} fill={c.ink} fillRule="evenodd" />
        </G>
      ))}
    </Svg>
  );
}

const path = (s: Shape | Region) => `M${s.map(([x, y]) => `${(x * 100).toFixed(1)} ${(y * 100).toFixed(1)}`).join('L')}Z`;
/** One step of the folding: where the sheet was is dashed, and where it lies now is solid. */
export function FoldView({ region, cuts, size }: { region: Region; cuts?: Shape[]; size: number }) {
  const c = useColors();
  const id = `v${path(region).replace(/\W/g, '')}${size}`;
  return (
    <Svg width={size} height={size} viewBox="-3 -3 106 106" accessible={false}>
      <Defs><ClipPath id={id}><Path d={path(region)} /></ClipPath></Defs>
      <Rect width={100} height={100} fill="none" stroke={c.muted} strokeWidth={1.6} strokeDasharray="5 4" />
      <Path d={path(region)} fill={shades(c)[1]} stroke={c.ink} strokeWidth={3} strokeLinejoin="round" />
      {cuts && <G clipPath={`url(#${id})`}>{cuts.map((s, i) => <Path key={i} d={path(s)} fill={c.mark} />)}</G>}
    </Svg>
  );
}
/** The opened sheet, with the holes showing what lies behind. */
export function SheetView({ holes, size }: { holes: Shape[]; size: number }) {
  const c = useColors();
  return (
    <Svg width={size} height={size} viewBox="-3 -3 106 106" accessible={false}>
      <Defs><ClipPath id="ark"><Rect x={-1.5} y={-1.5} width={103} height={103} /></ClipPath></Defs>
      <Rect width={100} height={100} fill={shades(c)[1]} stroke={c.ink} strokeWidth={3} />
      <G clipPath="url(#ark)">
        {/* All the outlines first, then the holes, so that holes that meet become one. */}
        <Path d={holes.map(path).join('')} fill="none" stroke={c.ink} strokeWidth={4} />
        {holes.map((s, i) => <Path key={i} d={path(s)} fill={c.paper} stroke={c.paper} strokeWidth={0.4} />)}
      </G>
    </Svg>
  );
}
