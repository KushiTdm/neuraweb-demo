"use client";

// Suivi discret du profil de l'assistant (démo ouverte, copie d'essai, commune) et lien de rendez-vous.
import { useWizardStore } from "./wizard-store";
import { NEURAWEB_LINKS } from "./site";

/** Envoi discret d'un événement de suivi (n'empêche jamais la navigation). */
export function track(kind: "demo_open" | "instance" | "commune", value: string, name?: string) {
  const { ref, token } = useWizardStore.getState();
  if (!ref || !token) return;
  void fetch("/api/wizard/event", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Demo": "1" },
    body: JSON.stringify({ ref, token, kind, value, name }),
    keepalive: true,
  }).catch(() => {});
}

/** Prise de rendez-vous sur neuraweb.fr, avec la référence du profil si le visiteur a répondu à l'assistant. */
export function bookingUrl(ref: string | null): string {
  return ref ? `${NEURAWEB_LINKS.booking}?demo=${ref}` : NEURAWEB_LINKS.booking;
}
