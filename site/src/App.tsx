import Hero from './sections/Hero';
import Story from './sections/Story';
import Phones from './sections/Phones';
import Draw from './sections/Draw';
import Contact from './sections/Contact';
import WhatsApp from './sections/WhatsApp';
import { herd, more, rules, skills } from './content';

const Out = ({ href, children }: { href: string; children: string }) => <a href={href} target="_blank" rel="noopener">{children}</a>;

export default function App() {
  return (
    <>
      <a className="skip" href="#projets">Aller aux projets</a>
      <nav aria-label="Navigation principale"><a href="#parcours">Parcours</a><a href="#projets">Projets</a><a href="#methode">Méthode</a><a href="#contact">Contact</a></nav>
      <Hero />
      <main>
        <section className="about">
          <div className="wrap">
            <img src="img/janeiro.webp" width="1000" height="1250" alt="Janeiro Hurley, souriant, en chemise noire" />
            <div>
              <h2 className="hand">Je fais le produit entier.</h2>
              <p className="big">La base de données, l'API, le site, l'application mobile et le serveur qui les fait tourner.</p>
              <p>Je construis ComLab avec RundiNova, et UMS avec une équipe de développeurs. À côté, je publie mes propres outils sur GitHub et npm, et je partage des astuces de code en vidéo.</p>
              <blockquote lang="en"><span className="hand">My knowledge is my future life.</span><cite lang="fr">La phrase de mon profil DEV</cite></blockquote>
              <dl>{skills.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            </div>
          </div>
        </section>

        <Story />

        <section className="ums" id="projets">
          <div className="wrap head">
            <h2>UMS, l'université dans la poche</h2>
            <p>Une application pour toute la vie universitaire : étudiants, enseignants, surveillants et doyens. Mobile en Flutter, web en React, serveur en Django. En cours de développement, montrée ici avec des données de démonstration.</p>
          </div>
          <Phones />
          <figure className="wrap"><img src="img/ums-doyen.webp" width="1428" height="892" loading="lazy" alt="Tableau de bord web d'un doyen : inscrits, enseignants, cours couverts et taux de réussite" /><figcaption>Le tableau de bord du doyen, sur le web : quatre chiffres en haut, les détails en dessous.</figcaption></figure>
        </section>

        <section className="herd">
          <div className="wrap head">
            <h2>{herd.name}, le troupeau bien suivi</h2>
            <div>
              <p>Une application mobile pour les éleveurs. Chaque animal a sa fiche, avec son alimentation, sa santé, sa croissance et sa reproduction. Elle existe en kirundi, en swahili, en français et en anglais, et elle est faite avec Flutter.</p>
              <p className="links"><Out href={herd.url}>Lire le code</Out></p>
            </div>
          </div>
          <ul className="wrap" tabIndex={0} aria-label={`Écrans de l'application ${herd.name}`}>
            {herd.screens.map((s) => (
              <li key={s.img}>
                <img src={`img/${s.img}.webp`} width="520" height="1156" loading="lazy" decoding="async" alt={`${s.title}. ${s.text}`} />
                <h3 className="hand">{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="pair">
          <article>
            <img src="img/comlab.webp" width="1400" height="616" loading="lazy" alt="Page d'accueil de ComLab : Catalyseur d'innovation, accélérateur de talents" />
            <h2>ComLab</h2>
            <p>La plateforme qui relie talents, startups, mentors et partenaires : communautés, événements, opportunités, messagerie et visioconférence. Construite avec RundiNova en Django, React et Flutter.</p>
            <p className="links"><Out href="https://comlab-burundi.com">Ouvrir ComLab</Out></p>
          </article>
          <article>
            <img src="img/game-arena.webp" width="1400" height="682" loading="lazy" alt="Page d'accueil de Game Arena, avec une manette bleue en 3D" />
            <h2>Game Arena</h2>
            <p>Trouver un jeu, un adversaire, une communauté. L'interface en Next.js place de vrais objets 3D dans la page, et un serveur Colyseus arbitre les parties.</p>
            <p className="links"><Out href="https://game-platform-bay.vercel.app">Essayer la démo</Out><Out href="https://github.com/Janeirohurley/game-platform">Lire le code</Out></p>
          </article>
        </section>

        <section className="fourier">
          <div className="wrap">
            <div>
              <h2>Dessinez, les cercles recopient.</h2>
              <p>Tracez une forme avec le doigt ou la souris. Des cercles qui tournent la redessinent : moins il y en a, plus elle est ronde. C'est l'idée de mon studio de Fourier.</p>
              <p className="links"><Out href="https://janeirohurley.github.io/trigonometrie/">Ouvrir le studio complet</Out><Out href="https://github.com/Janeirohurley/trigonometrie">Lire le code</Out></p>
            </div>
            <Draw />
          </div>
        </section>

        <section className="more">
          <div className="wrap">
            <h2>D'autres outils, tous publics</h2>
            <ul>{more.map((p) => <li key={p.name}><a href={p.url} target="_blank" rel="noopener"><h3>{p.name}</h3><p>{p.text}</p><span>{p.stack}</span></a></li>)}</ul>
          </div>
        </section>

        <section className="rules" id="methode">
          <div className="wrap">
            <h2>Les règles que je tiens dans mon code</h2>
            <ul>{rules.map((r) => <li key={r.rule}><h3 className="hand">{r.rule}</h3><p>{r.proof}</p><span>Dans {r.where}</span></li>)}</ul>
          </div>
        </section>
      </main>
      <Contact />
      <WhatsApp />
    </>
  );
}
