/** Épicycles de Fourier : une forme fermée devient une somme de cercles qui tournent. */
export type Point = [x: number, y: number];
export interface Circle { freq: number; radius: number; phase: number }

/** Répartit n points à distance égale le long du tracé, refermé sur lui-même. */
export function resample(path: Point[], n = 256): Point[] {
  const loop = [...path, path[0]], len = [0];
  for (let i = 1; i < loop.length; i++) len.push(len[i - 1] + Math.hypot(loop[i][0] - loop[i - 1][0], loop[i][1] - loop[i - 1][1]));
  const total = len[len.length - 1] || 1, out: Point[] = [];
  for (let i = 0, k = 1; i < n; i++) {
    const d = (i / n) * total;
    while (k < len.length - 1 && len[k] < d) k++;
    const t = (d - len[k - 1]) / (len[k] - len[k - 1] || 1);
    out.push([loop[k - 1][0] + (loop[k][0] - loop[k - 1][0]) * t, loop[k - 1][1] + (loop[k][1] - loop[k - 1][1]) * t]);
  }
  return out;
}

export function circlesOf(path: Point[]): Circle[] {
  const pts = resample(path), n = pts.length, out: Circle[] = [];
  for (let k = 0; k < n; k++) {
    let re = 0, im = 0;
    for (let i = 0; i < n; i++) {
      const a = (-2 * Math.PI * k * i) / n, c = Math.cos(a), s = Math.sin(a);
      re += pts[i][0] * c - pts[i][1] * s; im += pts[i][0] * s + pts[i][1] * c;
    }
    out.push({ freq: k > n / 2 ? k - n : k, radius: Math.hypot(re, im) / n, phase: Math.atan2(im, re) });
  }
  return out.sort((a, b) => (a.freq === 0 ? -1 : b.freq === 0 ? 1 : b.radius - a.radius));
}

/** Pointe du dernier cercle à l'instant t (0 à 1) ; `visit` reçoit chaque centre au passage. */
export function tip(circles: Circle[], count: number, t: number, visit?: (x: number, y: number, r: number) => void): Point {
  let x = 0, y = 0;
  for (let i = 0; i <= Math.min(count, circles.length - 1); i++) {
    const { freq, radius, phase } = circles[i];
    if (i > 0) visit?.(x, y, radius);
    x += radius * Math.cos(2 * Math.PI * freq * t + phase); y += radius * Math.sin(2 * Math.PI * freq * t + phase);
  }
  return [x, y];
}

/** Les initiales JH d'un seul trait, dans un carré de -1 à 1. */
export const INITIALS: Point[] = (() => {
  const curve = (a: Point, b: Point, c: Point, d: Point): Point[] => Array.from({ length: 14 }, (_, i) => {
    const t = i / 14, u = 1 - t;
    return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]) as Point;
  });
  return [
    ...curve([-0.62, -0.72], [-0.6, -0.2], [-0.6, 0.1], [-0.6, 0.42]),
    ...curve([-0.6, 0.42], [-0.6, 0.86], [-1.12, 0.86], [-1.12, 0.36]),
    ...curve([-1.12, 0.36], [-1.0, 0.36], [-0.95, 0.36], [-0.92, 0.36]),
    ...curve([-0.92, 0.36], [-0.92, 0.62], [-0.8, 0.62], [-0.8, 0.4]),
    ...curve([-0.8, 0.4], [-0.8, 0.0], [-0.8, -0.3], [-0.8, -0.72]),
    ...curve([-0.8, -0.72], [-0.6, -0.72], [-0.3, -0.72], [-0.16, -0.72]),
    ...curve([-0.16, -0.72], [-0.16, -0.4], [-0.16, -0.2], [-0.16, -0.1]),
    ...curve([-0.16, -0.1], [0.1, -0.1], [0.4, -0.1], [0.62, -0.1]),
    ...curve([0.62, -0.1], [0.62, -0.3], [0.62, -0.5], [0.62, -0.72]),
    ...curve([0.62, -0.72], [0.7, -0.72], [0.78, -0.72], [0.84, -0.72]),
    ...curve([0.84, -0.72], [0.84, -0.2], [0.84, 0.3], [0.84, 0.74]),
    ...curve([0.84, 0.74], [0.76, 0.74], [0.7, 0.74], [0.62, 0.74]),
    ...curve([0.62, 0.74], [0.62, 0.5], [0.62, 0.3], [0.62, 0.1]),
    ...curve([0.62, 0.1], [0.4, 0.1], [0.1, 0.1], [-0.16, 0.1]),
    ...curve([-0.16, 0.1], [-0.16, 0.3], [-0.16, 0.5], [-0.16, 0.74]),
    ...curve([-0.16, 0.74], [-0.24, 0.74], [-0.3, 0.74], [-0.38, 0.74]),
    ...curve([-0.38, 0.74], [-0.38, 0.2], [-0.38, -0.2], [-0.38, -0.54]),
    ...curve([-0.38, -0.54], [-0.5, -0.54], [-0.58, -0.6], [-0.62, -0.72]),
  ];
})();
