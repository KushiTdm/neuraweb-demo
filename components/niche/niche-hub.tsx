"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
// `m` : fonctions d’animation fournies par LazyMotion (components/motion-provider.tsx).
import { AnimatePresence, m as motion } from "motion/react";
import { ArrowLeft, ArrowRight, Clapperboard, Lightbulb, Play, RotateCcw, Square, X } from "lucide-react";
import { Logo } from "@/components/brand";
import { BookingCta } from "@/components/booking-cta";
import { SplitView } from "@/components/split-view";
import { VerticalSwitcher } from "@/components/vertical-switcher";
import { NICHES, type NicheId } from "@/lib/niche/configs";
import { useNicheStore } from "@/lib/niche/store";
import { track } from "@/lib/tracking";
import { cn } from "@/lib/utils";
import { NicheClientApp } from "./client-app";
import { BeauteAdmin } from "./admin-beaute";
import { SanteAdmin } from "./admin-sante";
import { SportAdmin } from "./admin-sport";
import { TourismeAdmin } from "./admin-tourisme";
import { CommerceAdmin } from "./admin-commerce";
import { ArtisanAdmin } from "./admin-artisan";

const ADMIN: Record<NicheId, () => React.ReactNode> = {
  beaute: BeauteAdmin,
  sante: SanteAdmin,
  sport: SportAdmin,
  tourisme: TourismeAdmin,
  commerce: CommerceAdmin,
  artisan: ArtisanAdmin,
};

/** Étapes (1 à 8) où la séquence se joue côté gestion : sur mobile, on bascule d'onglet tout seul. */
const ADMIN_STEPS = new Set([6, 7]);

/** Démo connectée d'un métier : téléphone du client + écran de gestion, séquence de test jouée sur les deux. */
export function NicheHub({ niche }: { niche: NicheId }) {
  const c = NICHES[niche];
  const Admin = ADMIN[niche];
  const seq = useNicheStore((s) => s.seq[niche]);
  const run = useNicheStore((s) => s.runSequence);
  const stop = useNicheStore((s) => s.stopSequence);
  const reset = useNicheStore((s) => s.reset);
  const [userTab, setUserTab] = useState<"admin" | "client">("client");
  // Pendant la séquence, l'onglet suit l'action ; sinon, celui choisi par le visiteur
  const tab = seq.running && seq.step > 0 ? (ADMIN_STEPS.has(seq.step) ? "admin" : "client") : userTab;

  useEffect(() => {
    track("demo_open", c.demoId);
    return () => stop(niche);
  }, [c.demoId, niche, stop]);

  return (
    <div className="min-h-screen">
      <SequenceCaption niche={niche} />
      <header className="sticky top-9 z-40 border-b border-white/8 bg-navy-950/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2.5 sm:gap-3">
          <Link href="/" aria-label="Retour à l'accueil des démos" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/5 text-white/70 transition hover:text-white">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="hidden md:block">
            <Logo withTag={false} />
          </div>
          <VerticalSwitcher current={niche} />
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => (seq.running ? stop(niche) : run(niche))}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition active:scale-[0.98]",
                seq.running ? "bg-coral text-white" : "bg-sky-300 text-navy-950 shadow-lg shadow-black/20 hover:bg-sky-200",
              )}
            >
              {seq.running ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span className="hidden sm:inline">{seq.running ? "Arrêter" : "Lancer la séquence test"}</span>
              <span className="sm:hidden">{seq.running ? "Stop" : "Séquence"}</span>
            </button>
            <BookingCta />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-5">
        <div className="mb-4 flex flex-wrap items-start gap-x-6 gap-y-2">
          <p className="text-sm text-white/55">
            <span className="font-medium text-white">{c.brand}</span> · {c.baseline}
          </p>
          <p className="flex items-start gap-2 text-sm text-sky-200/90">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />
            {c.suggestion}
          </p>
          <button onClick={() => reset(niche)} className="ml-auto inline-flex items-center gap-1.5 text-xs text-white/45 transition hover:text-white">
            <RotateCcw className="h-3.5 w-3.5" /> Remettre à zéro
          </button>
        </div>
        <SplitView
          admin={<Admin />}
          client={<NicheClientApp niche={niche} />}
          surface="phone"
          clientLabel={`Site ${c.url} sur téléphone`}
          mobileTab={tab}
          onMobileTabChange={setUserTab}
          mobileClientLabel="Site client"
        />
      </main>
      <HandoffToast niche={niche} onShowAdmin={() => setUserTab("admin")} />
    </div>
  );
}

function SequenceCaption({ niche }: { niche: NicheId }) {
  const seq = useNicheStore((s) => s.seq[niche]);
  const show = seq.running && seq.caption !== "";
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="cap"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="pointer-events-none fixed left-1/2 top-24 z-[55] w-[min(92vw,38rem)] -translate-x-1/2"
          aria-live="polite"
        >
          <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-navy-900/95 px-4 py-3 shadow-2xl backdrop-blur">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-300 text-navy-950">
              <Clapperboard className="h-4 w-4" />
            </span>
            <p className="text-sm font-medium text-white">{seq.caption}</p>
            {seq.step > 0 && <span className="ml-auto shrink-0 font-mono text-xs text-white/45">{seq.step}/8</span>}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Après une action du visiteur sur le téléphone : la demande est arrivée côté gestion. */
function HandoffToast({ niche, onShowAdmin }: { niche: NicheId; onShowAdmin: () => void }) {
  const handoff = useNicheStore((s) => (s.handoff?.niche === niche ? s.handoff : null));
  const dismiss = useNicheStore((s) => s.dismissHandoff);
  const c = NICHES[niche];
  const show = () => {
    onShowAdmin();
    dismiss();
    document.querySelector('[data-tour="niche-admin"]')?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  return (
    <AnimatePresence>
      {handoff && (
        <motion.div
          key={handoff.requestId}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          className="fixed inset-x-0 bottom-5 z-[75] flex justify-center px-4"
          role="status"
        >
          <div className="flex max-w-md items-center gap-3 rounded-2xl border border-sky-300/30 bg-navy-900/95 py-2.5 pl-4 pr-2 shadow-2xl backdrop-blur">
            <p className="text-sm text-white/90">
              Votre {c.noun} vient d&apos;arriver dans l&apos;outil de gestion.
            </p>
            <button onClick={show} className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-sky-300 px-3 py-1.5 text-xs font-semibold text-navy-950">
              Voir côté gestion <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button onClick={dismiss} aria-label="Fermer" className="rounded-full p-1 text-white/50 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
