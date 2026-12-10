"use client";

import { useState } from "react";
import { BarChart3, CalendarRange, FileSignature, Image as ImageIcon, Inbox, MapPin, Plus, Settings, Trash2, Users } from "lucide-react";
import { NICHES } from "@/lib/niche/configs";
import { fmtEur, useNicheStore, type NicheRequest, type QuoteLine } from "@/lib/niche/store";
import { StatusPill, itemName, useHighlight, useNicheRequests, useSetStatus } from "./admin-kit";
import { AdminShell, Btn, Card, useShell, type AdminTheme } from "./admin-shell";
import { ClientsView, Kpi, SettingsView, StatsView } from "./admin-views";
import { cn } from "@/lib/utils";

const DAYS = ["Lun.", "Mar.", "Mer.", "Jeu."];
const HALVES = ["matin", "après-midi"];
const TOWNS = ["Lille", "Roubaix", "Marcq-en-Barœul", "Lambersart", "Wasquehal", "Lomme"];
const VAT = 0.2;

/** Lignes proposées au départ selon le type d'intervention (prix de l'entreprise fictive, HT). */
const PRESETS: Record<string, QuoteLine[]> = {
  panne: [
    { label: "Déplacement et diagnostic", qty: 1, unit: 65 },
    { label: "Remplacement disjoncteur 20 A", qty: 1, unit: 38 },
    { label: "Main-d'œuvre (heure)", qty: 1, unit: 52 },
  ],
  tableau: [
    { label: "Tableau 2 rangées, 26 modules", qty: 1, unit: 210 },
    { label: "Interrupteur différentiel 30 mA type A", qty: 2, unit: 74 },
    { label: "Disjoncteurs divisionnaires", qty: 10, unit: 14 },
    { label: "Main-d'œuvre (heure)", qty: 6, unit: 52 },
  ],
  renov: [
    { label: "Saignées, gaines et câblage (pièce)", qty: 1, unit: 640 },
    { label: "Prises et interrupteurs posés", qty: 8, unit: 32 },
    { label: "Main-d'œuvre (heure)", qty: 10, unit: 52 },
  ],
  borne: [
    { label: "Borne de recharge 7,4 kW", qty: 1, unit: 890 },
    { label: "Ligne dédiée et protection", qty: 1, unit: 280 },
    { label: "Main-d'œuvre (heure)", qty: 4, unit: 52 },
  ],
};

const THEME: AdminTheme = {
  dark: true,
  bg: "#101a24",
  panel: "#15212d",
  line: "rgba(255,255,255,0.09)",
  ink: "#eef3f8",
  accent: "#f2c14e",
  onAccent: "#101a24",
  soft: "rgba(242,193,78,0.12)",
};

/** Électricien : demandes avec photo et adresse, tournée, devis chiffré, clients, statistiques, réglages. */
export function ArtisanAdmin() {
  const [view, setView] = useState("demandes");
  const [quoteFor, setQuoteFor] = useState<string | null>(null);
  const reqs = useNicheRequests("artisan");
  const fresh = reqs.filter((r) => r.status === "attente").length;
  const toQuote = reqs.filter((r) => r.status === "validee").length;
  const startQuote = (id: string) => {
    setQuoteFor(id);
    setView("devis");
  };
  return (
    <AdminShell
      niche="artisan"
      theme={THEME}
      view={view}
      onView={setView}
      title={NICHES.artisan.brand}
      subtitle={`${NICHES.artisan.staff} · ${NICHES.artisan.adminName.toLowerCase()}`}
      nav={[
        { id: "demandes", label: "Demandes", icon: Inbox, badge: fresh },
        { id: "tournee", label: "Tournée", icon: CalendarRange },
        { id: "devis", label: "Devis", icon: FileSignature, badge: toQuote },
        { id: "clients", label: "Clients", icon: Users },
        { id: "stats", label: "Statistiques", icon: BarChart3 },
        { id: "reglages", label: "Réglages", icon: Settings },
      ]}
      extraSheet={(r) => <SheetQuote r={r} onQuote={startQuote} />}
    >
      {view === "demandes" && <Inbox_ onQuote={startQuote} />}
      {view === "tournee" && <Round />}
      {view === "devis" && <QuoteBuilder selected={quoteFor} onSelect={setQuoteFor} />}
      {view === "clients" && <ClientsView niche="artisan" />}
      {view === "stats" && <StatsView niche="artisan" />}
      {view === "reglages" && <SettingsView niche="artisan" />}
    </AdminShell>
  );
}

function SheetQuote({ r, onQuote }: { r: NicheRequest; onQuote: (id: string) => void }) {
  const total = (r.quote ?? []).reduce((s, l) => s + l.qty * l.unit, 0);
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 rounded-md border border-[var(--a-line)] p-2 text-[11px]">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white/8 text-white/40" aria-label="Photo jointe">
          <ImageIcon className="h-4 w-4" />
        </span>
        <span className="opacity-70">Photo jointe par le client · {townOf(r)}</span>
      </div>
      {r.status !== "attente" && (
        <Btn small primary onClick={() => onQuote(r.id)}>
          <FileSignature className="h-3 w-3" /> {r.quote?.length ? `Devis : ${fmtEur(total * (1 + VAT))} TTC` : "Préparer le devis"}
        </Btn>
      )}
    </div>
  );
}

function townOf(r: NicheRequest) {
  const fromNote = r.note?.split(", ").pop();
  if (fromNote && TOWNS.some((t) => fromNote.includes(t))) return fromNote;
  return r.note?.includes("Villeneuve") ? "Villeneuve-d'Ascq" : TOWNS[r.id.length % TOWNS.length];
}

function Inbox_({ onQuote }: { onQuote: (id: string) => void }) {
  const reqs = useNicheRequests("artisan");
  const highlight = useHighlight("artisan");
  const setStatus = useSetStatus();
  const { open } = useShell();
  const inbox = reqs.filter((r) => r.status === "attente" || r.status === "validee");
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        <Kpi label="Nouvelles demandes" value={String(reqs.filter((r) => r.status === "attente").length)} />
        <Kpi label="Visites planifiées" value={String(reqs.filter((r) => r.status === "validee").length)} />
        <Kpi label="Devis envoyés" value={String(reqs.filter((r) => r.status === "terminee").length)} />
      </div>
      <Card title={`À traiter (${inbox.length})`} icon={Inbox}>
        <ul className="space-y-2">
          {inbox.map((r) => (
            <li key={r.id} className={cn("rounded-lg bg-white/[0.05] p-2 text-[11px]", highlight === r.id && "ring-2 ring-[#f2c14e]")}>
              <button onClick={() => open(r.id)} className="flex w-full gap-2 text-left">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white/8 text-white/40" aria-label="Photo jointe">
                  <ImageIcon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{r.client}</span>
                  <span className="block truncate text-white/55">
                    {itemName(r)} · {r.slot}
                  </span>
                  <span className="flex items-center gap-1 text-white/40">
                    <MapPin className="h-3 w-3" /> {townOf(r)}
                  </span>
                </span>
                <StatusPill niche="artisan" status={r.status} dark />
              </button>
              {r.note && <p className="mt-1 text-white/50">{r.note}</p>}
              <div className="mt-1.5 flex justify-end gap-1">
                {r.status === "attente" ? (
                  <>
                    <Btn small onClick={() => setStatus(r.id, "refusee")}>
                      Hors zone
                    </Btn>
                    <Btn small primary onClick={() => setStatus(r.id, "validee")}>
                      Planifier la visite
                    </Btn>
                  </>
                ) : (
                  <Btn small primary onClick={() => onQuote(r.id)}>
                    <FileSignature className="h-3 w-3" /> Préparer le devis
                  </Btn>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function Round() {
  const reqs = useNicheRequests("artisan");
  const highlight = useHighlight("artisan");
  const { open } = useShell();
  const planned = reqs.filter((r) => r.status === "validee");
  return (
    <Card title="Tournée de la semaine" icon={CalendarRange}>
      <div className="grid grid-cols-4 gap-1.5">
        {DAYS.map((d) => (
          <div key={d} className="min-w-0 space-y-1.5">
            <p className="text-center text-[11px] font-semibold text-white/55">{d}</p>
            {HALVES.map((h) => {
              const here = planned.filter((r) => r.slot === `${d} ${h}`);
              return (
                <div key={h} className="min-h-20 rounded-md border border-white/8 p-1">
                  <p className="text-[9px] uppercase tracking-wide text-white/35">{h}</p>
                  {here.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => open(r.id)}
                      className={cn("mt-1 block w-full truncate rounded bg-[#1f4e79] px-1 py-0.5 text-left text-[10px] hover:brightness-110", highlight === r.id && "ring-2 ring-[#f2c14e]")}
                    >
                      {r.client.split(" ")[0]} · {townOf(r)}
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <p className="mt-2 text-[10px] text-white/40">Les visites sont regroupées par secteur pour limiter les trajets ; un clic ouvre la demande.</p>
    </Card>
  );
}

/** Devis chiffré : lignes modifiables, total HT, TVA, TTC, envoi au client. */
function QuoteBuilder({ selected, onSelect }: { selected: string | null; onSelect: (id: string) => void }) {
  const reqs = useNicheRequests("artisan").filter((r) => r.status === "validee" || r.status === "terminee");
  const setQuote = useNicheStore((s) => s.setQuote);
  const setStatus = useSetStatus();
  const r = reqs.find((x) => x.id === selected) ?? reqs[0];
  const [sent, setSent] = useState<string | null>(null);
  if (!r) return <Card title="Devis">Planifiez d&apos;abord une visite depuis « Demandes ».</Card>;
  const lines = r.quote ?? PRESETS[r.itemId] ?? [];
  const ht = lines.reduce((s, l) => s + l.qty * l.unit, 0);
  const update = (i: number, patch: Partial<QuoteLine>) => setQuote(r.id, lines.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  return (
    <div className="space-y-3">
      <Card title="Devis pour" icon={FileSignature}>
        <select value={r.id} onChange={(e) => onSelect(e.target.value)} className="w-full rounded-lg border border-[var(--a-line)] bg-[var(--a-bg)] px-2.5 py-2 text-[12px] outline-none">
          {reqs.map((x) => (
            <option key={x.id} value={x.id}>
              {x.ref} · {x.client} · {itemName(x)}
            </option>
          ))}
        </select>
      </Card>
      <Card title={`${r.ref} · ${itemName(r)}`}>
        <table className="w-full text-[11px]">
          <thead className="text-left opacity-55">
            <tr>
              <th className="pb-1 font-medium">Désignation</th>
              <th className="w-12 pb-1 text-right font-medium">Qté</th>
              <th className="w-16 pb-1 text-right font-medium">PU HT</th>
              <th className="w-16 pb-1 text-right font-medium">Total</th>
              <th className="w-6" />
            </tr>
          </thead>
          <tbody>
            {lines.map((l, i) => (
              <tr key={i} className="border-t border-[var(--a-line)]">
                <td className="py-1 pr-1">
                  <input value={l.label} maxLength={60} onChange={(e) => update(i, { label: e.target.value })} className="w-full bg-transparent outline-none" aria-label="Désignation" />
                </td>
                <td>
                  <input inputMode="numeric" value={l.qty} onChange={(e) => update(i, { qty: Number(e.target.value) || 1 })} className="w-full bg-transparent text-right font-mono outline-none" aria-label="Quantité" />
                </td>
                <td>
                  <input inputMode="decimal" value={l.unit} onChange={(e) => update(i, { unit: Number(e.target.value.replace(",", ".")) || 0 })} className="w-full bg-transparent text-right font-mono outline-none" aria-label="Prix unitaire" />
                </td>
                <td className="text-right font-mono">{fmtEur(l.qty * l.unit)}</td>
                <td className="text-right">
                  <button onClick={() => setQuote(r.id, lines.filter((_, j) => j !== i))} aria-label="Supprimer la ligne" className="opacity-50 hover:opacity-100">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {lines.length < 8 && (
          <button onClick={() => setQuote(r.id, [...lines, { label: "Nouvelle ligne", qty: 1, unit: 0 }])} className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--a-accent)]">
            <Plus className="h-3 w-3" /> Ajouter une ligne
          </button>
        )}
        <dl className="mt-3 space-y-0.5 border-t border-[var(--a-line)] pt-2 text-[11px]">
          <div className="flex justify-between">
            <dt className="opacity-60">Total HT</dt>
            <dd className="font-mono">{fmtEur(ht)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="opacity-60">TVA 20 %</dt>
            <dd className="font-mono">{fmtEur(Math.round(ht * VAT * 100) / 100)}</dd>
          </div>
          <div className="flex justify-between text-[13px] font-semibold">
            <dt>Total TTC</dt>
            <dd className="font-mono">{fmtEur(Math.round(ht * (1 + VAT) * 100) / 100)}</dd>
          </div>
        </dl>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Btn
            primary
            onClick={() => {
              setQuote(r.id, lines);
              setStatus(r.id, "terminee");
              setSent(`Devis ${r.ref} envoyé à ${r.client}, avec signature en ligne.`);
            }}
          >
            Envoyer le devis
          </Btn>
          {r.status === "terminee" && <StatusPill niche="artisan" status={r.status} dark />}
        </div>
        {sent && <p className="mt-2 rounded-lg bg-[var(--a-soft)] px-2.5 py-1.5 text-[11px]">{sent}</p>}
      </Card>
    </div>
  );
}
