/** Des collines du Burundi en WebGL, écrites à la main : une grille, un lac, des maisons. Aucune bibliothèque 3D. */
import { createBirds } from './birds';
import { lightAt, type RGB } from './light';

// --- Relief -----------------------------------------------------------------
const hash = (x: number, y: number) => {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
};
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
function noise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y), u = smooth(x - xi), v = smooth(y - yi);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const step = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Hauteur du sol ; sous zéro, c'est le lac. Il occupe le creux, les collines montent sur les bords et vers le fond. */
export function ground(x: number, z: number): number {
  const far = -z;
  const round = noise(x * 0.075 + 4.2, z * 0.075 + 9.1);
  const small = noise(x * 0.19 + 31, z * 0.19 + 7);
  const h = Math.pow(round, 1.5) * 11 + small * 2.2;
  const bed = Math.abs(x + 5 + Math.sin(z * 0.045) * 9);
  const basin = 1 - step(1.5, 15, bed);
  const rise = step(24, 120, far) * 8;
  return h * (0.7 + 0.3 * step(0, 30, bed)) + rise + step(8, 30, bed) * 2.2 - basin * 9 - 2.4;
}

const VS = `attribute vec3 p;attribute vec3 n;uniform mat4 m;varying vec3 vP;varying vec3 vN;varying float vD;
void main(){vP=p;vN=n;vec4 c=m*vec4(p.x,max(p.y,0.),p.z,1.);vD=c.w;gl_Position=c;}`;
const FS = `#extension GL_OES_standard_derivatives : enable
precision highp float;varying vec3 vP;varying vec3 vN;varying float vD;
uniform vec3 low,high,sun,dir,fog,lake,top;uniform float amb,t,lamps;
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define H(a) fract(sin(dot(a,vec2(41.3,289.1)))*43758.5)
return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
void main(){
  vec3 N=normalize(vN);float d=max(dot(N,normalize(dir)),0.);
  vec3 c=mix(low,high,smoothstep(0.,11.,vP.y));
  // Les parcelles cultivées, serrées comme sur les vraies collines
  vec2 q=mat2(.83,-.56,.56,.83)*vP.xz*.62;q.x+=floor(q.y)*.37;vec2 id=floor(q);vec2 f=fract(q);
  float near=1.-smoothstep(24.,85.,vD);
  float r=h2(id);c*=1.+(r-.5)*.5*near;c=mix(c,high*vec3(1.35,1.12,.62),step(.86,r)*.55*near);
  float hedge=1.-smoothstep(0.,.07,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));c*=1.-hedge*.28*near;
  c*=amb+d*1.02;c+=sun*pow(d,3.)*.10;
  // Courbes de niveau
  float g=vP.y/1.15;float w=fwidth(g);float line=1.-smoothstep(w*.6,w*1.7,abs(fract(g-.5)-.5));
  c=mix(c,mix(c,sun,.55),line*.6*(1.-smoothstep(30.,105.,vD)));
  // Le lac : reflet du ciel, rides fines, rive claire
  float water=1.-smoothstep(-fwidth(vP.y),fwidth(vP.y),vP.y);
  float rip=vn(vec2(vP.x*.35+t*.10,vP.z*1.9-t*.22))*.6+vn(vec2(vP.x*.9-t*.16,vP.z*4.2+t*.3))*.4;
  vec3 wc=mix(top,lake,smoothstep(8.,60.,vD)*.75+.2);wc+=(rip-.5)*.10*(1.-smoothstep(20.,90.,vD));
  wc=mix(wc,wc+sun*.12,smoothstep(-.5,0.,vP.y));
  c=mix(c,wc,water);
  float k=1.-exp(-pow(vD*.0098,1.9));gl_FragColor=vec4(mix(c,fog,clamp(k,0.,.96)),1.);
}`;
const PVS = `attribute vec4 p;uniform mat4 m;uniform float px,lamps,t;varying float vL;varying float vD;
void main(){vec4 c=m*vec4(p.xyz,1.);gl_Position=c;vD=c.w;vL=.72+.28*sin(t*1.3+p.w*40.);
gl_PointSize=max(1.5,px*mix(.24,1.05,lamps)/c.w);}`;
const PFS = `precision highp float;varying float vL;varying float vD;uniform float lamps;uniform vec3 fog;
void main(){vec2 q=gl_PointCoord-.5;float r=length(q);float far=smoothstep(30.,105.,vD);
float roof=step(max(abs(q.x),abs(q.y)*1.5),.45);float glow=exp(-r*r*34.)+.55*exp(-r*r*400.);
vec3 day=mix(vec3(.93,.90,.84),fog,far*.85);vec3 night=vec3(1.,.80,.44);
float a=mix(roof*.95,min(1.,glow*vL*1.25),smoothstep(.05,.45,lamps))*mix(1.-far*.6,1.-far*.35,lamps);
gl_FragColor=vec4(mix(day,night,smoothstep(.05,.45,lamps)),a);}`;

// Le chemin du parcours : des lanternes posées sur le sol, allumées une à une
const TVS = `attribute vec4 p;uniform mat4 m;uniform float px,lit;varying float vOn;varying float vD;
void main(){vec4 c=m*vec4(p.xyz,1.);gl_Position=c;vD=c.w;vOn=1.-smoothstep(lit-.004,lit+.012,p.w);
gl_PointSize=clamp(px*(.5+.75*vOn)/c.w,4.,60.);}`;
const TFS = `precision highp float;varying float vOn;varying float vD;uniform float night;
void main(){float r=length(gl_PointCoord-.5)*2.;float core=1.-smoothstep(.30,.42,r);float ring=1.-smoothstep(.46,.60,r);float halo=exp(-r*r*3.2)*(1.-smoothstep(.8,1.,r));
vec3 c=mix(vec3(.10,.16,.12),vec3(1.,.80,.18),core);float on=max(ring,halo*mix(.25,.75,night));c=mix(vec3(1.,.80,.30),c,ring);
float off=(1.-smoothstep(.34,.5,r))*.6;gl_FragColor=vec4(mix(vec3(1.),c,vOn),mix(off,on,vOn));}`;

/** Les étapes du chemin, de la rive aux crêtes : on passe par les sommets que l'on voit. */
const STAGES = [[6, 13], [11, 5], [17, -3], [18, -11], [21, -19], [25, -29], [16, -35], [14, -46], [16, -57], [22, -69], [15, -83]];
export function trail(gap = 0.85): Float32Array {
  const line: number[][] = [];
  for (let i = 0; i < STAGES.length - 1; i++) for (let k = 0; k < 60; k++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map((n) => STAGES[Math.min(STAGES.length - 1, Math.max(0, i + n))]), t = k / 60;
    line.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)));
  }
  const dots: number[][] = [];
  let since = gap;
  line.forEach(([x, z], i) => {
    if (i) since += Math.hypot(x - line[i - 1][0], z - line[i - 1][1]);
    // Plus loin, les lanternes s'espacent pour rester lisibles
    if (since >= gap * (1 + i / line.length)) { dots.push([x, z]); since = 0; }
  });
  return new Float32Array(dots.flatMap(([x, z], i) => [x, Math.max(0, ground(x, z)) + 0.35, z, i / (dots.length - 1)]));
}

// --- Matrices ---------------------------------------------------------------
function perspective(fov: number, aspect: number, near: number, far: number) {
  const f = 1 / Math.tan(fov / 2), r = 1 / (near - far);
  return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * r, -1, 0, 0, 2 * far * near * r, 0];
}
function lookFrom(e: RGB, yaw: number, pitch: number) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const r = [cy, 0, sy], u = [sy * sp, cp, -cy * sp], b = [-sy * cp, sp, cy * cp];
  const dot = (a: number[]) => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]);
  return [r[0], u[0], b[0], 0, r[1], u[1], b[1], 0, r[2], u[2], b[2], 0, dot(r), dot(u), dot(b), 1];
}
function multiply(a: number[], b: number[]) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}

export interface HillsView { width: number; height: number; hour: number; travel: number; look: number; time: number;
  /** Hauteur gagnée par le regard, et part du chemin déjà allumée (sans valeur : pas de chemin). */ rise?: number; lit?: number; turn?: number; side?: number }

export function createHills(gl: WebGLRenderingContext, detail: number) {
  gl.getExtension('OES_standard_derivatives');
  const cols = Math.round(190 * detail), rows = Math.round(230 * detail);
  const pos = new Float32Array(cols * rows * 3), nor = new Float32Array(cols * rows * 3);
  for (let j = 0; j < rows; j++) {
    const v = j / (rows - 1), z = 26 - Math.pow(v, 1.6) * 176;
    for (let i = 0; i < cols; i++) {
      const x = (i / (cols - 1) - 0.5) * (62 + 215 * Math.pow(v, 1.1)), k = (j * cols + i) * 3, e = 0.35;
      const nx = ground(x - e, z) - ground(x + e, z), nz = ground(x, z - e) - ground(x, z + e), l = Math.hypot(nx, 2 * e, nz);
      pos.set([x, ground(x, z), z], k); nor.set([nx / l, (2 * e) / l, nz / l], k);
    }
  }
  const idx = new Uint16Array((cols - 1) * (rows - 1) * 6);
  for (let j = 0, n = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
    const a = j * cols + i;
    idx[n++] = a; idx[n++] = a + 1; idx[n++] = a + cols; idx[n++] = a + 1; idx[n++] = a + cols + 1; idx[n++] = a + cols;
  }
  const homes: number[] = [];
  for (let i = 0; i < 5200 && homes.length < 4 * 620; i++) {
    const z = 14 - Math.pow(hash(i, 3), 0.8) * 120, x = (hash(i, 7) - 0.5) * (50 - z * 1.25), y = ground(x, z);
    if (y > 0.5 && noise(x * 0.16 + 50, z * 0.16) > 0.56) homes.push(x, y + 0.16, z, hash(i, 11));
  }

  const program = (vs: string, fs: string) => {
    const p = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'programme');
    return p;
  };
  const buffer = (target: number, data: Float32Array | Uint16Array) => { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, gl.STATIC_DRAW); return b; };
  const land = program(VS, FS), lamp = program(PVS, PFS), birds = createBirds(gl, program);
  const path = trail(), bPath = buffer(gl.ARRAY_BUFFER, path);
  let steps: WebGLProgram | undefined;
  const bPos = buffer(gl.ARRAY_BUFFER, pos), bNor = buffer(gl.ARRAY_BUFFER, nor), bHome = buffer(gl.ARRAY_BUFFER, new Float32Array(homes)), bIdx = buffer(gl.ELEMENT_ARRAY_BUFFER, idx);
  const cache = new Map<WebGLProgram, Record<string, WebGLUniformLocation | null>>();
  const at = (p: WebGLProgram, n: string) => { const c = cache.get(p) ?? {}; cache.set(p, c); return (c[n] ??= gl.getUniformLocation(p, n)); };
  const attr = (p: WebGLProgram, n: string, b: WebGLBuffer | null, size: number) => { const l = gl.getAttribLocation(p, n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); return l; };

  return function draw({ width, height, hour, travel, look, time, rise = 0, lit, turn = 0, side = 0 }: HillsView) {
    const L = lightAt(hour), aspect = width / height, fov = aspect < 0.8 ? 1.02 : aspect < 1.2 ? 0.85 : 0.7;
    const z = 25 - travel * 24, eye: RGB = [(aspect < 0.8 ? 5 : -4) + Math.sin(travel * 2) * 2 + side, 13 - travel * 3 + rise, z];
    const m = multiply(perspective(fov, aspect, 0.5, 260), lookFrom(eye, look * 0.09 - (aspect < 0.8 ? 0.1 : 0) + turn, aspect < 0.8 ? 0.05 : 0.06));
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    gl.useProgram(land);
    gl.uniformMatrix4fv(at(land, 'm'), false, m);
    for (const [n, v] of [['low', L.low], ['high', L.high], ['sun', L.sun], ['dir', L.sunDir], ['fog', L.skyLow], ['lake', L.lake], ['top', L.skyTop]] as [string, RGB][]) gl.uniform3fv(at(land, n), v);
    gl.uniform1f(at(land, 'amb'), L.ambient); gl.uniform1f(at(land, 't'), time);
    const a1 = attr(land, 'p', bPos, 3), a2 = attr(land, 'n', bNor, 3);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIdx);
    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    gl.disableVertexAttribArray(a1); gl.disableVertexAttribArray(a2);
    birds(m, time, { fog: L.skyLow, sun: L.sun, ambient: L.ambient });
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.useProgram(lamp);
    gl.uniformMatrix4fv(at(lamp, 'm'), false, m);
    gl.uniform1f(at(lamp, 'px'), height * 1.35); gl.uniform1f(at(lamp, 'lamps'), L.lamps); gl.uniform1f(at(lamp, 't'), time); gl.uniform3fv(at(lamp, 'fog'), L.skyLow);
    const a3 = attr(lamp, 'p', bHome, 4);
    gl.drawArrays(gl.POINTS, 0, homes.length / 4);
    gl.disableVertexAttribArray(a3);
    if (lit !== undefined) {
      steps ??= program(TVS, TFS);
      gl.useProgram(steps);
      gl.uniformMatrix4fv(at(steps, 'm'), false, m);
      gl.uniform1f(at(steps, 'px'), height * 1.05); gl.uniform1f(at(steps, 'lit'), lit); gl.uniform1f(at(steps, 'night'), L.lamps);
      const a4 = attr(steps, 'p', bPath, 4);
      gl.drawArrays(gl.POINTS, 0, path.length / 4);
      gl.disableVertexAttribArray(a4);
    }
    gl.depthMask(true);
  };
}
