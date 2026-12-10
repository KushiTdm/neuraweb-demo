"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  ADMIN_MODULES_BY_SIZE,
  DEFAULT_COMMUNE,
  SITE_SECTIONS_BY_SIZE,
  loadCommune,
  type AdminModuleKey,
  type CommuneProfile,
  type CommuneSize,
  type SiteSection,
  type SiteTheme,
} from "./commune";

/**
 * État de la démo Collectivité côté interface :
 * - profil de la commune (taille, thème, nom…) — mémorisé dans le navigateur ;
 * - navigation (module du back-office, vue site/app, rubrique du site, onglet de l'app),
 *   pilotable par la visite guidée et le mode présentation.
 */
interface CommuneState {
  profile: CommuneProfile;
  loading: boolean;
  /** code INSEE demandé mais introuvable */
  notFound: string | null;
  /** code INSEE demandé, service des communes injoignable (nouvel essai possible) */
  unavailable: string | null;
  backofficeLight: boolean;

  adminModule: AdminModuleKey;
  clientView: "site" | "app";
  siteSection: SiteSection;
  appTab: string;
  /** panneau visible sur mobile (onglets back-office / côté habitant) */
  mobilePanel: "admin" | "client";
  /** accessibilité du site (démontrée en direct) */
  a11yLarge: boolean;
  a11yContrast: boolean;

  setSize: (size: CommuneSize) => void;
  setTheme: (theme: SiteTheme) => void;
  setBackofficeLight: (on: boolean) => void;
  resetCommune: () => void;
  loadFromInsee: (insee: string) => Promise<void>;

  setAdminModule: (m: AdminModuleKey) => void;
  setClientView: (v: "site" | "app") => void;
  setSiteSection: (s: SiteSection) => void;
  setAppTab: (t: string) => void;
  setMobilePanel: (p: "admin" | "client") => void;
  setA11y: (patch: Partial<{ a11yLarge: boolean; a11yContrast: boolean }>) => void;
}

/** Garde la navigation cohérente quand la taille change (un module masqué n'est plus actif). */
function clampNav(size: CommuneSize, adminModule: AdminModuleKey, siteSection: SiteSection) {
  return {
    adminModule: ADMIN_MODULES_BY_SIZE[size].includes(adminModule) ? adminModule : "dashboard",
    siteSection: SITE_SECTIONS_BY_SIZE[size].includes(siteSection) ? siteSection : "accueil",
  } as const;
}

export const useCommuneStore = create<CommuneState>()(
  persist(
    (set, get) => ({
      profile: DEFAULT_COMMUNE,
      loading: false,
      notFound: null,
      unavailable: null,
      backofficeLight: false,

      adminModule: "dashboard",
      clientView: "site",
      siteSection: "accueil",
      appTab: "accueil",
      mobilePanel: "client",
      a11yLarge: false,
      a11yContrast: false,

      setSize: (size) =>
        set((s) => ({ profile: { ...s.profile, size }, ...clampNav(size, s.adminModule, s.siteSection) })),
      setTheme: (theme) => set((s) => ({ profile: { ...s.profile, theme } })),
      setBackofficeLight: (on) => set({ backofficeLight: on }),
      resetCommune: () =>
        set((s) => ({ profile: DEFAULT_COMMUNE, notFound: null, unavailable: null, ...clampNav(DEFAULT_COMMUNE.size, s.adminModule, s.siteSection) })),
      loadFromInsee: async (insee) => {
        const code = insee.toUpperCase();
        if (get().profile.insee === code) return;
        set({ loading: true, notFound: null, unavailable: null });
        const r = await loadCommune(code);
        if (r.ok) {
          const p = r.profile;
          set((s) => ({ profile: p, loading: false, ...clampNav(p.size, s.adminModule, s.siteSection) }));
        } else if (r.reason === "unavailable") {
          set({ loading: false, unavailable: code });
        } else {
          set({ loading: false, notFound: code });
        }
      },

      setAdminModule: (m) => set({ adminModule: m }),
      setClientView: (v) => set({ clientView: v }),
      setSiteSection: (sec) => set({ siteSection: sec }),
      setAppTab: (t) => set({ appTab: t }),
      setMobilePanel: (p) => set({ mobilePanel: p }),
      setA11y: (patch) => set(patch),
    }),
    {
      name: "neuraweb-demo-commune",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      // On ne mémorise que les choix de l'utilisateur, pas la navigation.
      partialize: (s) => ({ profile: s.profile, backofficeLight: s.backofficeLight }),
    },
  ),
);
