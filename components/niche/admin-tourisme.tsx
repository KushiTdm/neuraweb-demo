"use client";

import { useState } from "react";
import { BarChart3, CloudRain, CloudSun, Inbox, Map, Mountain, Settings, Users } from "lucide-react";
import { NICHES } from "@/lib/niche/configs";
import { fmtEur, useLiveItems, useNicheStore } from "@/lib/niche/store";
import { useHighlight, useNicheRequests, useSetStatus } from "./admin-kit";
import { AdminShell, Btn, Card, RequestRow, type AdminTheme } from "./admin-shell";
import { CatalogView, ClientsView, Kpi, RequestsView, SettingsView, StatsView, requestAmount } from "./admin-views";
import { cn } from "@/lib/utils";

const GUIDES = ["Pierre", "Anaïs", "Pierre", "Romain"];
/** Acompte demandé à la réservation (30 %). */
const DEPOSIT = 0.3;

function baseSeats(slot: string) {
  return Number(/(\d+) place/.exec(slot)?.[1] ?? 8);
}

const THEME: AdminTheme = {
  dark: false,
  bg: "#f8f7f1",
  panel: "#ffffff",
  line: "#dfe3d6",
  ink: "#1d2a1c",
  accent: "#3c5a3a",
  onAccent: "#ffffff",
  soft: "#eef1e8",
};

/** Randonnées accompagnées : départs et places, participants, annulation météo, acomptes, sorties, statistiques. */
export function TourismeAdmin() {
  const [view, setView] = useState("departs");
  const pending = useNicheRequests("tourisme").filter((r) => r.status === "attente").length;
  return (
    <AdminShell
      niche="tourisme"
      theme={THEME}
      view={view}
      onView={setView}
      title={NICHES.tourisme.brand}
      subtitle={NICHES.tourisme.adminName}
      badge={
        <span className="hidden items-center gap-1 text-[11px] opacity-60 lg:inline-flex">
          <CloudSun className="h-3.5 w-3.5" /> Week-end : favorable
        </span>
      }
      nav={[
        { id: "departs", label: "Départs", icon: Mountain },
        { id: "resa", label: "Réservations", icon: Inbox, badge: pending },
        { id: "participants", label: "Participants", icon: Users },
        { id: "sorties", label: "Sorties et tarifs", icon: Map },
        { id: "stats", label: "Statistiques", icon: BarChart3 },
        { id: "reglages", label: "Réglages", icon: Settings },
      ]}
    >
      {view === "departs" && <Departures />}
      {view === "resa" && <RequestsView niche="tourisme" title="Réservations" />}
      {view === "participants" && <ClientsView niche="tourisme" />}
      {view === "sorties" && <CatalogView niche="tourisme" title="Sorties au programme" />}
      {view === "stats" && <StatsView niche="tourisme" />}
      {view === "reglages" && <SettingsView niche="tourisme" />}
    </AdminShell>
  );
}

function Departures() {
  const c = NICHES.tourisme;
  const reqs = useNicheRequests("tourisme");
  const items = useLiveItems("tourisme");
  const highlight = useHighlight("tourisme");
  const setStatus = useSetStatus();
  const cancelSlot = useNicheStore((s) => s.cancelSlot);
  const [sel, setSel] = useState(c.slots[1]);
  const [done, setDone] = useState<string | null>(null);
  const hot = reqs.find((r) => r.id === highlight);
  const current = hot && hot.status !== "refusee" ? hot.slot : sel;
  const active = (slot: string) => reqs.filter((r) => r.slot === slot && (r.status === "attente" || r.status === "validee"));
  const seats = (slot: string) => Math.max(0, baseSeats(slot) - 2 * active(slot).filter((r) => r.origin !== "seed").length);
  const here = reqs.filter((r) => r.slot === current && r.status !== "refusee");
  const deposits = active(current)
    .filter((r) => r.flag)
    .reduce((s, r) => s + requestAmount(r, items) * DEPOSIT, 0);

  return (
    <div className="space-y-3">
      <table className="w-full overflow-hidden rounded-xl bg-white text-left text-xs ring-1 ring-[#dfe3d6]">
        <thead className="bg-[#eef1e8] text-[11px] opacity-70">
          <tr>
            <th className="px-3 py-1.5 font-medium">Départ</th>
            <th className="font-medium">Accompagnateur</th>
            <th className="font-medium">Réservations</th>
            <th className="pr-3 text-right font-medium">Places</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#eef1e8]">
          {c.slots.map((s, i) => {
            const left = seats(s);
            return (
              <tr
                key={s}
                onClick={() => {
                  setSel(s);
                  setDone(null);
                }}
                className={cn("cursor-pointer", current === s ? "bg-[#f3f6ee]" : "hover:bg-[#fafbf7]")}
              >
                <td className="px-3 py-2 font-medium">{s.split(" · ")[0]}</td>
                <td className="opacity-70">{GUIDES[i % GUIDES.length]}</td>
                <td className="font-mono">{active(s).length}</td>
                <td className={cn("pr-3 text-right font-mono font-semibold", left <= 1 ? "text-[#b4512f]" : "")}>{left}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="grid grid-cols-3 gap-2">
        <Kpi label="Participants" value={String(active(current).length * 2)} hint="2 par réservation" />
        <Kpi label="Acomptes reçus" value={fmtEur(Math.round(deposits))} hint="30 % à la réservation" />
        <Kpi label="Places restantes" value={String(seats(current))} />
      </div>

      <Card
        title={`Participants · ${current.split(" · ")[0]}`}
        icon={Users}
        action={
          <Btn
            small
            disabled={active(current).length === 0}
            onClick={() => {
              const n = cancelSlot("tourisme", current, "Météo défavorable annoncée");
              setDone(`${n} réservation(s) prévenue(s) par e-mail, avec report ou remboursement.`);
            }}
          >
            <CloudRain className="h-3 w-3" /> Annuler pour météo
          </Btn>
        }
      >
        {done && <p className="mb-2 rounded-lg bg-[#eef1e8] px-2.5 py-1.5 text-[11px]">{done}</p>}
        {here.length === 0 && <p className="text-[11px] opacity-55">Aucune réservation sur ce départ.</p>}
        <ul className="divide-y divide-[#eef1e8]">
          {here.map((r) => (
            <li key={r.id} className={cn("flex items-center gap-2 py-1", highlight === r.id && "rounded-md ring-2 ring-[#3c5a3a]")}>
              <div className="min-w-0 flex-1">
                <RequestRow r={r} right={r.flag ? <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">Acompte</span> : undefined} />
              </div>
              {r.status === "attente" && (
                <span className="flex shrink-0 gap-1">
                  <Btn small primary onClick={() => setStatus(r.id, "validee")}>
                    Confirmer
                  </Btn>
                  <Btn small onClick={() => setStatus(r.id, "refusee")}>
                    Annuler
                  </Btn>
                </span>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[10px] opacity-55">« Annuler pour météo » prévient d&apos;un coup tous les participants du départ : regardez la notification sur le téléphone.</p>
      </Card>
    </div>
  );
}
