"use client";

// Espaces d'essai : copie personnelle et temporaire d'une démo du portfolio (site + gestion),
// créée à partir de son modèle par la fonction portfolio, puis effacée automatiquement.
// Rien n'est créé chez Cloudflare : la copie n'existe que dans la base portfolio.
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { solvePow } from "./pow";

export const PORTFOLIO_API = "https://itrsqfuqzatqxhlorlzc.supabase.co/functions/v1/portfolio";

export interface Trial {
  template: string;
  instance: string;
  code: string;
  expiresAt: string;
  siteUrl: string;
  adminUrl: string;
}

export class TrialError extends Error {
  constructor(public code: string) {
    super(code);
  }
}

interface CreatedInstance {
  instance?: string;
  code?: string;
  expires_at?: string;
  error?: string;
}

async function requestInstance(template: string): Promise<{ ok: boolean; data: CreatedInstance }> {
  const ch = await fetch(`${PORTFOLIO_API}/instances/challenge`, { credentials: "omit", cache: "no-store" });
  if (!ch.ok) throw new TrialError(ch.status === 429 ? "rate_limited" : "unavailable");
  const { challenge, difficulty } = (await ch.json()) as { challenge: string; difficulty: number };
  // Le serveur date le défi quand il le crée : le délai minimal se compte à sa réception
  // (un démarrage à froid peut retarder la réponse de plusieurs secondes).
  const receivedAt = Date.now();
  const solution = await solvePow(challenge, difficulty);
  const wait = 1300 - (Date.now() - receivedAt);
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  const res = await fetch(`${PORTFOLIO_API}/instances`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ template, challenge, solution }),
    credentials: "omit",
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as CreatedInstance;
  return { ok: res.ok, data };
}

export async function createTrial(template: string, siteBase: string): Promise<Trial> {
  let { ok, data } = await requestInstance(template);
  // Défi refusé (expiré, réseau changé entre deux requêtes) : un seul nouvel essai
  if (!ok && data.error === "pow") ({ ok, data } = await requestInstance(template));
  if (!ok || !data.instance || !data.code || !data.expires_at) throw new TrialError(data.error || "unavailable");
  const base = siteBase.replace(/\/$/, "");
  return {
    template,
    instance: data.instance,
    code: data.code,
    expiresAt: data.expires_at,
    siteUrl: `${base}/?nw=${data.instance}`,
    // Le code reste dans le fragment (#) : il n'est envoyé à aucun serveur
    adminUrl: `${base}/admin/essai?i=${data.instance}#code=${data.code}`,
  };
}

export function trialErrorText(code: string): string {
  switch (code) {
    case "rate_limited":
      return "Vous avez déjà créé plusieurs espaces d'essai. Réessayez dans une heure.";
    case "busy":
      return "Beaucoup d'espaces d'essai sont ouverts en ce moment. Réessayez un peu plus tard.";
    default:
      return "Création impossible pour le moment. La démo publique reste accessible.";
  }
}

/** Espaces créés par ce navigateur (gardés jusqu'à leur expiration). */
interface TrialState {
  trials: Trial[];
  add: (t: Trial) => void;
}
export const useTrialStore = create<TrialState>()(
  persist(
    (set) => ({
      trials: [],
      add: (t) => set((s) => ({ trials: [...s.trials.filter((x) => x.template !== t.template), t] })),
    }),
    {
      name: "neuraweb-demo-trials",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      merge: (persisted, current) => {
        const p = persisted as Partial<TrialState> | undefined;
        const trials = (p?.trials ?? []).filter((t) => Date.parse(t.expiresAt) > Date.now());
        return { ...current, trials };
      },
    },
  ),
);
