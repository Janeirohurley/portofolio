import { useRef, type KeyboardEvent } from 'react';
import { screens } from '../content';
import { useCarousel } from '../hooks';

export default function Phones() {
  const track = useRef<HTMLUListElement>(null);
  const { active, go } = useCarousel(track, 1);
  const keys = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    go(Math.min(screens.length - 1, Math.max(0, active + step)));
  };
  return (
    <div className="phones">
      <ul ref={track} tabIndex={0} onKeyDown={keys} aria-label="Écrans de l'application UMS">
        {screens.map((s, i) => (
          <li key={s.img} onClick={() => go(i)}>
            <div className="phone"><img src={`img/${s.img}.webp`} width="520" height="1156" loading="lazy" decoding="async" alt={`${s.title}. ${s.text}`} /></div>
          </li>
        ))}
      </ul>
      <div className="phones-note">
        <button type="button" aria-label="Écran précédent" disabled={active === 0} onClick={() => go(active - 1)}><Arrow /></button>
        <p aria-live="polite"><b>{screens[active].title}</b> {screens[active].text}</p>
        <button type="button" aria-label="Écran suivant" disabled={active === screens.length - 1} onClick={() => go(active + 1)}><Arrow right /></button>
      </div>
    </div>
  );
}

const Arrow = ({ right = false }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" style={right ? { transform: 'scaleX(-1)' } : undefined}>
    <path d="M20 12H5m6-7-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
