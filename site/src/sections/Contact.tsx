import { useRef, useState, type FormEvent } from 'react';
import { EMAIL, needs, social, WHATSAPP, whatsapp } from '../content';
import WhatsAppIcon from './WhatsAppIcon';

export default function Contact() {
  const [name, setName] = useState(''), [need, setNeed] = useState<string>(needs[0]), [text, setText] = useState('');
  const [note, setNote] = useState(''), [copied, setCopied] = useState('');
  const mail = useRef<HTMLAnchorElement>(null), timer = useRef(0);
  const copyMail = async () => {
    let said = 'Adresse copiée';
    try { await navigator.clipboard.writeText(EMAIL); } catch { getSelection()?.selectAllChildren(mail.current!); said = 'Adresse sélectionnée'; }
    setCopied(said);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(''), 2600);
  };
  const subject = `${need} : ${name.trim() || 'un projet'}`;
  const body = `Bonjour Janeiro,\n\n${text.trim()}\n\n${name.trim()}`;
  const copy = async (what: string, done: string) => {
    try { await navigator.clipboard.writeText(what); setNote(done); } catch { setNote(`La copie est bloquée ici. L'adresse : ${EMAIL}`); }
  };
  const send = (e: FormEvent) => {
    e.preventDefault();
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setNote("Votre messagerie s'ouvre avec le message prêt. Si rien ne s'ouvre, copiez-le.");
  };
  return (
    <section className="contact" id="contact">
      <div className="wrap">
        <div>
          <h2>Un projet&nbsp;? <span className="hand">Écrivez-moi.</span></h2>
          <p>Dites-moi ce que vous voulez construire et pour qui. Une phrase suffit pour commencer.</p>
          <a className="wa-line" href={whatsapp()} target="_blank" rel="noopener"><WhatsAppIcon /><span>{WHATSAPP.shown}<small>Discuter sur WhatsApp</small></span></a>
          <p className="mail">
            <button type="button" className="copy" aria-label="Copier l'adresse e-mail" title="Copier l'adresse" onClick={copyMail}>
              <svg viewBox="0 0 24 24" className="line" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{copied ? <path d="M4.5 12.5l5 5 10-11" /> : <><rect x="8.5" y="8.5" width="12" height="12" rx="2.5" /><path d="M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5" /></>}</svg>
            </button>
            <a href={`mailto:${EMAIL}`} ref={mail}>{EMAIL}</a>
            <span className="copied" role="status">{copied}</span>
          </p>
          <ul className="social">{social.map(([n, u]) => <li key={n}><a href={u} rel="me noopener" target="_blank"><img className="logo" src={`img/logos/${n.toLowerCase()}.svg`} width="42" height="42" alt="" />{n}</a></li>)}</ul>
        </div>
        <form onSubmit={send}>
          <fieldset><legend>Vous avez besoin de</legend>
            {needs.map((n, i) => <label key={n}><input type="radio" name="besoin" id={`besoin-${i}`} checked={need === n} onChange={() => setNeed(n)} /><span>{n}</span></label>)}
          </fieldset>
          <label htmlFor="nom">Votre nom</label>
          <input id="nom" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} />
          <label htmlFor="message">Votre projet</label>
          <textarea id="message" rows={5} required value={text} onChange={(e) => setText(e.target.value)} />
          <div className="send"><a className="button" href={text.trim() ? whatsapp(`${body}\n(${need})`) : whatsapp()} target="_blank" rel="noopener">Envoyer sur WhatsApp</a>
            <button className="button quiet">Envoyer par e-mail</button>
            <button type="button" className="plain" disabled={!text.trim()} onClick={() => copy(`À : ${EMAIL}\nObjet : ${subject}\n\n${body}`, 'Message copié, prêt à coller.')}>Copier le message</button></div>
          <p role="status">{note}</p>
        </form>
      </div>
      <footer className="wrap"><p>© 2026 Janeiro Hurley</p><p>Site écrit à la main : React, TypeScript et WebGL.</p><a href="#accueil"><svg viewBox="0 0 24 24" className="line" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 20V4.5M5 11.5l7-7 7 7" /></svg>Remonter aux collines</a></footer>
    </section>
  );
}
