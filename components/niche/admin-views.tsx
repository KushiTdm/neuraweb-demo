"use client";

import { useMemo, useState } from "react";
import { BarChart3, Bell, CalendarX2, Eye, EyeOff, History, Search, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { NICHES, type NicheId, type RequestStatus } from "@/lib/niche/configs";
import { FLAG_LABEL, fmtEur, useLiveItems, useNicheStore, type NicheRequest } from "@/lib/niche/store";
import { useHighlight, useNicheRequests } from "./admin-kit";
import { ACTION_COPY, Btn, Card, RequestRow, Toggle, inputCls, useShell } from "./admin-shell";
import { cn } from "@/lib/utils";

const FILTERS: { id: "todo" | "ok" | "done" | "all"; label: string; match: (s: RequestStatus) => boolean }[] = [
  { id: "todo", label: "À traiter", match: (s) => s === "attente" },
  { id: "ok", label: "Confirmées", match: (s) => s === "validee" },
  { id: "done", label: "Terminées", match: (s) => s === "terminee" || s === "refusee" },
  { id: "all", label: "Toutes", match: () => true },
];

/** Boîte de réception des demandes, avec filtres et recherche ; un clic ouvre la fiche. */
export function RequestsView({ niche, title = "Demandes" }: { niche: NicheId; title?: string }) {
  const reqs = useNicheRequests(niche);
  const highlight = useHighlight(niche);
  const [f, setF] = useState<(typeof FILTERS)[number]["id"]>("todo");
  const [q, setQ] = useState("");
  const filter = FILTERS.find((x) => x.id === f)!;
  const list = reqs.filter((r) => filter.match(r.status) && (q === "" || r.client.toLowerCase().includes(q.toLowerCase()) || r.ref.toLowerCase().includes(q.toLowerCase())));
  return (
    <Card title={title}>
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        {FILTERS.map((x) => {
          const n = reqs.filter((r) => x.match(r.status)).length;
          return (
            <button
              key={x.id}
              onClick={() => setF(x.id)}
              className={cn("rounded-full px-2.5 py-1 text-[10px] font-semibold", f === x.id ? "bg-[var(--a-accent)] text-[var(--a-on)]" : "bg-[var(--a-soft)] opacity-80")}
            >
              {x.label} · {n}
            </button>
          );
        })}
        <SearchBox value={q} onChange={setQ} />
      </div>
      {list.length === 0 ? (
        <p className="px-2 py-6 text-center text-[11px] opacity-55">Rien ici pour l&apos;instant.</p>
      ) : (
        <ul className="divide-y divide-[var(--a-line)]">
          {list.map((r) => (
            <li key={r.id}>
              <RequestRow r={r} highlight={highlight === r.id} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function SearchBox({ value, onChange, placeholder = "Rechercher" }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="ml-auto flex h-7 min-w-0 items-center gap-1.5 rounded-lg border border-[var(--a-line)] px-2 text-[11px]">
      <Search className="h-3 w-3 shrink-0 opacity-50" />
      <input value={value} maxLength={40} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="w-24 min-w-0 bg-transparent outline-none" />
    </label>
  );
}

interface ClientRow {
  name: string;
  reqs: NicheRequest[];
  spent: number;
}

/** Fichier clients construit à partir des demandes : historique, total, fidélité, note interne. */
export function ClientsView({ niche, loyalty }: { niche: NicheId; loyalty?: number }) {
  const reqs = useNicheRequests(niche);
  const items = useLiveItems(niche);
  const { open } = useShell();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const rows = useMemo<ClientRow[]>(() => {
    const map = new Map<string, ClientRow>();
    for (const r of reqs) {
      const row = map.get(r.client) ?? { name: r.client, reqs: [], spent: 0 };
      row.reqs.push(r);
      if (r.status === "validee" || r.status === "terminee") row.spent += requestAmount(r, items);
      map.set(r.client, row);
    }
    return Array.from(map.values()).sort((a, b) => b.reqs.length - a.reqs.length);
  }, [reqs, items]);
  const priced = items.some((i) => i.priceNum !== undefined) || niche === "artisan";
  const list = rows.filter((r) => r.name.toLowerCase().includes(q.toLowerCase()));
  const copy = ACTION_COPY[niche];
  return (
    <Card title={`${copy.clients} (${rows.length})`} action={<SearchBox value={q} onChange={setQ} placeholder={`Chercher un ${copy.client.toLowerCase()}`} />}>
      <table className="w-full text-left text-[11px]">
        <thead className="opacity-55">
          <tr>
            <th className="py-1.5 font-medium">Nom</th>
            <th className="font-medium">Dernière</th>
            <th className="text-right font-medium">Visites</th>
            {priced && <th className="text-right font-medium">Total</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--a-line)]">
          {list.map((row) => (
            <ClientLine key={row.name} row={row} priced={priced} open={sel === row.name} onToggle={() => setSel(sel === row.name ? null : row.name)} onOpenReq={open} loyalty={loyalty} niche={niche} />
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function ClientLine({
  row,
  priced,
  open,
  onToggle,
  onOpenReq,
  loyalty,
  niche,
}: {
  row: ClientRow;
  priced: boolean;
  open: boolean;
  onToggle: () => void;
  onOpenReq: (id: string) => void;
  loyalty?: number;
  niche: NicheId;
}) {
  const last = row.reqs[0];
  const lastItem = NICHES[niche].items.find((i) => i.id === last.itemId);
  // Historique fictif stable : un client a déjà quelques visites avant celles de la démo
  const visits = row.reqs.length + (last.origin === "seed" && !last.memo ? (row.name.length % 5) + 1 : 0);
  return (
    <>
      <tr onClick={onToggle} className="cursor-pointer hover:bg-[var(--a-soft)]">
        <td className="py-2 font-semibold">{row.name}</td>
        <td className="truncate opacity-70">{lastItem?.name}</td>
        <td className="text-right font-mono">{visits}</td>
        {priced && <td className="text-right font-mono">{row.spent ? fmtEur(row.spent) : "—"}</td>}
      </tr>
      {open && (
        <tr>
          <td colSpan={priced ? 4 : 3} className="pb-3">
            <div className="rounded-lg bg-[var(--a-soft)] p-2.5">
              {loyalty && (
                <div className="mb-2">
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide opacity-55">
                    Carte de fidélité · {visits % loyalty}/{loyalty}
                  </p>
                  <div className="flex gap-1">
                    {Array.from({ length: loyalty }, (_, i) => (
                      <span key={i} className={cn("h-3 flex-1 rounded-sm", i < visits % loyalty ? "bg-[var(--a-accent)]" : "bg-[var(--a-line)]")} />
                    ))}
                  </div>
                  <p className="mt-1 text-[10px] opacity-60">La {loyalty}e visite est offerte : appliquée en caisse automatiquement.</p>
                </div>
              )}
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide opacity-55">Historique</p>
              <ul>
                {row.reqs.map((r) => (
                  <li key={r.id}>
                    <RequestRow r={r} />
                  </li>
                ))}
              </ul>
              {row.reqs.some((r) => r.memo) && <p className="mt-1.5 text-[10px] italic opacity-70">Note : {row.reqs.find((r) => r.memo)?.memo}</p>}
              <button onClick={() => onOpenReq(last.id)} className="mt-1.5 text-[10px] font-semibold text-[var(--a-accent)] underline underline-offset-2">
                Ouvrir la dernière fiche
              </button>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

/** Montant d'une demande : devis (artisan), sinon prix de l'article (× 2 places pour les sorties réservées sur le site). */
export function requestAmount(r: NicheRequest, items: { id: string; priceNum?: number }[]) {
  if (r.quote?.length) return r.quote.reduce((s, l) => s + l.qty * l.unit, 0) * 1.2;
  const p = items.find((i) => i.id === r.itemId)?.priceNum ?? 0;
  return r.niche === "tourisme" ? p * 2 : p;
}

/** Catalogue modifiable : prix, visibilité, stock ou capacité. Le site du téléphone suit aussitôt. */
export function CatalogView({ niche, title, stock, cap }: { niche: NicheId; title?: string; stock?: boolean; cap?: { label: string; base: (id: string) => number } }) {
  const items = useLiveItems(niche);
  const setItem = useNicheStore((s) => s.setItem);
  const c = NICHES[niche];
  const hasPrice = items.some((i) => i.priceNum !== undefined);
  return (
    <Card title={title ?? c.itemsTitle} icon={Sparkles}>
      <p className="mb-2 text-[11px] opacity-60">Chaque modification s&apos;affiche aussitôt sur le site, à droite.</p>
      <ul className="divide-y divide-[var(--a-line)]">
        {items.map((i) => (
          <li key={i.id} className={cn("flex flex-wrap items-center gap-x-3 gap-y-1.5 py-2 text-[11px]", !i.active && "opacity-55")}>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{i.name}</span>
              <span className="block opacity-60">{i.meta}</span>
            </span>
            {hasPrice && i.priceNum !== undefined && (
              <NumberCell label="Prix" suffix="€" value={i.priceNum} step={0.5} onCommit={(v) => setItem(niche, i.id, { price: v })} />
            )}
            {stock && i.stock !== undefined && (
              <NumberCell label="Stock" value={i.stock} step={1} warn={i.stock <= 3} onCommit={(v) => setItem(niche, i.id, { stock: v })} />
            )}
            {cap && <NumberCell label={cap.label} value={i.cap ?? cap.base(i.id)} step={1} onCommit={(v) => setItem(niche, i.id, { cap: v })} />}
            <button
              onClick={() => setItem(niche, i.id, { active: !i.active })}
              className="inline-flex h-7 items-center gap-1 rounded-lg border border-[var(--a-line)] px-2 text-[10px] font-semibold hover:bg-[var(--a-soft)]"
              aria-label={i.active ? `Masquer ${i.name} sur le site` : `Remettre ${i.name} en ligne`}
            >
              {i.active ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
              {i.active ? "En ligne" : "Masqué"}
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function NumberCell({ label, value, onCommit, step, suffix, warn }: { label: string; value: number; onCommit: (v: number) => void; step: number; suffix?: string; warn?: boolean }) {
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft === null) return;
    const n = Number(draft.replace(",", "."));
    if (Number.isFinite(n) && n >= 0) onCommit(n);
    setDraft(null);
  };
  return (
    <label className="flex items-center gap-1">
      <span className="opacity-55">{label}</span>
      <input
        inputMode="decimal"
        value={draft ?? (Number.isInteger(value) ? String(value) : value.toFixed(2).replace(".", ","))}
        onChange={(e) => setDraft(e.target.value.slice(0, 7))}
        onBlur={commit}
        onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
        step={step}
        className={cn("h-7 w-14 rounded-lg border border-[var(--a-line)] bg-[var(--a-bg)] px-1.5 text-right font-mono text-[11px] outline-none focus:border-[var(--a-accent)]", warn && "text-[#c0392b]")}
      />
      {suffix && <span className="opacity-55">{suffix}</span>}
    </label>
  );
}

/** Semaines précédentes (fictives, stables) + semaine en cours (vraies demandes de la démo). */
const HISTORY: Record<NicheId, number[]> = {
  sante: [38, 41, 36, 44, 47, 43],
  beaute: [52, 49, 58, 61, 55, 63],
  sport: [9, 12, 8, 14, 11, 15],
  tourisme: [14, 18, 11, 22, 26, 19],
  commerce: [31, 28, 35, 42, 39, 47],
  artisan: [7, 9, 6, 11, 8, 10],
};

/** Tableau de bord : chiffres de la semaine calculés à partir des demandes de la démo. */
export function StatsView({ niche, extra }: { niche: NicheId; extra?: React.ReactNode }) {
  const reqs = useNicheRequests(niche);
  const items = useLiveItems(niche);
  const c = NICHES[niche];
  const confirmed = reqs.filter((r) => r.status === "validee" || r.status === "terminee");
  const decided = reqs.filter((r) => r.status !== "attente");
  const rate = decided.length ? Math.round((confirmed.length / decided.length) * 100) : 0;
  const revenue = confirmed.reduce((s, r) => s + requestAmount(r, items), 0);
  const priced = items.some((i) => i.priceNum !== undefined) || niche === "artisan";
  const flagged = confirmed.filter((r) => r.flag).length;
  const fromSite = reqs.filter((r) => r.memo !== "Pris par téléphone").length;
  const week = [...HISTORY[niche], HISTORY[niche][5] - 5 + reqs.length];
  const max = Math.max(...week);
  const byItem = items.map((i) => ({ name: i.name, n: reqs.filter((r) => r.itemId === i.id && r.status !== "refusee").length }));
  const maxItem = Math.max(1, ...byItem.map((x) => x.n));
  const bySlot = c.slots.map((s) => ({ s, n: reqs.filter((r) => r.slot === s && r.status !== "refusee").length }));
  const maxSlot = Math.max(1, ...bySlot.map((x) => x.n));
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
        <Kpi label="Demandes cette semaine" value={String(week[week.length - 1])} />
        <Kpi label="Taux de confirmation" value={`${rate} %`} />
        {priced ? <Kpi label="Chiffre confirmé" value={fmtEur(Math.round(revenue))} hint="demandes listées" /> : <Kpi label="Venues du site" value={`${fromSite}/${reqs.length}`} />}
        <Kpi label={FLAG_LABEL[niche]} value={`${flagged}/${confirmed.length}`} />
      </div>
      <Card title="Activité des 7 dernières semaines" icon={BarChart3}>
        <div className="flex h-28 items-end gap-2">
          {week.map((n, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1">
              <span className="font-mono text-[9px] opacity-60">{n}</span>
              <div className={cn("w-full rounded-t-md", i === week.length - 1 ? "bg-[var(--a-accent)]" : "bg-[var(--a-line)]")} style={{ height: `${(n / max) * 80}px` }} />
              <span className="text-[9px] opacity-50">{i === week.length - 1 ? "Cette sem." : `S-${week.length - 1 - i}`}</span>
            </div>
          ))}
        </div>
      </Card>
      <div className="grid gap-3 xl:grid-cols-2">
        <Card title={`Par ${c.itemsTitle.toLowerCase()}`}>
          <Bars rows={byItem.map((x) => ({ label: x.name, n: x.n }))} max={maxItem} />
        </Card>
        <Card title={`Créneaux les plus demandés`}>
          <Bars rows={bySlot.map((x) => ({ label: x.s, n: x.n }))} max={maxSlot} />
        </Card>
      </div>
      {extra}
    </div>
  );
}

function Bars({ rows, max }: { rows: { label: string; n: number }[]; max: number }) {
  return (
    <ul className="space-y-1.5">
      {rows.map((x) => (
        <li key={x.label} className="text-[11px]">
          <div className="flex justify-between gap-2">
            <span className="truncate opacity-75">{x.label}</span>
            <span className="font-mono">{x.n}</span>
          </div>
          <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-[var(--a-line)]">
            <div className="h-full rounded-full bg-[var(--a-accent)] transition-all duration-500" style={{ width: `${(x.n / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Kpi({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-[var(--a-line)] bg-[var(--a-panel)] p-2.5">
      <p className="truncate text-[10px] opacity-60">{label}</p>
      <p className="mt-0.5 font-mono text-lg font-semibold leading-tight">{value}</p>
      {hint && <p className="truncate text-[10px] opacity-55">{hint}</p>}
    </div>
  );
}

/** Réglages : confirmation automatique, rappels, ouverture des créneaux, journal d'activité. */
export function SettingsView({ niche, access }: { niche: NicheId; access?: string }) {
  const c = NICHES[niche];
  const settings = useNicheStore((s) => s.settings[niche]);
  const setSettings = useNicheStore((s) => s.setSettings);
  const toggleSlot = useNicheStore((s) => s.toggleSlot);
  const log = useNicheStore((s) => s.log[niche]);
  return (
    <div className="space-y-3">
      <Card title="Réception des demandes" icon={Zap}>
        <SettingRow
          label="Confirmation automatique"
          hint={`Les demandes du site sont confirmées sans attendre ${c.staff}. Essayez : faites une demande sur le téléphone.`}
          on={settings.autoConfirm}
          onChange={() => setSettings(niche, { autoConfirm: !settings.autoConfirm })}
        />
        <SettingRow
          label="Rappel la veille"
          hint="Un e-mail de rappel part la veille à 18 h, avec un lien pour annuler ou déplacer."
          on={settings.reminders}
          onChange={() => setSettings(niche, { reminders: !settings.reminders })}
          icon={Bell}
        />
      </Card>
      <Card title="Ouverture des créneaux sur le site" icon={CalendarX2}>
        <p className="mb-2 text-[11px] opacity-60">Fermez un créneau (congé, formation, complet) : il disparaît du site.</p>
        <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {c.slots.map((s) => {
            const open = !settings.closedSlots.includes(s);
            return (
              <li key={s} className="flex items-center justify-between gap-2 rounded-lg border border-[var(--a-line)] px-2.5 py-1.5 text-[11px]">
                <span className={cn("font-medium", !open && "line-through opacity-50")}>{s}</span>
                <Toggle on={open} onChange={() => toggleSlot(niche, s)} label={`${open ? "Fermer" : "Ouvrir"} ${s}`} />
              </li>
            );
          })}
        </ul>
      </Card>
      {access && (
        <Card title="Accès" icon={ShieldCheck}>
          <p className="text-[11px] leading-snug opacity-75">{access}</p>
        </Card>
      )}
      <Card title="Journal d'activité" icon={History}>
        {log.length === 0 ? (
          <p className="text-[11px] opacity-55">Chaque action (validation, prix, créneau, note) s&apos;inscrit ici, avec l&apos;heure.</p>
        ) : (
          <ul className="space-y-1">
            {log.map((e, i) => (
              <li key={i} className="flex gap-2 text-[11px]">
                <span className="shrink-0 font-mono opacity-50">{new Date(e.ts).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</span>
                <span className="min-w-0">{e.text}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function SettingRow({ label, hint, on, onChange, icon: Icon }: { label: string; hint: string; on: boolean; onChange: () => void; icon?: typeof Bell }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-[var(--a-line)] py-2 last:border-0">
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-[12px] font-semibold">
          {Icon && <Icon className="h-3.5 w-3.5 opacity-60" />}
          {label}
        </p>
        <p className="text-[11px] leading-snug opacity-60">{hint}</p>
      </div>
      <Toggle on={on} onChange={onChange} label={label} />
    </div>
  );
}

export { Btn, inputCls };
