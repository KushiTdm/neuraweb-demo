"use client";

// État de l'assistant de choix de l'accueil (conservé dans le navigateur, 30 jours).
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { NeedId, SectorId } from "./catalog";

export interface PickedCommune {
  code: string;
  nom: string;
  population?: number;
  departement?: string;
}

interface WizardState {
  step: 0 | 1 | 2;
  sector: SectorId | null;
  needs: NeedId[];
  commune: PickedCommune | null;
  /** profil enregistré côté serveur (référence jointe à la prise de rendez-vous) */
  ref: string | null;
  token: string | null;
  savedAt: number | null;
  setStep: (s: 0 | 1 | 2) => void;
  setSector: (s: SectorId) => void;
  toggleNeed: (n: NeedId) => void;
  setCommune: (c: PickedCommune | null) => void;
  setProfile: (ref: string, token: string) => void;
  restart: () => void;
}

const TTL_MS = 30 * 24 * 3600_000;

export const useWizardStore = create<WizardState>()(
  persist(
    (set) => ({
      step: 0,
      sector: null,
      needs: [],
      commune: null,
      ref: null,
      token: null,
      savedAt: null,
      setStep: (step) => set({ step }),
      // Changer de secteur repart d'un nouveau profil
      setSector: (sector) => set((s) => (s.sector === sector ? { step: 1 } : { sector, needs: [], commune: null, ref: null, token: null, step: 1 })),
      toggleNeed: (n) => set((s) => ({ needs: s.needs.includes(n) ? s.needs.filter((x) => x !== n) : [...s.needs, n], ref: null, token: null })),
      setCommune: (commune) => set({ commune }),
      setProfile: (ref, token) => set({ ref, token, savedAt: Date.now() }),
      restart: () => set({ step: 0, sector: null, needs: [], commune: null, ref: null, token: null, savedAt: null }),
    }),
    {
      name: "neuraweb-demo-wizard",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({ step: s.step, sector: s.sector, needs: s.needs, commune: s.commune, ref: s.ref, token: s.token, savedAt: s.savedAt }),
      merge: (persisted, current) => {
        const p = persisted as Partial<WizardState> | undefined;
        if (!p || (p.savedAt && Date.now() - p.savedAt > TTL_MS)) return current;
        return { ...current, ...p };
      },
    },
  ),
);
