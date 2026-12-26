import { useEffect, useRef } from 'react';
import { whatsapp } from '../content';
import WhatsAppIcon from './WhatsAppIcon';

/** Ce que le bouton ne doit jamais couvrir. */
const KEEP_CLEAR = '.hero-foot > *, .phones-note, .draw, .chapter > div, .contact form';

/** Bouton flottant : au-dessus du soleil en haut de page, puis dans le coin, et caché quand il gênerait. */
export default function WhatsApp() {
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const el = ref.current!, clear = [...document.querySelectorAll(KEEP_CLEAR)];
    let id = 0;
    const place = () => {
      const size = el.offsetWidth, x = el.offsetLeft, y = el.offsetTop, gap = 10;
      const hits = clear.map((c) => c.getBoundingClientRect())
        .filter((r) => r.right > x - gap && r.left < x + size + gap && r.bottom > y - gap && r.top < y + size + gap);
      // Tout en haut, il se pose au-dessus de la carte ; plus bas, il s'efface le temps qu'elle passe
      const start = scrollY < 24 && hits.length > 0;
      const top = start ? Math.min(...clear.slice(0, 2).map((c) => c.getBoundingClientRect()).filter((r) => r.right > x).map((r) => r.top)) : 0;
      el.style.setProperty('--lift', start ? `${Math.round(top - gap - size - y)}px` : '0px');
      el.classList.toggle('away', hits.length > 0 && !start);
    };
    const queue = () => { cancelAnimationFrame(id); id = requestAnimationFrame(place); };
    place();
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    return () => { cancelAnimationFrame(id); removeEventListener('scroll', queue); removeEventListener('resize', queue); };
  }, []);
  return (
    <a className="wa away" ref={ref} href={whatsapp()} target="_blank" rel="noopener" aria-label="M'écrire sur WhatsApp">
      <WhatsAppIcon /><span aria-hidden="true">Écrivez-moi</span>
    </a>
  );
}
