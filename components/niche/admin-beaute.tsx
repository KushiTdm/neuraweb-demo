"use client";

import { useState } from "react";
import { BarChart3, CalendarDays, Check, Inbox, Scissors, Settings, Users, Wallet, X } from "lucide-react";
import { NICHES } from "@/lib/niche/configs";
import { fmtEur, useLiveItems, useNicheStore } from "@/lib/niche/store";
import { StatusPill, dayOf, itemName, pick, timeOf, useHighlight, useNicheRequests, useSetStatus } from "./admin-kit";
import { AdminShell, Btn, Card, RequestRow, useShell, type AdminTheme } from "./admin-shell";
import { CatalogView, ClientsView, Kpi, RequestsView, SettingsView, StatsView, requestAmount } from "./admin-views";
import { cn } from "@/lib/utils";

const STAFF = ["Ondine", "Maëlle", "Sacha"];

const THEME: AdminTheme = {
  dark: false,
  bg: "#fbf7f2",
  panel: "#ffffff",
  line: "#ead9cc",
  ink: "#2b211d",
  accent: "#7b4a3a",
  onAccent: "#ffffff",
  soft: "#f6ede6",
};

/** Salon de coiffure : planning par collaboratrice, demandes, fichier clientes et fidélité, prestations, caisse, réglages. */
export function BeauteAdmin() {
  const [view, setView] = useState("planning");
  const pending = useNicheRequests("beaute").filter((r) => r.status === "attente").length;
  return (
    <AdminShell
      niche="beaute"
      theme={THEME}
      view={view}
      onView={setView}
      title={NICHES.beaute.brand}
      subtitle="Planning du salon · 3 collaboratrices"
      nav={[
        { id: "planning", label: "Planning", icon: CalendarDays },
        { id: "demandes", label: "Demandes", icon: Inbox, badge: pending },
        { id: "clientes", label: "Clientes", icon: Users },
        { id: "prestations", label: "Prestations", icon: Scissors },
        { id: "caisse", label: "Caisse", icon: Wallet },
        { id: "stats", label: "Statistiques", icon: BarChart3 },
        { id: "reglages", label: "Réglages", icon: Settings },
      ]}
    >
      {view === "planning" && <Planning />}
      {view === "demandes" && <RequestsView niche="beaute" title="Demandes de rendez-vous" />}
      {view === "clientes" && <ClientsView niche="beaute" loyalty={10} />}
      {view === "prestations" && <CatalogView niche="beaute" title="Carte des prestations" />}
      {view === "caisse" && <Caisse />}
      {view === "stats" && <StatsView niche="beaute" />}
      {view === "reglages" && <SettingsView niche="beaute" />}
    </AdminShell>
  );
}

function Planning() {
  const reqs = useNicheRequests("beaute").filter((r) => r.status !== "refusee");
  const highlight = useHighlight("beaute");
  const setStatus = useSetStatus();
  const { open } = useShell();
  const pending = reqs.filter((r) => r.status === "attente").length;
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h4 className="font-serif text-lg font-semibold">Cette semaine</h4>
        <span className="text-xs opacity-60">
          {reqs.length} rendez-vous · {pending} à confirmer
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        {STAFF.map((name) => {
          const mine = reqs.filter((r) => (r.origin === "sequence" ? "Maëlle" : pick(STAFF, r.id)) === name).sort((a, b) => a.slot.localeCompare(b.slot));
          return (
            <section key={name} className="min-w-0 rounded-xl bg-white p-2 ring-1 ring-[#ead9cc]">
              <p className="mb-2 flex items-center gap-1.5 px-1 text-xs font-semibold">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#f3e6dc] text-[10px]">{name[0]}</span>
                {name}
                <span className="ml-auto font-mono text-[10px] opacity-50">{mine.length}</span>
              </p>
              <ul className="space-y-1.5">
                {mine.map((r) => (
                  <li
                    key={r.id}
                    className={cn(
                      "rounded-lg border-l-[3px] text-[11px]",
                      r.status === "attente" ? "border-dashed border-[#c98a4a] bg-[#fdf3e8]" : "border-[#7b4a3a] bg-[#f6ede6]",
                      highlight === r.id && "ring-2 ring-[#c98a4a]",
                    )}
                  >
                    <button onClick={() => open(r.id)} className="block w-full p-2 pb-1 text-left">
                      <span className="block font-mono text-[10px] opacity-60">
                        {dayOf(r.slot)} {timeOf(r.slot)}
                      </span>
                      <span className="block truncate font-semibold">{r.client}</span>
                      <span className="block truncate opacity-70">{itemName(r)}</span>
                      {r.note && <span className="mt-0.5 block truncate italic opacity-60">{r.note}</span>}
                    </button>
                    <div className="px-2 pb-2">
                      {r.status === "attente" ? (
                        <div className="flex gap-1">
                          <button onClick={() => setStatus(r.id, "validee")} className="inline-flex flex-1 items-center justify-center gap-1 rounded-md bg-[#7b4a3a] py-1 text-[10px] font-semibold text-white">
                            <Check className="h-3 w-3" /> Accepter
                          </button>
                          <button onClick={() => setStatus(r.id, "refusee")} aria-label="Décliner" className="rounded-md bg-white px-1.5 ring-1 ring-[#ead9cc]">
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <StatusPill niche="beaute" status={r.status} />
                      )}
                    </div>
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

/** Caisse du jour : prestations confirmées à encaisser, total encaissé, fidélité appliquée. */
function Caisse() {
  const reqs = useNicheRequests("beaute").filter((r) => r.status === "validee" || r.status === "terminee");
  const items = useLiveItems("beaute");
  const toggle = useNicheStore((s) => s.toggleFlag);
  const paid = reqs.filter((r) => r.flag);
  const total = paid.reduce((s, r) => s + requestAmount(r, items), 0);
  const due = reqs.filter((r) => !r.flag).reduce((s, r) => s + requestAmount(r, items), 0);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        <Kpi label="Encaissé" value={fmtEur(total)} />
        <Kpi label="Reste à encaisser" value={fmtEur(due)} />
        <Kpi label="Panier moyen" value={fmtEur(paid.length ? Math.round(total / paid.length) : 0)} />
      </div>
      <Card title="Rendez-vous à encaisser" icon={Wallet}>
        <ul className="divide-y divide-[var(--a-line)]">
          {reqs.map((r) => (
            <li key={r.id} className="flex items-center gap-2 py-1">
              <div className="min-w-0 flex-1">
                <RequestRow r={r} right={<span className="font-mono text-[11px]">{fmtEur(requestAmount(r, items))}</span>} />
              </div>
              {r.flag ? (
                <button onClick={() => toggle(r.id)} className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                  Encaissé
                </button>
              ) : (
                <Btn small primary onClick={() => toggle(r.id)}>
                  Encaisser
                </Btn>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[10px] opacity-55">Carte, espèces ou carte cadeau : le moyen de paiement est noté, la fidélité se met à jour toute seule.</p>
      </Card>
    </div>
  );
}
