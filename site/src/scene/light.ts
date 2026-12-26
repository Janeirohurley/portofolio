/** La lumière des collines selon l'heure de Bujumbura (UTC+2, sans heure d'été). */
export type RGB = [number, number, number];

export interface Light {
  skyTop: RGB; skyLow: RGB; low: RGB; high: RGB; sun: RGB; lake: RGB;
  ambient: number; lamps: number; sunDir: RGB; darkSky: boolean;
}

const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB;

type Key = [hour: number, skyTop: string, skyLow: string, low: string, high: string, sun: string, lake: string, ambient: number, lamps: number];

const KEYS: Key[] = [
  [0, '#061427', '#16365a', '#0b2b2c', '#14423a', '#5f86b8', '#1a3f66', 0.62, 1],
  [4.8, '#0b2140', '#3a5a78', '#0d3131', '#184a3f', '#7f9cc0', '#2d5275', 0.62, 1],
  [6.2, '#6fb0cd', '#ffd3a1', '#1c5a41', '#4f8f4c', '#ffcf94', '#f2c9a2', 0.5, 0.25],
  [8, '#55b0de', '#d9f0f0', '#17613f', '#5fa548', '#fff3d6', '#9fd2e2', 0.5, 0],
  [16.7, '#4aa9dc', '#e2f1e6', '#17613f', '#66a845', '#ffefc4', '#a9d6e0', 0.5, 0],
  [17.8, '#2c6f9d', '#ffb869', '#1d533a', '#7d8f3a', '#ffb055', '#f3b277', 0.45, 0.3],
  [18.6, '#123359', '#e8703f', '#123a33', '#3f5a36', '#ff8a4a', '#a8603f', 0.5, 0.85],
  [20, '#071a33', '#1d4066', '#0b2b2c', '#14423a', '#5f86b8', '#1f466e', 0.62, 1],
  [24, '#061427', '#16365a', '#0b2b2c', '#14423a', '#5f86b8', '#1a3f66', 0.62, 1],
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: RGB, b: RGB, t: number): RGB => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

export function lightAt(hour: number): Light {
  const h = ((hour % 24) + 24) % 24;
  let i = 0;
  while (i < KEYS.length - 2 && KEYS[i + 1][0] <= h) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const t = (h - a[0]) / (b[0] - a[0]);
  const c = (n: 1 | 2 | 3 | 4 | 5 | 6) => mix3(hex(a[n]), hex(b[n]), t);
  const skyTop = c(1);
  // Le soleil passe d'est (droite) en ouest (gauche) ; la nuit, la lune éclaire de haut.
  const day = (h - 6) / 12;
  const night = h < 5.4 || h > 18.9;
  const angle = Math.PI * Math.min(0.94, Math.max(0.06, day));
  const sunDir: RGB = night ? [0.35, 0.75, -0.4] : [Math.cos(angle), Math.sin(angle) * 0.8 + 0.12, -0.35];
  const luma = 0.3 * skyTop[0] + 0.59 * skyTop[1] + 0.11 * skyTop[2];
  return { skyTop, skyLow: c(2), low: c(3), high: c(4), sun: c(5), lake: c(6), ambient: mix(a[7], b[7], t), lamps: mix(a[8], b[8], t), sunDir, darkSky: luma < 0.42 };
}

export const css = ([r, g, b]: RGB) => `rgb(${Math.round(r * 255)} ${Math.round(g * 255)} ${Math.round(b * 255)})`;

export function bujumburaHour(now = new Date()): number {
  return (now.getUTCHours() + 2 + now.getUTCMinutes() / 60) % 24;
}

export function clock(hour: number): string {
  const m = Math.round(hour * 60) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}
