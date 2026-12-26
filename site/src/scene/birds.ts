/** Trois grues qui traversent lentement les collines, puis reviennent. Ailes articulées, calculées par la carte graphique. */
import type { RGB } from './light';

const VS = `attribute vec3 p;attribute vec3 c;uniform mat4 m;uniform vec3 at;uniform float way,beat,lag,size;varying vec3 vC;varying float vD,vU;
void main(){float s=abs(p.z),k=sign(p.z),j=.95;
float a=min(s,j),b=max(s-j,0.);
vec3 q=vec3(p.x-b*.1,p.y+sin(beat)*a+sin(lag)*b,k*(cos(beat)*a+cos(lag)*b));
q=vec3(q.x*way,q.y,q.z*way);
float r=.52;q=vec3(q.x,q.y*cos(r)-q.z*sin(r),q.y*sin(r)+q.z*cos(r));
vec4 o=m*vec4(at+q*size,1.);vD=o.w;vC=c;vU=.86+.22*k*way*sin(beat);gl_Position=o;}`;
const FS = `precision highp float;varying vec3 vC;varying float vD,vU;uniform vec3 fog,sun;uniform float amb;
void main(){vec3 c=vC*vU*(amb+.55*sun);float k=1.-exp(-pow(vD*.0098,1.9));gl_FragColor=vec4(mix(c,fog,k*.8),1.);}`;

const GREY: RGB = [0.5, 0.54, 0.58], PALE: RGB = [0.8, 0.83, 0.85], WHITE: RGB = [1, 0.99, 0.95], DARK: RGB = [0.13, 0.13, 0.17], GOLD: RGB = [1, 0.75, 0.16];
const points: number[] = [], colors: number[] = [];
const face = (color: RGB, ...v: RGB[]) => { for (let i = 1; i < v.length - 1; i++) for (const q of [v[0], v[i], v[i + 1]]) { points.push(...q); colors.push(...color); } };
face(GREY, [0.62, 0.03, 0], [0.2, 0.19, 0], [-0.55, 0.06, 0], [-0.2, -0.17, 0], [0.3, -0.14, 0]);
face(GREY, [0.62, 0.03, 0], [0.1, 0.02, 0.16], [-0.6, 0.04, 0], [0.1, 0.02, -0.16]);
face(DARK, [-0.45, 0.07, 0.03], [-0.86, 0.0, 0.1], [-0.86, 0.0, -0.1]);
face(PALE, [0.52, 0.09, 0], [1.22, 0.17, 0], [1.22, 0.08, 0], [0.52, -0.05, 0]);
face(PALE, [1.18, 0.2, 0], [1.4, 0.17, 0], [1.36, 0.06, 0], [1.18, 0.06, 0]);
face(DARK, [1.36, 0.15, 0], [1.62, 0.09, 0], [1.36, 0.08, 0]);
face(GOLD, [1.3, 0.18, 0], [1.02, 0.36, 0], [1.14, 0.17, 0]);
face(DARK, [-0.45, 0.0, 0], [-1.42, -0.02, 0], [-1.42, -0.07, 0], [-0.45, -0.07, 0]);
for (const k of [1, -1]) {
  face(WHITE, [0.36, 0.05, 0.05 * k], [0.42, 0.05, 0.95 * k], [-0.3, 0.05, 0.95 * k], [-0.34, 0.05, 0.05 * k]);
  face(DARK, [0.42, 0.05, 0.95 * k], [0.27, 0.05, 1.55 * k], [0.04, 0.05, 2.15 * k], [-0.12, 0.05, 2.05 * k], [-0.3, 0.05, 1.4 * k], [-0.3, 0.05, 0.95 * k]);
}

/** Place de l'oiseau n : une traversée de 55 s, une courte absence, puis le retour dans l'autre sens. */
export function flight(n: number, time: number) {
  const t = time + 9 - n * 2.6, lap = Math.floor(t / 66), u = (t - lap * 66) / 55, way = lap % 2 ? 1 : -1;
  const far = 43 + n * 7, reach = 40 + far * 0.3;
  const glide = 0.35 + 0.65 * Math.max(0, Math.sin(t * 0.55 + n * 2)); // quelques battements, puis elles planent
  const beat = 0.12 + Math.sin(t * 3.1 + n * 1.7) * 0.5 * glide, lag = -0.02 + Math.sin(t * 3.1 + n * 1.7 - 0.8) * 0.62 * glide;
  const at: RGB = [way * (u * 2 - 1) * reach, 10.7 + n * 1.0 + Math.sin(t * 0.21 + n) * 0.7, 25 - far];
  return { shown: t > 0 && u < 1, way, at, beat, lag };
}

export function createBirds(gl: WebGLRenderingContext, program: (vs: string, fs: string) => WebGLProgram) {
  const pr = program(VS, FS), at = (n: string) => gl.getUniformLocation(pr, n);
  const buffer = (data: number[]) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); return b; };
  const shape = buffer(points), paint = buffer(colors), u = Object.fromEntries(['m', 'at', 'way', 'beat', 'lag', 'size', 'fog', 'sun', 'amb'].map((n) => [n, at(n)]));
  return (m: Float32Array, time: number, light: { fog: RGB; sun: RGB; ambient: number }) => {
    gl.useProgram(pr);
    gl.uniformMatrix4fv(u.m, false, m); gl.uniform3fv(u.fog, light.fog); gl.uniform3fv(u.sun, light.sun); gl.uniform1f(u.amb, light.ambient);
    const bind = (n: string, b: WebGLBuffer | null) => { const l = gl.getAttribLocation(pr, n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 0, 0); return l; };
    const a = bind('p', shape), b = bind('c', paint);
    for (let n = 0; n < 3; n++) {
      const f = flight(n, time);
      if (!f.shown) continue;
      gl.uniform3fv(u.at, f.at); gl.uniform1f(u.way, f.way); gl.uniform1f(u.beat, f.beat); gl.uniform1f(u.lag, f.lag); gl.uniform1f(u.size, 1.3);
      gl.drawArrays(gl.TRIANGLES, 0, points.length / 3);
    }
    gl.disableVertexAttribArray(a); gl.disableVertexAttribArray(b);
  };
}
