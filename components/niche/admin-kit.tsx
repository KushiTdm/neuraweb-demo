"use client";

import { useMemo } from "react";
import { Lock } from "lucide-react";
import { NICHES, type NicheId, type RequestStatus } from "@/lib/niche/configs";
import { itemOf, useNicheStore, type NicheRequest } from "@/lib/niche/store";
import { FrameProvider } from "@/components/frame-layer";
import { cn } from "@/lib/utils";

/** Fenêtre réduite de l'outil de gestion (barre de titre + adresse), contenu propre à chaque métier. */
export function AdminWindow({
  niche,
  theme,
  children,
  className,
}: {
  niche: NicheId;
  theme: "light" | "dark";
  children: React.ReactNode;
  className?: string;
}) {
  const c = NICHES[niche];
  const dark = theme === "dark";
  return (
    <FrameProvider value>
    <div
      className={cn(
        // sous lg : dans le flux de la page (pas de zone de défilement imbriquée, voir frame-layer.tsx)
        "flex min-h-[75svh] flex-col overflow-clip rounded-xl border shadow-2xl shadow-black/40 lg:h-[660px] lg:min-h-0 lg:overflow-hidden",
        dark ? "border-white/10 bg-[#15181c] text-white" : "border-black/10 bg-white text-[#1d2327]",
        className,
      )}
      data-tour="niche-admin"
    >
      <div className={cn("flex items-center gap-2 border-b px-3 py-2", dark ? "border-white/8 bg-black/30" : "border-black/8 bg-[#f1f2f3]")}>
        <span className="flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-[#e0605a]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#e5b14a]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#5dbb63]" />
        </span>
        <span className={cn("mx-auto flex min-w-0 items-center gap-1.5 truncate rounded-md px-3 py-0.5 text-[11px]", dark ? "bg-white/5 text-white/55" : "bg-white text-black/50")}>
          <Lock className="h-3 w-3 shrink-0" /> gestion.{c.url}
        </span>
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </div>
    </FrameProvider>
  );
}

export function useNicheRequests(niche: NicheId) {
  const all = useNicheStore((s) => s.requests);
  return useMemo(() => all.filter((r) => r.niche === niche), [all, niche]);
}

export function useHighlight(niche: NicheId) {
  return useNicheStore((s) => s.highlight[niche]);
}

export function useSetStatus() {
  return useNicheStore((s) => s.setStatus);
}

export function itemName(r: NicheRequest) {
  return itemOf(r.niche, r.itemId)?.name ?? r.itemId;
}

/** Cadre mis en évidence quand la demande vient d'arriver (séquence ou visiteur). */
export function hl(on: boolean, color = "ring-[#e5a13a]") {
  return on ? cn("ring-2 ring-offset-0", color) : "";
}

export function StatusPill({ niche, status, dark }: { niche: NicheId; status: RequestStatus; dark?: boolean }) {
  const label = NICHES[niche].statusLabel[status];
  const tone: Record<RequestStatus, string> = dark
    ? { attente: "bg-amber-400/15 text-amber-300", validee: "bg-emerald-400/15 text-emerald-300", refusee: "bg-white/10 text-white/50", terminee: "bg-sky-400/15 text-sky-200" }
    : { attente: "bg-amber-100 text-amber-800", validee: "bg-emerald-100 text-emerald-800", refusee: "bg-black/5 text-black/50", terminee: "bg-sky-100 text-sky-800" };
  return <span className={cn("inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-semibold", tone[status])}>{label}</span>;
}

/** Jour d'un créneau (« Jeu. 14:30 » → « Jeu. »). */
export function dayOf(slot: string) {
  return slot.split(" ")[0];
}
export function timeOf(slot: string) {
  return slot.split(" ").slice(1).join(" ");
}

/** Répartition stable d'une demande entre plusieurs personnes (planning). */
export function pick<T>(list: T[], key: string): T {
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return list[h % list.length];
}
