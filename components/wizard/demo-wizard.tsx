"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Briefcase,
  CalendarCheck,
  Check,
  Copy,
  Dumbbell,
  ExternalLink,
  KeyRound,
  Layers,
  Lock,
  Landmark,
  Loader2,
  MessageSquareText,
  Pencil,
  Plane,
  RotateCcw,
  Scissors,
  ShieldCheck,
  ShoppingBag,
  Compass,
  Stethoscope,
  UtensilsCrossed,
} from "lucide-react";
import {
  ALL_DEMOS,
  KIT_LIVE,
  NEED_MODULES,
  NEED_OFFER,
  NEEDS,
  SECTOR_SKIN,
  SECTORS,
  TIER_LABEL,
  kitUrl,
  demoHref,
  needHint,
  otherVariants,
  portfolioFor,
  isPortfolio,
  recommendDemos,
  recommendOffers,
  sectorDef,
  uncoveredNeeds,
  type DemoDef,
  type NeedId,
  type SectorId,
} from "@/lib/catalog";
import { useWizardStore, type PickedCommune } from "@/lib/wizard-store";
import { prepareChallenge, securePost } from "@/lib/secure-fetch";
import { createTrial, trialErrorText, TrialError, useTrialStore, type Trial } from "@/lib/instances";
import { openContact, toast } from "@/lib/ui-store";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";
import { CommunePicker } from "./commune-picker";
import { bookingUrl, track } from "@/lib/tracking";

const SECTOR_ICON: Record<SectorId, typeof Landmark> = {
  collectivite: Landmark,
  restaurant: UtensilsCrossed,
  hotel: BedDouble,
  tourisme: Plane,
  beaute: Scissors,
  sante: Stethoscope,
  sport: Dumbbell,
  commerce: ShoppingBag,
  autre: Briefcase,
};

export { bookingUrl };

export function DemoWizard() {
  const mounted = useMounted();
  const step = useWizardStore((s) => s.step);
  const sector = useWizardStore((s) => s.sector);
  const needs = useWizardStore((s) => s.needs);
  const setStep = useWizardStore((s) => s.setStep);
  const setSector = useWizardStore((s) => s.setSector);
  const toggleNeed = useWizardStore((s) => s.toggleNeed);
  const restart = useWizardStore((s) => s.restart);
  const topRef = useRef<HTMLDivElement>(null);

  const go = (s: 0 | 1 | 2) => {
    setStep(s);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  // Avant hydratation, l'étape 1 s'affiche (rendu serveur identique)
  const current = mounted ? step : 0;
  const def = sectorDef(sector);

  return (
    <section id="guide" aria-labelledby="guide-titre" className="relative z-10 mx-auto max-w-5xl scroll-mt-20 px-5 pb-14">
      <div ref={topRef} className="scroll-mt-24 rounded-3xl border border-white/10 bg-navy-900/70 p-5 shadow-2xl shadow-black/30 backdrop-blur sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-lime">
              <Compass className="h-3.5 w-3.5" /> Trouvez votre démo en 30 secondes
            </p>
            <h2 id="guide-titre" className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
              {current === 0 ? "Vous êtes…" : current === 1 ? "Vous souhaitez…" : "Nos démos pour vous"}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <ol className="flex items-center gap-1.5" aria-label={`Étape ${current + 1} sur 3`}>
              {[0, 1, 2].map((i) => (
                <li key={i} className={cn("h-1.5 rounded-full transition-all", i === current ? "w-6 bg-lime" : i < current ? "w-3 bg-lime/50" : "w-3 bg-white/15")} />
              ))}
            </ol>
            {current < 2 && (
              <a href="#secteurs" className="text-xs font-medium text-white/55 underline-offset-4 hover:text-white hover:underline">
                Passer : voir toutes les démos
              </a>
            )}
          </div>
        </div>

        {current === 0 && (
          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {SECTORS.map((s) => {
              const Icon = SECTOR_ICON[s.id];
              const on = sector === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    prepareChallenge("profile");
                    setSector(s.id);
                    go(1);
                  }}
                  aria-pressed={on}
                  className={cn(
                    "group flex min-h-[76px] items-center gap-3 rounded-2xl border p-3 text-left transition",
                    on ? "border-lime/50 bg-lime/10" : "border-white/10 bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.07]",
                  )}
                >
                  <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", on ? "bg-lime/20 text-lime" : "bg-white/8 text-sky-300")}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-white [overflow-wrap:anywhere] hyphens-auto">{s.label}</span>
                    <span className="block text-xs leading-snug text-white/50 [overflow-wrap:anywhere] hyphens-auto">{s.hint}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {current === 1 && def && (
          <div className="mt-6">
            <p className="mb-3 text-sm text-white/60">
              {def.label} · plusieurs choix possibles
            </p>
            <div className="flex flex-wrap gap-2">
              {def.needs.map((n) => {
                const on = needs.includes(n);
                return (
                  <button
                    key={n}
                    onClick={() => toggleNeed(n)}
                    aria-pressed={on}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-left text-sm transition",
                      on ? "border-lime/60 bg-lime/15 text-white" : "border-white/12 bg-white/[0.04] text-white/75 hover:border-white/30 hover:text-white",
                    )}
                  >
                    <span className={cn("flex h-4 w-4 shrink-0 items-center justify-center rounded-full border", on ? "border-lime bg-lime text-navy-950" : "border-white/30")}>
                      {on && <Check className="h-3 w-3" strokeWidth={3} />}
                    </span>
                    <span>
                      {NEEDS[n].label}
                      <span className="hidden text-white/45 sm:inline"> · {needHint(def.id, n)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <button onClick={() => go(0)} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm text-white/65 hover:text-white">
                <ArrowLeft className="h-4 w-4" /> Retour
              </button>
              <button
                onClick={() => go(2)}
                disabled={needs.length === 0}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-sky-300 px-6 text-sm font-semibold text-navy-950 shadow-lg shadow-black/20 transition enabled:hover:bg-sky-200 disabled:opacity-40"
              >
                Voir mes démos <ArrowRight className="h-4 w-4" />
              </button>
              <button onClick={() => go(2)} className="inline-flex min-h-11 items-center rounded-full px-4 text-sm text-white/55 hover:text-white">
                Je ne sais pas encore
              </button>
            </div>
          </div>
        )}

        {current === 2 && def && <Results sector={def.id} needs={needs} onEdit={() => go(1)} onRestart={() => { restart(); go(0); }} />}
      </div>
    </section>
  );
}

/* ── Résultats ──────────────────────────────────────────────────────────── */
function Results({ sector, needs, onEdit, onRestart }: { sector: SectorId; needs: NeedId[]; onEdit: () => void; onRestart: () => void }) {
  const ref = useWizardStore((s) => s.ref);
  const commune = useWizardStore((s) => s.commune);
  const setCommune = useWizardStore((s) => s.setCommune);
  const setProfile = useWizardStore((s) => s.setProfile);
  const demos = useMemo(() => recommendDemos(sector, needs), [sector, needs]);
  const offers = useMemo(() => recommendOffers(sector, needs), [sector, needs]);
  const variants = useMemo(() => otherVariants(sector, demos), [sector, demos]);
  const missing = useMemo(() => uncoveredNeeds(needs, demos), [needs, demos]);
  const gallery = useMemo(() => portfolioFor(sector), [sector]);
  const skin = SECTOR_SKIN[sector];
  const kitMissing = KIT_LIVE && skin ? missing.filter((n) => NEED_MODULES[n].length > 0) : [];
  const def = sectorDef(sector)!;
  const [saving, setSaving] = useState(false);

  // Enregistrement du profil (une fois par combinaison secteur + besoins)
  useEffect(() => {
    if (ref) return;
    let alive = true;
    const t = setTimeout(async () => {
      setSaving(true);
      try {
        const c = useWizardStore.getState().commune;
        const res = await securePost<{ ref: string; token: string }>(
          "/api/wizard/profile",
          {
            sector,
            needs,
            demos: demos.map((d) => d.id),
            communeCode: c?.code,
            communeName: c?.nom,
            size: c?.population ? (c.population < 2000 ? "village" : c.population < 10000 ? "bourg" : "ville") : undefined,
            website: "", // pot de miel
          },
          "profile",
        );
        if (alive) setProfile(res.ref, res.token);
      } catch {
        /* le parcours reste utilisable sans profil enregistré */
      } finally {
        if (alive) setSaving(false);
      }
    }, 0);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [ref, sector, needs, demos, setProfile]);

  const pickCommune = (c: PickedCommune | null) => {
    setCommune(c);
    if (c) track("commune", c.code, c.nom);
  };

  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-center gap-2 text-sm text-white/60">
        <span>
          {def.label}
          {needs.length > 0 && <> · {needs.map((n) => NEEDS[n].label.toLowerCase()).join(", ")}</>}
        </span>
        <button onClick={onEdit} className="inline-flex min-h-9 items-center gap-1 rounded-full px-2 text-xs text-sky-300 hover:text-sky-200">
          <Pencil className="h-3.5 w-3.5" /> Modifier
        </button>
        <button onClick={onRestart} className="inline-flex min-h-9 items-center gap-1 rounded-full px-2 text-xs text-white/50 hover:text-white">
          <RotateCcw className="h-3.5 w-3.5" /> Recommencer
        </button>
      </div>

      {demos.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm text-white/70">
          Pas encore de démo pour ce cas précis : parlons-en directement, nous vous montrerons des exemples proches.
        </p>
      ) : (
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {demos.map((d) => (
            <li key={d.id} className={demos.length === 1 ? "md:col-span-2" : undefined}>
              <DemoCard
                demo={d}
                needs={needs}
                commune={d.id === "collectivite" ? commune : null}
                onPickCommune={pickCommune}
                wide={demos.length === 1}
              />
            </li>
          ))}
        </ul>
      )}

      {variants.length > 0 && (
        <div className="mt-6">
          <h3 className="flex items-center gap-2 font-display text-base font-semibold text-white">
            <Layers className="h-4 w-4 text-sky-300" /> Autres variantes pour votre activité
          </h3>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {variants.map((d) => (
              <li key={d.id}>
                <a
                  href={demoHref(d, needs, ref)}
                  target={d.kind === "suite" ? undefined : "_blank"}
                  rel={d.kind === "suite" ? undefined : "noopener noreferrer"}
                  onClick={() => track("demo_open", d.id)}
                  className="flex min-h-16 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3 transition hover:bg-white/[0.08]"
                >
                  <span className="relative h-12 w-20 shrink-0 overflow-hidden rounded-lg bg-navy-100">
                    <Image src={d.image} alt="" fill sizes="80px" className="object-cover" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-white">{d.name}</span>
                    <span className="block text-xs text-sky-300">{d.kind === "suite" ? "Démo connectée : site et gestion" : TIER_LABEL[d.tier]}</span>
                  </span>
                  {d.kind === "suite" ? <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-white/40" /> : <ExternalLink className="ml-auto h-4 w-4 shrink-0 text-white/40" />}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {gallery.length > 0 && (
        <Link
          href={`/realisations#${sector}`}
          className="mt-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-sm text-white/75 transition hover:bg-white/[0.07]"
        >
          <span className="flex -space-x-3">
            {gallery.slice(0, 3).map((d) => (
              <span key={d.id} className="relative h-10 w-14 overflow-hidden rounded-lg ring-2 ring-navy-950">
                <Image src={d.image} alt="" fill sizes="56px" className="object-cover" />
              </span>
            ))}
          </span>
          <span className="min-w-0">
            <span className="block font-medium text-white">Voir {gallery.length > 1 ? `nos ${gallery.length} sites` : "notre site"} de ce secteur</span>
            <span className="block text-xs text-white/50">Galerie de sites complets, à visiter comme un client</span>
          </span>
          <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-white/40" />
        </Link>
      )}

      {missing.length > 0 && demos.length > 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-white/20 p-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Lock className="h-4 w-4 text-amber-300" /> Ce que ces démos ne montrent pas encore
          </h3>
          <ul className="mt-2 space-y-1.5 text-sm text-white/70">
            {missing.map((n) => (
              <li key={n} className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-white">{NEEDS[n].label}</span>
                <span className="text-white/40">·</span>
                <a href={NEED_OFFER[n].href} className="text-xs text-sky-300 hover:text-sky-200">
                  {NEED_OFFER[n].name}
                </a>
              </li>
            ))}
          </ul>
          {skin && kitMissing.length > 0 && (
            <a
              href={kitUrl(skin, needs, ref)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("demo_open", `carte-${skin}`)}
              className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-sky-300 px-5 text-sm font-semibold text-navy-950 transition hover:bg-sky-200"
            >
              Les voir dans la démo à la carte <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>
      )}

      {offers.length > 0 && (
        <div className="mt-8">
          <h3 className="font-display text-lg font-semibold text-white">Ce que NeuraWeb peut faire pour vous</h3>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {offers.map((o) => (
              <li key={o.id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <p className="text-sm font-semibold text-white">{o.title}</p>
                <p className="mt-1 text-sm text-white/60">{o.text}</p>
                <a href={o.href} className="mt-2 inline-flex min-h-9 items-center gap-1 text-xs font-medium text-sky-300 hover:text-sky-200">
                  En savoir plus sur neuraweb.fr <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-8 rounded-3xl bg-lime/90 p-6 text-navy-950 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-7">
        <div>
          <p className="font-impact text-2xl font-black leading-tight sm:text-3xl">Un de ces services vous plaît ?</p>
          <p className="mt-1 text-sm text-navy-950/75">Prenez rendez-vous : 30 minutes pour parler de votre projet. Vos choix ci-dessus nous seront transmis.</p>
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:mt-0 sm:shrink-0">
          <a
            href={bookingUrl(ref)}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-navy-950 px-6 text-sm font-semibold text-white shadow-lg transition hover:bg-navy-900"
          >
            <CalendarCheck className="h-4 w-4" /> Prendre rendez-vous
          </a>
          <button
            onClick={() => openContact(`Assistant de choix — ${def.label}`, "wizard")}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-navy-950/25 px-5 text-sm font-medium text-navy-950 transition hover:bg-navy-950/10"
          >
            <MessageSquareText className="h-4 w-4" /> Écrire un message
          </button>
        </div>
      </div>

      <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-white/45">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          Vos réponses (secteur, besoins, démos ouvertes) sont enregistrées sans nom ni e-mail pour préparer notre échange si vous prenez rendez-vous.
          Sans rendez-vous, elles sont effacées après 90 jours.{saving ? " Enregistrement…" : ""}
        </span>
      </p>
    </div>
  );
}

/* ── Carte d'une démo ───────────────────────────────────────────────────── */
function DemoCard({
  demo,
  needs,
  commune,
  onPickCommune,
  wide = false,
}: {
  demo: DemoDef;
  needs: NeedId[];
  commune: PickedCommune | null;
  onPickCommune: (c: PickedCommune | null) => void;
  /** Seule recommandation : image et texte côte à côte sur grand écran. */
  wide?: boolean;
}) {
  const ref = useWizardStore((s) => s.ref);
  const matched = demo.shows.filter((n) => needs.includes(n));
  const internal = demo.kind === "suite";
  const href = demo.skin || demo.modules
    ? demoHref(demo, needs, ref)
    : demo.id === "collectivite" && commune
      ? `${demo.url}?commune=${commune.code}`
      : demo.url;
  const open = () => track("demo_open", demo.id);

  return (
    <article className={cn("flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]", wide && "md:flex-row")}>
      <div className={cn("relative aspect-[16/9] bg-navy-100", wide && "md:aspect-auto md:min-h-72 md:w-1/2 md:shrink-0")}>
        <Image src={demo.image} alt="" fill sizes={wide ? "(max-width: 768px) 92vw, 560px" : "(max-width: 768px) 92vw, 460px"} className="object-cover" />
        <span className="absolute left-3 top-3 rounded-full bg-navy-950/80 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
          {internal ? (demo.id === "collectivite" ? "Démo connectée : site, gestion et appli" : "Démo connectée : client et gestion") : demo.skin || demo.modules ? "Démo à la carte" : demo.template ? "Site + espace de gestion" : "Site de démonstration"}
        </span>
        <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-navy-950">{TIER_LABEL[demo.tier]}</span>
      </div>
      <div className={cn("flex flex-1 flex-col p-4", wide && "md:p-6")}>
        <h3 className="font-display text-lg font-semibold text-white">{demo.name}</h3>
        <p className="mt-1 text-sm text-white/65">{demo.summary}</p>
        {matched.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Ce que vous y verrez">
            {matched.map((n) => (
              <li key={n} className="inline-flex items-center gap-1 rounded-full bg-lime/10 px-2 py-0.5 text-[11px] text-lime">
                <Check className="h-3 w-3" /> {NEEDS[n].label}
              </li>
            ))}
          </ul>
        )}
        {demo.id === "collectivite" && (
          <div className="mt-3">
            <CommunePicker value={commune} onPick={onPickCommune} />
          </div>
        )}
        <div className="mt-auto flex flex-wrap gap-2 pt-4">
          {internal ? (
            <Link href={href} onClick={open} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-sky-300 px-5 text-sm font-semibold text-navy-950 transition hover:bg-sky-200">
              {commune ? `Voir la démo pour ${commune.nom}` : "Ouvrir la démo"} <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <a href={href} target="_blank" rel="noopener noreferrer" onClick={open} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-sky-300 px-5 text-sm font-semibold text-navy-950 transition hover:bg-sky-200">
              Voir le site <ExternalLink className="h-4 w-4" />
            </a>
          )}
          {demo.template && <TrialButton demo={demo} />}
        </div>
      </div>
    </article>
  );
}

/* ── Espace d'essai (copie temporaire de la démo) ───────────────────────── */
export function TrialButton({ demo, label = "Créer mon espace d'essai" }: { demo: DemoDef; label?: string }) {
  const trial = useTrialStore((s) => s.trials.find((t) => t.template === demo.template));
  const add = useTrialStore((s) => s.add);
  const [busy, setBusy] = useState(false);

  if (trial) return <TrialBox trial={trial} />;

  const create = async () => {
    if (!demo.template || busy) return;
    setBusy(true);
    try {
      const t = await createTrial(demo.template, demo.url);
      add(t);
      track("instance", demo.id);
    } catch (e) {
      toast(trialErrorText(e instanceof TrialError ? e.code : "unavailable"), "warn");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      onClick={create}
      disabled={busy}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-4 text-sm font-medium text-white/85 transition hover:border-lime/50 hover:text-white disabled:opacity-60"
      title="Une copie rien que pour vous, effacée au bout de 24 heures"
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
      {busy ? "Préparation…" : label}
    </button>
  );
}

function TrialBox({ trial }: { trial: Trial }) {
  const mounted = useMounted();
  const expires = mounted ? new Date(trial.expiresAt).toLocaleString("fr-FR", { weekday: "long", hour: "2-digit", minute: "2-digit" }) : "";
  return (
    <div className="w-full rounded-xl border border-lime/30 bg-lime/[0.07] p-3 text-sm">
      <p className="font-semibold text-white">Votre espace d&apos;essai est prêt</p>
      <p className="mt-0.5 text-xs text-white/60">Réservez sur votre copie du site, puis gérez la demande dans l&apos;espace de gestion. Tout est effacé {expires ? `${expires}` : "dans 24 heures"}.</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <a href={trial.siteUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white/10 px-3 text-xs font-medium text-white hover:bg-white/15">
          Mon site d&apos;essai <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <a href={trial.adminUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white/10 px-3 text-xs font-medium text-white hover:bg-white/15">
          Mon espace de gestion <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <button
          onClick={() => navigator.clipboard?.writeText(trial.code).then(() => toast("Code copié", "success"), () => {})}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-2 text-xs text-white/70 hover:text-white"
          aria-label={`Copier le code d'accès ${trial.code}`}
        >
          Code : <span className="font-mono text-white">{trial.code}</span> <Copy className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

/* ── Catalogue complet (cible du lien « Passer ») ───────────────────────── */
export function DemoCatalogue() {
  const carte = ALL_DEMOS.filter((d) => d.kind === "site" && !isPortfolio(d));
  return (
    <section id="toutes-les-demos" aria-labelledby="sites-titre" className="relative z-10 mx-auto max-w-6xl scroll-mt-20 px-5 pb-10">
      <h2 id="sites-titre" className="mb-2 text-center font-display text-2xl font-bold text-white sm:text-3xl">
        Démos à la carte
      </h2>
      <p className="mx-auto mb-6 max-w-2xl text-center text-sm text-white/60">
        Un site complet qui n&apos;affiche que les fonctionnalités que vous avez choisies ; les autres se débloquent d&apos;un clic, avec le nom de l&apos;offre correspondante.
      </p>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {carte.map((d) => (
          <li key={d.id}>
            <DemoCard demo={d} needs={[]} commune={null} onPickCommune={() => {}} />
          </li>
        ))}
      </ul>
      <Link
        href="/realisations"
        className="mx-auto mt-6 flex max-w-xl items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 text-sm text-white/80 transition hover:bg-white/[0.08]"
      >
        <span>
          <span className="block font-semibold text-white">Galerie de sites</span>
          <span className="block text-xs text-white/55">{ALL_DEMOS.filter(isPortfolio).length} sites complets conçus par NeuraWeb, à visiter comme un client</span>
        </span>
        <ArrowRight className="h-4 w-4 shrink-0" />
      </Link>
    </section>
  );
}
