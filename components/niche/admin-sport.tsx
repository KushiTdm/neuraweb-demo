"use client";

import { Check, Dumbbell, UserPlus } from "lucide-react";
import { NICHES } from "@/lib/niche/configs";
import { AdminWindow, StatusPill, hl, itemName, useHighlight, useNicheRequests, useSetStatus } from "./admin-kit";
import { cn } from "@/lib/utils";

/** Cours de la semaine (inscrits de base, fictifs) : la jauge compte aussi les essais réservés. */
const CLASSES = [
  { slot: "Lun. 07:00", name: "WOD du jour", cap: 12, base: 9, coach: "Malik" },
  { slot: "Lun. 12:30", name: "Haltérophilie", cap: 8, base: 6, coach: "Inès" },
  { slot: "Lun. 19:00", name: "WOD du jour", cap: 12, base: 10, coach: "Inès" },
  { slot: "Mar. 18:00", name: "Mobilité", cap: 14, base: 7, coach: "Malik" },
  { slot: "Sam. 10:00", name: "WOD du jour", cap: 12, base: 11, coach: "Inès" },
];

/** Salle de cross-training : thème sombre, jauges des cours + essais à valider. */
export function SportAdmin() {
  const reqs = useNicheRequests("sport");
  const highlight = useHighlight("sport");
  const setStatus = useSetStatus();
  const trials = reqs.filter((r) => r.status === "attente");
  return (
    <AdminWindow niche="sport" theme="dark">
      <div className="flex h-full flex-col bg-[#15181c]">
        <div className="flex items-center gap-2 border-b border-white/8 px-4 py-2.5">
          <Dumbbell className="h-4 w-4 text-[#ff7a45]" />
          <p className="text-sm font-bold uppercase tracking-wide">{NICHES.sport.brand}</p>
          <span className="ml-auto text-[11px] text-white/45">Semaine en cours</span>
        </div>
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto p-3 xl:grid-cols-[minmax(0,1fr)_230px]">
          <section>
            <p className="mb-2 text-xs font-semibold text-white/60">Cours et jauges</p>
            <ul className="space-y-1.5">
              {CLASSES.map((k) => {
                const held = reqs.filter((r) => r.slot === k.slot && (r.status === "attente" || r.status === "validee")).length;
                const n = Math.min(k.cap, k.base + held);
                const full = n >= k.cap;
                const hot = reqs.some((r) => r.slot === k.slot && r.id === highlight);
                return (
                  <li key={k.slot} className={cn("rounded-lg bg-white/[0.04] px-3 py-2", hl(hot, "ring-[#ff7a45]"))}>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-white/55">{k.slot}</span>
                      <span className="min-w-0 flex-1 truncate font-semibold">{k.name}</span>
                      <span className="text-white/45">{k.coach}</span>
                      <span className={cn("w-12 text-right font-mono", full ? "text-[#ff7a45]" : "text-white/80")}>
                        {n}/{k.cap}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/8">
                      <div className={cn("h-full rounded-full transition-all duration-700", full ? "bg-[#ff7a45]" : "bg-white/60")} style={{ width: `${(n / k.cap) * 100}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
          <aside className="rounded-xl bg-white/[0.04] p-3">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold">
              <UserPlus className="h-3.5 w-3.5 text-[#ff7a45]" /> Essais à valider ({trials.length})
            </p>
            {trials.length === 0 && <p className="text-[11px] text-white/45">Rien en attente.</p>}
            <ul className="space-y-2">
              {trials.map((r) => (
                <li key={r.id} className={cn("rounded-lg border border-white/8 p-2 text-[11px]", hl(highlight === r.id, "ring-[#ff7a45]"))}>
                  <p className="font-semibold">{r.client}</p>
                  <p className="text-white/55">
                    {itemName(r)} · {r.slot}
                  </p>
                  {r.note && <p className="mt-0.5 text-white/45">{r.note}</p>}
                  <button onClick={() => setStatus(r.id, "validee")} className="mt-1.5 inline-flex w-full items-center justify-center gap-1 rounded-md bg-[#ff7a45] py-1 text-[10px] font-bold text-[#15181c]">
                    <Check className="h-3 w-3" /> Valider l&apos;essai
                  </button>
                </li>
              ))}
            </ul>
            <p className="mb-1.5 mt-4 text-[11px] font-semibold text-white/55">Derniers inscrits</p>
            <ul className="space-y-1">
              {reqs
                .filter((r) => r.status !== "attente")
                .slice(0, 4)
                .map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-1 text-[11px]">
                    <span className="truncate">{r.client}</span>
                    <StatusPill niche="sport" status={r.status} dark />
                  </li>
                ))}
            </ul>
          </aside>
        </div>
      </div>
    </AdminWindow>
  );
}
