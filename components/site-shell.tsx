"use client";

import { type LucideIcon } from "lucide-react";
import { VERTICALS } from "@/lib/verticals";
import type { VerticalId } from "@/lib/types";
import { NotificationBell, LiveToast } from "./notifications";
import { cn } from "@/lib/utils";
import { VerticalIcon } from "@/components/brand/icons";

export interface SiteTab {
  key: string;
  label: string;
  icon: LucideIcon;
}

const HEADER_GRADIENT: Record<VerticalId, string> = {
  collectivite: "bg-indigo-600",
  restaurant: "bg-amber-500",
  hotel: "bg-teal-600",
};
const ACCENT_TEXT: Record<VerticalId, string> = {
  collectivite: "text-indigo-700",
  restaurant: "text-amber-700",
  hotel: "text-teal-700",
};
const ACCENT_PILL: Record<VerticalId, string> = {
  collectivite: "bg-indigo-600 text-white",
  restaurant: "bg-amber-500 text-white",
  hotel: "bg-teal-600 text-white",
};

/**
 * Coque de site web client (claire) à placer dans <BrowserFrame>. Navigation en haut
 * (comme un vrai site), pas d'onglets façon app — on ne télécharge rien.
 */
export function SiteShell({
  vertical,
  tabs,
  active,
  onSelect,
  children,
}: {
  vertical: VerticalId;
  tabs: SiteTab[];
  active: string;
  onSelect: (key: string) => void;
  children: React.ReactNode;
}) {
  const v = VERTICALS[vertical];
  return (
    <div className="relative flex min-h-full flex-col bg-surface text-navy-900">
      <LiveToast vertical={vertical} audience="app" theme="light" />

      <header className="relative top-0 z-20 border-b lg:sticky border-navy-900/8 bg-white/95 backdrop-blur">
        <div className={cn("flex items-center gap-2 px-4 py-2.5 text-white", HEADER_GRADIENT[vertical])}>
          <VerticalIcon id={vertical} className="h-6 w-6" />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold leading-tight">{v.appName}</p>
            <p className="truncate text-[10px] text-white/85">{v.clientUrl}</p>
          </div>
          <div className="ml-auto">
            <NotificationBell vertical={vertical} audience="app" theme="light" />
          </div>
        </div>
      </header>

      <nav
        aria-label="Rubriques du site"
        className="grid gap-1 border-b border-navy-900/8 bg-white px-2 py-1.5"
        style={{ gridTemplateColumns: `repeat(${Math.min(tabs.length, 5)}, minmax(0, 1fr))` }}
      >
        {tabs.map((t) => {
          const on = active === t.key;
          return (
            <button
              key={t.key}
              onClick={() => onSelect(t.key)}
              aria-current={on ? "page" : undefined}
              className={cn(
                "flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg px-1 py-1.5 text-center text-[11px] font-medium leading-tight transition",
                on ? ACCENT_PILL[vertical] : cn("hover:bg-navy-900/5", ACCENT_TEXT[vertical]),
              )}
            >
              <t.icon className="h-4 w-4 shrink-0" />
              {t.label}
            </button>
          );
        })}
      </nav>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-navy-900/8 bg-white px-4 py-2.5 text-center text-[10px] text-navy-400">
        Site web de démonstration · propulsé par NeuraWeb · données fictives
      </footer>
    </div>
  );
}
