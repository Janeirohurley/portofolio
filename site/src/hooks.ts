import { useEffect, useState, type RefObject } from 'react';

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
    const ro = new ResizeObserver(queue);
    const first = items[start];
    box.scrollLeft = first.offsetLeft + first.offsetWidth / 2 - box.clientWidth / 2;
    place();
    ro.observe(box);
    box.addEventListener('scroll', queue, { passive: true });
    return () => { cancelAnimationFrame(id); ro.disconnect(); box.removeEventListener('scroll', queue); };
  }, [ref, start]);
  const go = (i: number) => {
    const box = ref.current, el = box?.children[i] as HTMLElement | undefined;
    if (box && el) box.scrollTo({ left: el.offsetLeft + el.offsetWidth / 2 - box.clientWidth / 2, behavior: calm() ? 'auto' : 'smooth' });
  };
  return { active, go };
}
