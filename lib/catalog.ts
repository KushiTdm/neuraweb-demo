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

export interface DemoDef {
  id: string;
  name: string;
  sectors: SectorId[];
  /** « suite » = démo connectée de ce site ; « site » = site de démonstration hébergé à part */
  kind: "suite" | "site";
  url: string;
  image: string;
  summary: string;
  shows: NeedId[];
  /** démo branchée sur le back-end portfolio : on peut créer une copie personnelle temporaire */
  template?: string;
  /** autres secteurs pour lesquels cette démo reste un exemple parlant (sinon : son secteur seulement) */
  alsoFor?: SectorId[];
}

export const DEMOS: DemoDef[] = [
  {
    id: "collectivite",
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
    id: "maison-eclat",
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
    name: "Maison Éclat Nail Studio",
    sectors: ["beaute"],
    kind: "site",
    url: "https://maison-eclat-onglerie.san3neb.workers.dev",
    image: "/assets/portfolio/maison-eclat-nails.webp",
    summary: "Studio d'ongles : essai de vernis sur une main en 3D, carte des soins et prise de rendez-vous.",
    shows: ["vitrine", "reservation", "gestion"],
    template: "eclat-nails",
  },
  {
    id: "osteo-paris",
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
    id: "beyond-mekong",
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
    id: "minimal-store",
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
    name: "Verne Paris",
    sectors: ["commerce"],
    kind: "site",
    url: "https://verne-paris.san3neb.workers.dev",
    image: "/assets/portfolio/verne-paris.webp",
    summary: "Tailleur parisien : on compose sa tenue en touchant les vêtements du modèle, prix mis à jour en direct.",
    shows: ["vente", "vitrine"],
  },
];

export const DEMO_IDS = DEMOS.map((d) => d.id);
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
  restaurants: { id: "restaurants", title: "Offre restaurants & hôtels", text: "Du site vitrine à la réservation et à la commande en ligne.", href: NEURAWEB_LINKS.restaurants },
  sante: { id: "sante", title: "Offre santé", text: "Site de cabinet, prise de rendez-vous et données de santé hébergées comme il se doit.", href: NEURAWEB_LINKS.health },
};

const SECTOR_OFFER: Partial<Record<SectorId, string>> = { collectivite: "collectivites", restaurant: "restaurants", hotel: "restaurants", sante: "sante" };

/** Démos recommandées : secteur d'abord, puis nombre de besoins couverts. */
export function recommendDemos(sector: SectorId | null, needs: NeedId[], limit = 4): DemoDef[] {
  const scored = DEMOS.map((d, i) => {
    const inSector = sector ? d.sectors.includes(sector) : false;
    // Hors secteur : seulement les démos déclarées parlantes pour ce secteur (pas la mairie pour un salon)
    const related = sector ? (d.alsoFor?.includes(sector) ?? false) : true;
    const covered = needs.filter((n) => d.shows.includes(n)).length;
    return { d, score: (inSector ? 100 : 0) + covered * 10 - i * 0.01, inSector, related, covered };
  })
    // … et qui couvrent au moins deux des besoins cochés (un seul s'il n'y en a qu'un)
    .filter((x) => x.inSector || (x.related && x.covered > 0 && x.covered >= Math.min(2, needs.length)))
    .sort((a, b) => b.score - a.score);
  return scored.map((x) => x.d).slice(0, limit);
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
