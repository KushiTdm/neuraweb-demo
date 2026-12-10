"use client";

import { Package, ShoppingBasket } from "lucide-react";
import { NICHES, type RequestStatus } from "@/lib/niche/configs";
import { AdminWindow, hl, itemName, useHighlight, useNicheRequests, useSetStatus } from "./admin-kit";
import { cn } from "@/lib/utils";

const COLUMNS: { status: RequestStatus; title: string; next?: { to: RequestStatus; label: string } }[] = [
  { status: "attente", title: "Nouvelles", next: { to: "validee", label: "Marquer prête" } },
  { status: "validee", title: "Prêtes", next: { to: "terminee", label: "Remise au client" } },
  { status: "terminee", title: "Retirées" },
];

const STOCK: Record<string, number> = { plateau: 6, comte: 14, brie: 5, raclette: 9 };

/** Fromagerie : colonnes de préparation des commandes + stock qui baisse à chaque commande. */
export function CommerceAdmin() {
  const c = NICHES.commerce;
  const reqs = useNicheRequests("commerce");
  const highlight = useHighlight("commerce");
  const setStatus = useSetStatus();
  return (
    <AdminWindow niche="commerce" theme="light">
      <div className="flex h-full flex-col bg-[#fdfaf2] text-[#2a2213]">
        <div className="flex items-center gap-2 border-b border-[#eadfc4] bg-white px-4 py-2.5">
          <ShoppingBasket className="h-4 w-4 text-[#8a5a12]" />
          <p className="text-sm font-semibold">{c.brand}</p>
          <span className="ml-auto text-[11px] opacity-55">Retraits en boutique</span>
        </div>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
          <div className="grid grid-cols-3 gap-2">
            {COLUMNS.map((col) => {
              const list = reqs.filter((r) => r.status === col.status);
              return (
                <section key={col.status} className="min-w-0 rounded-xl bg-[#f6efdc] p-2">
                  <p className="mb-2 flex items-center justify-between px-1 text-[11px] font-semibold">
                    {col.title} <span className="font-mono opacity-60">{list.length}</span>
                  </p>
                  <ul className="space-y-1.5">
                    {list.map((r) => (
                      <li key={r.id} className={cn("rounded-lg bg-white p-2 text-[11px] shadow-sm", hl(highlight === r.id, "ring-[#8a5a12]"))}>
                        <p className="flex justify-between gap-1 font-mono text-[10px] opacity-55">
                          <span>{r.ref}</span>
                          <span className="truncate">{r.slot}</span>
                        </p>
                        <p className="truncate font-semibold">{itemName(r)}</p>
                        <p className="truncate opacity-60">{r.client}</p>
                        {col.next && (
                          <button onClick={() => setStatus(r.id, col.next!.to)} className="mt-1.5 w-full rounded-md bg-[#8a5a12] py-1 text-[10px] font-semibold text-white">
                            {col.next.label}
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
          <section className="rounded-xl bg-white p-3 ring-1 ring-[#eadfc4]">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold">
              <Package className="h-3.5 w-3.5" /> Stock
            </p>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px]">
              {c.items.map((i) => {
                const sold = reqs.filter((r) => r.itemId === i.id && r.origin !== "seed" && r.status !== "refusee").length;
                const left = Math.max(0, (STOCK[i.id] ?? 8) - sold);
                return (
                  <li key={i.id} className="flex items-center justify-between gap-2">
                    <span className="truncate">{i.name}</span>
                    <span className={cn("font-mono font-semibold", left <= 5 ? "text-[#b4512f]" : "")}>{left}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>
    </AdminWindow>
  );
}
