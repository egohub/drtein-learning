import { useId, useMemo } from 'react';
import { CURVES, CURVE_SIZE } from '../waveforms.js';

/** Course artwork: the characteristic curve of the specialty. */
export default function Curve({ name, tone = 'light' }) {
  const id = useId();
  const lines = useMemo(() => (CURVES[name] ?? CURVES.ecg)(), [name]);
  const { width, height } = CURVE_SIZE;
  return (
    <svg
      className={`dt-curve dt-curve--${tone}`}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <pattern id={id} width="20" height="20" patternUnits="userSpaceOnUse">
          <path className="dt-curve__grid" d="M20 0H0V20" />
        </pattern>
      </defs>
      <rect width={width} height={height} fill={`url(#${id})`} />
      {lines.map((line, i) => (
        <path key={i} className={line.muted ? 'dt-curve__line dt-curve__line--muted' : 'dt-curve__line'} d={line.d} />
      ))}
    </svg>
  );
}
