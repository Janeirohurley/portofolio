import { useEffect, useRef, useState, type RefObject } from 'react';

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Lance une boucle d'images seulement quand l'élément est à l'écran et l'onglet visible. */
export function runWhileVisible(el: Element, frame: (ms: number) => void): () => void {
  let id = 0, on = false;
  const loop = (ms: number) => { frame(ms); id = requestAnimationFrame(loop); };
  const update = (visible: boolean) => {
    cancelAnimationFrame(id);
    on = visible;
    if (on && !document.hidden) id = requestAnimationFrame(loop);
  };
  const io = new IntersectionObserver(([e]) => update(e.isIntersecting));
  const tab = () => update(on);
  io.observe(el);
  document.addEventListener('visibilitychange', tab);
  return () => { cancelAnimationFrame(id); io.disconnect(); document.removeEventListener('visibilitychange', tab); };
}

/** Index de l'élément le plus proche du centre d'un défileur horizontal, avec l'angle de chaque carte. */
export function useCarousel(ref: RefObject<HTMLElement | null>, start: number) {
  const [active, setActive] = useState(start);
  // L'écran visé pendant un défilement : des appuis rapides s'ajoutent au lieu de viser deux fois le même
  const goal = useRef<number | null>(null), settle = useRef(0);
  const rest = () => { clearTimeout(settle.current); settle.current = window.setTimeout(() => { goal.current = null; }, 180); };
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const items = [...box.children] as HTMLElement[];
    let id = 0;
    const place = () => {
      const mid = box.scrollLeft + box.clientWidth / 2;
      let best = 0, bestD = Infinity;
      items.forEach((el, i) => {
        const d = (el.offsetLeft + el.offsetWidth / 2 - mid) / el.offsetWidth;
        el.style.setProperty('--d', String(Math.max(-2.4, Math.min(2.4, d)).toFixed(3)));
        if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = i; }
      });
      setActive(best);
    };
    const queue = () => { cancelAnimationFrame(id); id = requestAnimationFrame(place); };
    const scrolled = () => { rest(); queue(); }, held = () => { goal.current = null; };
    const ro = new ResizeObserver(queue);
    const first = items[start];
    box.scrollLeft = first.offsetLeft + first.offsetWidth / 2 - box.clientWidth / 2;
    place();
    ro.observe(box);
    box.addEventListener('scroll', scrolled, { passive: true });
    box.addEventListener('pointerdown', held);
    return () => { cancelAnimationFrame(id); ro.disconnect(); clearTimeout(settle.current); box.removeEventListener('scroll', scrolled); box.removeEventListener('pointerdown', held); };
  }, [ref, start]);
  const go = (i: number) => {
    const box = ref.current, el = box?.children[i] as HTMLElement | undefined;
    if (!box || !el) return;
    goal.current = i;
    rest();
    box.scrollTo({ left: el.offsetLeft + el.offsetWidth / 2 - box.clientWidth / 2, behavior: calm() ? 'auto' : 'smooth' });
  };
  const step = (by: number) => go(Math.min((ref.current?.children.length ?? 1) - 1, Math.max(0, (goal.current ?? active) + by)));
  return { active, go, step };
}
