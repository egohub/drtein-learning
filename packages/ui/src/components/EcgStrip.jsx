import { useId, useMemo } from 'react';
import { ecgPath } from '../waveforms.js';

const MM = 6;
const WIDTH_MM = 70;
const HEIGHT_MM = 25;

/** Lead II rhythm strip on scaled ECG paper: 25 mm/s, 10 mm/mV. */
export default function EcgStrip({ label, stElevation = 0 }) {
  const id = useId();
  const d = useMemo(() => ecgPath({ widthMm: WIDTH_MM, baselineMm: 18, mm: MM, stElevation }), [stElevation]);
  return (
    <svg className="dt-ecg" viewBox={`0 0 ${WIDTH_MM * MM} ${HEIGHT_MM * MM}`} role="img" aria-label={label}>
      <defs>
        <pattern id={`${id}s`} width={MM} height={MM} patternUnits="userSpaceOnUse">
          <path className="dt-ecg__small" d={`M${MM} 0H0V${MM}`} />
        </pattern>
        <pattern id={`${id}l`} width={MM * 5} height={MM * 5} patternUnits="userSpaceOnUse">
          <rect width={MM * 5} height={MM * 5} fill={`url(#${id}s)`} />
          <path className="dt-ecg__large" d={`M${MM * 5} 0H0V${MM * 5}`} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id}l)`} />
      <path className="dt-ecg__trace" d={d} pathLength="1" />
      <text x="8" y="20" className="dt-ecg__lead">II</text>
    </svg>
  );
}
