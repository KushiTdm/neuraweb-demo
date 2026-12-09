"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

export interface TourStep {
  /** valeur de l'attribut data-tour de l'élément à mettre en avant (absent = carte centrée) */
  target?: string;
  title: string;
  body: string;
  /** prépare l'écran (ouvrir le bon module, la bonne rubrique…) avant d'afficher l'étape */
  before?: () => void;
}

/** Premier élément visible portant data-tour=<target> (le même écran peut exister en desktop et en mobile). */
function findTarget(target: string): HTMLElement | null {
  const list = document.querySelectorAll<HTMLElement>(`[data-tour="${CSS.escape(target)}"]`);
  for (const el of list) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

/**
 * Visite guidée légère : met en lumière un élément (spot + halo), explique, et
 * prépare l'écran à chaque étape. Ne bloque pas la page (on peut cliquer à côté).
 * Échap ferme, ← / → naviguent.
 */
export function GuidedTour({ steps, open, onClose, label = "Visite guidée" }: { steps: TourStep[]; open: boolean; onClose: () => void; label?: string }) {
  const mounted = useMounted();
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const lastRef = useRef<DOMRect | null>(null);
  const step = steps[Math.min(i, steps.length - 1)];

  // Préparation de l'écran puis recherche de la cible (laisse React rendre l'écran demandé)
  useEffect(() => {
    if (!open || !step) return;
    step.before?.();
    let raf = 0;
    let tries = 0;
    let scrolled = false;
    const tick = () => {
      const el = step.target ? findTarget(step.target) : null;
      if (el && !scrolled) {
        el.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
        scrolled = true;
      }
      const r = el ? el.getBoundingClientRect() : null;
      const last = lastRef.current;
      // On ne re-rend que si la cible a bougé (défilement, redimensionnement)
      if (!r !== !last || (r && last && (Math.abs(r.top - last.top) > 0.5 || Math.abs(r.left - last.left) > 0.5 || Math.abs(r.width - last.width) > 0.5 || Math.abs(r.height - last.height) > 0.5))) {
        lastRef.current = r;
        setRect(r);
      }
      tries += 1;
      raf = requestAnimationFrame(tick);
    };
    const start = setTimeout(() => {
      raf = requestAnimationFrame(tick);
    }, 120);
    return () => {
      clearTimeout(start);
      cancelAnimationFrame(raf);
      void tries;
    };
  }, [open, step]);

  // Fermeture : on remet la visite au début pour la prochaine ouverture
  const close = useCallback(() => {
    setI(0);
    setRect(null);
    lastRef.current = null;
    onClose();
  }, [onClose]);
  const next = useCallback(() => (i < steps.length - 1 ? setI(i + 1) : close()), [i, steps.length, close]);
  const prev = useCallback(() => setI((x) => Math.max(0, x - 1)), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, next, prev, close]);

  // Focus sur la carte à chaque étape (lecteurs d'écran)
  useLayoutEffect(() => {
    if (open) cardRef.current?.focus({ preventScroll: true });
  }, [open, i]);

  if (!open || !mounted || !step) return null;

  const pad = 8;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cardW = Math.min(340, vw - 24);
  let cardStyle: React.CSSProperties;
  if (rect) {
    const below = rect.bottom + 14 + 200 < vh;
    const top = below ? rect.bottom + 14 : Math.max(12, rect.top - 14 - 200);
    const left = Math.min(Math.max(12, rect.left + rect.width / 2 - cardW / 2), vw - cardW - 12);
    cardStyle = { top, left, width: cardW };
  } else {
    cardStyle = { top: vh / 2 - 100, left: vw / 2 - cardW / 2, width: cardW };
  }

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[80]" aria-live="polite">
      {rect ? (
        <div
          className="absolute rounded-2xl ring-2 ring-[#c5f277] transition-all duration-300"
          style={{
            top: rect.top - pad,
            left: rect.left - pad,
            width: rect.width + pad * 2,
            height: rect.height + pad * 2,
            boxShadow: "0 0 0 9999px rgba(8, 6, 30, 0.55)",
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-[rgba(8,6,30,0.55)]" />
      )}
      <div
        ref={cardRef}
        tabIndex={-1}
        role="dialog"
        aria-label={`${label} — étape ${i + 1} sur ${steps.length}`}
        className="pointer-events-auto absolute rounded-2xl border border-white/15 bg-[#140e4f] p-4 text-white shadow-2xl outline-none"
        style={cardStyle}
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#c5f277]">
            {label} · {i + 1}/{steps.length}
          </p>
          <button onClick={close} aria-label="Fermer la visite" className="-m-1 rounded-full p-1 text-white/60 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-1.5 font-display text-base font-semibold leading-snug">{step.title}</p>
        <p className="mt-1 text-sm leading-relaxed text-white/75">{step.body}</p>
        <div className="mt-3 flex items-center gap-2">
          <div className="flex gap-1" aria-hidden>
            {steps.map((_, k) => (
              <span key={k} className={cn("h-1.5 rounded-full transition-all", k === i ? "w-4 bg-[#c5f277]" : "w-1.5 bg-white/25")} />
            ))}
          </div>
          <div className="ml-auto flex gap-1.5">
            {i > 0 && (
              <button onClick={prev} className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-white/15 px-3 text-xs font-medium text-white/80 hover:text-white">
                <ArrowLeft className="h-3.5 w-3.5" /> Précédent
              </button>
            )}
            <button onClick={next} className="inline-flex min-h-9 items-center gap-1 rounded-xl bg-[#ebebdf] px-3 text-xs font-semibold text-[#0e0a38] hover:bg-white">
              {i < steps.length - 1 ? (
                <>
                  Suivant <ArrowRight className="h-3.5 w-3.5" />
                </>
              ) : (
                "Terminer"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
