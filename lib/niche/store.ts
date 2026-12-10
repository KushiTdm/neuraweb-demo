"use client";

// État des démos connectées « métier » (salon, cabinet, salle, randonnées, fromagerie, électricien).
// Tout reste dans le navigateur du visiteur (localStorage) : aucune saisie n'est envoyée à un serveur,
// donc aucune donnée d'un visiteur ne peut être vue par un autre.
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { NICHES, NICHE_IDS, type NicheId, type RequestStatus } from "./configs";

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
  notices: NicheNotice[];
  phone: Record<NicheId, PhoneState>;
  seq: Record<NicheId, SeqState>;
  highlight: Record<NicheId, string | null>;
  handoff: Handoff | null;
  setPhone: (niche: NicheId, patch: Partial<PhoneState>) => void;
  submit: (niche: NicheId, origin: RequestOrigin) => string | null;
  setStatus: (id: string, status: RequestStatus) => void;
  dismissHandoff: () => void;
  runSequence: (niche: NicheId) => void;
  stopSequence: (niche: NicheId) => void;
  reset: (niche: NicheId) => void;
}

const STALE_AFTER_MS = 12 * 3600_000;
/** Plafond de demandes conservées par démo (un visiteur qui clique en boucle ne remplit pas le stockage). */
const MAX_REQUESTS_PER_NICHE = 40;
export const EMAIL_MAX = 80;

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
      });
    });
  });
  return out;
}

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
          };
        });
        return id;
      },

      setStatus: (id, status) => {
        const r = get().requests.find((x) => x.id === id);
        if (!r) return;
        const c = NICHES[r.niche];
        set((s) => ({
          requests: s.requests.map((x) => (x.id === id ? { ...x, status } : x)),
          highlight: { ...s.highlight, [r.niche]: id },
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
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      // Les notifications ne sont pas gardées : elles n'ont de sens que pendant la visite
      partialize: (s) => ({ seededAt: s.seededAt, requests: s.requests }),
      merge: (persisted, current) => {
        const p = persisted as Partial<NicheStore> | undefined;
        if (!p || typeof p.seededAt !== "number" || Date.now() - p.seededAt > STALE_AFTER_MS || !Array.isArray(p.requests)) {
          return { ...current, seededAt: Date.now(), requests: seedRequests(), notices: [] };
        }
        // Données relues depuis le navigateur : on ne garde que des demandes bien formées
        const requests = p.requests.filter(
          (r) => r && typeof r.id === "string" && NICHE_IDS.includes(r.niche) && NICHES[r.niche].items.some((i) => i.id === r.itemId) && NICHES[r.niche].slots.includes(r.slot),
        );
        return { ...current, seededAt: p.seededAt, requests, notices: [] };
      },
    },
  ),
);

export function itemOf(niche: NicheId, itemId: string) {
  return NICHES[niche].items.find((i) => i.id === itemId);
}
