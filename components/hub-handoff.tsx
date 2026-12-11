"use client";

import { useEffect, useState } from "react";
// `m` : fonctions d’animation fournies par LazyMotion (components/motion-provider.tsx).
import { AnimatePresence, m as motion } from "motion/react";
import { ArrowRight, X } from "lucide-react";
import { useDemoStore } from "@/lib/store";
import type { VerticalId } from "@/lib/types";

/**
 * Quand le visiteur agit côté client (commande, réservation, signalement…), une notification
 * arrive au back-office : on le lui dit, avec un bouton qui montre la gestion.
 * Rien pendant le mode présentation (le scénario montre déjà les deux côtés).
 */
export function HubHandoff({ vertical, onShowAdmin }: { vertical: VerticalId; onShowAdmin: () => void }) {
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    return useDemoStore.subscribe((s, prev) => {
      const n = s.notifications[0];
      if (!n || n === prev.notifications[0] || s.notifications.length <= prev.notifications.length) return;
      if (n.vertical !== vertical || n.audience !== "admin" || s.presentation.running) return;
      setText(n.title);
    });
  }, [vertical]);

  const show = () => {
    onShowAdmin();
    setText(null);
    document.querySelector('[aria-label="Back-office web"]')?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <AnimatePresence>
      {text && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          className="fixed inset-x-0 bottom-5 z-[75] flex justify-center px-4"
          role="status"
        >
          <div className="flex max-w-md items-center gap-3 rounded-2xl border border-sky-300/30 bg-navy-900/95 py-2.5 pl-4 pr-2 shadow-2xl backdrop-blur">
            <p className="text-sm text-white/90">
              Arrivé dans la gestion : <span className="font-medium text-white">{text}</span>
            </p>
            <button onClick={show} className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-sky-300 px-3 py-1.5 text-xs font-semibold text-navy-950">
              Voir côté gestion <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => setText(null)} aria-label="Fermer" className="rounded-full p-1 text-white/50 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
