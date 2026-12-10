"use client";

import { Lock, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { FrameProvider } from "./frame-layer";

/**
 * Cadre « fenêtre de navigateur » encapsulant le site web client (mode clair).
 * Signale visuellement qu'il s'agit d'un site web (accès QR/lien), pas d'une app à installer.
 */
export function BrowserFrame({
  children,
  url = "exemple.fr",
  className,
  fullBleed = false,
  inlineOnMobile = false,
}: {
  children: React.ReactNode;
  url?: string;
  className?: string;
  fullBleed?: boolean;
  /** avec fullBleed : sous lg, dans le flux de la page au lieu d'une zone de défilement */
  inlineOnMobile?: boolean;
}) {
  if (fullBleed) {
    const body = (
      <div className={cn("relative flex w-full flex-col bg-surface text-navy-900", inlineOnMobile ? "min-h-[75svh] overflow-clip lg:h-full lg:min-h-0 lg:overflow-hidden" : "h-full overflow-hidden", className)}>
        <BrowserBar url={url} />
        <div className={cn("relative", inlineOnMobile ? "grid flex-1 grid-cols-[minmax(0,1fr)] lg:block lg:overflow-y-auto lg:overscroll-contain" : "flex-1 overflow-y-auto overscroll-contain")}>{children}</div>
      </div>
    );
    return inlineOnMobile ? <FrameProvider value>{body}</FrameProvider> : body;
  }

  // Sous lg : le site s'affiche dans le flux de la page (pas de zone de défilement imbriquée,
  // voir frame-layer.tsx) ; à partir de lg : fenêtre à hauteur fixe qui défile.
  return (
    <FrameProvider value>
      <div
        className={cn(
          "relative mx-auto w-full max-w-[440px] overflow-clip rounded-2xl border border-white/10 bg-navy-900 shadow-xl shadow-black/40 lg:max-w-[400px] lg:shadow-2xl lg:shadow-black/50",
          className,
        )}
      >
        <BrowserBar url={url} />
        <div className="relative grid min-h-[75svh] grid-cols-[minmax(0,1fr)] bg-surface text-navy-900 lg:flex lg:h-[660px] lg:max-h-[74vh] lg:min-h-0 lg:flex-col lg:overflow-y-auto lg:overscroll-contain">
          {children}
        </div>
      </div>
    </FrameProvider>
  );
}

function BrowserBar({ url }: { url: string }) {
  return (
    <div className="flex items-center gap-2 border-b border-black/20 bg-navy-800 px-3 py-2">
      <div className="flex gap-1.5">
        <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
        <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
        <span className="h-3 w-3 rounded-full bg-[#28c840]" />
      </div>
      <div className="ml-1 flex flex-1 items-center gap-1.5 rounded-lg bg-navy-950/70 px-2.5 py-1 text-xs text-white/70">
        <Lock className="h-3 w-3 text-lime" />
        <span className="truncate">{url}</span>
      </div>
      <RotateCw className="h-3.5 w-3.5 text-white/40" />
    </div>
  );
}
