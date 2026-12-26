/** Tout le texte du site au même endroit. Chaque fait vient d'un profil ou d'un dépôt public de Janeiro. */
export const EMAIL = 'ndabubahajanvier@gmail.com';
export const WHATSAPP = {
  shown: '+257 62 47 17 84',
  link: 'https://wa.me/25762471784',
  /** Le message déjà écrit quand on ouvre la discussion. */
  greeting: "Bonjour Janeiro, j'ai vu votre portfolio et j'ai un projet à vous confier. Quand pouvons-nous en parler ?",
};
export const whatsapp = (text = WHATSAPP.greeting) => `${WHATSAPP.link}?text=${encodeURIComponent(text)}`;

/** L'application d'élevage : son nom et ses écrans, à changer ici seulement. */
export const herd = {
  name: 'Umuragizi',
  url: 'https://github.com/Janeirohurley/umuragizi',
  screens: [
    { img: 'umu-accueil', title: 'La journée', text: 'Les soins du jour, les retards et les naissances, dès l\'ouverture.' },
    { img: 'umu-fiche', title: "La fiche de l'animal", text: 'Biquette, sa race, son âge, son QR code et sa fiche en PDF.' },
    { img: 'umu-soin', title: 'Un soin à prévoir', text: 'Vaccin, vermifuge ou vétérinaire, une fois ou à répéter.' },
    { img: 'umu-chiffres', title: 'Les chiffres', text: "Le troupeau, l'argent et la santé sur une seule page." },
  ],
} as const;

/** Chaque logo est dans public/img/logos, au nom du réseau en minuscules. */
export const social = [
  ['GitHub', 'https://github.com/Janeirohurley'],
  ['LinkedIn', 'https://www.linkedin.com/in/janeirohurley'],
  ['X', 'https://x.com/janeirohurley'],
  ['TikTok', 'https://www.tiktok.com/@janeirohurley'],
  ['Instagram', 'https://www.instagram.com/janeirohurley'],
  ['Facebook', 'https://www.facebook.com/janeirohurley.dev'],
  ['Pinterest', 'https://www.pinterest.com/janeirohurley/design-dapplications-mobiles/'],
  ['DEV', 'https://dev.to/janeirohurley'],
  ['npm', 'https://www.npmjs.com/~janeirohurley'],
] as const;

export const screens = [
  { img: 'ums-connexion', title: 'Connexion', text: "L'e-mail d'abord, le mot de passe ensuite : un seul champ à la fois, devant un campus éclairé." },
  { img: 'ums-accueil', title: 'Accueil étudiant', text: "L'étudiant ouvre l'application et voit son prochain cours, l'heure et la salle." },
  { img: 'ums-horaire', title: 'Emploi du temps', text: 'Le mois en haut, la journée en dessous. Un cours annulé reste affiché, barré.' },
  { img: 'ums-cours', title: "Fiche d'un cours", text: 'La note, les séances déjà faites, les heures et les supports à télécharger.' },
  { img: 'ums-resultats', title: 'Résultats', text: 'Les crédits validés en haut, puis chaque note par semestre, et le relevé en PDF.' },
  { img: 'ums-journal', title: 'Journal de classe', text: 'Chaque cours a son cahier, posé sur une étagère, comme en classe.' },
  { img: 'ums-services', title: 'Services', text: 'Scolarité, vie de classe, finances : chaque ligne dit à quoi elle sert.' },
  { img: 'ums-surveillant', title: "Surveillant d'examen", text: "Sa salle, l'heure et le nombre d'étudiants attendus, puis un bouton pour la feuille de salle." },
] as const;

export const more = [
  { name: 'LiveKit Dashboard', text: 'Une console pour gérer un serveur de visioconférence : salles, participants, enregistrements, mesures en direct.', stack: 'TypeScript, WebRTC, PostgreSQL', url: 'https://github.com/Janeirohurley/liveKit-dashboard' },
  { name: 'Fluxo API', text: 'Le serveur d\'un logiciel de gestion : biens, finances, employés et paie, avec une base isolée par entreprise.', stack: 'Node.js, TypeScript, Prisma', url: 'https://github.com/Janeirohurley/fluxo-api' },
  { name: 'GEvent', text: "L'API d'une plateforme d'événements au Burundi, avec des billets à QR code.", stack: 'Django REST', url: 'https://github.com/Janeirohurley/Gevent-Backend' },
  { name: 'Compagnon', text: 'Un agent IA qui observe son espace de travail, planifie et agit par compétences.', stack: 'TypeScript, Mastra', url: 'https://github.com/Janeirohurley/compagnon' },
  { name: 'full-axios-client', text: "Un client d'API publié sur npm : plusieurs types de connexion et renouvellement du jeton.", stack: 'TypeScript, npm', url: 'https://www.npmjs.com/package/@janeirohurley/full-axios-client' },
] as const;

/** Mon parcours. title est la phrase forte, next donne envie de la suite, hour règle la lumière sur les collines. */
export const story = [
  { hour: 5.2, place: 'École primaire de Kinyinya', title: "J'ai sept ans, et mon chemin commence.", text: "J'entre à l'école primaire. Six ans de classe, avec un concours national au bout.", next: 'Le concours décide de la suite' },
  { hour: 5.8, place: 'École fondamentale de Kinyinya', title: 'Le concours ouvre la porte suivante.', text: "De la septième à la neuvième année. Puis je passe un nouvel examen national.", next: "Un examen, et une nouvelle école" },
  { hour: 6.2, place: 'Lycée pédagogique de Kinyinya', title: 'Au lycée, place aux sciences.', text: "On m'envoie au lycée, en section scientifique A. J'y reste jusqu'à la treizième année.", next: 'Après les sciences, les logiciels' },
  { hour: 6.7, place: 'Université Polytechnique de Gitega', title: "J'apprends à construire des logiciels.", text: "Quatre ans à la faculté des TIC, au département de génie logiciel.", next: 'Les études finies, je reviens' },
  { hour: 7.4, place: 'Retour à la même université', title: 'Je reviens, cette fois pour construire.', text: "Trois mois de stage professionnel. Je travaille à améliorer sa gestion, à partir du site web qu'elle avait déjà.", next: 'Après le stage, une équipe' },
  { hour: 8.6, place: 'RundiNova', title: "Une entreprise m'ouvre son équipe.", text: "Je suis embauché. J'y suis chef de l'écosystème et développeur full stack, surtout côté web.", next: 'Et ensemble, on gagne' },
  { hour: 10.2, place: 'Concours JuneTech 2026', title: 'Notre application remporte un prix.', text: "Elle s'appelle Novaris. C'est une plateforme d'apprentissage en ligne, développée avec l'équipe de RundiNova.", next: 'Il reste un chapitre à écrire' },
  { hour: 12, place: "Aujourd'hui", title: 'La suite peut commencer avec vous.', text: "On peut en parler en français, en anglais, en swahili ou en kirundi. J'apprends aussi un peu d'espagnol.", next: '' },
] as const;

export const rules = [
  { rule: 'Aucun chiffre inventé.', proof: "Quand le serveur ne fournit pas une mesure, l'écran affiche « n/a ».", where: 'LiveKit Dashboard' },
  { rule: 'Chaque action a un auteur.', proof: "Toute action sensible est enregistrée au nom de la personne qui l'a faite.", where: 'LiveKit Dashboard' },
  { rule: 'Les données de chacun restent chez lui.', proof: 'Chaque entreprise travaille dans sa propre base, séparée des autres.', where: 'Fluxo API' },
  { rule: "L'écran évite les surprises.", proof: 'Un cours annulé reste visible et barré, pour éviter un trajet inutile.', where: 'UMS' },
] as const;

export const skills = [
  ['Serveur', 'Django, Django REST, Node.js, Express'],
  ['Web', 'React, TypeScript, Vite, Tailwind CSS'],
  ['Mobile', 'Flutter, Kotlin, Expo'],
  ['Temps réel', 'Centrifugo, LiveKit, Colyseus, WebSockets'],
  ['Infrastructure', 'Docker, Nginx, Linux, GitHub Actions'],
  ['Données', 'PostgreSQL, Redis, Meilisearch'],
] as const;

export const needs = ['Un site web', 'Une application mobile', 'Une API ou du temps réel', 'Autre chose'] as const;
