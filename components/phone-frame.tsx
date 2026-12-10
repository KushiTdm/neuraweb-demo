"use client";

import { Signal, Wifi, BatteryFull } from "lucide-react";
import { cn } from "@/lib/utils";
import { FrameProvider } from "./frame-layer";

/**
 * Cadre smartphone responsive (dynamic-island + barre d'état mockée) encapsulant
 * l'app mobile en mode clair. Sur petit viewport, le parent peut le passer en plein écran.
 */
export function PhoneFrame({
  children,
  className,
  fullBleed = false,
}: {
  children: React.ReactNode;
  className?: string;
  /** true = remplit son conteneur (mode plein écran mobile), sinon device flottant */
  fullBleed?: boolean;
}) {
  if (fullBleed) {
    return (
      <div className={cn("relative flex h-full w-full flex-col overflow-hidden bg-surface text-navy-900", className)}>
        <StatusBar />
        <div className="relative flex-1 overflow-y-auto overscroll-contain">{children}</div>
      </div>
    );
  }

  // Sous lg (vrai téléphone) : l'app s'affiche dans le flux de la page, sans faux appareil ni
  // zone de défilement imbriquée (voir frame-layer.tsx). À partir de lg : appareil flottant.
  return (
    <FrameProvider value>
      <div
        className={cn(
          "relative mx-auto w-full max-w-[440px] overflow-clip rounded-3xl border border-white/10 bg-surface shadow-xl shadow-black/40",
          "lg:w-[332px] lg:max-w-full lg:shrink-0 lg:overflow-visible lg:rounded-[2.75rem] lg:bg-navy-950 lg:p-2.5 lg:shadow-2xl lg:shadow-black/50",
          className,
        )}
      >
        {/* boutons latéraux */}
        <span className="absolute -left-0.5 top-28 hidden h-12 w-0.5 rounded-full bg-white/15 lg:block" />
        <span className="absolute -left-0.5 top-44 hidden h-16 w-0.5 rounded-full bg-white/15 lg:block" />
        <span className="absolute -right-0.5 top-36 hidden h-20 w-0.5 rounded-full bg-white/15 lg:block" />

        <div className="relative grid min-h-[75svh] grid-cols-[minmax(0,1fr)] bg-surface text-navy-900 lg:flex lg:h-[700px] lg:max-h-[78vh] lg:min-h-0 lg:flex-col lg:overflow-hidden lg:rounded-[2.25rem]">
          {/* dynamic island */}
          <div className="pointer-events-none absolute left-1/2 top-2 z-30 hidden h-7 w-28 -translate-x-1/2 rounded-full bg-navy-950 lg:block" />
          <StatusBar className="hidden lg:flex" />
          <div className="relative grid grid-cols-[minmax(0,1fr)] lg:block lg:flex-1 lg:overflow-y-auto lg:overscroll-contain">{children}</div>
        </div>
      </div>
    </FrameProvider>
  );
}

function StatusBar({ className }: { className?: string }) {
  return (
    <div className={cn("relative z-20 flex h-10 shrink-0 items-center justify-between bg-surface px-6 pt-1 text-[11px] font-semibold text-navy-900", className)}>
      <span className="tabular-nums">9:41</span>
      <div className="flex items-center gap-1.5">
        <Signal className="h-3.5 w-3.5" />
        <Wifi className="h-3.5 w-3.5" />
        <BatteryFull className="h-4 w-4" />
      </div>
    </div>
  );
}
