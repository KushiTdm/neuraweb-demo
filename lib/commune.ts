/* ──────────────────────────────────────────────────────────────────────────
   Profil de la commune affichée dans la démo Collectivité.
   - Par défaut : « Néauville », commune fictive.
   - Avec `?commune=<code INSEE>` : nom, population, département et coordonnées
     viennent de geo.api.gouv.fr ; adresse et horaires de la mairie de
     l'Annuaire de l'administration (service-public.fr). Données publiques,
     appelées depuis le navigateur (CORS ouvert), rien ne passe par nos serveurs.
   Avec une vraie commune, la maquette reste NON OFFICIELLE : bandeau permanent, noindex, aucun blason
   ni photo réelle de la commune.
   ────────────────────────────────────────────────────────────────────────── */

export type CommuneSize = "village" | "bourg" | "ville";
export type SiteTheme = "patrimoine" | "nature" | "moderne";

export interface MairieInfo {
  adresse?: string;
  horaires: string[];
}

export interface CommuneProfile {
  name: string;
  insee?: string;
  population?: number;
  departement?: string;
  codePostal?: string;
  size: CommuneSize;
  theme: SiteTheme;
  center: { lat: number; lng: number };
  /** true quand le profil vient d'un code INSEE (maquette personnalisée) */
  personalized: boolean;
  mairie?: MairieInfo;
}

/** Centre de la carte de Néauville (coordonnées réelles, ville fictive). */
export const NEAUVILLE_CENTER = { lat: 50.6321, lng: 3.0582 };

export const DEFAULT_COMMUNE: CommuneProfile = {
  name: "Néauville",
  population: 4800,
  departement: "Nord (59)",
  size: "bourg",
  theme: "nature",
  center: NEAUVILLE_CENTER,
  personalized: false,
};

export const SIZE_LABEL: Record<CommuneSize, string> = {
  village: "Village",
  bourg: "Bourg",
  ville: "Ville",
};

export const SIZE_HINT: Record<CommuneSize, string> = {
  village: "moins de 2 000 habitants",
  bourg: "2 000 à 10 000 habitants",
  ville: "plus de 10 000 habitants",
};

/** Taille déduite de la population (repères de démonstration, pas une catégorie légale). */
export function sizeFromPopulation(pop: number | undefined): CommuneSize {
  if (!pop || pop < 2000) return "village";
  if (pop < 10000) return "bourg";
  return "ville";
}

/* ── Modules affichés selon la taille ─────────────────────────────────────── */
export type AdminModuleKey =
  | "dashboard"
  | "publier"
  | "salle"
  | "conseil"
  | "signalements"
  | "demarches"
  | "proprete"
  | "conformite";

/** Ce qu'une petite mairie utilise vraiment : on n'affiche pas une usine à gaz à un village. */
export const ADMIN_MODULES_BY_SIZE: Record<CommuneSize, AdminModuleKey[]> = {
  village: ["dashboard", "publier", "salle", "conseil", "conformite"],
  bourg: ["dashboard", "publier", "salle", "conseil", "signalements", "demarches", "conformite"],
  ville: ["dashboard", "publier", "salle", "conseil", "signalements", "demarches", "proprete", "conformite"],
};

export type SiteSection = "accueil" | "mairie" | "demarches" | "salle" | "agenda" | "pratique" | "signaler" | "contact";

export const SITE_SECTIONS_BY_SIZE: Record<CommuneSize, SiteSection[]> = {
  village: ["accueil", "mairie", "salle", "agenda", "pratique", "demarches", "contact"],
  bourg: ["accueil", "mairie", "demarches", "salle", "agenda", "pratique", "signaler", "contact"],
  ville: ["accueil", "mairie", "demarches", "salle", "agenda", "pratique", "signaler", "contact"],
};

/* ── Thèmes du site de la mairie ──────────────────────────────────────────── */
export interface SiteThemeTokens {
  label: string;
  hint: string;
  primary: string;
  primaryDark: string;
  accent: string;
  surface: string;
  /** police des titres : serif (patrimoine) ou grotesque */
  serif: boolean;
}

/* Couleurs choisies pour un contraste AA du texte blanc sur `primary` et du texte `primaryDark` sur `surface`. */
export const SITE_THEMES: Record<SiteTheme, SiteThemeTokens> = {
  patrimoine: { label: "Patrimoine", hint: "pierre et bordeaux, titres à empattement", primary: "#7a2e2a", primaryDark: "#4d1c19", accent: "#b7863d", surface: "#f7f2ea", serif: true },
  nature: { label: "Nature", hint: "vert sapin et crème", primary: "#1f5130", primaryDark: "#143620", accent: "#b9772a", surface: "#f3f4ec", serif: false },
  moderne: { label: "Moderne", hint: "bleu ardoise et corail", primary: "#23395b", primaryDark: "#16253c", accent: "#d9603f", surface: "#f4f6f9", serif: false },
};

/** Domaine fictif affiché dans la barre d'adresse : jamais le vrai domaine de la commune. */
export function fakeDomain(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `maquette-${slug || "commune"}.neuraweb.fr`;
}

/** « de » + nom de commune, avec élision et contraction : d'Armentières, du Havre, des Mureaux. */
export function deCommune(name: string): string {
  if (/^Le\s/.test(name)) return `du ${name.slice(3)}`;
  if (/^Les\s/.test(name)) return `des ${name.slice(4)}`;
  if (/^[AEIOUYÀÂÄÉÈÊËÎÏÔÖÙÛÜŸ]/i.test(name)) return `d'${name}`;
  return `de ${name}`;
}

/** « Mairie de » + nom de commune (Mairie d'Arras, Mairie du Touquet-Paris-Plage). */
export function mairieDe(name: string): string {
  return `Mairie ${deCommune(name)}`;
}

/** « à » + nom de commune, avec contraction : au Havre, aux Mureaux. */
export function aCommune(name: string): string {
  if (/^Le\s/.test(name)) return `au ${name.slice(3)}`;
  if (/^Les\s/.test(name)) return `aux ${name.slice(4)}`;
  return `à ${name}`;
}

/* ── Chargement depuis les API publiques ──────────────────────────────────── */
const INSEE_RE = /^(?:\d{5}|2[AB]\d{3})$/;

export function isInseeCode(v: string | null | undefined): v is string {
  return !!v && INSEE_RE.test(v.toUpperCase());
}

interface GeoCommune {
  nom?: unknown;
  code?: unknown;
  population?: unknown;
  codesPostaux?: unknown;
  departement?: { code?: unknown; nom?: unknown };
  centre?: { coordinates?: unknown };
}

/** Nettoie une chaîne venue d'une API externe (affichée en texte, jamais en HTML). */
function clean(v: unknown, max = 120): string | undefined {
  if (typeof v !== "string") return undefined;
  const s = v.replace(/[\u0000-\u001f\u007f<>]/g, "").trim();
  return s ? s.slice(0, max) : undefined;
}

/** Service injoignable (réseau, délai dépassé, erreur serveur) : différent d'une commune inconnue. */
const UNAVAILABLE = Symbol("unavailable");

async function fetchJson(url: string, timeoutMs = 8000): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, credentials: "omit", referrerPolicy: "no-referrer" });
    if (res.status === 400 || res.status === 404) return null;
    if (!res.ok) return UNAVAILABLE;
    return await res.json();
  } catch {
    return UNAVAILABLE;
  } finally {
    clearTimeout(timer);
  }
}

const HOUR = (v: unknown) => (typeof v === "string" && /^\d{2}:\d{2}/.test(v) ? v.slice(0, 5).replace(":", "h") : "");

/** Horaires lisibles depuis le champ `plage_ouverture` de l'Annuaire (JSON en chaîne). */
function parseHoraires(raw: unknown): string[] {
  let arr: unknown = raw;
  if (typeof raw === "string") {
    try {
      arr = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(arr)) return [];
  const out: string[] = [];
  for (const p of arr.slice(0, 7)) {
    if (!p || typeof p !== "object") continue;
    const o = p as Record<string, unknown>;
    const d1 = clean(o.nom_jour_debut, 12);
    const d2 = clean(o.nom_jour_fin, 12);
    if (!d1) continue;
    const days = d2 && d2 !== d1 ? `${d1} – ${d2}` : d1;
    const s1 = [HOUR(o.valeur_heure_debut_1), HOUR(o.valeur_heure_fin_1)].filter(Boolean).join("–");
    const s2 = [HOUR(o.valeur_heure_debut_2), HOUR(o.valeur_heure_fin_2)].filter(Boolean).join("–");
    const slots = [s1, s2].filter(Boolean).join(" / ");
    if (slots) out.push(`${days} : ${slots}`);
  }
  return out;
}

function parseAdresse(raw: unknown): string | undefined {
  let arr: unknown = raw;
  if (typeof raw === "string") {
    try {
      arr = JSON.parse(raw);
    } catch {
      return undefined;
    }
  }
  if (!Array.isArray(arr) || !arr[0] || typeof arr[0] !== "object") return undefined;
  const a = arr[0] as Record<string, unknown>;
  const parts = [clean(a.numero_voie, 80), [clean(a.code_postal, 5), clean(a.nom_commune, 60)].filter(Boolean).join(" ")].filter(Boolean);
  return parts.length ? parts.join(", ") : undefined;
}

/**
 * Charge le profil d'une commune à partir de son code INSEE.
 * Renvoie `null` si le code est inconnu ou si l'API ne répond pas (la démo garde Néauville).
 */
export type CommuneLookup = { ok: true; profile: CommuneProfile } | { ok: false; reason: "not_found" | "unavailable" };

export async function loadCommune(insee: string): Promise<CommuneLookup> {
  const code = insee.toUpperCase();
  if (!isInseeCode(code)) return { ok: false, reason: "not_found" };
  const url = `https://geo.api.gouv.fr/communes/${encodeURIComponent(code)}?fields=nom,code,population,codesPostaux,departement,centre`;
  let raw = await fetchJson(url);
  if (raw === UNAVAILABLE) {
    // Un seul nouvel essai : réseau lent ou coupure passagère
    await new Promise((r) => setTimeout(r, 1200));
    raw = await fetchJson(url);
  }
  if (raw === UNAVAILABLE) return { ok: false, reason: "unavailable" };
  const geo = raw as GeoCommune | null;
  const name = clean(geo?.nom, 60);
  if (!geo || !name) return { ok: false, reason: "not_found" };

  const coords = Array.isArray(geo.centre?.coordinates) ? (geo.centre!.coordinates as unknown[]) : [];
  const lng = typeof coords[0] === "number" ? coords[0] : NaN;
  const lat = typeof coords[1] === "number" ? coords[1] : NaN;
  const population = typeof geo.population === "number" && geo.population >= 0 ? Math.round(geo.population) : undefined;
  const depName = clean(geo.departement?.nom, 40);
  const depCode = clean(geo.departement?.code, 3);
  const cps = Array.isArray(geo.codesPostaux) ? clean(geo.codesPostaux[0], 5) : undefined;

  const profile: CommuneProfile = {
    name,
    insee: code,
    population,
    departement: depName ? `${depName}${depCode ? ` (${depCode})` : ""}` : undefined,
    codePostal: cps,
    size: sizeFromPopulation(population),
    theme: population && population >= 10000 ? "moderne" : population && population < 2000 ? "patrimoine" : "nature",
    center: Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : NEAUVILLE_CENTER,
    personalized: true,
  };

  // Mairie : adresse + horaires (facultatif, la maquette fonctionne sans)
  const where = encodeURIComponent(`code_insee_commune="${code}" and pivot like "mairie"`);
  const annuaire = await fetchJson(
    `https://api-lannuaire.service-public.fr/api/explore/v2.1/catalog/datasets/api-lannuaire-administration/records?where=${where}&limit=1&select=nom,adresse,plage_ouverture`,
  );
  const rec = annuaire === UNAVAILABLE ? undefined : (annuaire as { results?: Record<string, unknown>[] } | null)?.results?.[0];
  if (rec) {
    const horaires = parseHoraires(rec.plage_ouverture);
    const adresse = parseAdresse(rec.adresse);
    if (horaires.length || adresse) profile.mairie = { adresse, horaires };
  }
  return { ok: true, profile };
}
