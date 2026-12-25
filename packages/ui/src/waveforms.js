/**
 * The curves that identify each specialty, computed rather than drawn by hand.
 * They are teaching illustrations, not recordings from patients.
 */
const gauss = (t, centre, width, height) => height * Math.exp(-((t - centre) ** 2) / (2 * width ** 2));
const sigmoid = (x) => 1 / (1 + Math.exp(-x));

/** One lead II beat in millivolts-as-mm (10 mm = 1 mV). `t` is ms from the start of the beat. */
export function ecgBeat(t, { stElevation = 0 } = {}) {
  const base = gauss(t, 90, 24, 1.4) + gauss(t, 196, 7, -0.9) + gauss(t, 216, 9, 9.5) + gauss(t, 238, 8, -1.4);
  const st = stElevation * sigmoid((t - 236) / 6) * (1 - sigmoid((t - 480) / 24));
  const tWave = gauss(t, 440, stElevation ? 50 : 44, stElevation ? 3 : 2.6);
  return base + st + tWave;
}

const toPath = (points) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
const sample = (from, to, step, fn) => {
  const points = [];
  for (let x = from; x <= to; x += step) points.push(fn(x));
  return points;
};

/** ECG at 25 mm/s and 10 mm/mV, on a paper `mm` units per millimetre. */
export function ecgPath({ widthMm, baselineMm, mm, rr = 800, stElevation = 0 }) {
  const msPerMm = 40;
  return toPath(
    sample(0, widthMm, 0.1, (x) => [x * mm, (baselineMm - ecgBeat((x * msPerMm) % rr, { stElevation })) * mm]),
  );
}

const W = 320;
const H = 160;

function arterial() {
  const beat = (t) => {
    const up = sigmoid((t - 0.1) / 0.018);
    return up * (0.95 * Math.exp(-Math.max(0, t - 0.15) * 2.1)) + gauss(t, 0.46, 0.035, 0.12) - gauss(t, 0.39, 0.02, 0.07);
  };
  // Each beat falls back to the diastolic level the next one starts from.
  const end = beat(1);
  return [{ d: toPath(sample(0, W, 1, (x) => {
    const t = (x / 92) % 1;
    return [x, 132 - 96 * (beat(t) - end * t)];
  })) }];
}

function flowVolume() {
  const expiratory = sample(0, 1, 0.01, (v) => [70 + v * 180, 88 - 58 * (v < 0.12 ? Math.sin((v / 0.12) * (Math.PI / 2)) : 1 - (v - 0.12) / 0.88)]);
  const inspiratory = sample(0, 1, 0.02, (v) => [250 - v * 180, 88 + 42 * Math.sin(v * Math.PI)]);
  return [{ d: `M40 88H290`, muted: true }, { d: `${toPath([...expiratory, ...inspiratory])}Z` }];
}

/** Quiet breathing with one full breath in and out: tidal volume inside vital capacity. */
function spirogram() {
  const breath = (x) => 12 * Math.sin((x / 34) * 2 * Math.PI);
  const full = (x) => gauss(x, 168, 15, 42) - gauss(x, 208, 15, 34);
  return [
    { d: 'M0 34H320M0 124H320', muted: true },
    { d: toPath(sample(0, W, 1, (x) => {
      const quiet = 1 - gauss(x, 188, 26, 1);
      return [x, 82 - breath(x) * quiet - full(x)];
    })) },
  ];
}

/** Renal glucose titration: filtered load, and excretion once the transport maximum is passed. */
function titration() {
  const softplus = (x, k) => Math.log(1 + Math.exp(x * k)) / k;
  const filtered = (x) => 0.36 * (x - 20);
  const excreted = (x) => 0.36 * softplus(x - 150, 0.06);
  const line = (fn) => toPath(sample(20, 300, 2, (x) => [x, 130 - fn(x)]));
  return [{ d: line(filtered), muted: true }, { d: line((x) => filtered(x) - excreted(x)) }, { d: line(excreted), muted: true }];
}

/** GFR stays level across the autoregulated range of arterial pressure. */
function autoregulation() {
  const gfr = (x) => 78 * sigmoid((x - 78) / 15) + 0.03 * x + gauss(x, 330, 26, 22);
  return [{ d: 'M112 28V132M272 28V132', muted: true }, { d: toPath(sample(20, 306, 2, (x) => [x, 130 - gfr(x)])) }];
}

export const CURVES = {
  ecg: () => [{ d: ecgPath({ widthMm: 53.4, baselineMm: 17, mm: 6 }) }],
  arterial,
  flowVolume,
  spirogram,
  titration,
  autoregulation,
};
export const CURVE_SIZE = { width: W, height: H };
