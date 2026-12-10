"use client";

import { useState } from "react";
import { CloudSun, Mountain, Users } from "lucide-react";
import { NICHES } from "@/lib/niche/configs";
import { AdminWindow, StatusPill, hl, itemName, useHighlight, useNicheRequests, useSetStatus } from "./admin-kit";
import { cn } from "@/lib/utils";

const GUIDES = ["Pierre", "Anaïs", "Pierre", "Romain"];

function baseSeats(slot: string) {
  return Number(/(\d+) place/.exec(slot)?.[1] ?? 8);
}

/** Randonnées accompagnées : tableau des départs (places restantes), liste des participants, demandes. */
export function TourismeAdmin() {
  const c = NICHES.tourisme;
  const reqs = useNicheRequests("tourisme");
  const highlight = useHighlight("tourisme");
  const setStatus = useSetStatus();
  const [sel, setSel] = useState(c.slots[1]);
  const hot = reqs.find((r) => r.id === highlight);
  const current = hot ? hot.slot : sel;
  const active = (slot: string) => reqs.filter((r) => r.slot === slot && (r.status === "attente" || r.status === "validee"));
  const seats = (slot: string) => Math.max(0, baseSeats(slot) - 2 * active(slot).filter((r) => r.origin !== "seed").length);

  return (
    <AdminWindow niche="tourisme" theme="light">
      <div className="flex h-full flex-col bg-[#f8f7f1] text-[#1d2a1c]">
        <div className="flex items-center gap-2 border-b border-[#dfe3d6] bg-white px-4 py-2.5">
          <Mountain className="h-4 w-4 text-[#3c5a3a]" />
          <p className="text-sm font-semibold">{c.brand}</p>
          <span className="ml-auto inline-flex items-center gap-1 text-[11px] opacity-60">
            <CloudSun className="h-3.5 w-3.5" /> Météo du week-end : favorable
          </span>
        </div>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
          <table className="w-full overflow-hidden rounded-xl bg-white text-left text-xs ring-1 ring-[#dfe3d6]">
            <thead className="bg-[#eef1e8] text-[11px] opacity-70">
              <tr>
                <th className="px-3 py-1.5 font-medium">Départ</th>
                <th className="font-medium">Accompagnateur</th>
                <th className="font-medium">Demandes</th>
                <th className="pr-3 text-right font-medium">Places</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef1e8]">
              {c.slots.map((s, i) => {
                const left = seats(s);
                return (
                  <tr key={s} onClick={() => setSel(s)} className={cn("cursor-pointer", current === s ? "bg-[#f3f6ee]" : "hover:bg-[#fafbf7]")}>
                    <td className="px-3 py-2 font-medium">{s.split(" · ")[0]}</td>
                    <td className="opacity-70">{GUIDES[i % GUIDES.length]}</td>
                    <td className="font-mono">{active(s).length}</td>
                    <td className={cn("pr-3 text-right font-mono font-semibold", left <= 1 ? "text-[#b4512f]" : "")}>{left}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <section className="rounded-xl bg-white p-3 ring-1 ring-[#dfe3d6]">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold">
              <Users className="h-3.5 w-3.5" /> Participants · {current.split(" · ")[0]}
            </p>
            <ul className="divide-y divide-[#eef1e8]">
              {reqs
                .filter((r) => r.slot === current && r.status !== "refusee")
                .map((r) => (
                  <li key={r.id} className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-[11px]", hl(highlight === r.id, "ring-[#3c5a3a]"), highlight === r.id && "rounded-md px-1.5")}>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{r.client}</span>
                      <span className="block opacity-60">
                        {itemName(r)}
                        {r.note ? ` · ${r.note}` : ""}
                      </span>
                    </span>
                    {r.status === "attente" ? (
                      <span className="flex gap-1">
                        <button onClick={() => setStatus(r.id, "validee")} className="rounded-md bg-[#3c5a3a] px-2 py-1 text-[10px] font-semibold text-white">
                          Confirmer
                        </button>
                        <button onClick={() => setStatus(r.id, "refusee")} className="rounded-md border border-[#dfe3d6] px-2 py-1 text-[10px]">
                          Annuler
                        </button>
                      </span>
                    ) : (
                      <StatusPill niche="tourisme" status={r.status} />
                    )}
                  </li>
                ))}
            </ul>
          </section>
        </div>
      </div>
    </AdminWindow>
  );
}
