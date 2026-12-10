"use client";

import { useState } from "react";
import { Maximize2, Minimize2, Monitor, Smartphone, Globe } from "lucide-react";
import { PhoneFrame } from "./phone-frame";
import { BrowserFrame } from "./browser-frame";
import { cn } from "@/lib/utils";

export interface ClientOption {
  key: string;
  label: string;
  surface: "phone" | "browser";
  url?: string;
  node: React.ReactNode;
  /** petite mention à côté du libellé (ex. « option ») */
  badge?: string;
}

/**
 * Pattern « Split View » : back-office web + surface usager (app mobile OU site web)
 * côte à côte sur desktop, en onglets sur mobile/tablette. Chaque vue peut s'ouvrir seule.
 * Avec `clientOptions`, la colonne usager bascule entre plusieurs surfaces (ex. site + app).
 */
export function SplitView({
  admin,
  client: clientProp,
  surface: surfaceProp = "phone",
  url: urlProp,
  clientLabel: clientLabelProp,
  clientOptions,
  activeClient,
  onClientChange,
  mobileTab,
  onMobileTabChange,
  mobileClientLabel,
}: {
  admin: React.ReactNode;
  client?: React.ReactNode;
  surface?: "phone" | "browser";
  url?: string;
  clientLabel?: string;
  clientOptions?: ClientOption[];
  activeClient?: string;
  onClientChange?: (key: string) => void;
  /** onglet affiché sur mobile, si le parent veut le piloter (visite guidée) */
  mobileTab?: "admin" | "client";
  onMobileTabChange?: (t: "admin" | "client") => void;
  /** libellé de l'onglet usager sur mobile (sinon déduit de la surface) */
  mobileClientLabel?: string;
}) {
  const opt = clientOptions?.find((o) => o.key === activeClient) ?? clientOptions?.[0];
  const client = opt ? opt.node : clientProp;
  const surface = opt ? opt.surface : surfaceProp;
  const url = opt ? opt.url : urlProp;
  const clientLabel = opt ? opt.label : clientLabelProp ?? (surface === "phone" ? "Application mobile" : "Site web client");
  const [tabState, setTabState] = useState<"admin" | "client">("client");
  const tab = mobileTab ?? tabState;
  const setTab = (t: "admin" | "client") => {
    setTabState(t);
    onMobileTabChange?.(t);
  };
  const [full, setFull] = useState<null | "admin" | "client">(null);
  const ClientIcon = surface === "phone" ? Smartphone : Globe;
  const switcher =
    clientOptions && clientOptions.length > 1 ? (
      <div role="tablist" aria-label="Surface usager" className="inline-flex rounded-full border border-white/10 bg-white/5 p-0.5 text-[11px]" data-tour="client-switch">
        {clientOptions.map((o) => {
          const on = o.key === opt?.key;
          const Icon = o.surface === "phone" ? Smartphone : Globe;
          return (
            <button
              key={o.key}
              role="tab"
              aria-selected={on}
              onClick={() => onClientChange?.(o.key)}
              className={cn("inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 font-medium transition", on ? "bg-sky-300 text-navy-950" : "text-white/60 hover:text-white")}
            >
              <Icon className="h-3.5 w-3.5" />
              {o.label}
              {o.badge && <span className={cn("rounded-full px-1.5 text-[9px] uppercase", on ? "bg-navy-950/10" : "bg-white/10")}>{o.badge}</span>}
            </button>
          );
        })}
      </div>
    ) : null;

  const renderClient = (fullBleed?: boolean) =>
    surface === "phone" ? (
      <PhoneFrame fullBleed={fullBleed}>{client}</PhoneFrame>
    ) : (
      <BrowserFrame url={url} fullBleed={fullBleed}>
        {client}
      </BrowserFrame>
    );

  return (
    <>
      {/* ── Desktop : côte à côte ─────────────────────────────────────── */}
      <div className={cn("hidden lg:grid lg:items-start lg:gap-6", surface === "phone" ? "lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px]" : "lg:grid-cols-[minmax(0,1fr)_400px] xl:grid-cols-[minmax(0,1fr)_440px]")}>
        <section aria-label="Back-office web" className="relative min-w-0">
          <PanelChrome icon={<Monitor className="h-3.5 w-3.5 text-sky-400" />} label="Back-office web" onExpand={() => setFull("admin")} />
          {admin}
        </section>
        <aside aria-label={clientLabel} className="sticky top-20" data-tour="client-panel">
          <div className="mb-2 flex flex-wrap items-center justify-center gap-2">
            {switcher ?? <PanelChrome icon={<ClientIcon className="h-3.5 w-3.5 text-sky-400" />} label={clientLabel} onExpand={() => setFull("client")} inline />}
            {switcher && (
              <button onClick={() => setFull("client")} aria-label={`Ouvrir ${clientLabel} en plein écran`} className="rounded-full border border-white/10 bg-white/5 p-1.5 text-white/50 transition hover:text-white">
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          {renderClient()}
        </aside>
      </div>

      {/* ── Mobile / tablette : onglets ───────────────────────────────── */}
      <div className="lg:hidden">
        <div className="mb-4 flex rounded-xl border border-white/10 bg-white/5 p-1 text-sm">
          <TabButton active={tab === "admin"} onClick={() => setTab("admin")} icon={<Monitor className="h-4 w-4" />}>
            Back-office
          </TabButton>
          <TabButton active={tab === "client"} onClick={() => setTab("client")} icon={<ClientIcon className="h-4 w-4" />}>
            {mobileClientLabel ?? (clientOptions ? "Côté habitant" : surface === "phone" ? "App mobile" : "Site client")}
          </TabButton>
        </div>

        {tab === "admin" ? (
          <section aria-label="Back-office web">
            <button onClick={() => setFull("admin")} className="mb-1 inline-flex min-h-[44px] items-center gap-1.5 text-xs text-sky-300">
              <Maximize2 className="h-3.5 w-3.5" /> Voir en plein écran
            </button>
            {admin}
          </section>
        ) : (
          <section aria-label={clientLabel} className="flex flex-col items-center pb-20">
            {switcher && <div className="mb-1">{switcher}</div>}
            <button onClick={() => setFull("client")} className="mb-1 inline-flex min-h-[44px] items-center gap-1.5 text-xs text-sky-300">
              <Maximize2 className="h-3.5 w-3.5" /> Plein écran
            </button>
            {renderClient()}
          </section>
        )}
      </div>

      {/* ── Overlay plein écran ───────────────────────────────────────── */}
      {full && (
        <FullscreenOverlay onClose={() => setFull(null)} label={full === "admin" ? "Back-office web" : clientLabel}>
          {full === "admin" ? (
            <div className="mx-auto max-w-5xl p-4 sm:p-6">{admin}</div>
          ) : surface === "phone" ? (
            <div className="flex h-full items-center justify-center p-4">
              <div className="h-full max-h-[820px] w-full max-w-[420px] overflow-hidden rounded-[2rem] border border-white/10 shadow-2xl">
                <PhoneFrame fullBleed className="h-full">
                  {client}
                </PhoneFrame>
              </div>
            </div>
          ) : (
            <div className="flex h-full items-center justify-center p-4">
              <div className="flex h-full max-h-[860px] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
                <BrowserFrame fullBleed url={url} className="h-full">
                  {client}
                </BrowserFrame>
              </div>
            </div>
          )}
        </FullscreenOverlay>
      )}
    </>
  );
}

function PanelChrome({ icon, label, onExpand, inline }: { icon: React.ReactNode; label: string; onExpand: () => void; inline?: boolean }) {
  return (
    <div className={cn("mb-3 flex items-center gap-2", inline && "mb-0")}>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-white/60">
        {icon}
        {label}
      </span>
      <button onClick={onExpand} aria-label={`Ouvrir ${label} en plein écran`} className="rounded-full border border-white/10 bg-white/5 p-1.5 text-white/50 transition hover:text-white">
        <Maximize2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function TabButton({ active, onClick, icon, children }: { active: boolean; onClick: () => void; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 font-medium transition",
        active ? "bg-sky-300 text-navy-950" : "text-white/60 hover:text-white",
      )}
    >
      {icon}
      {children}
    </button>
  );
}

function FullscreenOverlay({ children, onClose, label }: { children: React.ReactNode; onClose: () => void; label: string }) {
  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-navy-950/95 backdrop-blur-sm">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
        <span className="text-sm font-medium text-white/70">{label} — plein écran</span>
        <button onClick={onClose} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-xs text-white/80 hover:text-white">
          <Minimize2 className="h-3.5 w-3.5" /> Fermer
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </div>
  );
}
