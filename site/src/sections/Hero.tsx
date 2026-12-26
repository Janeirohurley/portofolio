import { useEffect, useRef, useState } from 'react';
import { createHills } from '../scene/hills';
import { bujumburaHour, clock, css, lightAt } from '../scene/light';
import { calm, runWhileVisible } from '../hooks';

export default function Hero() {
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const [hour, setHour] = useState(16.5);
  const [live, setLive] = useState(true);
  const target = useRef(16.5);

  useEffect(() => {
    if (!live) return;
    const tick = () => setHour(bujumburaHour());
    tick();
    const id = setInterval(tick, 20_000);
    return () => clearInterval(id);
  }, [live]);
  useEffect(() => { target.current = hour; }, [hour]);

  useEffect(() => {
    const el = root.current!, cv = canvas.current!, still = calm();
    let born = 0;
    const paint = (h: number) => {
      const l = lightAt(h), s = document.documentElement.style;
      s.setProperty('--sky-top', css(l.skyTop));
      s.setProperty('--sky-low', css(l.skyLow));
      s.setProperty('--on-sky', l.darkSky ? '#ffffff' : '#0c231c');
    };
    let shown = bujumburaHour(), look = 0, wanted = 0;
    target.current = shown;
    paint(shown);
    const small = innerWidth < 700;
    let draw: ReturnType<typeof createHills> | undefined;
    try {
      const gl = cv.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power' });
      if (gl) draw = createHills(gl, small ? 0.66 : 1);
    } catch { /* sans WebGL, le ciel et l'image des collines restent */ }
    el.classList.toggle('flat', !draw);

    let ratio = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75), slow = 0, last = 0, painted = '';
    const frame = (ms: number) => {
      const gap = ms - last; last = ms;
      born ||= ms;
      // Téléphone modeste : on baisse la finesse avant que l'animation ne saccade
      if (gap > 34 && gap < 400 && ++slow > 24 && ratio > 0.8) { ratio *= 0.8; slow = 0; }
      let d = target.current - shown;
      if (d > 12) d -= 24; else if (d < -12) d += 24;
      shown = still || Math.abs(d) < 0.004 ? target.current : (shown + d * 0.09 + 24) % 24;
      look += (wanted - look) * 0.05;
      const w = Math.round(cv.clientWidth * ratio), h = Math.round(cv.clientHeight * ratio);
      const travel = still ? 0 : Math.min(1, Math.max(0, scrollY / el.offsetHeight));
      const key = [w, h, shown.toFixed(3)].join();
      if (still && key === painted) return;
      if (key !== painted) { paint(shown); painted = key; }
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      draw?.({ width: w, height: h, hour: shown, travel, look, time: still ? 24 : (ms - born) / 1000 });
    };
    const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') wanted = (e.clientX / innerWidth) * 2 - 1; };
    addEventListener('pointermove', move, { passive: true });
    const lost = (e: Event) => { e.preventDefault(); el.classList.add('flat'); draw = undefined; };
    cv.addEventListener('webglcontextlost', lost);
    const stop = runWhileVisible(el, frame);
    return () => { stop(); removeEventListener('pointermove', move); cv.removeEventListener('webglcontextlost', lost); };
  }, []);

  return (
    <header className="hero" id="accueil" ref={root}>
      <canvas ref={canvas} role="img" aria-label="Des collines et un lac du Burundi en trois dimensions, éclairés selon l'heure de Bujumbura" />
      <h1 className="hand">Janeiro Hurley</h1>
      <div className="hero-foot">
        <div className="intro">
          <p>Développeur full stack au Burundi. Je construis des applications web, mobiles et temps réel, du serveur jusqu'à l'écran.</p>
          <a className="button" href="#contact">M'écrire</a>
          <a className="button quiet" href="#projets">Voir mes projets</a>
        </div>
        <div className="sun">
          <label htmlFor="heure"><b>{clock(hour)}</b> {live ? 'à Bujumbura, maintenant' : 'sur les collines'}</label>
          <input id="heure" type="range" min="0" max="23.75" step="0.25" value={hour} aria-valuetext={clock(hour)}
            onChange={(e) => { setLive(false); setHour(Number(e.target.value)); }} />
          {live ? <span>Glissez le soleil pour changer l'heure</span> : <button type="button" onClick={() => setLive(true)}>Revenir à l'heure réelle</button>}
        </div>
      </div>
    </header>
  );
}
