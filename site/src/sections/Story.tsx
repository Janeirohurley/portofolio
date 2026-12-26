import { useEffect, useRef } from 'react';
import { story, whatsapp } from '../content';
import { calm, runWhileVisible } from '../hooks';
import { createHills } from '../scene/hills';
import { css, lightAt } from '../scene/light';

const LAST = story.length - 1;
/** Valeur entre deux chapitres : 2,5 est à mi-chemin du troisième et du quatrième. */
const between = (at: number, value: (i: number) => number) => {
  const i = Math.min(LAST - 1, Math.floor(at));
  return value(i) + (value(i + 1) - value(i)) * (at - i);
};

/** Le parcours : le même paysage qu'à l'accueil, un chemin de lanternes, et le jour qui se lève de chapitre en chapitre. */
export default function Story() {
  const root = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current!, box = stage.current!, cv = canvas.current!, still = calm();
    const cards = [...el.querySelectorAll<HTMLElement>('.chapter > div')];
    const small = innerWidth < 700, ratio = Math.min(devicePixelRatio || 1, small ? 1.4 : 1.6);
    let draw: ReturnType<typeof createHills> | undefined, tried = false, shown = -1, seen = '';
    const lost = (e: Event) => { e.preventDefault(); draw = undefined; el.classList.add('flat'); };
    cv.addEventListener('webglcontextlost', lost);

    /** Où en est la lecture : le chapitre dont la carte passe au milieu de l'écran, avec les entre-deux. */
    const reading = () => {
      const eye = innerHeight * 0.55, mids = cards.map((c) => { const r = c.getBoundingClientRect(); return r.top + r.height / 2; });
      if (mids[0] >= eye) return 0;
      for (let i = 0; i < LAST; i++) if (mids[i + 1] >= eye) return i + (eye - mids[i]) / (mids[i + 1] - mids[i]);
      return LAST;
    };
    const frame = (ms: number) => {
      if (!tried) {
        tried = true;
        try {
          const gl = cv.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power' });
          if (gl) draw = createHills(gl, small ? 0.66 : 1);
        } catch { /* sans WebGL, le ciel et l'image des collines suffisent */ }
        el.classList.toggle('flat', !draw);
      }
      const want = still ? Math.round(reading()) : reading();
      shown = shown < 0 || still ? want : shown + (want - shown) * 0.08;
      const w = Math.round(cv.clientWidth * ratio), h = Math.round(cv.clientHeight * ratio), key = `${w},${h},${shown.toFixed(3)}`;
      if (still && key === seen) return;
      const hour = between(shown, (i) => story[i].hour), p = shown / LAST;
      if (key !== seen) {
        const l = lightAt(hour);
        box.style.setProperty('--dawn-top', css(l.skyTop));
        box.style.setProperty('--dawn-low', css(l.skyLow));
        seen = key;
      }
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      draw?.({ width: w, height: h, hour, travel: still ? 0.2 : p * 0.55, rise: still ? 2 : p * 5, lit: 0.16 + p * 0.84, turn: 0.3, side: 8, look: 0, time: still ? 24 : ms / 1000 });
    };
    const stop = runWhileVisible(box, frame);
    return () => { stop(); cv.removeEventListener('webglcontextlost', lost); };
  }, []);

  return (
    <section className="story" id="parcours" ref={root} aria-labelledby="parcours-titre">
      <div className="stage" ref={stage} aria-hidden="true"><canvas ref={canvas} /></div>
      <div className="wrap road">
        <header>
          <h2 id="parcours-titre">De Kinyinya à RundiNova</h2>
          <p>Mon parcours en huit pas. Descendez : à chaque pas, le chemin s'éclaire et le jour se lève.</p>
        </header>
        <ol>
          {story.map((s, i) => (
            <li className="chapter" id={`pas-${i + 1}`} key={s.title}>
              <div>
                <p className="place">{s.place}</p>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                {s.next
                  ? <a className="next" href={`#pas-${i + 2}`}>{s.next}<svg viewBox="0 0 24 24" className="line" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v15.5M5 12.5l7 7 7-7" /></svg></a>
                  : <a className="button" href={whatsapp()} target="_blank" rel="noopener">Me parler de votre projet</a>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
