"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/** True une fois monté côté client — évite les mismatchs d'hydratation pour tout
 *  rendu dépendant de Date.now() ou de l'état persistant. Pattern SSR-safe sans effet. */
export function useMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true, // client
    () => false, // serveur
  );
}

/* ── Heure courante pour le rendu ─────────────────────────────────────────── */
let nowSnapshot = 0;
const nowListeners = new Set<() => void>();
let nowTimer: ReturnType<typeof setInterval> | null = null;

function subscribeNow(cb: () => void) {
  nowListeners.add(cb);
  if (!nowTimer) {
    nowSnapshot = Date.now();
    nowTimer = setInterval(() => {
      nowSnapshot = Date.now();
      nowListeners.forEach((l) => l());
    }, 30_000);
  }
  return () => {
    nowListeners.delete(cb);
    if (nowListeners.size === 0 && nowTimer) {
      clearInterval(nowTimer);
      nowTimer = null;
    }
  };
}

function getNow() {
  if (nowSnapshot === 0) nowSnapshot = Date.now();
  return nowSnapshot;
}

/** Horodatage courant (ms), rafraîchi toutes les 30 s ; vaut 0 côté serveur et pendant
 *  l'hydratation (même rôle que useMounted, sans appeler Date.now() pendant le rendu). */
export function useNow(): number {
  return useSyncExternalStore(subscribeNow, getNow, () => 0);
}
