import React from 'react';
import Svg, { Circle, Line, Path, G } from 'react-native-svg';
import { colors } from '../theme';

const polar = (c, r, deg) => {
  const a = (deg * Math.PI) / 180;
  return [c + r * Math.sin(a), c - r * Math.cos(a)];
};

const arcPath = (c, r, a1, a2) => {
  const [x1, y1] = polar(c, r, a1);
  const [x2, y2] = polar(c, r, a2);
  const large = a2 - a1 > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
};

// minutos del día -> grados en un dial de 12 h (720 min = 360°)
const toDeg = (min) => ((min % 720) / 720) * 360;

export default function AnalogClock({ size, now, tasks }) {
  const c = size / 2;
  const ring = 7;                   // borde grueso
  const R = c - ring / 2 - 2;       // radio de la línea del aro

  const mins = now.getHours() * 60 + now.getMinutes();
  const hourDeg = toDeg(mins) + (now.getSeconds() / 60 / 720) * 360;
  const minDeg = ((now.getMinutes() + now.getSeconds() / 60) / 60) * 360;

  // El dial muestra 12 h: las tareas de la mitad del día actual (AM o PM)
  const ps = now.getHours() < 12 ? 0 : 720;
  const pe = ps + 720;
  const arcs = tasks
    .map((t) => ({
      color: t.color,
      id: t.id,
      s: Math.max(t.startMin, ps),
      e: Math.min(t.endMin, pe),
    }))
    .filter((a) => a.e > a.s);

  // aguja de minutos: línea fina con rombo (trompo) cerca de la punta
  const minTip = c - R * 0.82;
  const dY = c - R * 0.73;
  const dh = size * 0.0145;
  const dw = size * 0.0088;
  const diamond = `M ${c} ${dY - dh} L ${c + dw} ${dY} L ${c} ${dY + dh} L ${c - dw} ${dY} Z`;

  // aguja de hora: línea gruesa con triángulo invertido en la punta
  const apexY = c - R * 0.54;
  const baseY = c - R * 0.64;
  const tw = size * 0.025;
  const triangle = `M ${c - tw} ${baseY} L ${c + tw} ${baseY} L ${c} ${apexY} Z`;

  return (
    <Svg width={size} height={size}>
      {/* cristal: transparencia plana del blanco (#F0E1C9); subí/bajá fillOpacity a gusto */}
      <Circle cx={c} cy={c} r={R} fill="#f0e1c9" fillOpacity={0.25} />
      {/* aro grueso */}
      <Circle cx={c} cy={c} r={R} stroke={colors.navy} strokeWidth={ring} fill="none" />

      {/* arcos de tareas sobre el aro */}
      {arcs.map((a) => {
        const a1 = toDeg(a.s - ps);
        let a2 = toDeg(a.e - ps);
        if (a.e - a.s >= 720) a2 = a1 + 359.9;
        else if (a2 <= a1) a2 += 360;
        return (
          <Path
            key={a.id}
            d={arcPath(c, R, a1, a2)}
            stroke={a.color}
            strokeWidth={ring + 2}
            strokeLinecap="butt"
            fill="none"
          />
        );
      })}

      {/* marcas de las horas: más largas; 12, 3, 6 y 9 más anchas y más largas */}
      {Array.from({ length: 12 }).map((_, i) => {
        const deg = i * 30;
        const quarter = i % 3 === 0;
        const len = size * (quarter ? 0.073 : 0.05);
        const [x1, y1] = polar(c, R - ring / 2 - 0.5, deg);
        const [x2, y2] = polar(c, R - ring / 2 - 0.5 - len, deg);
        return (
          <Line
            key={i}
            x1={x1} y1={y1} x2={x2} y2={y2}
            stroke={colors.navy}
            strokeWidth={quarter ? 2.4 : 1.6}
          />
        );
      })}

      {/* aguja de minutos */}
      <G rotation={minDeg} origin={`${c}, ${c}`}>
        <Line x1={c} y1={c} x2={c} y2={minTip} stroke={colors.navy} strokeWidth={2.6} />
        <Path d={diamond} fill={colors.navy} />
      </G>

      {/* aguja de hora: triángulo invertido */}
      <G rotation={hourDeg} origin={`${c}, ${c}`}>
        <Line x1={c} y1={c} x2={c} y2={apexY} stroke={colors.bordo} strokeWidth={2.8} />
        <Path d={triangle} fill={colors.bordo} />
      </G>

      {/* centro: unas 5 veces el grosor de la aguja */}
      <Circle cx={c} cy={c} r={R * 0.046} fill={colors.bordo} />
    </Svg>
  );
}
