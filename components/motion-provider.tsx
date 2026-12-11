"use client";

import { LazyMotion, domAnimation } from "motion/react";

/**
 * Fonctions d'animation chargées une seule fois pour toute la démo (`domAnimation` :
 * animate / exit / variants / survol / appui / focus / whileInView). Les composants importent
 * `m` (alias `motion`) au lieu de `motion` complet : même rendu, sans le code du glisser (drag)
 * ni des animations de mise en page (`layout`), qu'aucun écran n'utilise. Si un jour il en faut,
 * passer à `domMax` ici.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>;
}
