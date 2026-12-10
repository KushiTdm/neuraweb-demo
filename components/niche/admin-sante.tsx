"use client";

import { useState } from "react";
import { BarChart3, CalendarDays, FileCheck2, FileText, Inbox, Settings, ShieldCheck, Users } from "lucide-react";
import { NICHES } from "@/lib/niche/configs";
import { useNicheStore, type NicheRequest } from "@/lib/niche/store";
import { dayOf, itemName, timeOf, useHighlight, useNicheRequests, useSetStatus } from "./admin-kit";
import { AdminShell, Btn, Card, RequestRow, useShell, type AdminTheme } from "./admin-shell";
import { ClientsView, Kpi, RequestsView, SettingsView, StatsView } from "./admin-views";
import { cn } from "@/lib/utils";

const DAYS = ["Lun.", "Mar.", "Mer.", "Jeu.", "Ven."];

const THEME: AdminTheme = {
  dark: false,
  bg: "#f7fbfa",
  panel: "#ffffff",
  line: "#d5e6e4",
  ink: "#17312f",
  accent: "#2f6d73",
  onAccent: "#ffffff",
  soft: "#e2efee",
};

/** Cabinet de kinésithérapie : agenda, demandes, dossiers patients, feuilles de soins, statistiques, réglages. */
export function SanteAdmin() {
  const [view, setView] = useState("agenda");
  const reqs = useNicheRequests("sante");
  const pending = reqs.filter((r) => r.status === "attente").length;
  const toSend = reqs.filter((r) => r.status === "terminee" && !r.flag).length;
  return (
    <AdminShell
      niche="sante"
      theme={THEME}
      view={view}
      onView={setView}
      title={NICHES.sante.staff}
      subtitle={`${NICHES.sante.brand} · ${NICHES.sante.adminName.toLowerCase()}`}
      badge={
        <span className="hidden items-center gap-1 rounded-full bg-[#e2efee] px-2 py-0.5 text-[10px] font-medium text-[#2f6d73] lg:inline-flex">
          <ShieldCheck className="h-3 w-3" /> Accès praticien
        </span>
      }
      nav={[
        { id: "agenda", label: "Agenda", icon: CalendarDays },
        { id: "demandes", label: "Demandes", icon: Inbox, badge: pending },
        { id: "patients", label: "Patients", icon: Users },
        { id: "factu", label: "Feuilles de soins", icon: FileCheck2, badge: toSend },
        { id: "stats", label: "Statistiques", icon: BarChart3 },
        { id: "reglages", label: "Réglages", icon: Settings },
      ]}
      extraSheet={(r) => <Documents r={r} />}
    >
      {view === "agenda" && <Agenda />}
      {view === "demandes" && <RequestsView niche="sante" title="Demandes de rendez-vous" />}
      {view === "patients" && <ClientsView niche="sante" />}
      {view === "factu" && <Billing />}
      {view === "stats" && <StatsView niche="sante" />}
      {view === "reglages" && (
        <SettingsView
          niche="sante"
          access="Les dossiers ne sont visibles que par le praticien connecté. Chaque ouverture de dossier est inscrite au journal ci-dessous. Hébergement des données de santé chez un hébergeur certifié HDS."
        />
      )}
    </AdminShell>
  );
}

/** Documents joints à une demande (ordonnance, consentement) : affichés dans la fiche. */
function Documents({ r }: { r: NicheRequest }) {
  const docs = r.origin === "seed" && r.memo !== "Pris par téléphone" ? ["Bilan initial.pdf"] : r.origin === "seed" ? [] : ["Ordonnance.pdf", "Consentement signé"];
  if (docs.length === 0) return null;
  return (
    <div>
      <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide opacity-55">Documents du dossier</p>
      <ul className="space-y-1">
        {docs.map((d) => (
          <li key={d} className="flex items-center gap-1.5 rounded-md border border-[var(--a-line)] px-2 py-1.5 text-[11px]">
            <FileText className="h-3.5 w-3.5 text-[var(--a-accent)]" /> {d}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Agenda() {
  const reqs = useNicheRequests("sante").filter((r) => r.status !== "refusee");
  const highlight = useHighlight("sante");
  const setStatus = useSetStatus();
  const closed = useNicheStore((s) => s.settings.sante.closedSlots);
  const { open } = useShell();
  const pending = reqs.filter((r) => r.status === "attente");
  const confirmed = reqs.filter((r) => r.status === "validee").length;
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        <Kpi label="Rendez-vous de la semaine" value={String(reqs.length)} />
        <Kpi label="À valider" value={String(pending.length)} />
        <Kpi label="Confirmés" value={String(confirmed)} />
      </div>
      <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_220px]">
        <Card title="Semaine en cours" icon={CalendarDays}>
          <div className="grid grid-cols-5 gap-1.5">
            {DAYS.map((d) => {
              const dayClosed = NICHES.sante.slots.filter((s) => dayOf(s) === d && closed.includes(s));
              return (
                <div key={d} className="min-w-0">
                  <p className="mb-1.5 text-center text-[11px] font-semibold opacity-70">{d}</p>
                  <ul className="space-y-1">
                    {reqs
                      .filter((r) => dayOf(r.slot) === d)
                      .sort((a, b) => a.slot.localeCompare(b.slot))
                      .map((r) => (
                        <li key={r.id}>
                          <button
                            onClick={() => open(r.id)}
                            className={cn(
                              "w-full rounded-md px-1.5 py-1 text-left text-[10px] leading-tight transition hover:brightness-95",
                              r.status === "attente" ? "border border-dashed border-[#2f6d73]/50 bg-white" : r.status === "terminee" ? "bg-[#17312f]/[0.06] opacity-70" : "bg-[#2f6d73]/12",
                              highlight === r.id && "ring-2 ring-[#2f6d73]",
                            )}
                          >
                            <span className="block font-mono opacity-60">{timeOf(r.slot)}</span>
                            <span className="block truncate font-semibold">{r.client}</span>
                            <span className="block truncate opacity-65">{itemName(r)}</span>
                          </button>
                        </li>
                      ))}
                    {dayClosed.map((s) => (
                      <li key={s} className="rounded-md bg-[repeating-linear-gradient(135deg,#e2efee_0,#e2efee_4px,transparent_4px,transparent_8px)] px-1.5 py-1 text-[10px] opacity-70">
                        <span className="block font-mono">{timeOf(s)}</span>
                        Fermé
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-[10px] opacity-55">Cliquez sur un rendez-vous pour ouvrir la fiche : documents, note interne, feuille de soins.</p>
        </Card>
        <Card title={`À valider (${pending.length})`}>
          {pending.length === 0 && <p className="text-[11px] opacity-55">Aucune demande en attente.</p>}
          <ul className="space-y-2">
            {pending.map((r) => (
              <li key={r.id} className={cn("rounded-lg border border-[var(--a-line)] p-1.5", highlight === r.id && "ring-2 ring-[#2f6d73]")}>
                <RequestRow r={r} right={<span />} />
                {r.note && <p className="mx-2 rounded bg-[#f7fbfa] px-1.5 py-1 text-[10px] opacity-80">Motif : {r.note}</p>}
                <div className="mt-1.5 flex gap-1 px-1">
                  <Btn small primary onClick={() => setStatus(r.id, "validee")}>
                    Valider
                  </Btn>
                  <Btn small onClick={() => setStatus(r.id, "refusee")}>
                    Autre créneau
                  </Btn>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

/** Feuilles de soins des séances honorées : à transmettre, transmises (télétransmission). */
function Billing() {
  const reqs = useNicheRequests("sante").filter((r) => r.status === "terminee" || r.status === "validee");
  const toggle = useNicheStore((s) => s.toggleFlag);
  const done = reqs.filter((r) => r.status === "terminee");
  const toSend = done.filter((r) => !r.flag);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        <Kpi label="Séances honorées" value={String(done.length)} />
        <Kpi label="À transmettre" value={String(toSend.length)} />
        <Kpi label="Transmises" value={String(done.length - toSend.length)} />
      </div>
      <Card
        title="Feuilles de soins"
        icon={FileCheck2}
        action={
          <Btn small primary disabled={toSend.length === 0} onClick={() => toSend.forEach((r) => toggle(r.id))}>
            Tout transmettre ({toSend.length})
          </Btn>
        }
      >
        <ul className="divide-y divide-[var(--a-line)]">
          {reqs.map((r) => (
            <li key={r.id} className="flex items-center gap-2 py-1">
              <div className="min-w-0 flex-1">
                <RequestRow r={r} right={<span />} />
              </div>
              {r.status === "validee" ? (
                <span className="shrink-0 text-[10px] opacity-55">Séance à venir</span>
              ) : r.flag ? (
                <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">Transmise</span>
              ) : (
                <Btn small onClick={() => toggle(r.id)}>
                  Transmettre
                </Btn>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[10px] leading-snug opacity-55">Une séance passe ici dès qu&apos;elle est marquée « honorée » dans sa fiche. La transmission se fait en un clic, par lot ou séance par séance.</p>
      </Card>
    </div>
  );
}
