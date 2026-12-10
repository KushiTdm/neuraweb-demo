"use client";

import { createContext, useContext, useState } from "react";
import { CalendarPlus, Check, Clock, FileText, Globe, Phone, StickyNote, X, type LucideIcon } from "lucide-react";
import { NICHES, type NicheId, type RequestStatus } from "@/lib/niche/configs";
import { FLAG_LABEL, MEMO_MAX, NAME_MAX, itemOf, useLiveItems, useNicheStore, type NicheRequest } from "@/lib/niche/store";
import { AdminWindow, StatusPill } from "./admin-kit";
import { FrameLayer } from "@/components/frame-layer";
import { cn } from "@/lib/utils";

/** Couleurs de l'écran de gestion, passées en variables CSS : les vues communes s'y adaptent. */
export interface AdminTheme {
  dark: boolean;
  /** fond général */
  bg: string;
  /** cartes, barre latérale */
  panel: string;
  /** filets */
  line: string;
  /** texte */
  ink: string;
  /** couleur d'action */
  accent: string;
  /** texte posé sur la couleur d'action */
  onAccent: string;
  /** fond doux de la couleur d'action */
  soft: string;
}

export interface NavEntry {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

/** Libellés métier des actions sur une demande. */
export interface ActionCopy {
  validate: string;
  refuse: string;
  finish: string;
  clients: string;
  client: string;
}

export const ACTION_COPY: Record<NicheId, ActionCopy> = {
  sante: { validate: "Valider", refuse: "Proposer un autre créneau", finish: "Marquer honoré", clients: "Patients", client: "Patient" },
  beaute: { validate: "Accepter", refuse: "Décliner", finish: "Marquer passée", clients: "Clientes", client: "Cliente" },
  sport: { validate: "Valider l'essai", refuse: "Cours complet", finish: "Marquer venu", clients: "Adhérents", client: "Adhérent" },
  tourisme: { validate: "Confirmer", refuse: "Annuler", finish: "Sortie effectuée", clients: "Participants", client: "Participant" },
  commerce: { validate: "Marquer prête", refuse: "Annuler", finish: "Remise au client", clients: "Clients", client: "Client" },
  artisan: { validate: "Planifier la visite", refuse: "Hors zone", finish: "Devis envoyé", clients: "Clients", client: "Client" },
};

interface ShellCtx {
  niche: NicheId;
  theme: AdminTheme;
  open: (id: string) => void;
  newRequest: () => void;
  go: (view: string) => void;
}
const Ctx = createContext<ShellCtx | null>(null);
export function useShell() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useShell hors AdminShell");
  return c;
}

/**
 * Cadre commun des écrans de gestion : menu latéral qui fonctionne, en-tête, fiche détaillée
 * d'une demande (panneau latéral) et formulaire d'ajout à la main.
 */
export function AdminShell({
  niche,
  theme,
  nav,
  view,
  onView,
  title,
  subtitle,
  badge,
  extraSheet,
  children,
}: {
  niche: NicheId;
  theme: AdminTheme;
  nav: NavEntry[];
  view: string;
  onView: (v: string) => void;
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  /** bloc métier ajouté dans la fiche d'une demande (devis, ordonnance…) */
  extraSheet?: (r: NicheRequest) => React.ReactNode;
  children: React.ReactNode;
}) {
  const [picked, setSheet] = useState<string | "new" | null>(null);
  const highlight = useNicheStore((s) => s.highlight[niche]);
  const running = useNicheStore((s) => s.seq[niche].running);
  // Pendant la séquence test, la fiche de la demande jouée s'ouvre toute seule
  const sheet = running && highlight ? highlight : picked;

  const style = {
    "--a-bg": theme.bg,
    "--a-panel": theme.panel,
    "--a-line": theme.line,
    "--a-ink": theme.ink,
    "--a-accent": theme.accent,
    "--a-on": theme.onAccent,
    "--a-soft": theme.soft,
  } as React.CSSProperties;

  return (
    <Ctx.Provider value={{ niche, theme, open: setSheet, newRequest: () => setSheet("new"), go: onView }}>
      <AdminWindow niche={niche} theme={theme.dark ? "dark" : "light"}>
        <div style={style} className="relative flex min-h-0 flex-1 bg-[var(--a-bg)] text-[var(--a-ink)] lg:h-full lg:flex-none">
          <nav className="flex w-12 shrink-0 flex-col gap-0.5 border-r border-[var(--a-line)] bg-[var(--a-panel)] p-1.5 sm:w-44" aria-label="Menu de gestion">
            <div className="flex flex-col gap-0.5 max-lg:sticky max-lg:top-[6.5rem]">
            {nav.map((n) => {
              const on = n.id === view;
              return (
                <button
                  key={n.id}
                  onClick={() => onView(n.id)}
                  aria-current={on ? "page" : undefined}
                  title={n.label}
                  className={cn(
                    "relative flex h-9 items-center justify-center gap-2.5 rounded-lg px-2 text-left text-[12px] font-medium transition sm:justify-start",
                    on ? "bg-[var(--a-accent)] text-[var(--a-on)]" : "opacity-70 hover:bg-[var(--a-soft)] hover:opacity-100",
                  )}
                >
                  <n.icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                  <span className="hidden min-w-0 flex-1 truncate sm:block">{n.label}</span>
                  {n.badge ? (
                    <span
                      className={cn(
                        "absolute right-0.5 top-0.5 min-w-4 rounded-full px-1 text-center font-mono text-[9px] leading-4 sm:static",
                        on ? "bg-[var(--a-on)] text-[var(--a-accent)]" : "bg-[var(--a-accent)] text-[var(--a-on)]",
                      )}
                    >
                      {n.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
            </div>
          </nav>
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--a-line)] bg-[var(--a-panel)] px-4 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{title}</p>
                {subtitle && <p className="truncate text-[11px] opacity-60">{subtitle}</p>}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {badge}
                <button
                  onClick={() => setSheet("new")}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--a-accent)] px-2.5 text-[11px] font-semibold text-[var(--a-on)]"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">Ajouter</span>
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1 p-3 max-lg:overflow-x-auto lg:overflow-y-auto [&_.grid>*]:min-w-0">{children}</div>
          </div>

          {sheet && (
            <FrameLayer>
            <div className="absolute inset-0 z-20 flex justify-end bg-black/25" onClick={() => setSheet(null)}>
              <div
                role="dialog"
                aria-label={sheet === "new" ? "Ajouter à la main" : "Fiche de la demande"}
                onClick={(e) => e.stopPropagation()}
                className="flex h-full w-[min(100%,340px)] flex-col border-l border-[var(--a-line)] bg-[var(--a-panel)] text-[var(--a-ink)] shadow-2xl"
              >
                {sheet === "new" ? (
                  <NewRequest niche={niche} onDone={(id) => setSheet(id)} onClose={() => setSheet(null)} />
                ) : (
                  <RequestSheet key={sheet} id={sheet} onClose={() => setSheet(null)} extra={extraSheet} />
                )}
              </div>
            </div>
            </FrameLayer>
          )}
        </div>
      </AdminWindow>
    </Ctx.Provider>
  );
}

function SheetHeader({ title, sub, onClose }: { title: string; sub?: React.ReactNode; onClose: () => void }) {
  return (
    <div className="flex items-start justify-between gap-2 border-b border-[var(--a-line)] px-4 py-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{title}</p>
        {sub && <div className="mt-0.5 text-[11px] opacity-60">{sub}</div>}
      </div>
      <button onClick={onClose} aria-label="Fermer" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md hover:bg-[var(--a-soft)]">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

/** Fiche d'une demande : tout ce qu'on fait au quotidien sur un rendez-vous ou une commande. */
function RequestSheet({ id, onClose, extra }: { id: string; onClose: () => void; extra?: (r: NicheRequest) => React.ReactNode }) {
  const r = useNicheStore((s) => s.requests.find((x) => x.id === id));
  const setStatus = useNicheStore((s) => s.setStatus);
  const setMemo = useNicheStore((s) => s.setMemo);
  const toggleFlag = useNicheStore((s) => s.toggleFlag);
  const { theme } = useShell();
  const [memo, setMemoDraft] = useState(r?.memo ?? "");
  if (!r) return <SheetHeader title="Demande introuvable" onClose={onClose} />;
  const c = NICHES[r.niche];
  const copy = ACTION_COPY[r.niche];
  const item = itemOf(r.niche, r.itemId);
  const fromSite = r.origin !== "seed" || r.memo !== "Pris par téléphone";
  const steps: { label: string; done: boolean }[] = [
    { label: "Reçue", done: true },
    { label: c.statusLabel.validee, done: r.status === "validee" || r.status === "terminee" },
    { label: c.statusLabel.terminee, done: r.status === "terminee" },
  ];
  return (
    <>
      <SheetHeader
        title={r.client}
        onClose={onClose}
        sub={
          <span className="flex items-center gap-2">
            <span className="font-mono">{r.ref}</span>
            <StatusPill niche={r.niche} status={r.status} dark={theme.dark} />
          </span>
        }
      />
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-3 text-[12px]">
        <dl className="space-y-1.5">
          <Line label={c.itemsTitle} value={item?.name ?? r.itemId} />
          <Line label={c.slotsTitle} value={r.slot} />
          {item?.meta && <Line label="Détail" value={item.meta} />}
          <Line
            label="Origine"
            value={
              <span className="inline-flex items-center gap-1">
                {fromSite ? <Globe className="h-3 w-3" /> : <Phone className="h-3 w-3" />}
                {fromSite ? `Site ${c.url}` : "Saisie à la main"}
              </span>
            }
          />
        </dl>

        {r.note && (
          <div className="rounded-lg bg-[var(--a-soft)] px-2.5 py-2">
            <p className="text-[10px] font-semibold uppercase tracking-wide opacity-55">Message du client</p>
            <p className="mt-0.5 leading-snug">{r.note}</p>
          </div>
        )}

        <ol className="flex items-center gap-1" aria-label="Avancement">
          {steps.map((s, i) => (
            <li key={s.label} className="flex flex-1 items-center gap-1">
              <span
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-bold",
                  s.done ? "bg-[var(--a-accent)] text-[var(--a-on)]" : "border border-[var(--a-line)] opacity-50",
                )}
              >
                {s.done ? <Check className="h-3 w-3" /> : i + 1}
              </span>
              <span className={cn("truncate text-[10px]", !s.done && "opacity-50")}>{s.label}</span>
              {i < steps.length - 1 && <span className="h-px flex-1 bg-[var(--a-line)]" />}
            </li>
          ))}
        </ol>

        <div className="flex flex-wrap gap-1.5">
          {r.status === "attente" && (
            <>
              <Btn primary onClick={() => setStatus(r.id, "validee")}>
                {copy.validate}
              </Btn>
              <Btn onClick={() => setStatus(r.id, "refusee")}>{copy.refuse}</Btn>
            </>
          )}
          {r.status === "validee" && (
            <>
              <Btn primary onClick={() => setStatus(r.id, "terminee")}>
                {copy.finish}
              </Btn>
              <Btn onClick={() => setStatus(r.id, "refusee")}>{copy.refuse}</Btn>
            </>
          )}
          {(r.status === "refusee" || r.status === "terminee") && <Btn onClick={() => setStatus(r.id, "validee")}>Rouvrir</Btn>}
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-[var(--a-line)] px-2.5 py-2">
          <span className="font-medium">{FLAG_LABEL[r.niche]}</span>
          <Toggle on={!!r.flag} onChange={() => toggleFlag(r.id)} label={FLAG_LABEL[r.niche]} />
        </label>

        {extra?.(r)}

        <div>
          <label htmlFor={`memo-${r.id}`} className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide opacity-55">
            <StickyNote className="h-3 w-3" /> Note interne (jamais visible du client)
          </label>
          <textarea
            id={`memo-${r.id}`}
            value={memo}
            maxLength={MEMO_MAX}
            rows={3}
            onChange={(e) => setMemoDraft(e.target.value)}
            onBlur={() => setMemo(r.id, memo)}
            placeholder="Ex. préfère être appelé le matin"
            className="w-full resize-none rounded-lg border border-[var(--a-line)] bg-transparent px-2.5 py-2 outline-none focus:border-[var(--a-accent)]"
          />
        </div>

        <p className="flex items-center gap-1.5 text-[10px] opacity-50">
          <Clock className="h-3 w-3" /> Reçue le {new Date(r.createdAt).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
        </p>
      </div>
    </>
  );
}

/** Rendez-vous ou commande pris au téléphone ou au comptoir : il bloque le créneau sur le site aussi. */
function NewRequest({ niche, onDone, onClose }: { niche: NicheId; onDone: (id: string) => void; onClose: () => void }) {
  const c = NICHES[niche];
  const items = useLiveItems(niche);
  const add = useNicheStore((s) => s.addManual);
  const [itemId, setItemId] = useState(items[0]?.id ?? "");
  const [slot, setSlot] = useState(c.slots[0]);
  const [client, setClient] = useState("");
  const [note, setNote] = useState("");
  const ok = client.trim().length >= 2;
  return (
    <>
      <SheetHeader title={`Ajouter : ${c.noun}`} sub="Prise par téléphone ou au comptoir" onClose={onClose} />
      <form
        className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3 text-[12px]"
        onSubmit={(e) => {
          e.preventDefault();
          const id = ok ? add(niche, { itemId, slot, client, note }) : null;
          if (id) onDone(id);
        }}
      >
        <Field label={ACTION_COPY[niche].client}>
          <input value={client} maxLength={NAME_MAX} onChange={(e) => setClient(e.target.value)} placeholder="Prénom Nom" className={inputCls} autoFocus />
        </Field>
        <Field label={c.itemsTitle}>
          <select value={itemId} onChange={(e) => setItemId(e.target.value)} className={inputCls}>
            {items.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
                {i.price ? ` · ${i.price}` : ""}
              </option>
            ))}
          </select>
        </Field>
        <Field label={c.slotsTitle}>
          <select value={slot} onChange={(e) => setSlot(e.target.value)} className={inputCls}>
            {c.slots.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Précision (facultatif)">
          <input value={note} maxLength={MEMO_MAX} onChange={(e) => setNote(e.target.value)} className={inputCls} />
        </Field>
        <Btn primary disabled={!ok} type="submit">
          Enregistrer
        </Btn>
        <p className="flex items-start gap-1.5 text-[10px] opacity-55">
          <FileText className="mt-px h-3 w-3 shrink-0" /> Enregistré comme confirmé. Il compte dans les places, le stock et les statistiques comme une demande du site.
        </p>
      </form>
    </>
  );
}

export const inputCls =
  "w-full rounded-lg border border-[var(--a-line)] bg-[var(--a-bg)] px-2.5 py-2 text-[12px] text-[var(--a-ink)] outline-none focus:border-[var(--a-accent)]";

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide opacity-55">{label}</span>
      {children}
    </label>
  );
}

function Line({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="shrink-0 opacity-55">{label}</dt>
      <dd className="min-w-0 text-right font-medium">{value}</dd>
    </div>
  );
}

export function Btn({
  children,
  onClick,
  primary,
  disabled,
  type = "button",
  small,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  primary?: boolean;
  disabled?: boolean;
  type?: "button" | "submit";
  small?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center gap-1 rounded-lg font-semibold transition disabled:opacity-40",
        small ? "h-7 px-2 text-[10px]" : "h-8 px-3 text-[11px]",
        primary ? "bg-[var(--a-accent)] text-[var(--a-on)]" : "border border-[var(--a-line)] hover:bg-[var(--a-soft)]",
      )}
    >
      {children}
    </button>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={(e) => {
        e.preventDefault();
        onChange();
      }}
      className={cn("relative h-5 w-9 shrink-0 rounded-full transition", on ? "bg-[var(--a-accent)]" : "bg-[var(--a-line)]")}
    >
      <span className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all", on ? "left-[18px]" : "left-0.5")} />
    </button>
  );
}

/** Carte de la vue (fond panneau, filet). */
export function Card({ title, icon: Icon, action, children, className }: { title?: string; icon?: LucideIcon; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border border-[var(--a-line)] bg-[var(--a-panel)] p-3", className)}>
      {(title || action) && (
        <div className="mb-2 flex items-center justify-between gap-2">
          {title && (
            <p className="flex items-center gap-1.5 text-xs font-semibold">
              {Icon && <Icon className="h-3.5 w-3.5 text-[var(--a-accent)]" />}
              {title}
            </p>
          )}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** Bouton-ligne cliquable qui ouvre la fiche d'une demande. */
export function RequestRow({ r, highlight, right }: { r: NicheRequest; highlight?: boolean; right?: React.ReactNode }) {
  const { open, theme } = useShell();
  const item = itemOf(r.niche, r.itemId);
  return (
    <button
      onClick={() => open(r.id)}
      className={cn(
        "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[11px] transition hover:bg-[var(--a-soft)]",
        highlight && "ring-2 ring-[var(--a-accent)]",
      )}
    >
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{r.client}</span>
        <span className="block truncate opacity-60">
          {item?.name} · {r.slot}
        </span>
      </span>
      {right ?? <StatusPill niche={r.niche} status={r.status as RequestStatus} dark={theme.dark} />}
    </button>
  );
}
