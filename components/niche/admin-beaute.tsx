"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { NICHES } from "@/lib/niche/configs";
import { AdminWindow, StatusPill, dayOf, hl, itemName, pick, timeOf, useHighlight, useNicheRequests, useSetStatus } from "./admin-kit";
import { cn } from "@/lib/utils";

const STAFF = ["Ondine", "Maëlle", "Sacha"];
const TABS = ["Planning", "Clientes", "Prestations"] as const;

/** Salon de coiffure : planning par collaboratrice, onglets en haut, thème clair et chaleureux. */
export function BeauteAdmin() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Planning");
  const c = NICHES.beaute;
  return (
    <AdminWindow niche="beaute" theme="light">
      <div className="flex h-full flex-col bg-[#fbf7f2] text-[#2b211d]">
        <div className="flex items-center gap-4 border-b border-[#ead9cc] px-4 pt-3">
          <p className="pb-2.5 font-serif text-[15px] font-semibold">{c.brand}</p>
          <nav className="ml-auto flex gap-1 text-xs">
            {TABS.map((t) => (
              <button key={t} onClick={() => setTab(t)} className={cn("border-b-2 px-2.5 pb-2.5 font-medium", tab === t ? "border-[#7b4a3a] text-[#7b4a3a]" : "border-transparent opacity-55 hover:opacity-90")}>
                {t}
              </button>
            ))}
          </nav>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {tab === "Planning" && <Planning />}
          {tab === "Clientes" && <Clientes />}
          {tab === "Prestations" && <Prestations />}
        </div>
      </div>
    </AdminWindow>
  );
}

function Planning() {
  const reqs = useNicheRequests("beaute").filter((r) => r.status !== "refusee");
  const highlight = useHighlight("beaute");
  const setStatus = useSetStatus();
  const pending = reqs.filter((r) => r.status === "attente").length;
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h4 className="font-serif text-lg font-semibold">Cette semaine</h4>
        <span className="text-xs opacity-60">{reqs.length} rendez-vous · {pending} à confirmer</span>
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        {STAFF.map((name) => {
          const mine = reqs
            .filter((r) => (r.origin === "sequence" ? "Maëlle" : pick(STAFF, r.id)) === name)
            .sort((a, b) => a.slot.localeCompare(b.slot));
          return (
            <section key={name} className="min-w-0 rounded-xl bg-white p-2 ring-1 ring-[#ead9cc]">
              <p className="mb-2 flex items-center gap-1.5 px-1 text-xs font-semibold">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#f3e6dc] text-[10px]">{name[0]}</span>
                {name}
              </p>
              <ul className="space-y-1.5">
                {mine.map((r) => (
                  <li
                    key={r.id}
                    className={cn(
                      "rounded-lg border-l-[3px] p-2 text-[11px]",
                      r.status === "attente" ? "border-dashed border-[#c98a4a] bg-[#fdf3e8]" : "border-[#7b4a3a] bg-[#f6ede6]",
                      hl(highlight === r.id, "ring-[#c98a4a]"),
                    )}
                  >
                    <p className="font-mono text-[10px] opacity-60">
                      {dayOf(r.slot)} {timeOf(r.slot)}
                    </p>
                    <p className="truncate font-semibold">{r.client}</p>
                    <p className="truncate opacity-70">{itemName(r)}</p>
                    {r.note && <p className="mt-0.5 truncate italic opacity-60">{r.note}</p>}
                    {r.status === "attente" ? (
                      <div className="mt-1.5 flex gap-1">
                        <button onClick={() => setStatus(r.id, "validee")} className="inline-flex flex-1 items-center justify-center gap-1 rounded-md bg-[#7b4a3a] py-1 text-[10px] font-semibold text-white">
                          <Check className="h-3 w-3" /> Accepter
                        </button>
                        <button onClick={() => setStatus(r.id, "refusee")} aria-label="Décliner" className="rounded-md bg-white px-1.5 ring-1 ring-[#ead9cc]">
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="mt-1">
                        <StatusPill niche="beaute" status={r.status} />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Clientes() {
  const reqs = useNicheRequests("beaute");
  const names = Array.from(new Set(reqs.map((r) => r.client)));
  return (
    <table className="w-full text-left text-xs">
      <thead className="opacity-55">
        <tr>
          <th className="py-1.5 font-medium">Cliente</th>
          <th className="font-medium">Dernière prestation</th>
          <th className="font-medium">Visites</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-[#ead9cc]">
        {names.map((n) => {
          const mine = reqs.filter((r) => r.client === n);
          return (
            <tr key={n}>
              <td className="py-2 font-medium">{n}</td>
              <td className="opacity-75">{itemName(mine[0])}</td>
              <td className="font-mono">{mine.length}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function Prestations() {
  return (
    <ul className="divide-y divide-[#ead9cc] rounded-xl bg-white ring-1 ring-[#ead9cc]">
      {NICHES.beaute.items.map((i) => (
        <li key={i.id} className="flex items-center justify-between px-3 py-2.5 text-xs">
          <span className="font-medium">{i.name}</span>
          <span className="opacity-60">{i.meta}</span>
          <span className="font-mono">{i.price}</span>
        </li>
      ))}
    </ul>
  );
}
