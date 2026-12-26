import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { circlesOf, INITIALS, tip, type Point } from '../scene/fourier';
import { calm, runWhileVisible } from '../hooks';

const TURN = 9; // secondes pour un tour complet

export default function Draw() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [count, setCount] = useState(60);
  const state = useRef({ circles: circlesOf(INITIALS), count: 60, start: 0, stroke: null as Point[] | null, finger: -1 });
  useEffect(() => { state.current.count = count; }, [count]);

  useEffect(() => {
    const cv = canvas.current!, g = cv.getContext('2d')!, still = calm(), steps = 420;
    let whole: Point[] = [], from: unknown = null, using = 0;
    return runWhileVisible(cv, (ms) => {
      const s = state.current, r = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight, k = Math.min(w / 2.6, h / 2.1);
      if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
      g.setTransform(r * k, 0, 0, r * k, (w * r) / 2, (h * r) / 2);
      g.clearRect(-5, -5, 10, 10);
      g.lineJoin = g.lineCap = 'round';
      const line = (pts: Point[], color: string, width: number, close = false) => {
        g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        if (close) g.closePath();
        g.strokeStyle = color; g.lineWidth = width / k; g.stroke();
      };
      if (s.stroke) { line(s.stroke, '#ffffff', 4); return; }
      if (!s.start) s.start = ms;
      const turn = (ms - s.start) / 1000 / TURN, t = still ? 0.999 : turn % 1, full = still || turn >= 1;
      if (from !== s.circles || using !== s.count) {
        from = s.circles; using = s.count;
        whole = Array.from({ length: steps + 1 }, (_, i) => tip(s.circles, s.count, i / steps));
      }
      if (full) line(whole, 'rgb(255 255 255 / .4)', 4, true);
      const now = whole.slice(0, Math.floor(t * steps) + 1);
      if (now.length > 1) line(now, '#ffffff', 5);
      const arms: Point[] = [];
      tip(s.circles, s.count, t, (x, y, rad) => {
        arms.push([x, y]);
        if (rad * k > 1.5) { g.beginPath(); g.arc(x, y, rad, 0, 7); g.strokeStyle = 'rgb(255 255 255 / .38)'; g.lineWidth = 1.2 / k; g.stroke(); }
      });
      const end = tip(s.circles, s.count, t);
      line([...arms, end], '#ffd23f', 1.8);
      g.beginPath(); g.arc(end[0], end[1], 7 / k, 0, 7); g.fillStyle = '#ffd23f'; g.fill();
    });
  }, []);

  const at = (e: PointerEvent): Point => {
    const b = canvas.current!.getBoundingClientRect(), k = Math.min(b.width / 2.6, b.height / 2.1);
    return [(e.clientX - b.left - b.width / 2) / k, (e.clientY - b.top - b.height / 2) / k];
  };
  // Un seul doigt dessine à la fois : les autres sont ignorés jusqu'à la fin du trait
  const start = (e: PointerEvent) => {
    const s = state.current;
    if (s.stroke) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    s.finger = e.pointerId;
    s.stroke = [at(e)];
  };
  const finish = (e: PointerEvent) => {
    const s = state.current;
    if (e.pointerId !== s.finger) return;
    if (s.stroke && s.stroke.length > 8) { s.circles = circlesOf(s.stroke); s.start = 0; }
    s.stroke = null;
    s.finger = -1;
  };
  return (
    <div className="draw">
      <canvas ref={canvas} role="img" aria-label="Des cercles qui tournent et dessinent les initiales J et H, ou votre propre dessin"
        onPointerDown={start}
        onPointerMove={(e) => { if (e.pointerId === state.current.finger) state.current.stroke?.push(at(e)); }} onPointerUp={finish} onPointerCancel={finish} />
      <div className="draw-tools">
        <label htmlFor="cercles">{count} {count > 1 ? 'cercles' : 'cercle'}</label>
        <input id="cercles" type="range" min="1" max="120" value={count} onChange={(e) => setCount(Number(e.target.value))} />
        <button type="button" onClick={() => { state.current.circles = circlesOf(INITIALS); state.current.start = 0; }}>Remettre mes initiales</button>
      </div>
    </div>
  );
}
