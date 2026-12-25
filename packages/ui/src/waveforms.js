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

function growth() {
  return [-2, -1, 0, 1, 2].map((z) => ({
    d: toPath(sample(0, W, 4, (x) => [x, 140 - (34 + 62 * Math.sqrt(x / W)) * (1 + z * 0.13) + 8])),
    muted: z !== 0,
  }));
}

function glucose() {
  const curve = (base, peak, at, spread) =>
    toPath(sample(20, 300, 4, (x) => {
      const t = (x - 20) / 280;
      const rise = t < at ? Math.sin((t / at) * (Math.PI / 2)) : Math.exp(-((t - at) ** 2) / spread);
      return [x, 140 - base - peak * rise];
    }));
  return [{ d: curve(14, 36, 0.28, 0.12), muted: true }, { d: curve(36, 70, 0.45, 0.6) }];
}

function dosing() {
  const interval = 46;
  const k = 0.018;
  return [{ d: toPath(sample(0, W, 1, (x) => {
    let c = 0;
    for (let dose = 0; dose <= x; dose += interval) {
      const t = x - dose;
      c += Math.exp(-k * t) - Math.exp(-0.35 * t);
    }
    return [x, 142 - 62 * c];
  })) }, { d: 'M0 34H320', muted: true }];
}

export const CURVES = {
  ecg: () => [{ d: ecgPath({ widthMm: 53.4, baselineMm: 17, mm: 6 }) }],
  arterial,
  flowVolume,
  growth,
  glucose,
  dosing,
};
export const CURVE_SIZE = { width: W, height: H };
