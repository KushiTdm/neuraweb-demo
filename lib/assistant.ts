import type { VerticalId } from "./types";

export interface AssistantScript {
  greeting: string;
  suggestions: string[];
  /** règles déterministes : si l'un des mots-clés est présent, renvoie la réponse */
  rules: { keywords: string[]; answer: string }[];
  fallback: string;
}

// ============================================================
// CONNAISSANCE NEURAWEB — partagée par tous les scripts.
// Réponses scriptées (démo, aucun appel IA). AUCUN PRIX ici : les montants
// « à partir de » restent sur neuraweb.fr, le sur-mesure n'en a jamais.
// ============================================================
const NEURAWEB_RULES: { keywords: string[]; answer: string }[] = [
  {
    keywords: ["prix", "tarif", "coût", "cout", "combien", "budget"],
    answer:
      "Les tarifs sont publiés sur neuraweb.fr, page Développement web : **Pack Starter** (site vitrine), **Pack Business** (site avec espace d'administration) et **Pack Premium** (sur mesure, sur devis), plus des options à la carte. Pour un chiffrage adapté à votre cas, cliquez sur « Discuter de votre projet ».",
  },
  {
    keywords: ["pack", "offre", "formule", "que proposez", "services", "prestation"],
    answer:
      "NeuraWeb fait des **sites web** (Starter, Business, Premium), de l'**automatisation** (relances, e-mails, tâches répétitives), de l'**intégration IA** (assistant sur votre site) et des **applications mobiles**. Le détail de chaque offre est sur neuraweb.fr. Quel est votre besoin ?",
  },
  {
    keywords: ["site", "vitrine", "web", "internet"],
    answer:
      "Nous développons en Next.js des sites rapides et pensés pour Google. Le **Starter** est une vitrine jusqu'à 8 pages ; le **Business** ajoute un espace d'administration, un blog et un espace client ; le **Premium** est entièrement sur mesure. Pour un devis, cliquez sur « Discuter de votre projet ».",
  },
  {
    keywords: ["ecommerce", "e-commerce", "boutique", "vendre", "paiement", "stripe"],
    answer:
      "Pour vendre en ligne : module e-commerce sur le Pack Business, ou boutique complète (catalogue, panier, paiement Stripe, stocks) dans le Pack Premium, sur devis.",
  },
  {
    keywords: ["automat", "n8n", "workflow", "zapier", "make", "tâche", "tache", "répétit"],
    answer:
      "L'**automatisation** relie vos outils et fait toute seule les tâches répétitives : formulaire vers fichier clients, relances, confirmations, rapports. Chiffrée sur devis selon les outils à relier.",
  },
  {
    keywords: ["ia", "intelligence", "chatbot", "agent", "gpt", "llm"],
    answer:
      "L'**intégration IA** ajoute à votre site un assistant qui répond aux questions fréquentes à partir de vos propres contenus et oriente vers la bonne page ou le bon contact. Sur devis.",
  },
  {
    keywords: ["mobile", "application mobile", "app store", "ios", "android", "flutter"],
    answer:
      "Deux voies : rendre votre site **installable** (PWA, notifications, sans passer par les stores) ou une **application iOS / Android** dédiée. Le choix dépend de l'usage ; on en parle en rendez-vous.",
  },
  {
    keywords: ["seo", "référencement", "referencement", "google", "visib"],
    answer:
      "Le SEO de base est inclus dès le Starter (balises uniques, sitemap, données structurées, Search Console). Le SEO local, le pack de lancement et l'accompagnement sont en option.",
  },
  {
    keywords: ["délai", "delai", "durée", "duree", "combien de temps", "quand"],
    answer:
      "Un Starter est en ligne en environ 3 semaines. Pour les autres projets, le développement prend de 1 à 6 semaines après validation des maquettes ; le calendrier exact figure dans le devis.",
  },
  {
    keywords: ["équipe", "equipe", "qui êtes", "qui etes", "qui est", "fondateur", "nacer", "sandra", "arthur"],
    answer:
      "NeuraWeb, c'est une équipe de trois, agence immatriculée à Lille et installée cette année à Hanoï : **Nacer** (fondateur et développeur principal), **Sandra** (communication et marketing) et **Arthur** (IA et automatisation).",
  },
  {
    keywords: ["où", "ou etes", "lille", "france", "localis", "adresse", "ville"],
    answer:
      "NeuraWeb est une agence française **immatriculée à Lille** (contrat et facture français). L'équipe travaille à distance, cette année depuis **Hanoï**, pour des clients en France et à l'étranger.",
  },
  {
    keywords: [
      "contact", "parler", "humain", "conseiller", "expert", "rendez-vous", "rendez vous",
      "rdv", "rappel", "rappeler", "téléphone", "telephone", "email", "mail", "joindre", "devis",
    ],
    answer:
      "Cliquez sur **« Discuter de votre projet »** juste au-dessus : votre demande arrive directement à l'équipe NeuraWeb, qui vous répond sous 48 h ouvrées. Vous pouvez aussi écrire à contact@neuraweb.fr ou réserver un créneau sur neuraweb.fr.",
  },
];

// Message de repli commun : jamais un « échec », toujours une porte de sortie utile.
const COMMON_FALLBACK =
  "Je suis l'assistant de **démonstration** : mes réponses sont pré-écrites et couvrent NeuraWeb (offres, équipe) et cette maquette. Pour une question précise ou un vrai projet, cliquez sur **« Discuter de votre projet »** : l'équipe vous répond sous 48 h ouvrées.";

const GENERAL: AssistantScript = {
  greeting:
    "Bonjour. Je suis l'assistant de **démonstration** de la NeuraWeb Connected Suite. Je peux vous parler de NeuraWeb (offres, équipe) et vous guider dans cette démo : collectivité, restaurant ou hôtel ? Pour un vrai projet, le bouton « Discuter de votre projet » transmet votre demande à l'équipe.",
  suggestions: ["Quelles offres ?", "Qu'est-ce que cette démo ?", "Comment ça marche ?", "Qui est NeuraWeb ?"],
  rules: [
    {
      keywords: ["démo", "demo", "quoi", "c'est quoi", "cette maquette", "à quoi"],
      answer:
        "Cette suite est une **démonstration** du savoir-faire NeuraWeb : pour 9 métiers (mairie, restaurant, hôtel, salon, cabinet de santé, salle de sport, randonnées, commerce, artisan), un outil de gestion et un site ou une app client **connectés en temps réel**. Tout est simulé, les données sont fictives. Lancez la « séquence test » pour voir la synchro toute seule.",
    },
    {
      keywords: ["synchro", "temps réel", "temps reel", "connecté", "connect", "comment ça marche", "comment ca marche"],
      answer:
        "Web et mobile partagent le même état. Une action côté client — un signalement, une commande, une demande — apparaît **instantanément** côté back-office, et inversement. C'est le cœur de la démo : montrer la connexion en direct.",
    },
    ...NEURAWEB_RULES,
  ],
  fallback: COMMON_FALLBACK,
};

const SCRIPTS: Record<VerticalId, AssistantScript> = {
  collectivite: {
    greeting:
      "Bonjour. Assistant de **démonstration** — mairie fictive. Cette maquette montre le site d'une commune, son back-office et, en option, son application (alertes, salle des fêtes, délibérations, signalements). Posez-moi vos questions, et pour un vrai projet utilisez « Discuter de votre projet ».",
    suggestions: ["Comment signaler un problème ?", "Réserver une salle", "Quelles offres ?", "Qu'est-ce que cette démo ?"],
    rules: [
      { keywords: ["signal", "voirie", "problème", "probleme", "nid"], answer: "Pour signaler (démo) : rubrique « Signaler » du site ou onglet « Signaler » de l'app → photo + catégorie + localisation. Votre signalement arrive aussitôt dans la console de la mairie, qui suit son avancement jusqu'à résolution." },
      { keywords: ["réserv", "reserv", "salle", "gymnase", "atelier"], answer: "Dans « Réserver » : salle des fêtes, gymnase, atelier médiathèque… Choisissez un créneau ; la mairie valide et vous êtes notifié·e (démo)." },
      { keywords: ["démarche", "demarche", "dossier", "urbanisme", "état civil", "etat civil"], answer: "Vos démarches (état civil, urbanisme, inscriptions) sont suivies dans « Mes démarches » avec un statut clair : déposé, en instruction, complément demandé, validé." },
      { keywords: ["horaire", "ouvert", "mairie"], answer: "Mairie ouverte du lundi au vendredi, 8h30–12h et 13h30–17h, samedi matin sur rendez-vous (données de démonstration)." },
      { keywords: ["accessib", "rgaa", "rgpd"], answer: "Le site et l'app visent la conformité RGAA (accessibilité) et RGPD — un vrai différenciateur secteur public que NeuraWeb intègre par défaut." },
      ...NEURAWEB_RULES,
    ],
    fallback: COMMON_FALLBACK,
  },
  restaurant: {
    greeting:
      "Bonjour et bienvenue à La Table d'Henri. Assistant de **démonstration**. Cette maquette montre un restaurant connecté (commande, réservation, fidélité). Questions bienvenues — et « Discuter de votre projet » pour un vrai devis.",
    suggestions: ["Commander à emporter", "Voir la carte", "Quelle offre pour un restaurant ?", "Qu'est-ce que cette démo ?"],
    rules: [
      { keywords: ["command", "emporter", "collect", "retrait"], answer: "Commande en click & collect (démo) : choisissez vos plats, payez (paiement simulé) et recevez un **code à 4 chiffres**. La cuisine suit en temps réel : reçue, en préparation, prête." },
      { keywords: ["carte", "menu", "plat", "manger"], answer: "La carte du jour est dans l'onglet « Commander ». Pensez au plat **anti-gaspillage** à prix réduit en fin de service." },
      { keywords: ["réserv", "reserv", "table", "couvert"], answer: "Pour réserver une table : date, heure, nombre de couverts. Le restaurant confirme depuis son back-office et vous recevez la confirmation (démo)." },
      { keywords: ["fidél", "fidel", "point", "récompense", "recompense"], answer: "Chaque commande cumule des points. Paliers et récompenses sont visibles dans l'onglet « Fidélité »." },
      { keywords: ["commission", "uber", "deliveroo", "plateforme"], answer: "En commandant sur le site du restaurant, le client ne passe pas par une plateforme : le restaurant garde la relation et ne paie que les frais du moyen de paiement. Le gain dépend de votre volume ; on le calcule avec vous en rendez-vous." },
      ...NEURAWEB_RULES,
    ],
    fallback: COMMON_FALLBACK,
  },
  hotel: {
    greeting:
      "Bonjour, bienvenue à l'Hôtel Lumen. Assistant de **démonstration**. Cette maquette illustre un hôtel connecté (check-in, room service, réservation). Posez vos questions — et « Discuter de votre projet » pour parler à l'équipe NeuraWeb.",
    suggestions: ["Faire mon check-in", "Commander un room service", "Quelles offres ?", "Qu'est-ce que cette démo ?"],
    rules: [
      { keywords: ["check-in", "checkin", "arriv", "clé", "cle"], answer: "Le check-in en ligne (démo) se fait dans « Mon séjour » : il prévient la réception et débloque la **clé digitale** (simulée). Plus de file à l'arrivée." },
      { keywords: ["room service", "service", "petit-déj", "manger", "commande"], answer: "Dans « Services », envoyez une demande (room service, ménage, taxi…). Elle tombe dans la console réception qui confirme — vous suivez l'avancement en direct." },
      { keywords: ["late", "tardif", "départ", "depart", "check-out", "checkout"], answer: "Demande de late check-out en un tap depuis « Services ». La réception valide selon disponibilité et vous notifie (démo)." },
      { keywords: ["réserv", "reserv", "chambre", "nuit", "dispo"], answer: "Réservez dans « Réserver » : dates, type de chambre, paiement simulé, confirmation immédiate." },
      { keywords: ["recommand", "découvrir", "decouvrir", "restaurant", "autour", "visiter"], answer: "L'onglet « Découvrir » propose des adresses locales — dont des restaurants partenaires (clin d'œil entre les deux démos)." },
      ...NEURAWEB_RULES,
    ],
    fallback: COMMON_FALLBACK,
  },
};

export function getScript(vertical: VerticalId | null): AssistantScript {
  return vertical ? SCRIPTS[vertical] : GENERAL;
}

const DIACRITICS = new RegExp("[\\u0300-\\u036f]", "g");
function normalize(str: string): string {
  return str.toLowerCase().normalize("NFD").replace(DIACRITICS, "");
}

export function answerFor(vertical: VerticalId | null, input: string): string {
  const script = getScript(vertical);
  const q = normalize(input);
  for (const rule of script.rules) {
    if (rule.keywords.some((k) => q.includes(normalize(k)))) return rule.answer;
  }
  return script.fallback;
}

/** Intention « parler à un humain / demander un devis » → le widget met en avant le contact. */
const HUMAN_INTENT = [
  "parler", "humain", "conseiller", "expert", "devis", "contact", "contacter",
  "rendez-vous", "rendez vous", "rdv", "rappel", "rappeler", "joindre", "commercial",
];
export function wantsHuman(input: string): boolean {
  const q = normalize(input);
  return HUMAN_INTENT.some((k) => q.includes(normalize(k)));
}
