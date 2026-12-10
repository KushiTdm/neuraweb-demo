"use client";

import { useEffect } from "react";
import { STORE_STORAGE_KEY, useDemoStore } from "@/lib/store";
import { useCommuneStore } from "@/lib/commune-store";
import { useWizardStore } from "@/lib/wizard-store";
import { useTrialStore } from "@/lib/instances";
import { useNicheStore } from "@/lib/niche/store";

/** Réhydrate le store persistant (skipHydration) et enregistre le service worker PWA.
 *  Monté une seule fois dans le layout racine. */
export function StoreHydrator() {
  useEffect(() => {
    void useDemoStore.persist.rehydrate();
    void useCommuneStore.persist.rehydrate();
    void useWizardStore.persist.rehydrate();
    void useTrialStore.persist.rehydrate();
    void useNicheStore.persist.rehydrate();
    // Synchro temps réel entre onglets/fenêtres : quand un autre onglet écrit
    // (ex. app citoyenne d'un côté, console mairie de l'autre), on recharge
    // l'état depuis le localStorage. Sans cela, chaque onglet écraserait les
    // écritures de l'autre (dernier écrivain gagnant → signalements perdus).
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORE_STORAGE_KEY) void useDemoStore.persist.rehydrate();
      if (e.key === useNicheStore.persist.getOptions().name) void useNicheStore.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        /* PWA best-effort — sans incidence sur la démo */
      });
    }
  }, []);

  return null;
}
