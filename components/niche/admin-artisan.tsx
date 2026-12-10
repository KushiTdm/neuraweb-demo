"use client";

import { CalendarRange, Image as ImageIcon, MapPin, Zap } from "lucide-react";
import { NICHES } from "@/lib/niche/configs";
import { AdminWindow, StatusPill, hl, itemName, useHighlight, useNicheRequests, useSetStatus } from "./admin-kit";
import { cn } from "@/lib/utils";

const DAYS = ["Lun.", "Mar.", "Mer.", "Jeu."];
const HALVES = ["matin", "après-midi"];
const TOWNS = ["Lille", "Roubaix", "Marcq-en-Barœul", "Lambersart", "Wasquehal", "Lomme"];

/** Électricien : demandes reçues (photo, adresse) + tournée de la semaine, thème sombre bleu. */
export function ArtisanAdmin() {
  const c = NICHES.artisan;
  const reqs = useNicheRequests("artisan");
  const highlight = useHighlight("artisan");
  const setStatus = useSetStatus();
  const inbox = reqs.filter((r) => r.status === "attente" || r.status === "validee");
  const planned = reqs.filter((r) => r.status === "validee");
  return (
    <AdminWindow niche="artisan" theme="dark">
      <div className="flex h-full flex-col bg-[#101a24]">
        <div className="flex items-center gap-2 border-b border-white/8 px-4 py-2.5">
          <Zap className="h-4 w-4 text-[#f2c14e]" />
          <p className="text-sm font-semibold">{c.brand}</p>
          <span className="ml-auto text-[11px] text-white/45">{c.staff}</span>
        </div>
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto p-3 xl:grid-cols-[230px_minmax(0,1fr)]">
          <section>
            <p className="mb-2 text-xs font-semibold text-white/60">Demandes ({inbox.length})</p>
            <ul className="space-y-2">
              {inbox.map((r, i) => (
                <li key={r.id} className={cn("rounded-lg bg-white/[0.05] p-2 text-[11px]", hl(highlight === r.id, "ring-[#f2c14e]"))}>
                  <div className="flex gap-2">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white/8 text-white/40" aria-label="Photo jointe">
                      <ImageIcon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{r.client}</span>
                      <span className="block truncate text-white/55">{itemName(r)}</span>
                      <span className="flex items-center gap-1 text-white/40">
                        <MapPin className="h-3 w-3" /> {r.note?.split(", ").pop() ?? TOWNS[i % TOWNS.length]}
                      </span>
                    </span>
                  </div>
                  {r.note && <p className="mt-1 text-white/50">{r.note}</p>}
                  <div className="mt-1.5 flex items-center justify-between gap-1">
                    <StatusPill niche="artisan" status={r.status} dark />
                    {r.status === "attente" ? (
                      <button onClick={() => setStatus(r.id, "validee")} className="rounded-md bg-[#f2c14e] px-2 py-1 text-[10px] font-bold text-[#101a24]">
                        Planifier la visite
                      </button>
                    ) : (
                      <button onClick={() => setStatus(r.id, "terminee")} className="rounded-md border border-white/15 px-2 py-1 text-[10px]">
                        Envoyer le devis
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-white/60">
              <CalendarRange className="h-3.5 w-3.5" /> Tournée de la semaine
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {DAYS.map((d) => (
                <div key={d} className="min-w-0 space-y-1.5">
                  <p className="text-center text-[11px] font-semibold text-white/55">{d}</p>
                  {HALVES.map((h) => {
                    const here = planned.filter((r) => r.slot === `${d} ${h}`);
                    return (
                      <div key={h} className="min-h-16 rounded-md border border-white/8 p-1">
                        <p className="text-[9px] uppercase tracking-wide text-white/35">{h}</p>
                        {here.map((r) => (
                          <p key={r.id} className={cn("mt-1 truncate rounded bg-[#1f4e79] px-1 py-0.5 text-[10px]", hl(highlight === r.id, "ring-[#f2c14e]"))}>
                            {r.client.split(" ")[0]} · {itemName(r).split(" ")[0]}
                          </p>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-white/40">Devis envoyés ce mois-ci : {reqs.filter((r) => r.status === "terminee").length}</p>
          </section>
        </div>
      </div>
    </AdminWindow>
  );
}
