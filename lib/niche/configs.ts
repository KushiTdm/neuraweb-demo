// Démos connectées « métier » : un téléphone (site du client) + un écran de gestion propre à la niche.
// Données entièrement fictives : enseignes, prénoms, e-mails en exemple.fr, aucun numéro de téléphone.
// Les prix affichés sont ceux de l'enseigne fictive, jamais ceux de NeuraWeb.

import type { SectorId } from "../catalog";

export type NicheId = "beaute" | "sante" | "sport" | "tourisme" | "commerce" | "artisan";
export const NICHE_IDS: NicheId[] = ["beaute", "sante", "sport", "tourisme", "commerce", "artisan"];

export type RequestStatus = "attente" | "validee" | "refusee" | "terminee";

export interface NicheItem {
  id: string;
  name: string;
  /** durée, places, contenance… */
  meta: string;
  /** prix de l'enseigne fictive (texte libre, ex. « 45 € ») */
  price?: string;
}

export interface NicheConfig {
  id: NicheId;
  /** identifiant de démo dans le catalogue (suivi « démo ouverte ») */
  demoId: string;
  sector: SectorId;
  brand: string;
  /** activité, ville */
  baseline: string;
  /** phrase d'accroche du site client */
  hero: string;
  url: string;
  /** couleurs du site client (enseigne) */
  palette: { accent: string; ink: string; soft: string; paper: string };
  adminName: string;
  itemsTitle: string;
  items: NicheItem[];
  slotsTitle: string;
  slots: string[];
  /** nom de la demande côté client */
  noun: string;
  /** bouton final du parcours client */
  confirmLabel: string;
  statusLabel: Record<RequestStatus, string>;
  /** personne fictive jouée par la séquence de test */
  persona: { name: string; email: string; note?: string };
  /** qui valide côté gestion */
  staff: string;
  /** l'action unique suggérée au visiteur */
  suggestion: string;
  /** prestation et créneau joués par la séquence de test */
  seq: { item: string; slot: string };
  /** sous-titres de la séquence de test (8 étapes) */
  captions: [string, string, string, string, string, string, string, string];
  /** message reçu par le client une fois validé */
  confirmedText: string;
}

export const NICHES: Record<NicheId, NicheConfig> = {
  beaute: {
    id: "beaute",
    demoId: "salon-ondine",
    sector: "beaute",
    brand: "Salon Ondine",
    baseline: "Coiffure et soins · Lyon 6e",
    hero: "Coupes, couleurs végétales et soins du cuir chevelu, sur rendez-vous.",
    url: "salon-ondine.fr",
    palette: { accent: "#7b4a3a", ink: "#2b211d", soft: "#f3e6dc", paper: "#fbf7f2" },
    adminName: "Planning du salon",
    itemsTitle: "Prestations",
    items: [
      { id: "coupe", name: "Coupe et brushing", meta: "45 min", price: "48 €" },
      { id: "couleur", name: "Couleur végétale", meta: "1 h 30", price: "85 €" },
      { id: "soin", name: "Soin du cuir chevelu", meta: "30 min", price: "35 €" },
      { id: "balayage", name: "Balayage", meta: "2 h", price: "120 €" },
    ],
    slotsTitle: "Créneaux disponibles",
    slots: ["Jeu. 10:00", "Jeu. 14:30", "Ven. 09:30", "Ven. 16:00", "Sam. 11:00"],
    noun: "rendez-vous",
    confirmLabel: "Confirmer le rendez-vous",
    statusLabel: { attente: "À confirmer", validee: "Confirmé", refusee: "Décliné", terminee: "Passée" },
    persona: { name: "Camille Durand", email: "camille.d@exemple.fr", note: "Cheveux longs, première visite" },
    staff: "Maëlle",
    suggestion: "Prenez un rendez-vous sur le téléphone : il apparaît aussitôt dans le planning du salon.",
    seq: { item: "couleur", slot: "Jeu. 14:30" },
    captions: [
      "Une cliente ouvre le site du salon sur son téléphone",
      "Elle choisit sa prestation : couleur végétale",
      "Elle prend le créneau de jeudi 14 h 30",
      "Elle se connecte avec son e-mail (code à usage unique)",
      "Elle confirme : la demande part au salon",
      "Le rendez-vous apparaît dans la colonne de Maëlle, en attente",
      "Maëlle l'accepte depuis le planning",
      "La cliente reçoit la confirmation, avec rappel la veille",
    ],
    confirmedText: "Votre rendez-vous est confirmé. Vous recevrez un rappel la veille.",
  },
  sante: {
    id: "sante",
    demoId: "cabinet-tilleuls",
    sector: "sante",
    brand: "Cabinet des Tilleuls",
    baseline: "Kinésithérapie · Nantes",
    hero: "Rééducation, kinésithérapie du sport et suivi post-opératoire.",
    url: "kine-tilleuls.fr",
    palette: { accent: "#2f6d73", ink: "#17312f", soft: "#e2efee", paper: "#f7fbfa" },
    adminName: "Agenda du cabinet",
    itemsTitle: "Motif de consultation",
    items: [
      { id: "bilan", name: "Premier bilan", meta: "45 min" },
      { id: "reeduc", name: "Séance de rééducation", meta: "30 min" },
      { id: "sport", name: "Kiné du sport", meta: "45 min" },
      { id: "postop", name: "Suivi post-opératoire", meta: "30 min" },
    ],
    slotsTitle: "Prochaines disponibilités",
    slots: ["Lun. 08:30", "Lun. 17:45", "Mar. 12:15", "Mer. 09:00", "Jeu. 18:30"],
    noun: "rendez-vous",
    confirmLabel: "Demander ce rendez-vous",
    statusLabel: { attente: "À valider", validee: "Confirmé", refusee: "Refusé", terminee: "Honoré" },
    persona: { name: "Thomas Lefèvre", email: "t.lefevre@exemple.fr", note: "Entorse de la cheville, ordonnance" },
    staff: "Julien Morvan",
    suggestion: "Demandez un premier bilan sur le téléphone : la demande arrive dans l'agenda du praticien.",
    seq: { item: "bilan", slot: "Mar. 12:15" },
    captions: [
      "Un patient ouvre le site du cabinet",
      "Il choisit le motif « Premier bilan »",
      "Il prend le créneau de mardi 12 h 15",
      "Il se connecte : seules les données utiles sont demandées",
      "Il envoie sa demande, avec son ordonnance",
      "Elle arrive dans l'agenda de la semaine, en attente de validation",
      "Le kinésithérapeute la valide d'un clic",
      "Le patient reçoit la confirmation et le rappel la veille",
    ],
    confirmedText: "Rendez-vous confirmé. Pensez à apporter votre ordonnance.",
  },
  sport: {
    id: "sport",
    demoId: "hangar-21",
    sector: "sport",
    brand: "Hangar 21",
    baseline: "Cross-training · Bordeaux",
    hero: "Cours en petits groupes, coachs présents à chaque séance.",
    url: "hangar21.fr",
    palette: { accent: "#c2481f", ink: "#1b1b1b", soft: "#f4e4dc", paper: "#f6f5f2" },
    adminName: "Cours et essais",
    itemsTitle: "Cours",
    items: [
      { id: "wod", name: "WOD du jour", meta: "12 places" },
      { id: "halt", name: "Haltérophilie", meta: "8 places" },
      { id: "mobilite", name: "Mobilité", meta: "14 places" },
      { id: "essai", name: "Séance d'essai", meta: "avec un coach" },
    ],
    slotsTitle: "Séances",
    slots: ["Lun. 07:00", "Lun. 12:30", "Lun. 19:00", "Mar. 18:00", "Sam. 10:00"],
    noun: "séance d'essai",
    confirmLabel: "Réserver ma séance d'essai",
    statusLabel: { attente: "À valider", validee: "Inscrit", refusee: "Complet", terminee: "Venu" },
    persona: { name: "Lucas Bernard", email: "lucas.b@exemple.fr", note: "Débutant, ancien footballeur" },
    staff: "Inès, coach",
    suggestion: "Réservez une séance d'essai sur le téléphone : la jauge du cours se met à jour côté gestion.",
    seq: { item: "essai", slot: "Lun. 19:00" },
    captions: [
      "Un futur adhérent ouvre le site de la salle",
      "Il choisit une séance d'essai",
      "Il prend la séance de lundi 19 h",
      "Il crée son compte en une étape",
      "Il réserve : la demande part à la salle",
      "Elle arrive dans « Essais à valider », la jauge du cours est réservée",
      "Inès, la coach, valide l'essai",
      "Le futur adhérent reçoit sa confirmation et ce qu'il faut apporter",
    ],
    confirmedText: "Essai confirmé lundi. Prévoyez une tenue de sport et une gourde.",
  },
  tourisme: {
    id: "tourisme",
    demoId: "sentiers-vercors",
    sector: "tourisme",
    brand: "Sentiers du Vercors",
    baseline: "Randonnées accompagnées · Villard-de-Lans",
    hero: "Sorties à la journée avec un accompagnateur en montagne diplômé.",
    url: "sentiers-vercors.fr",
    palette: { accent: "#3c5a3a", ink: "#1d2a1c", soft: "#e4ebdf", paper: "#f8f7f1" },
    adminName: "Départs et participants",
    itemsTitle: "Sorties",
    items: [
      { id: "cretes", name: "Crêtes de la Molière", meta: "6 h · niveau moyen", price: "45 €" },
      { id: "gorges", name: "Gorges de la Bourne", meta: "4 h · facile", price: "35 €" },
      { id: "raquettes", name: "Raquettes au coucher du soleil", meta: "3 h · facile", price: "39 €" },
      { id: "plateau", name: "Hauts-plateaux", meta: "7 h · soutenu", price: "55 €" },
    ],
    slotsTitle: "Départs",
    slots: ["Sam. 13 · 8 places", "Dim. 14 · 3 places", "Mer. 17 · 10 places", "Sam. 20 · 6 places"],
    noun: "réservation",
    confirmLabel: "Réserver 2 places",
    statusLabel: { attente: "À confirmer", validee: "Confirmée", refusee: "Annulée", terminee: "Effectuée" },
    persona: { name: "Sophie et Marc Petit", email: "sophie.petit@exemple.fr", note: "2 adultes, bonne condition" },
    staff: "Pierre, accompagnateur",
    suggestion: "Réservez une sortie sur le téléphone : les places restantes du départ baissent côté gestion.",
    seq: { item: "cretes", slot: "Dim. 14 · 3 places" },
    captions: [
      "Un couple ouvre le site depuis son gîte",
      "Ils choisissent la sortie « Crêtes de la Molière »",
      "Ils prennent le départ de dimanche (3 places restantes)",
      "Ils se connectent pour réserver 2 places",
      "Ils valident : la demande part à l'agence",
      "Le départ passe à 1 place restante, la demande attend l'accompagnateur",
      "Pierre confirme après avoir vérifié la météo",
      "Le couple reçoit le point de rendez-vous et la liste du matériel",
    ],
    confirmedText: "Réservation confirmée. Rendez-vous 8 h 30 au parking de la Molière.",
  },
  commerce: {
    id: "commerce",
    demoId: "fromagerie-bastide",
    sector: "commerce",
    brand: "Fromagerie Bastide",
    baseline: "Fromagerie · Toulouse",
    hero: "Fromages affinés sur place, commande en ligne et retrait en boutique.",
    url: "fromagerie-bastide.fr",
    palette: { accent: "#8a5a12", ink: "#2a2213", soft: "#f3e9d3", paper: "#fdfaf2" },
    adminName: "Commandes et stock",
    itemsTitle: "Plateaux et fromages",
    items: [
      { id: "plateau", name: "Plateau découverte", meta: "5 fromages · 4 pers.", price: "32 €" },
      { id: "comte", name: "Comté 24 mois", meta: "300 g", price: "11,40 €" },
      { id: "brie", name: "Brie de Meaux fermier", meta: "1/4", price: "9,80 €" },
      { id: "raclette", name: "Raclette au lait cru", meta: "800 g", price: "21 €" },
    ],
    slotsTitle: "Retrait en boutique",
    slots: ["Aujourd'hui 18:00", "Demain 10:00", "Demain 17:30", "Sam. 09:30"],
    noun: "commande",
    confirmLabel: "Commander et retirer",
    statusLabel: { attente: "Nouvelle", validee: "Prête", refusee: "Annulée", terminee: "Retirée" },
    persona: { name: "Hugo Martin", email: "hugo.m@exemple.fr", note: "Pour un dîner de 4" },
    staff: "Claire, en boutique",
    suggestion: "Commandez un plateau sur le téléphone : il arrive dans la colonne « Nouvelles » de la boutique.",
    seq: { item: "plateau", slot: "Demain 17:30" },
    captions: [
      "Un client ouvre la boutique en ligne",
      "Il choisit le plateau découverte",
      "Il choisit le retrait demain à 17 h 30",
      "Il se connecte : ses coordonnées sont déjà remplies",
      "Il valide la commande",
      "Elle arrive dans « Nouvelles », le stock du plateau baisse",
      "Claire prépare la commande et la marque prête",
      "Le client reçoit son code de retrait",
    ],
    confirmedText: "Votre commande est prête. Code de retrait : B-4821.",
  },
  artisan: {
    id: "artisan",
    demoId: "verdier-electricite",
    sector: "autre",
    brand: "Verdier Électricité",
    baseline: "Électricien · métropole lilloise",
    hero: "Dépannage, mise aux normes et rénovation électrique.",
    url: "verdier-electricite.fr",
    palette: { accent: "#1f4e79", ink: "#14202c", soft: "#e1e9f2", paper: "#f7f9fb" },
    adminName: "Demandes et tournée",
    itemsTitle: "Type d'intervention",
    items: [
      { id: "panne", name: "Panne ou disjoncteur", meta: "dépannage" },
      { id: "tableau", name: "Tableau électrique", meta: "mise aux normes" },
      { id: "renov", name: "Rénovation d'une pièce", meta: "sur devis" },
      { id: "borne", name: "Borne de recharge", meta: "sur devis" },
    ],
    slotsTitle: "Créneau de visite",
    slots: ["Lun. matin", "Lun. après-midi", "Mar. matin", "Mer. après-midi", "Jeu. matin"],
    noun: "demande de visite",
    confirmLabel: "Envoyer ma demande",
    statusLabel: { attente: "Nouvelle", validee: "Visite planifiée", refusee: "Hors zone", terminee: "Devis envoyé" },
    persona: { name: "Nadia Roussel", email: "nadia.r@exemple.fr", note: "Maison 1975, tableau d'origine, Villeneuve-d'Ascq" },
    staff: "Benoît Verdier",
    suggestion: "Envoyez une demande de visite sur le téléphone : elle s'ajoute à la tournée de l'artisan.",
    seq: { item: "tableau", slot: "Mar. matin" },
    captions: [
      "Une particulière ouvre le site de l'électricien",
      "Elle choisit « Tableau électrique »",
      "Elle propose mardi matin pour la visite",
      "Elle se connecte et ajoute la photo de son tableau",
      "Elle envoie sa demande",
      "La demande arrive avec la photo et l'adresse, à côté de la tournée",
      "Benoît Verdier planifie la visite mardi 9 h",
      "La cliente reçoit la confirmation de passage",
    ],
    confirmedText: "Visite confirmée mardi à 9 h. Benoît Verdier vous prévient en route.",
  },
};

export function isNicheId(v: string): v is NicheId {
  return (NICHE_IDS as string[]).includes(v);
}
