// Catalogue de l'assistant de choix (« Vous êtes… / Vous souhaitez… ») de l'accueil de la démo.
// Reprend les secteurs et les offres de neuraweb.fr. Aucun prix ici : les montants (« à partir de »)
// restent sur neuraweb.fr ; le sur-mesure n'en a jamais.
// Ces listes servent aussi de liste blanche côté serveur (app/api/wizard/*) : un identifiant absent
// d'ici est refusé.

import { NEURAWEB_LINKS } from "./site";

export type SectorId = "collectivite" | "restaurant" | "hotel" | "tourisme" | "beaute" | "sante" | "sport" | "commerce" | "autre";

export type NeedId =
  | "visibilite"
  | "vitrine"
  | "menu"
  | "reservation"
  | "vente"
  | "gestion"
  | "information"
  | "app"
  | "fidelite"
  | "multilingue"
  | "assistant"
  | "automatisation"
  | "conformite";

export interface SectorDef {
  id: SectorId;
  label: string;
  /** exemples affichés sous le libellé */
  hint: string;
  /** besoins proposés, dans l'ordre d'affichage */
  needs: NeedId[];
  /** précisions propres au secteur (sinon celles de NEEDS) */
  hints?: Partial<Record<NeedId, string>>;
}

export const SECTORS: SectorDef[] = [
  {
    id: "collectivite",
    label: "Une collectivité",
    hint: "mairie, intercommunalité",
    needs: ["information", "vitrine", "reservation", "gestion", "app", "conformite", "assistant", "visibilite"],
    hints: {
      vitrine: "un site clair, à l'image de la commune",
      reservation: "salle des fêtes, équipements, rendez-vous",
      gestion: "publication et demandes gérées par le secrétariat",
      app: "les alertes sur le téléphone des habitants",
      assistant: "aux questions des habitants, 24 h/24",
      visibilite: "sur Google, pour les habitants et les visiteurs",
    },
  },
  { id: "restaurant", label: "Un restaurant", hint: "restaurant, bistrot, traiteur", needs: ["menu", "reservation", "vente", "visibilite", "vitrine", "fidelite", "gestion", "multilingue", "app"], hints: { reservation: "tables, privatisations, événements" } },
  { id: "hotel", label: "Un hôtel", hint: "hôtel, maison d'hôtes, homestay", needs: ["reservation", "vitrine", "visibilite", "multilingue", "gestion", "app", "assistant"], hints: { reservation: "chambres et séjours en direct" } },
  { id: "tourisme", label: "Un tour-opérateur", hint: "agence de voyage, excursions", needs: ["reservation", "vitrine", "multilingue", "visibilite", "gestion", "assistant"], hints: { reservation: "circuits, excursions, départs" } },
  { id: "beaute", label: "Un salon", hint: "coiffure, onglerie, spa, institut", needs: ["reservation", "vitrine", "visibilite", "gestion", "fidelite", "multilingue"], hints: { reservation: "soins et prestations sur rendez-vous" } },
  { id: "sante", label: "Un cabinet de santé", hint: "ostéopathe, kiné, praticien", needs: ["reservation", "vitrine", "visibilite", "conformite", "gestion"], hints: { reservation: "rendez-vous en ligne" } },
  { id: "sport", label: "Une salle de sport", hint: "box, studio, coach", needs: ["reservation", "vitrine", "visibilite", "gestion", "app"], hints: { reservation: "cours, séances, essais" } },
  { id: "commerce", label: "Une boutique", hint: "commerce, vente en ligne", needs: ["vente", "vitrine", "visibilite", "gestion", "multilingue", "automatisation"] },
  { id: "autre", label: "Autre activité", hint: "artisan, indépendant, association", needs: ["vitrine", "visibilite", "reservation", "vente", "gestion", "automatisation", "assistant"], hints: { reservation: "rendez-vous et prestations" } },
];

export const NEEDS: Record<NeedId, { label: string; hint: string }> = {
  visibilite: { label: "Être plus visible", hint: "sur Google et dans votre ville" },
  vitrine: { label: "Une carte de visite en ligne", hint: "un site clair, à votre image" },
  menu: { label: "Proposer vos menus", hint: "carte et plats du jour en ligne" },
  reservation: { label: "Prendre des réservations", hint: "tables, chambres, soins, rendez-vous" },
  vente: { label: "Vendre en ligne", hint: "commande, panier, paiement" },
  gestion: { label: "Tout gérer au même endroit", hint: "agenda, demandes, back-office" },
  information: { label: "Informer les habitants", hint: "alertes, actualités, conseil municipal" },
  app: { label: "Une application mobile", hint: "notifications sur le téléphone" },
  fidelite: { label: "Fidéliser vos clients", hint: "points, offres, retours" },
  multilingue: { label: "Un site en plusieurs langues", hint: "pour vos clients étrangers" },
  assistant: { label: "Un assistant qui répond", hint: "aux questions fréquentes, 24 h/24" },
  automatisation: { label: "Gagner du temps", hint: "e-mails, relances, tâches répétitives" },
  conformite: { label: "Être en règle", hint: "accessibilité, données personnelles" },
};

/** Précision d'un besoin, adaptée au secteur choisi. */
export function needHint(sector: SectorId | null, need: NeedId): string {
  return (sector && SECTORS.find((s) => s.id === sector)?.hints?.[need]) || NEEDS[need].hint;
}

export const SECTOR_IDS = SECTORS.map((s) => s.id);
export const NEED_IDS = Object.keys(NEEDS) as NeedId[];

/* ── Démos ─────────────────────────────────────────────────────────────── */

/** Variante montrée par une démo, rattachée à une offre de neuraweb.fr (jamais de prix ici). */
export type Tier = "starter" | "business" | "premium" | "carte";

export const TIER_LABEL: Record<Tier, string> = {
  starter: "Variante vitrine · Pack Starter",
  business: "Variante avec gestion · Pack Business",
  premium: "Variante complète · sur mesure",
  carte: "À la carte : vos fonctionnalités",
};

export interface DemoDef {
  id: string;
  name: string;
  sectors: SectorId[];
  /** « suite » = démo connectée de ce site ; « site » = site de démonstration hébergé à part */
  kind: "suite" | "site";
  url: string;
  image: string;
  /** site animé au défilement : extrait en aller-retour joué au survol, et place en tête de la galerie */
  clip?: string;
  summary: string;
  shows: NeedId[];
  /** démo branchée sur le back-end portfolio : on peut créer une copie personnelle temporaire */
  template?: string;
  /** autres secteurs pour lesquels cette démo reste un exemple parlant (sinon : son secteur seulement) */
  alsoFor?: SectorId[];
  /** variante / offre que la démo illustre */
  tier: Tier;
  /** démo à la carte : habillage du kit (l'adresse reçoit ?s=, ?m= et ?from=) */
  skin?: KitSkin;
  /**
   * Démo modulaire autonome (même contrat que le kit : ?m=, ?v=, ?from=, ?lang=) :
   * modules du site qui montrent chaque besoin. Sans besoin coché : variante Business.
   */
  modules?: Partial<Record<NeedId, string[]>>;
}

export const DEMOS: DemoDef[] = [
  {
    id: "collectivite",
    tier: "premium",
    name: "Mairie de Néauville",
    sectors: ["collectivite"],
    kind: "suite",
    url: "/c/collectivite",
    image: "/assets/demo-collectivite.webp",
    summary: "Site de la mairie, back-office du secrétariat et application en option : une alerte publiée apparaît partout en même temps.",
    shows: ["information", "vitrine", "reservation", "gestion", "app", "conformite", "assistant"],
  },
  {
    id: "restaurant",
    tier: "premium",
    name: "La Table d'Henri",
    sectors: ["restaurant"],
    kind: "suite",
    url: "/r/restaurant",
    image: "/assets/demo-restaurant.webp",
    summary: "Commande et réservation sur le site, écran cuisine qui se met à jour aussitôt, carte et prix modifiables.",
    shows: ["menu", "reservation", "vente", "gestion", "fidelite"],
  },
  {
    id: "hotel",
    tier: "premium",
    name: "Hôtel Lumen",
    sectors: ["hotel"],
    alsoFor: ["tourisme"],
    kind: "suite",
    url: "/h/hotel",
    image: "/assets/demo-hotel.webp",
    summary: "Réservation et check-in en ligne côté voyageur, console de réception et conciergerie côté hôtel.",
    shows: ["reservation", "gestion", "app", "assistant"],
  },
  {
    id: "salon-ondine",
    tier: "business",
    name: "Salon Ondine",
    sectors: ["beaute"],
    kind: "suite",
    url: "/n/beaute",
    image: "/assets/demo-beaute.webp",
    summary: "Une cliente prend rendez-vous sur son téléphone ; il s'affiche dans le planning de la coiffeuse, qui l'accepte d'un clic.",
    shows: ["reservation", "gestion", "vitrine", "fidelite"],
  },
  {
    id: "cabinet-tilleuls",
    tier: "business",
    name: "Cabinet des Tilleuls",
    sectors: ["sante"],
    kind: "suite",
    url: "/n/sante",
    image: "/assets/demo-sante.webp",
    summary: "Un patient demande un premier bilan ; la demande arrive dans l'agenda de la semaine du praticien, qui la valide.",
    shows: ["reservation", "gestion", "conformite", "vitrine"],
  },
  {
    id: "hangar-21",
    tier: "business",
    name: "Hangar 21",
    sectors: ["sport"],
    kind: "suite",
    url: "/n/sport",
    image: "/assets/demo-sport.webp",
    summary: "Un futur adhérent réserve une séance d'essai ; la jauge du cours se met à jour et la coach valide l'essai.",
    shows: ["reservation", "gestion", "app", "vitrine"],
  },
  {
    id: "sentiers-vercors",
    tier: "business",
    name: "Sentiers du Vercors",
    sectors: ["tourisme"],
    kind: "suite",
    url: "/n/tourisme",
    image: "/assets/demo-tourisme.webp",
    summary: "Un couple réserve deux places sur une sortie ; les places restantes du départ baissent et l'accompagnateur confirme.",
    shows: ["reservation", "gestion", "vitrine"],
  },
  {
    id: "fromagerie-bastide",
    tier: "business",
    name: "Fromagerie Bastide",
    sectors: ["commerce"],
    kind: "suite",
    url: "/n/commerce",
    image: "/assets/demo-commerce.webp",
    summary: "Un client commande un plateau à retirer ; la commande arrive dans les colonnes de préparation et le stock baisse.",
    shows: ["vente", "gestion", "vitrine"],
  },
  {
    id: "verdier-electricite",
    tier: "business",
    name: "Verdier Électricité",
    sectors: ["autre"],
    kind: "suite",
    url: "/n/artisan",
    image: "/assets/demo-artisan.webp",
    summary: "Une particulière demande une visite avec la photo de son tableau ; l'électricien la place dans sa tournée de la semaine.",
    shows: ["reservation", "gestion", "vitrine", "automatisation"],
  },
  {
    id: "maison-eclat",
    tier: "premium",
    name: "Maison Éclat",
    sectors: ["hotel"],
    alsoFor: ["tourisme"],
    kind: "site",
    url: "https://maison-eclat.san3neb.workers.dev",
    image: "/assets/portfolio/maison-eclat.webp",
    summary: "Hôtel 5 étoiles : chambres et suites, restaurant, spa, expériences et demande de réservation.",
    shows: ["vitrine", "reservation", "multilingue", "visibilite"],
  },
  {
    id: "jardin-dor",
    tier: "business",
    name: "Le Jardin d'Or",
    sectors: ["restaurant"],
    kind: "site",
    url: "https://le-jardin-dor.san3neb.workers.dev/",
    image: "/assets/portfolio/restaurant-jardin-dor.webp",
    summary: "Site gastronomique : menu, galerie, réservation de table en ligne et avis clients.",
    shows: ["vitrine", "menu", "reservation", "gestion", "visibilite"],
    template: "jardin-dor",
  },
  {
    id: "loree-spa",
    tier: "business",
    name: "L'Orée",
    sectors: ["beaute"],
    alsoFor: ["sante"],
    kind: "site",
    url: "https://loree-spa.san3neb.workers.dev",
    image: "/assets/portfolio/loree-spa.webp",
    summary: "Maison de soins : soins signature, site bilingue français / anglais et réservation d'un soin en ligne.",
    shows: ["vitrine", "reservation", "gestion", "multilingue"],
    template: "loree-spa",
  },
  {
    id: "eclat-nails",
    tier: "business",
    name: "Maison Éclat Nail Studio",
    sectors: ["beaute"],
    kind: "site",
    url: "https://maison-eclat-onglerie.san3neb.workers.dev",
    image: "/assets/portfolio/maison-eclat-nails.webp",
    summary: "Studio d’ongles : carte des prestations avec prix, essai des teintes sur une main, lookbook, cartes cadeaux et prise de rendez-vous.",
    shows: ["vitrine", "reservation", "gestion"],
    template: "eclat-nails",
  },
  {
    id: "osteo-paris",
    tier: "business",
    name: "OstéoParis",
    sectors: ["sante"],
    alsoFor: ["autre"],
    kind: "site",
    url: "https://neuraweb-sante.san3neb.workers.dev/",
    image: "/assets/portfolio/osteo-paris.webp",
    summary: "Cabinet d'ostéopathie : consultations par profil de patient, prise de rendez-vous et formulaire conforme au RGPD.",
    shows: ["vitrine", "reservation", "gestion", "conformite", "visibilite"],
    template: "osteo-paris",
  },
  {
    id: "box-crossfit",
    tier: "business",
    name: "The Box CrossFit",
    sectors: ["sport"],
    alsoFor: ["autre"],
    kind: "site",
    url: "https://project-crossfit.san3neb.workers.dev",
    image: "/assets/portfolio/crossfit-box.webp",
    summary: "Box de CrossFit : programmes, planning des cours, coachs et réservation d'une séance d'essai.",
    shows: ["vitrine", "reservation", "gestion"],
    template: "box-crossfit",
  },
  {
    id: "may-chieu",
    tier: "carte",
    name: "Mây Chiều Homestay",
    sectors: ["hotel"],
    alsoFor: ["tourisme"],
    kind: "site",
    url: "https://may-chieu-homestay.san3neb.workers.dev",
    image: "/assets/portfolio/may-chieu.webp",
    summary: "Maison d'hôtes à Đà Lạt : seules les fonctionnalités cochées s'affichent (réservation à la nuit, extras, messagerie, guide du séjour hors ligne, console de gestion), les autres se débloquent avec l'offre correspondante.",
    shows: ["vitrine", "visibilite", "reservation", "vente", "gestion", "app", "multilingue", "assistant", "automatisation", "conformite"],
    modules: {
      visibilite: ["seo", "avis"],
      vitrine: ["galerie"],
      reservation: ["reservation", "extras"],
      vente: ["extras"],
      gestion: ["gestion", "messagerie"],
      app: ["guide"],
      multilingue: ["multilingue"],
      assistant: ["assistant"],
      automatisation: ["automatisation"],
      conformite: ["conformite"],
    },
  },
  {
    id: "bep-nha",
    tier: "carte",
    name: "Bếp Nhà · atelier de cuisine",
    sectors: ["tourisme"],
    alsoFor: ["restaurant"],
    kind: "site",
    url: "https://bep-nha-cooking-studio.san3neb.workers.dev",
    image: "/assets/portfolio/bep-nha.webp",
    summary: "Cours de cuisine à Hanoï : seules les fonctionnalités cochées s'affichent (sessions à places limitées et liste d'attente, cours privés sur devis, bons cadeaux en PDF, check-in par QR code), les autres se débloquent avec l'offre correspondante.",
    shows: ["vitrine", "visibilite", "reservation", "vente", "gestion", "app", "multilingue", "assistant", "automatisation", "conformite"],
    modules: {
      visibilite: ["seo", "avis"],
      vitrine: ["galerie"],
      reservation: ["reservation", "prive"],
      vente: ["cadeaux"],
      gestion: ["gestion"],
      app: ["notifications"],
      multilingue: ["multilingue"],
      assistant: ["assistant"],
      automatisation: ["automatisation"],
      conformite: ["conformite"],
    },
  },
  {
    id: "beyond-mekong",
    tier: "business",
    name: "Beyond the Mekong",
    sectors: ["tourisme"],
    kind: "site",
    url: "https://beyond-the-mekong.san3neb.workers.dev",
    image: "/assets/portfolio/beyond-the-mekong.webp",
    summary: "Tour-opérateur Vietnam, Cambodge et Laos : circuits par destination, départs à places limitées, réservation.",
    shows: ["vitrine", "reservation", "multilingue", "gestion"],
    template: "beyond-mekong",
  },
  {
    id: "urbx",
    tier: "premium",
    name: "UrbX",
    sectors: ["commerce"],
    alsoFor: ["autre"],
    kind: "site",
    url: "https://urbx.san3neb.workers.dev",
    image: "/assets/portfolio/urbx.webp",
    summary: "Boutique de mobilité urbaine : catalogue par marque, stock en direct, panier et paiement simulé.",
    shows: ["vente", "gestion", "vitrine"],
    template: "urbx",
  },
  {
    id: "maison-aubel",
    tier: "premium",
    name: "Maison Aubel",
    sectors: ["commerce"],
    alsoFor: ["autre"],
    kind: "site",
    url: "https://maison-aubel.san3neb.workers.dev",
    image: "/assets/portfolio/maison-aubel.webp",
    summary:
      "Boutique en ligne complète : achat simulé de bout en bout, paiement confirmé par webhook signé, tableau de bord, comportement des clients, stock, codes promo et paniers abandonnés.",
    shows: ["vente", "gestion", "automatisation"],
  },
  {
    id: "maison-delorme",
    tier: "starter",
    name: "Maison Delorme",
    sectors: ["commerce"],
    kind: "site",
    url: "https://maison-delorme.san3neb.workers.dev",
    image: "/assets/portfolio/maison-delorme.webp",
    clip: "/assets/portfolio/maison-delorme.mp4",
    summary:
      "Pâtisserie artisanale : récit au défilement en WebGL, boutique de matériel et panier.",
    shows: ["vitrine", "vente"],
  },
  {
    id: "solene-cedre",
    tier: "starter",
    name: "Solène & Cèdre",
    sectors: ["commerce"],
    alsoFor: ["beaute"],
    kind: "site",
    url: "https://solene-cedre.san3neb.workers.dev",
    image: "/assets/portfolio/solene-cedre.webp",
    clip: "/assets/portfolio/solene-cedre.mp4",
    summary:
      "Marque de parfum en trois langues : la création du flacon en six plans filmés, l'atelier et le produit.",
    shows: ["vitrine", "multilingue"],
  },
  {
    id: "burgerboom",
    tier: "starter",
    name: "BurgerBoom",
    sectors: ["restaurant"],
    kind: "site",
    url: "https://burgerboom.san3neb.workers.dev",
    image: "/assets/portfolio/burgerboom.webp",
    clip: "/assets/portfolio/burgerboom.mp4",
    summary:
      "Burgers montés au défilement, panier animé et commande jusqu'à la confirmation.",
    shows: ["vitrine", "menu", "vente"],
  },
  {
    id: "pho-hanoi",
    tier: "starter",
    name: "Hanoi Pho",
    sectors: ["restaurant"],
    kind: "site",
    url: "https://pho-hanoi.san3neb.workers.dev",
    image: "/assets/portfolio/pho-hanoi.webp",
    clip: "/assets/portfolio/pho-hanoi.mp4",
    summary:
      "Restaurant vietnamien en trois langues : carte de trois phở, histoire de la maison et plan d'accès.",
    shows: ["vitrine", "menu", "multilingue"],
  },
  {
    id: "quan-phin-trung",
    tier: "starter",
    name: "Quán Phin Trứng",
    sectors: ["restaurant"],
    kind: "site",
    url: "https://caphe-trung.san3neb.workers.dev",
    image: "/assets/portfolio/quan-phin-trung.webp",
    clip: "/assets/portfolio/quan-phin-trung.mp4",
    summary:
      "Café de spécialité à Hanoï : la préparation filmée au défilement, carte de quatre cafés, en trois langues.",
    shows: ["vitrine", "menu", "multilingue"],
  },
  {
    id: "dar-beida",
    tier: "starter",
    name: "Dar Beida",
    sectors: ["restaurant"],
    kind: "site",
    url: "https://dar-beida.san3neb.workers.dev",
    image: "/assets/portfolio/dar-beida.webp",
    clip: "/assets/portfolio/dar-beida.mp4",
    summary:
      "Restaurant maghrébin en deux langues : plats composés en vidéo, carte complète, panier animé et commande à emporter.",
    shows: ["vitrine", "menu", "vente", "multilingue"],
  },
  {
    id: "granola-lab",
    tier: "starter",
    name: "Granola Lab",
    sectors: ["restaurant"],
    kind: "site",
    url: "https://granola-lab.san3neb.workers.dev",
    image: "/assets/portfolio/granola-lab.webp",
    clip: "/assets/portfolio/granola-lab.mp4",
    summary:
      "Café à granola bowls : cinq recettes à faire tourner, carte des boissons, allergènes, horaires et adresse.",
    shows: ["vitrine", "menu"],
  },
  {
    id: "minimal-store",
    tier: "premium",
    name: "Minimal Store",
    sectors: ["commerce"],
    alsoFor: ["autre"],
    kind: "site",
    url: "https://neuraweb-ecommerce.san3neb.workers.dev/",
    image: "/assets/portfolio/ecommerce.webp",
    summary: "Boutique en ligne : catalogue filtrable, fiches produits, panier, favoris et commande.",
    shows: ["vente", "gestion"],
    template: "minimal-store",
  },
  {
    id: "verne-paris",
    tier: "premium",
    name: "Verne Paris",
    sectors: ["commerce"],
    kind: "site",
    url: "https://verne-paris.san3neb.workers.dev",
    image: "/assets/portfolio/verne-paris.webp",
    summary: "Tailleur parisien : on compose sa tenue en touchant les vêtements du modèle, prix mis à jour en direct.",
    shows: ["vente", "vitrine"],
  },
  {
    id: "lumiere",
    tier: "starter",
    name: "Lumière",
    sectors: ["commerce"],
    kind: "site",
    url: "https://lumiere-bijouterie.san3neb.workers.dev",
    image: "/assets/portfolio/lumiere-bijouterie.webp",
    summary: "Bijouterie : collections mises en scène, fiches produits et univers de marque soigné.",
    shows: ["vitrine"],
  },
];

/* ── Démo à la carte (kit : un site, plusieurs habillages, modules choisis) ── */

export type KitSkin = "artisan" | "fleuriste" | "coach";

/** Mettre à true une fois le kit déployé sur Cloudflare (sinon : ni carte, ni lien). */
export const KIT_LIVE = true;
export const KIT_URL = "https://demo-a-la-carte.san3neb.workers.dev";

/** Habillage du kit le plus parlant pour un secteur (aucun pour la mairie : sa démo couvre tout). */
export const SECTOR_SKIN: Partial<Record<SectorId, KitSkin>> = {
  autre: "artisan",
  commerce: "fleuriste",
  restaurant: "fleuriste",
  sport: "coach",
  beaute: "coach",
  sante: "coach",
  hotel: "coach",
  tourisme: "coach",
};

/** Modules du kit qui montrent chaque besoin (voir docs/demos-a-la-carte/CONTRAT.md). */
export const NEED_MODULES: Record<NeedId, string[]> = {
  visibilite: ["seo", "avis"],
  vitrine: ["galerie"],
  menu: [],
  reservation: ["reservation"],
  vente: ["boutique", "devis", "cadeaux"],
  gestion: ["gestion", "espace-client"],
  information: [],
  app: ["notifications"],
  fidelite: ["fidelite"],
  multilingue: ["multilingue"],
  assistant: ["assistant"],
  automatisation: ["automatisation"],
  conformite: ["conformite"],
};

/** Offre de neuraweb.fr qui contient chaque besoin (nom + lien, jamais de prix). */
export const NEED_OFFER: Record<NeedId, { name: string; href: string }> = {
  visibilite: { name: "Option SEO · Pack de lancement", href: NEURAWEB_LINKS.web },
  vitrine: { name: "Pack Starter", href: NEURAWEB_LINKS.web },
  menu: { name: "Offre restaurants", href: NEURAWEB_LINKS.restaurants },
  reservation: { name: "Pack Business", href: NEURAWEB_LINKS.web },
  vente: { name: "Module e-commerce ou Pack Premium", href: NEURAWEB_LINKS.web },
  gestion: { name: "Pack Business", href: NEURAWEB_LINKS.web },
  information: { name: "Offre collectivités", href: NEURAWEB_LINKS.publicSector },
  app: { name: "PWA installable · Application mobile", href: NEURAWEB_LINKS.mobile },
  fidelite: { name: "Pack Premium (sur mesure)", href: NEURAWEB_LINKS.web },
  multilingue: { name: "Option Version anglaise", href: NEURAWEB_LINKS.web },
  assistant: { name: "Intégration IA", href: NEURAWEB_LINKS.ai },
  automatisation: { name: "Automatisation", href: NEURAWEB_LINKS.automation },
  conformite: { name: "Option Mesure d'audience + consentement", href: NEURAWEB_LINKS.web },
};

const KIT_SKINS: { skin: KitSkin; name: string; sectors: SectorId[]; summary: string; shows: NeedId[] }[] = [
  {
    skin: "artisan",
    name: "Morel et Fils · à la carte",
    sectors: ["autre"],
    summary: "Plombier-chauffagiste : seules les fonctionnalités que vous avez cochées sont affichées, les autres se débloquent d'un clic avec l'offre correspondante.",
    shows: ["vitrine", "visibilite", "reservation", "vente", "gestion", "app", "multilingue", "assistant", "automatisation", "conformite"],
  },
  {
    skin: "fleuriste",
    name: "Atelier Pétale · à la carte",
    sectors: ["commerce"],
    summary: "Fleuriste : retrait ou livraison, bouquet composé en direct, bons cadeaux, carte de fidélité. Vous choisissez les modules affichés.",
    shows: ["vitrine", "visibilite", "vente", "gestion", "fidelite", "app", "multilingue", "automatisation", "conformite"],
  },
  {
    skin: "coach",
    name: "Studio Ancrage · à la carte",
    sectors: ["sport"],
    summary: "Coach et yoga : planning à places limitées, liste d'attente, carnets de séances, rappels. Vous choisissez les modules affichés.",
    shows: ["vitrine", "visibilite", "reservation", "vente", "gestion", "fidelite", "app", "multilingue", "assistant", "automatisation", "conformite"],
  },
];

/** Adresse « à la carte » : modules des besoins cochés (sinon variante Business), profil, langue. */
function carteUrl(
  base: string,
  map: Partial<Record<NeedId, string[]>>,
  needs: NeedId[],
  ref: string | null | undefined,
  first: Record<string, string> = {},
  extra: string[] = [],
): string {
  const mods = [...new Set([...needs.flatMap((n) => map[n] ?? []), ...extra])];
  const q = new URLSearchParams(first);
  if (mods.length) q.set("m", mods.join(","));
  else q.set("v", "business");
  if (ref) q.set("from", ref);
  q.set("lang", "fr");
  return `${base.replace(/\/$/, "")}/?${q.toString()}`;
}

/** Adresse du kit : habillage, modules des besoins cochés (sinon variante Business), profil. */
export function kitUrl(skin: KitSkin, needs: NeedId[], ref?: string | null, extra: string[] = []): string {
  return carteUrl(KIT_URL, NEED_MODULES, needs, ref, { s: skin }, extra);
}

/** Lien d'une démo pour ce visiteur : kit, démo modulaire (modules cochés) ou adresse fixe. */
export function demoHref(d: DemoDef, needs: NeedId[], ref?: string | null): string {
  if (d.skin) return kitUrl(d.skin, needs, ref);
  if (d.modules) return carteUrl(d.url, d.modules, needs, ref);
  return d.url;
}

const KIT_DEMOS: DemoDef[] = KIT_LIVE
  ? KIT_SKINS.map((k) => ({
      id: `carte-${k.skin}`,
      tier: "carte" as const,
      name: k.name,
      sectors: k.sectors,
      kind: "site" as const,
      url: `${KIT_URL}/?s=${k.skin}`,
      image: `/assets/portfolio/carte-${k.skin}.webp`,
      summary: k.summary,
      shows: k.shows,
      skin: k.skin,
    }))
  : [];

export const ALL_DEMOS: DemoDef[] = [...KIT_DEMOS, ...DEMOS];
export const DEMO_IDS = [...KIT_SKINS.map((k) => `carte-${k.skin}`), ...DEMOS.map((d) => d.id)];
export const TEMPLATE_IDS = DEMOS.flatMap((d) => (d.template ? [d.template] : []));

/* ── Offres NeuraWeb (sans prix) ───────────────────────────────────────── */

export interface OfferDef {
  id: string;
  title: string;
  text: string;
  href: string;
}

const OFFERS: Record<string, OfferDef> = {
  vitrine: { id: "vitrine", title: "Site vitrine", text: "Un site rapide et clair, pensé pour Google et pour le téléphone.", href: NEURAWEB_LINKS.web },
  backoffice: { id: "backoffice", title: "Site avec back-office", text: "Réservations, commandes ou contenus gérés par vous, sans passer par nous.", href: NEURAWEB_LINKS.web },
  mobile: { id: "mobile", title: "Application mobile", text: "Notifications et services sur le téléphone de vos clients ou habitants.", href: NEURAWEB_LINKS.mobile },
  automatisation: { id: "automatisation", title: "Automatisation", text: "Relances, e-mails et tâches répétitives qui se font tout seuls.", href: NEURAWEB_LINKS.automation },
  ia: { id: "ia", title: "Assistant IA", text: "Un assistant qui répond aux questions fréquentes et oriente vers la bonne page.", href: NEURAWEB_LINKS.ai },
  collectivites: { id: "collectivites", title: "Offre collectivités", text: "Site de mairie accessible, publication simple par le secrétariat, application en option.", href: NEURAWEB_LINKS.publicSector },
  restaurants: { id: "restaurants", title: "Offre restaurants et hôtels", text: "Du site vitrine à la réservation et à la commande en ligne.", href: NEURAWEB_LINKS.restaurants },
  sante: { id: "sante", title: "Offre santé", text: "Site de cabinet, prise de rendez-vous et données de santé hébergées comme il se doit.", href: NEURAWEB_LINKS.health },
};

const SECTOR_OFFER: Partial<Record<SectorId, string>> = { collectivite: "collectivites", restaurant: "restaurants", hotel: "restaurants", sante: "sante" };

/** Site du portfolio (galerie à part, hors parcours de l'assistant). */
export function isPortfolio(d: DemoDef): boolean {
  return d.kind === "site" && !d.skin && !d.modules;
}

/**
 * Démos recommandées : la démo connectée phare du secteur en premier, puis la démo à la carte
 * qui couvre le plus de besoins. Les sites du portfolio n'en font plus partie (galerie à part).
 */
export function recommendDemos(sector: SectorId | null, needs: NeedId[], limit = 2): DemoDef[] {
  const scored = ALL_DEMOS.filter((d) => !isPortfolio(d)).map((d, i) => {
    const inSector = sector ? d.sectors.includes(sector) : false;
    // Hors secteur : seulement les démos déclarées parlantes pour ce secteur (pas la mairie pour un salon)
    const related = sector ? (d.alsoFor?.includes(sector) ?? false) : true;
    const covered = needs.filter((n) => d.shows.includes(n)).length;
    const flagship = inSector && d.kind === "suite";
    return { d, score: (flagship ? 1000 : 0) + (inSector ? 100 : 0) + covered * 10 - i * 0.01, inSector, related, covered };
  })
    // … et qui couvrent au moins deux des besoins cochés (un seul s'il n'y en a qu'un)
    .filter((x) => x.inSector || (x.related && x.covered > 0 && x.covered >= Math.min(2, needs.length)))
    .sort((a, b) => b.score - a.score);
  return scored.map((x) => x.d).slice(0, limit);
}

/** Autres variantes pour ce secteur, hors recommandations et hors portfolio. */
export function otherVariants(sector: SectorId | null, shown: DemoDef[]): DemoDef[] {
  if (!sector) return [];
  const ids = new Set(shown.map((d) => d.id));
  return ALL_DEMOS.filter((d) => !isPortfolio(d) && !ids.has(d.id) && (d.sectors.includes(sector) || d.alsoFor?.includes(sector)));
}

/** Sites du portfolio parlants pour un secteur (lien vers la galerie). */
export function portfolioFor(sector: SectorId | null): DemoDef[] {
  return DEMOS.filter((d) => isPortfolio(d) && (!sector || d.sectors.includes(sector) || d.alsoFor?.includes(sector)));
}

/** Besoins cochés qu'aucune des démos recommandées ne montre. */
export function uncoveredNeeds(needs: NeedId[], shown: DemoDef[]): NeedId[] {
  return needs.filter((n) => !shown.some((d) => d.shows.includes(n)));
}

/** Offres utiles, sans doublon, la page du secteur en premier. */
export function recommendOffers(sector: SectorId | null, needs: NeedId[]): OfferDef[] {
  const ids: string[] = [];
  const add = (id: string) => {
    if (!ids.includes(id)) ids.push(id);
  };
  if (sector && SECTOR_OFFER[sector]) add(SECTOR_OFFER[sector]!);
  const has = (...n: NeedId[]) => n.some((x) => needs.includes(x));
  if (has("reservation", "vente", "gestion", "fidelite", "information", "menu")) add("backoffice");
  if (has("vitrine", "visibilite", "multilingue") || !ids.includes("backoffice")) add("vitrine");
  if (has("app")) add("mobile");
  if (has("automatisation")) add("automatisation");
  if (has("assistant")) add("ia");
  return ids.map((id) => OFFERS[id]).slice(0, 4);
}

export function sectorDef(id: SectorId | null): SectorDef | undefined {
  return SECTORS.find((s) => s.id === id);
}
