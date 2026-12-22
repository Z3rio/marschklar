import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import type { Mgrs } from '../geo/mgrs';
import { useColors } from './theme';
import { Type } from './Type';

const km = (metres: number) => `${(metres / 1000).toLocaleString('sv-SE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} km`;

/** Shows where a reference lies inside its 100 km square: right first, then up. */
export function GridSquare({ mgrs }: { mgrs: Mgrs }) {
  const c = useColors();
  const [size, setSize] = useState(0);
  const at = (m: number) => (m / 100000) * size;
  // Point at the middle of the cell the reference describes.
  const x = at(mgrs.east + mgrs.cell / 2);
  const y = size - at(mgrs.north + mgrs.cell / 2);
  const cell = at(mgrs.cell);
  const hasDigits = mgrs.cell < 100000;
  return (
    <View
      style={s.wrap}
      accessible
      accessibilityLabel={`Ruta ${mgrs.square}${hasDigits ? `, ${km(mgrs.east)} österut och ${km(mgrs.north)} norrut` : ''}`}
    >
      <View style={s.square} onLayout={(e) => setSize(e.nativeEvent.layout.width)}>
        {size > 0 && (
          <Svg width={size} height={size}>
            <Rect width={size} height={size} fill="#ffc448" />
            {Array.from({ length: 11 }, (_, i) => {
              const p = Math.min(size - 0.5, Math.max(0.5, (i * size) / 10));
              const w = i % 5 ? 0.6 : 1.8;
              return [
                <Line key={`v${i}`} x1={p} x2={p} y1={0} y2={size} stroke="#16181a" strokeWidth={w} />,
                <Line key={`h${i}`} y1={p} y2={p} x1={0} x2={size} stroke="#16181a" strokeWidth={w} />,
              ];
            })}
            {hasDigits && (
              <>
                <Path d={`M${x} ${size}V${y}H0`} stroke="#a8127f" strokeWidth={3} fill="none" />
                {cell > 12 ? (
                  <Rect x={x - cell / 2} y={y - cell / 2} width={cell} height={cell} fill="#a8127f" />
                ) : (
                  <Circle cx={x} cy={y} r={6} fill="#a8127f" stroke="#ffffff" strokeWidth={2} />
                )}
              </>
            )}
          </Svg>
        )}
      </View>
      <View style={s.legend}>
        <View>
          <Type variant="heading">{mgrs.square}</Type>
          <Type variant="small" color="muted">100 km-ruta</Type>
        </View>
        {hasDigits && (
          <>
            <View>
              <Type variant="value">{km(mgrs.east)}</Type>
              <Type variant="small" color="muted">österut</Type>
            </View>
            <View>
              <Type variant="value">{km(mgrs.north)}</Type>
              <Type variant="small" color="muted">norrut</Type>
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flexDirection: 'row', gap: 18 },
  square: { flex: 1, aspectRatio: 1, maxWidth: 300 },
  legend: { gap: 18, minWidth: 84 },
});
