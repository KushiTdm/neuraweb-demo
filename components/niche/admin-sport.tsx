"use client";

import { useState } from "react";
import { BarChart3, Check, Dumbbell, ListChecks, Settings, Timer, UserPlus, Users } from "lucide-react";
import { NICHES } from "@/lib/niche/configs";
import { useLiveItems } from "@/lib/niche/store";
import { useHighlight, useNicheRequests, useSetStatus } from "./admin-kit";
import { AdminShell, Btn, Card, RequestRow, useShell, type AdminTheme } from "./admin-shell";
import { CatalogView, ClientsView, Kpi, RequestsView, SettingsView, StatsView } from "./admin-views";
import { cn } from "@/lib/utils";

/** Cours de la semaine (inscrits de base, fictifs) : la jauge compte aussi les essais réservés. */
const CLASSES = [
  { slot: "Lun. 07:00", item: "wod", base: 9, coach: "Malik" },
  { slot: "Lun. 12:30", item: "halt", base: 6, coach: "Inès" },
  { slot: "Lun. 19:00", item: "wod", base: 10, coach: "Inès" },
  { slot: "Mar. 18:00", item: "mobilite", base: 7, coach: "Malik" },
  { slot: "Sam. 10:00", item: "wod", base: 11, coach: "Inès" },
];
const BASE_CAP: Record<string, number> = { wod: 12, halt: 8, mobilite: 14, essai: 4 };

const THEME: AdminTheme = {
  dark: true,
  bg: "#15181c",
  panel: "#1b1f24",
  line: "rgba(255,255,255,0.09)",
  ink: "#f3f3f1",
  accent: "#ff7a45",
  onAccent: "#15181c",
  soft: "rgba(255,122,69,0.12)",
};

/** Salle de cross-training : jauges des cours, essais, adhérents, planning des cours, conversion, réglages. */
export function SportAdmin() {
  const [view, setView] = useState("cours");
  const trials = useNicheRequests("sport").filter((r) => r.status === "attente").length;
  return (
    <AdminShell
      niche="sport"
      theme={THEME}
      view={view}
      onView={setView}
      title={NICHES.sport.brand.toUpperCase()}
      subtitle="Cours et essais · semaine en cours"
      nav={[
        { id: "cours", label: "Cours du jour", icon: Timer },
        { id: "essais", label: "Essais", icon: UserPlus, badge: trials },
        { id: "adherents", label: "Adhérents", icon: Users },
        { id: "planning", label: "Planning des cours", icon: ListChecks },
        { id: "stats", label: "Conversion", icon: BarChart3 },
        { id: "reglages", label: "Réglages", icon: Settings },
      ]}
    >
      {view === "cours" && <Classes />}
      {view === "essais" && <RequestsView niche="sport" title="Séances d'essai" />}
      {view === "adherents" && <ClientsView niche="sport" />}
      {view === "planning" && <CatalogView niche="sport" title="Cours proposés" cap={{ label: "Places", base: (id) => BASE_CAP[id] ?? 10 }} />}
      {view === "stats" && <StatsView niche="sport" extra={<Funnel />} />}
      {view === "reglages" && <SettingsView niche="sport" />}
    </AdminShell>
  );
}

function Classes() {
  const reqs = useNicheRequests("sport");
  const items = useLiveItems("sport");
  const highlight = useHighlight("sport");
  const setStatus = useSetStatus();
  const { open } = useShell();
  const trials = reqs.filter((r) => r.status === "attente");
  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_230px]">
      <Card title="Cours et jauges" icon={Dumbbell}>
        <ul className="space-y-1.5">
          {CLASSES.map((k) => {
            const it = items.find((i) => i.id === k.item);
            const cap = it?.cap ?? BASE_CAP[k.item];
            const here = reqs.filter((r) => r.slot === k.slot && (r.status === "attente" || r.status === "validee"));
            const n = Math.min(cap, k.base + here.length);
            const full = n >= cap;
            const hot = here.some((r) => r.id === highlight);
            return (
              <li key={k.slot} className={cn("rounded-lg bg-white/[0.04] px-3 py-2", hot && "ring-2 ring-[#ff7a45]")}>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-white/55">{k.slot}</span>
                  <span className="min-w-0 flex-1 truncate font-semibold">{it?.name}</span>
                  <span className="text-white/45">{k.coach}</span>
                  <span className={cn("w-12 text-right font-mono", full ? "text-[#ff7a45]" : "text-white/80")}>
                    {n}/{cap}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/8">
                  <div className={cn("h-full rounded-full transition-all duration-700", full ? "bg-[#ff7a45]" : "bg-white/60")} style={{ width: `${(n / cap) * 100}%` }} />
                </div>
                {here.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {here.map((r) => (
                      <button key={r.id} onClick={() => open(r.id)} className="rounded-full bg-white/8 px-2 py-0.5 text-[10px] hover:bg-white/15">
                        {r.client}
                      </button>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-[10px] text-white/40">Le nombre de places de chaque cours se règle dans « Planning des cours ».</p>
      </Card>
      <Card title={`Essais à valider (${trials.length})`} icon={UserPlus}>
        {trials.length === 0 && <p className="text-[11px] text-white/45">Rien en attente.</p>}
        <ul className="space-y-2">
          {trials.map((r) => (
            <li key={r.id} className={cn("rounded-lg border border-white/8 p-1.5", highlight === r.id && "ring-2 ring-[#ff7a45]")}>
              <RequestRow r={r} right={<span />} />
              {r.note && <p className="px-2 text-[10px] text-white/45">{r.note}</p>}
              <div className="mt-1.5 px-1">
                <Btn small primary onClick={() => setStatus(r.id, "validee")}>
                  <Check className="h-3 w-3" /> Valider l&apos;essai
                </Btn>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

/** Entonnoir essai → venu → abonné. */
function Funnel() {
  const reqs = useNicheRequests("sport");
  const booked = reqs.filter((r) => r.status !== "refusee").length;
  const came = reqs.filter((r) => r.status === "terminee").length;
  const signed = reqs.filter((r) => r.flag).length;
  const steps = [
    { label: "Essais réservés", n: booked },
    { label: "Venus à l'essai", n: came },
    { label: "Abonnements signés", n: signed },
  ];
  return (
    <Card title="De l'essai à l'abonnement">
      <div className="grid grid-cols-3 gap-2">
        {steps.map((s, i) => (
          <Kpi key={s.label} label={s.label} value={String(s.n)} hint={i > 0 && steps[i - 1].n ? `${Math.round((s.n / steps[i - 1].n) * 100)} % de l'étape précédente` : undefined} />
        ))}
      </div>
      <p className="mt-2 text-[10px] text-white/45">Ouvrez la fiche d&apos;un essai et cochez « Abonnement signé » après la séance : l&apos;entonnoir se met à jour.</p>
    </Card>
  );
}
