"use client";

// État des démos connectées « métier » (salon, cabinet, salle, randonnées, fromagerie, électricien).
// Tout reste dans le navigateur du visiteur (localStorage) : aucune saisie n'est envoyée à un serveur,
// donc aucune donnée d'un visiteur ne peut être vue par un autre.
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { useMemo } from "react";
import { NICHES, NICHE_IDS, type NicheId, type NicheItem, type RequestStatus } from "./configs";

export type PhoneScreen = "home" | "items" | "slots" | "login" | "recap" | "done";
export type RequestOrigin = "seed" | "visitor" | "sequence";

export interface NicheRequest {
  id: string;
  niche: NicheId;
  ref: string;
  itemId: string;
  slot: string;
  client: string;
  note?: string;
  status: RequestStatus;
  createdAt: number;
  origin: RequestOrigin;
  /** note interne de l'équipe (jamais vue par le client) */
  memo?: string;
  /** case métier : feuille de soins transmise, encaissé, abonnement signé, acompte reçu, payé, devis accepté */
  flag?: boolean;
  /** lignes de devis (artisan) */
  quote?: QuoteLine[];
}

export interface QuoteLine {
  label: string;
  qty: number;
  /** prix unitaire HT, en euros */
  unit: number;
}

/** Modifications faites dans la gestion, reprises aussitôt par le site du client. */
export interface ItemOverride {
  /** prix en euros (remplace le prix affiché) */
  price?: number;
  /** false = masqué sur le site */
  active?: boolean;
  /** stock restant (boutique) */
  stock?: number;
  /** capacité (cours, départs) */
  cap?: number;
}

export interface NicheSettings {
  /** demandes du site acceptées sans validation manuelle */
  autoConfirm: boolean;
  /** rappel automatique la veille */
  reminders: boolean;
  /** créneaux fermés à la réservation (n'apparaissent plus sur le site) */
  closedSlots: string[];
}

export interface LogEntry {
  ts: number;
  text: string;
}

export interface PhoneState {
  screen: PhoneScreen;
  itemId: string | null;
  slot: string | null;
  /** e-mail saisi (le visiteur peut écrire n'importe quoi : jamais envoyé, affiché comme texte) */
  email: string;
  requestId: string | null;
}

export interface NicheNotice {
  id: string;
  niche: NicheId;
  audience: "admin" | "client";
  title: string;
  body: string;
  ts: number;
}

interface SeqState {
  running: boolean;
  step: number;
  caption: string;
}

/** Demande arrivée côté gestion après une action du visiteur (bandeau « Voir côté gestion »). */
export interface Handoff {
  niche: NicheId;
  requestId: string;
}

interface NicheStore {
  seededAt: number;
  requests: NicheRequest[];
  catalog: Record<NicheId, Record<string, ItemOverride>>;
  settings: Record<NicheId, NicheSettings>;
  log: Record<NicheId, LogEntry[]>;
  notices: NicheNotice[];
  phone: Record<NicheId, PhoneState>;
  seq: Record<NicheId, SeqState>;
  highlight: Record<NicheId, string | null>;
  handoff: Handoff | null;
  setPhone: (niche: NicheId, patch: Partial<PhoneState>) => void;
  submit: (niche: NicheId, origin: RequestOrigin) => string | null;
  setStatus: (id: string, status: RequestStatus, by?: string) => void;
  dismissHandoff: () => void;
  setItem: (niche: NicheId, itemId: string, patch: ItemOverride) => void;
  setSettings: (niche: NicheId, patch: Partial<Omit<NicheSettings, "closedSlots">>) => void;
  toggleSlot: (niche: NicheId, slot: string) => void;
  setMemo: (id: string, memo: string) => void;
  toggleFlag: (id: string) => void;
  setQuote: (id: string, lines: QuoteLine[]) => void;
  addManual: (niche: NicheId, input: { itemId: string; slot: string; client: string; note?: string }) => string | null;
  cancelSlot: (niche: NicheId, slot: string, reason: string) => number;
  runSequence: (niche: NicheId) => void;
  stopSequence: (niche: NicheId) => void;
  reset: (niche: NicheId) => void;
}

const STALE_AFTER_MS = 12 * 3600_000;
/** Plafond de demandes conservées par démo (un visiteur qui clique en boucle ne remplit pas le stockage). */
const MAX_REQUESTS_PER_NICHE = 40;
export const EMAIL_MAX = 80;
export const MEMO_MAX = 300;
export const NAME_MAX = 40;
const LOG_MAX = 40;

/** Stock de départ de la boutique (la fromagerie) : baisse à chaque commande passée sur le site. */
export const DEFAULT_STOCK: Partial<Record<NicheId, Record<string, number>>> = {
  commerce: { plateau: 6, comte: 14, brie: 5, raclette: 9 },
};

const FIRST_NAMES = ["Léa Fontaine", "Karim Haddad", "Élise Morin", "Paul Girard", "Inès Robert", "Antoine Leroy", "Manon Faure", "Yanis Chevalier"];

function rid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

const REF_PREFIX: Record<NicheId, string> = { beaute: "RDV", sante: "CAB", sport: "ESS", tourisme: "SOR", commerce: "CMD", artisan: "DEM" };
function refFor(niche: NicheId, n?: number) {
  return `${REF_PREFIX[niche]}-${n ?? 1000 + Math.floor(Math.random() * 8999)}`;
}

function seedRequests(): NicheRequest[] {
  const now = Date.now();
  const out: NicheRequest[] = [];
  NICHE_IDS.forEach((niche, n) => {
    const c = NICHES[niche];
    const statuses: RequestStatus[] = ["validee", "validee", "terminee", "attente", "validee"];
    statuses.forEach((status, i) => {
      out.push({
        // Valeurs fixes : le rendu serveur et le rendu navigateur doivent être identiques
        id: `seed_${niche}_${i}`,
        niche,
        ref: refFor(niche, 4180 + n * 37 + i * 11),
        itemId: c.items[(i + n) % c.items.length].id,
        slot: c.slots[(i + 1) % c.slots.length],
        client: FIRST_NAMES[(i + n * 2) % FIRST_NAMES.length],
        status,
        createdAt: now - (i + 1) * 47 * 60_000,
        origin: "seed",
        flag: status === "terminee" ? i % 2 === 0 : undefined,
      });
    });
  });
  return out;
}

const defaultSettings = (): NicheSettings => ({ autoConfirm: false, reminders: true, closedSlots: [] });
const clean = (v: string, max: number) => v.replace(/[\u0000-\u001f\u007f]/g, " ").slice(0, max);

const emptyPhone = (): PhoneState => ({ screen: "home", itemId: null, slot: null, email: "", requestId: null });
const allNiches = <T,>(make: () => T) => Object.fromEntries(NICHE_IDS.map((n) => [n, make()])) as Record<NicheId, T>;

let timers: Partial<Record<NicheId, ReturnType<typeof setTimeout>[]>> = {};
function clearTimers(niche: NicheId) {
  (timers[niche] ?? []).forEach(clearTimeout);
  timers = { ...timers, [niche]: [] };
}

export const useNicheStore = create<NicheStore>()(
  persist(
    (set, get) => ({
      seededAt: Date.now(),
      requests: seedRequests(),
      catalog: allNiches<Record<string, ItemOverride>>(() => ({})),
      settings: allNiches(defaultSettings),
      log: allNiches<LogEntry[]>(() => []),
      notices: [],
      phone: allNiches(emptyPhone),
      seq: allNiches<SeqState>(() => ({ running: false, step: 0, caption: "" })),
      highlight: allNiches<string | null>(() => null),
      handoff: null,

      setPhone: (niche, patch) =>
        set((s) => ({
          phone: { ...s.phone, [niche]: { ...s.phone[niche], ...patch, email: (patch.email ?? s.phone[niche].email).slice(0, EMAIL_MAX) } },
        })),

      submit: (niche, origin) => {
        const c = NICHES[niche];
        const p = get().phone[niche];
        // Seules des valeurs de la liste blanche de la démo sont acceptées
        const item = c.items.find((i) => i.id === p.itemId);
        const slot = c.slots.find((x) => x === p.slot);
        if (!item || !slot) return null;
        const over = get().catalog[niche][item.id] ?? {};
        const stock = over.stock ?? DEFAULT_STOCK[niche]?.[item.id];
        if (origin === "visitor" && (over.active === false || get().settings[niche].closedSlots.includes(slot) || stock === 0)) return null;
        const id = rid("rq");
        const req: NicheRequest = {
          id,
          niche,
          ref: refFor(niche),
          itemId: item.id,
          slot,
          client: origin === "sequence" ? c.persona.name : "Vous (visiteur)",
          note: origin === "sequence" ? c.persona.note : undefined,
          status: "attente",
          createdAt: Date.now(),
          origin,
        };
        set((s) => {
          const mine = s.requests.filter((r) => r.niche === niche);
          const others = s.requests.filter((r) => r.niche !== niche);
          return {
            requests: [req, ...mine].slice(0, MAX_REQUESTS_PER_NICHE).concat(others),
            phone: { ...s.phone, [niche]: { ...s.phone[niche], screen: "done", requestId: id } },
            highlight: { ...s.highlight, [niche]: id },
            notices: [
              { id: rid("nt"), niche, audience: "admin" as const, title: `Nouvelle ${c.noun}`, body: `${item.name} · ${slot}`, ts: Date.now() },
              ...s.notices,
            ].slice(0, 30),
            handoff: origin === "visitor" ? { niche, requestId: id } : s.handoff,
            catalog: stock !== undefined ? { ...s.catalog, [niche]: { ...s.catalog[niche], [item.id]: { ...over, stock: Math.max(0, stock - 1) } } } : s.catalog,
            log: addLog(s.log, niche, `${origin === "visitor" ? "Demande du site" : "Demande du site (test)"} : ${req.client}, ${item.name}, ${slot}`),
          };
        });
        if (origin === "visitor" && get().settings[niche].autoConfirm) {
          setTimeout(() => {
            if (get().requests.find((r) => r.id === id)?.status === "attente") get().setStatus(id, "validee", "Confirmation automatique");
          }, 1500);
        }
        return id;
      },

      setStatus: (id, status, by) => {
        const r = get().requests.find((x) => x.id === id);
        if (!r) return;
        const c = NICHES[r.niche];
        set((s) => ({
          requests: s.requests.map((x) => (x.id === id ? { ...x, status } : x)),
          highlight: { ...s.highlight, [r.niche]: id },
          log: addLog(s.log, r.niche, `${by ?? c.staff} : ${r.ref} ${c.statusLabel[status].toLowerCase()} (${r.client})`),
          notices:
            status === "validee" || status === "refusee"
              ? [
                  {
                    id: rid("nt"),
                    niche: r.niche,
                    audience: "client" as const,
                    title: status === "validee" ? `${c.brand} : c'est confirmé` : `${c.brand} : créneau indisponible`,
                    body: status === "validee" ? c.confirmedText : "Un autre créneau vous est proposé par e-mail.",
                    ts: Date.now(),
                  },
                  ...s.notices,
                ].slice(0, 30)
              : s.notices,
        }));
      },

      dismissHandoff: () => set({ handoff: null }),

      setItem: (niche, itemId, patch) => {
        const item = NICHES[niche].items.find((i) => i.id === itemId);
        if (!item) return;
        const next = sanitizeOverride({ ...get().catalog[niche][itemId], ...patch });
        const what =
          patch.active !== undefined
            ? patch.active
              ? "remis en ligne"
              : "masqué sur le site"
            : patch.price !== undefined
              ? `prix passé à ${fmtEur(next.price ?? 0)}`
              : patch.stock !== undefined
                ? `stock mis à ${next.stock}`
                : `capacité mise à ${next.cap}`;
        set((s) => ({
          catalog: { ...s.catalog, [niche]: { ...s.catalog[niche], [itemId]: next } },
          log: addLog(s.log, niche, `${item.name} : ${what}`),
        }));
      },

      setSettings: (niche, patch) =>
        set((s) => ({
          settings: { ...s.settings, [niche]: { ...s.settings[niche], ...patch } },
          log: addLog(
            s.log,
            niche,
            patch.autoConfirm !== undefined
              ? `Confirmation automatique ${patch.autoConfirm ? "activée" : "désactivée"}`
              : `Rappels de la veille ${patch.reminders ? "activés" : "désactivés"}`,
          ),
        })),

      toggleSlot: (niche, slot) => {
        if (!NICHES[niche].slots.includes(slot)) return;
        set((s) => {
          const closed = s.settings[niche].closedSlots;
          const isClosed = closed.includes(slot);
          return {
            settings: { ...s.settings, [niche]: { ...s.settings[niche], closedSlots: isClosed ? closed.filter((x) => x !== slot) : [...closed, slot] } },
            log: addLog(s.log, niche, `Créneau ${slot} ${isClosed ? "rouvert" : "fermé à la réservation"}`),
          };
        });
      },

      setMemo: (id, memo) =>
        set((s) => {
          const r = s.requests.find((x) => x.id === id);
          if (!r || (r.memo ?? "") === memo) return s;
          return {
            requests: s.requests.map((x) => (x.id === id ? { ...x, memo: clean(memo, MEMO_MAX) } : x)),
            log: addLog(s.log, r.niche, `Note interne mise à jour (${r.ref})`),
          };
        }),

      toggleFlag: (id) =>
        set((s) => {
          const r = s.requests.find((x) => x.id === id);
          if (!r) return s;
          return {
            requests: s.requests.map((x) => (x.id === id ? { ...x, flag: !x.flag } : x)),
            log: addLog(s.log, r.niche, `${FLAG_LABEL[r.niche]} : ${r.flag ? "annulé" : "oui"} (${r.ref})`),
          };
        }),

      setQuote: (id, lines) =>
        set((s) => ({
          requests: s.requests.map((x) => (x.id === id ? { ...x, quote: sanitizeQuote(lines) } : x)),
        })),

      addManual: (niche, input) => {
        const c = NICHES[niche];
        const item = c.items.find((i) => i.id === input.itemId);
        const slot = c.slots.find((x) => x === input.slot);
        const client = clean(input.client.trim(), NAME_MAX);
        if (!item || !slot || !client) return null;
        const id = rid("rq");
        const req: NicheRequest = {
          id,
          niche,
          ref: refFor(niche),
          itemId: item.id,
          slot,
          client,
          note: input.note ? clean(input.note, MEMO_MAX) : undefined,
          status: "validee",
          createdAt: Date.now(),
          origin: "seed",
          memo: "Pris par téléphone",
        };
        set((s) => {
          const mine = s.requests.filter((r) => r.niche === niche);
          const others = s.requests.filter((r) => r.niche !== niche);
          return {
            requests: [req, ...mine].slice(0, MAX_REQUESTS_PER_NICHE).concat(others),
            highlight: { ...s.highlight, [niche]: id },
            log: addLog(s.log, niche, `Ajout à la main : ${client}, ${item.name}, ${slot}`),
          };
        });
        return id;
      },

      cancelSlot: (niche, slot, reason) => {
        const c = NICHES[niche];
        const hit = get().requests.filter((r) => r.niche === niche && r.slot === slot && (r.status === "attente" || r.status === "validee"));
        if (hit.length === 0) return 0;
        const ids = new Set(hit.map((r) => r.id));
        set((s) => ({
          requests: s.requests.map((x) => (ids.has(x.id) ? { ...x, status: "refusee" as const } : x)),
          notices: [
            { id: rid("nt"), niche, audience: "client" as const, title: `${c.brand} : sortie annulée`, body: `${reason}. Vous êtes remboursé ou reporté sans frais.`, ts: Date.now() },
            ...s.notices,
          ].slice(0, 30),
          log: addLog(s.log, niche, `Départ ${slot} annulé (${reason}) : ${hit.length} réservation(s) prévenue(s)`),
        }));
        return hit.length;
      },

      runSequence: (niche) => {
        clearTimers(niche);
        const c = NICHES[niche];
        const item = c.items.find((i) => i.id === c.seq.item) ?? c.items[0];
        const slot = c.slots.find((x) => x === c.seq.slot) ?? c.slots[0];
        let reqId: string | null = null;
        const caption = (step: number) => set((s) => ({ seq: { ...s.seq, [niche]: { running: true, step: step + 1, caption: c.captions[step] } } }));
        const steps: (() => void)[] = [
          () => get().setPhone(niche, { screen: "home", itemId: null, slot: null, email: "", requestId: null }),
          () => get().setPhone(niche, { screen: "items" }),
          () => get().setPhone(niche, { screen: "slots", itemId: item.id }),
          () => get().setPhone(niche, { screen: "login", slot, email: c.persona.email }),
          () => {
            get().setPhone(niche, { screen: "recap" });
            reqId = get().submit(niche, "sequence");
          },
          () => set((s) => ({ highlight: { ...s.highlight, [niche]: reqId } })),
          () => reqId && get().setStatus(reqId, "validee"),
          () => get().setPhone(niche, { screen: "done" }),
        ];
        set((s) => ({ seq: { ...s.seq, [niche]: { running: true, step: 0, caption: "La séquence démarre…" } }, handoff: null }));
        steps.forEach((run, i) => {
          timers[niche]!.push(
            setTimeout(() => {
              run();
              caption(i);
              if (i === steps.length - 1) {
                timers[niche]!.push(
                  setTimeout(() => set((s) => ({ seq: { ...s.seq, [niche]: { running: false, step: 0, caption: "" } } })), 4200),
                );
              }
            }, 500 + i * 3000),
          );
        });
      },

      stopSequence: (niche) => {
        clearTimers(niche);
        set((s) => ({ seq: { ...s.seq, [niche]: { running: false, step: 0, caption: "" } } }));
      },

      reset: (niche) => {
        clearTimers(niche);
        const fresh = seedRequests().filter((r) => r.niche === niche);
        set((s) => ({
          requests: [...fresh, ...s.requests.filter((r) => r.niche !== niche)],
          catalog: { ...s.catalog, [niche]: {} },
          settings: { ...s.settings, [niche]: defaultSettings() },
          log: { ...s.log, [niche]: [] },
          notices: s.notices.filter((n) => n.niche !== niche),
          phone: { ...s.phone, [niche]: emptyPhone() },
          seq: { ...s.seq, [niche]: { running: false, step: 0, caption: "" } },
          highlight: { ...s.highlight, [niche]: null },
          handoff: null,
        }));
      },
    }),
    {
      name: "neuraweb-demos-metier",
      version: 2,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      // Les notifications ne sont pas gardées : elles n'ont de sens que pendant la visite
      partialize: (s) => ({ seededAt: s.seededAt, requests: s.requests, catalog: s.catalog, settings: s.settings, log: s.log }),
      migrate: (persisted) => persisted as NicheStore,
      merge: (persisted, current) => {
        const p = persisted as Partial<NicheStore> | undefined;
        if (!p || typeof p.seededAt !== "number" || Date.now() - p.seededAt > STALE_AFTER_MS || !Array.isArray(p.requests)) {
          return { ...current, seededAt: Date.now(), requests: seedRequests(), notices: [] };
        }
        // Données relues depuis le navigateur : on ne garde que des demandes bien formées
        const requests = p.requests
          .filter(
            (r) =>
              r &&
              typeof r.id === "string" &&
              typeof r.client === "string" &&
              NICHE_IDS.includes(r.niche) &&
              NICHES[r.niche].items.some((i) => i.id === r.itemId) &&
              NICHES[r.niche].slots.includes(r.slot) &&
              ["attente", "validee", "refusee", "terminee"].includes(r.status),
          )
          .map((r) => ({
            ...r,
            client: clean(r.client, NAME_MAX),
            note: typeof r.note === "string" ? clean(r.note, MEMO_MAX) : undefined,
            memo: typeof r.memo === "string" ? clean(r.memo, MEMO_MAX) : undefined,
            flag: r.flag === true ? true : r.flag === false ? false : undefined,
            quote: Array.isArray(r.quote) ? sanitizeQuote(r.quote) : undefined,
          }));
        const catalog = allNiches<Record<string, ItemOverride>>(() => ({}));
        const settings = allNiches(defaultSettings);
        const log = allNiches<LogEntry[]>(() => []);
        for (const n of NICHE_IDS) {
          const pc = (p.catalog as Record<string, Record<string, ItemOverride>> | undefined)?.[n];
          if (pc && typeof pc === "object") {
            for (const i of NICHES[n].items) if (pc[i.id] && typeof pc[i.id] === "object") catalog[n][i.id] = sanitizeOverride(pc[i.id]);
          }
          const ps = (p.settings as Record<string, Partial<NicheSettings>> | undefined)?.[n];
          if (ps && typeof ps === "object") {
            settings[n] = {
              autoConfirm: ps.autoConfirm === true,
              reminders: ps.reminders !== false,
              closedSlots: Array.isArray(ps.closedSlots) ? ps.closedSlots.filter((x) => NICHES[n].slots.includes(x)) : [],
            };
          }
          const pl = (p.log as Record<string, LogEntry[]> | undefined)?.[n];
          if (Array.isArray(pl)) {
            log[n] = pl
              .filter((e) => e && typeof e.ts === "number" && typeof e.text === "string")
              .slice(0, LOG_MAX)
              .map((e) => ({ ts: e.ts, text: clean(e.text, 160) }));
          }
        }
        return { ...current, seededAt: p.seededAt, requests, catalog, settings, log, notices: [] };
      },
    },
  ),
);

export function itemOf(niche: NicheId, itemId: string) {
  return NICHES[niche].items.find((i) => i.id === itemId);
}

export const FLAG_LABEL: Record<NicheId, string> = {
  sante: "Feuille de soins transmise",
  beaute: "Encaissé",
  sport: "Abonnement signé",
  tourisme: "Acompte reçu",
  commerce: "Payé",
  artisan: "Devis accepté",
};

function addLog(log: Record<NicheId, LogEntry[]>, niche: NicheId, text: string): Record<NicheId, LogEntry[]> {
  return { ...log, [niche]: [{ ts: Date.now(), text: clean(text, 160) }, ...(log[niche] ?? [])].slice(0, LOG_MAX) };
}

const int = (v: unknown, min: number, max: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : undefined);

function sanitizeOverride(o: ItemOverride): ItemOverride {
  const price = typeof o.price === "number" && Number.isFinite(o.price) ? Math.min(9999, Math.max(0, Math.round(o.price * 100) / 100)) : undefined;
  return { price, active: o.active === false ? false : undefined, stock: int(o.stock, 0, 999), cap: int(o.cap, 1, 99) };
}

function sanitizeQuote(lines: QuoteLine[]): QuoteLine[] {
  return lines
    .filter((l) => l && typeof l.label === "string")
    .slice(0, 8)
    .map((l) => ({ label: clean(l.label, 60), qty: int(l.qty, 1, 99) ?? 1, unit: Math.min(99999, Math.max(0, Number.isFinite(l.unit) ? Math.round(l.unit * 100) / 100 : 0)) }));
}

/** « 11,40 € » → 11.4 ; undefined si l'article n'a pas de prix. */
export function parseEur(v?: string): number | undefined {
  if (!v) return undefined;
  const n = Number(v.replace(/[^\d,.]/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : undefined;
}

export function fmtEur(n: number) {
  return `${n.toLocaleString("fr-FR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })} €`;
}

/** Article tel que l'affiche le site : prix et visibilité modifiés depuis la gestion. */
export interface LiveItem extends NicheItem {
  priceNum?: number;
  active: boolean;
  stock?: number;
  cap?: number;
}

export function liveItems(niche: NicheId, catalog: Record<string, ItemOverride>): LiveItem[] {
  return NICHES[niche].items.map((i) => {
    const o = catalog[i.id] ?? {};
    const priceNum = o.price ?? parseEur(i.price);
    return {
      ...i,
      price: priceNum !== undefined ? fmtEur(priceNum) : i.price,
      priceNum,
      active: o.active !== false,
      stock: o.stock ?? DEFAULT_STOCK[niche]?.[i.id],
      cap: o.cap,
    };
  });
}

export function useLiveItems(niche: NicheId) {
  const catalog = useNicheStore((s) => s.catalog[niche]);
  return useMemo(() => liveItems(niche, catalog ?? {}), [niche, catalog]);
}
