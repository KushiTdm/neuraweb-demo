"use client";

import { createContext, useCallback, useContext, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

/**
 * Surfaces simulées (téléphone, navigateur) sur mobile.
 *
 * Sur un vrai téléphone, un faux téléphone avec sa propre zone de défilement piégeait le doigt :
 * le cadre occupait l'écran et la page ne défilait plus. Sous `lg`, les cadres sont donc « dans le
 * flux » : aucun conteneur de défilement (cadre en `overflow: clip`, jamais `hidden`, qui créerait
 * un scroller invisible et casserait `position: sticky`), c'est la page qui défile.
 *
 * Conséquence : un calque `absolute inset-0` (feuille du bas, notification) se placerait en haut
 * d'un cadre très long. `FrameLayer` le rend alors dans un calque fixe à l'échelle de l'écran.
 */
const FrameCtx = createContext(false);
export const FrameProvider = FrameCtx.Provider;

const MOBILE = "(max-width: 1023.98px)";
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(MOBILE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

/** true quand le cadre courant est affiché dans le flux de la page (mobile). */
export function useInlineFrame() {
  const inFrame = useContext(FrameCtx);
  const mobile = useSyncExternalStore(subscribe, () => window.matchMedia(MOBILE).matches, () => false);
  return inFrame && mobile;
}

/** Calque de la surface simulée : en place sur ordinateur, fixe à l'écran sur mobile. */
export function FrameLayer({ children }: { children: React.ReactNode }) {
  const inline = useInlineFrame();
  const anchor = useRef<HTMLSpanElement>(null);
  // Les thèmes des démos passent par des variables CSS posées sur un ancêtre : on les recopie.
  const copyVars = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    let host = anchor.current?.parentElement ?? null;
    while (host && host !== document.body) {
      for (const p of Array.from(host.style)) {
        if (p.startsWith("--") && !el.style.getPropertyValue(p)) el.style.setProperty(p, host.style.getPropertyValue(p));
      }
      host = host.parentElement;
    }
  }, []);
  if (!inline) return <>{children}</>;
  return (
    <>
      <span ref={anchor} hidden />
      {createPortal(
        <div ref={copyVars} className="frame-layer pointer-events-none fixed inset-0 z-[75] text-navy-900">
          {children}
        </div>,
        document.body,
      )}
    </>
  );
}
