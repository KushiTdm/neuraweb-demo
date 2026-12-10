"use client";

import { CalendarDays, FileText, MessageSquareLock, ShieldCheck, Users } from "lucide-react";
import { NICHES } from "@/lib/niche/configs";
import { AdminWindow, StatusPill, dayOf, hl, itemName, timeOf, useHighlight, useNicheRequests, useSetStatus } from "./admin-kit";
import { cn } from "@/lib/utils";

const DAYS = ["Lun.", "Mar.", "Mer.", "Jeu.", "Ven."];

/** Cabinet de kinésithérapie : agenda de la semaine + demandes à valider, accès réservé au praticien. */
export function SanteAdmin() {
  const reqs = useNicheRequests("sante").filter((r) => r.status !== "refusee");
  const highlight = useHighlight("sante");
  const setStatus = useSetStatus();
  const pending = reqs.filter((r) => r.status === "attente");
  return (
    <AdminWindow niche="sante" theme="light">
      <div className="flex h-full bg-[#f7fbfa] text-[#17312f]">
        <nav className="flex w-12 shrink-0 flex-col items-center gap-1 border-r border-[#d5e6e4] bg-white py-3" aria-label="Menu du cabinet">
          {[CalendarDays, Users, MessageSquareLock, FileText].map((Icon, i) => (
            <span key={i} className={cn("flex h-9 w-9 items-center justify-center rounded-lg", i === 0 ? "bg-[#2f6d73] text-white" : "text-[#2f6d73]/60")}>
              <Icon className="h-4 w-4" />
            </span>
          ))}
        </nav>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center justify-between gap-2 border-b border-[#d5e6e4] bg-white px-4 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{NICHES.sante.staff}</p>
              <p className="text-[11px] opacity-60">Agenda · semaine en cours</p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#e2efee] px-2 py-0.5 text-[10px] font-medium text-[#2f6d73]">
              <ShieldCheck className="h-3 w-3" /> Accès praticien
            </span>
          </div>
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto p-3 xl:grid-cols-[minmax(0,1fr)_220px]">
            <div className="grid grid-cols-5 gap-1.5">
              {DAYS.map((d) => (
                <div key={d} className="min-w-0">
                  <p className="mb-1.5 text-center text-[11px] font-semibold opacity-70">{d}</p>
                  <ul className="space-y-1">
                    {reqs
                      .filter((r) => dayOf(r.slot) === d)
                      .sort((a, b) => a.slot.localeCompare(b.slot))
                      .map((r) => (
                        <li
                          key={r.id}
                          className={cn(
                            "rounded-md px-1.5 py-1 text-[10px] leading-tight",
                            r.status === "attente" ? "border border-dashed border-[#2f6d73]/50 bg-white" : "bg-[#2f6d73]/12",
                            hl(highlight === r.id, "ring-[#2f6d73]"),
                          )}
                        >
                          <span className="block font-mono opacity-60">{timeOf(r.slot)}</span>
                          <span className="block truncate font-semibold">{r.client}</span>
                          <span className="block truncate opacity-65">{itemName(r)}</span>
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
            <aside className="rounded-xl border border-[#d5e6e4] bg-white p-3">
              <p className="mb-2 text-xs font-semibold">Demandes à valider ({pending.length})</p>
              {pending.length === 0 && <p className="text-[11px] opacity-55">Aucune demande en attente.</p>}
              <ul className="space-y-2">
                {pending.map((r) => (
                  <li key={r.id} className={cn("rounded-lg border border-[#d5e6e4] p-2 text-[11px]", hl(highlight === r.id, "ring-[#2f6d73]"))}>
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate font-semibold">{r.client}</span>
                      <StatusPill niche="sante" status={r.status} />
                    </div>
                    <p className="opacity-70">
                      {itemName(r)} · {r.slot}
                    </p>
                    {r.note && <p className="mt-1 rounded bg-[#f7fbfa] px-1.5 py-1 opacity-80">Motif : {r.note}</p>}
                    {r.origin === "sequence" && (
                      <p className="mt-1 flex items-center gap-1 opacity-60">
                        <FileText className="h-3 w-3" /> ordonnance.pdf
                      </p>
                    )}
                    <div className="mt-1.5 flex gap-1">
                      <button onClick={() => setStatus(r.id, "validee")} className="flex-1 rounded-md bg-[#2f6d73] py-1 text-[10px] font-semibold text-white">
                        Valider
                      </button>
                      <button onClick={() => setStatus(r.id, "refusee")} className="flex-1 rounded-md border border-[#d5e6e4] py-1 text-[10px]">
                        Autre créneau
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-3 border-t border-[#d5e6e4] pt-2 text-[10px] leading-snug opacity-55">
                Dossiers patients visibles par le seul praticien, chaque consultation est journalisée.
              </p>
            </aside>
          </div>
        </div>
      </div>
    </AdminWindow>
  );
}
