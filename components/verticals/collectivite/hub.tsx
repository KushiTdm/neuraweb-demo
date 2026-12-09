"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight,
  ChevronDown,
  Compass,
  Landmark,
  Loader2,
  Moon,
  Play,
  RotateCcw,
  Square,
  Sun,
  UserRound,
  Users,
  ClipboardList,
} from "lucide-react";
import { HubShell } from "@/components/hub-shell";
import { StandaloneSite } from "@/components/standalone";
import { GuidedTour, type TourStep } from "@/components/guided-tour";
import { Modal } from "@/components/modal";
import { CollectiviteAdmin } from "./admin";
import { CollectiviteApp } from "./app";
import { CollectiviteSite } from "./site";
import { useCommuneStore } from "@/lib/commune-store";
import { useDemoStore, type CollectiviteScenario } from "@/lib/store";
import { SITE_THEMES, SIZE_HINT, SIZE_LABEL, fakeDomain, isInseeCode, mairieDe, type CommuneSize, type SiteTheme } from "@/lib/commune";
import { cn } from "@/lib/utils";

/* ── Scénarios du mode présentation ──────────────────────────────────────── */
const SCENARIOS: { id: CollectiviteScenario; label: string; hint: string; sizes: CommuneSize[] }[] = [
  { id: "alerte", label: "Coupure d'eau demain", hint: "Alerte publiée → site + téléphone", sizes: ["village", "bourg", "ville"] },
  { id: "salle", label: "Location de la salle des fêtes", hint: "Demande → validation → calendrier", sizes: ["village", "bourg", "ville"] },
  { id: "conseil", label: "Après le conseil municipal", hint: "Délibération publiée et datée", sizes: ["village", "bourg", "ville"] },
  { id: "signalement", label: "Un habitant signale un problème", hint: "Signalement → service → résolu", sizes: ["bourg", "ville"] },
];

function ScenarioMenu() {
  const size = useCommuneStore((s) => s.profile.size);
  const presentation = useDemoStore((s) => s.presentation);
  const start = useDemoStore((s) => s.startPresentation);
  const stop = useDemoStore((s) => s.stopPresentation);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const running = presentation.running && presentation.vertical === "collectivite";

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  if (running) {
    return (
      <button onClick={stop} className="inline-flex items-center gap-2 rounded-xl bg-coral px-3.5 py-2 text-sm font-medium text-white shadow-lg shadow-coral/20">
        <Square className="h-4 w-4" /> Arrêter
      </button>
    );
  }
  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex items-center gap-2 rounded-xl bg-navy-100 px-3.5 py-2 text-sm font-medium text-navy-950 shadow-lg shadow-black/20 hover:bg-white"
        data-tour="scenarios"
      >
        <Play className="h-4 w-4" />
        <span className="hidden sm:inline">Mode présentation</span>
        <ChevronDown className="h-4 w-4" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-2xl border border-white/12 bg-navy-900 p-1.5 shadow-2xl">
          <p className="px-3 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wide text-white/40">Choisissez un scénario</p>
          {SCENARIOS.filter((x) => x.sizes.includes(size)).map((x) => (
            <button
              key={x.id}
              role="menuitem"
              onClick={() => {
                setOpen(false);
                start("collectivite", x.id);
              }}
              className="flex w-full flex-col items-start rounded-xl px-3 py-2.5 text-left transition hover:bg-white/5"
            >
              <span className="text-sm font-medium text-white">{x.label}</span>
              <span className="text-xs text-white/45">{x.hint}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Visite guidée par rôle ──────────────────────────────────────────────── */
type Role = "secretaire" | "maire" | "habitant";

function useTourSteps(role: Role): TourStep[] {
  const nav = useCommuneStore.getState;
  return useMemo(() => {
    const go = (p: Partial<{ admin: Parameters<ReturnType<typeof nav>["setAdminModule"]>[0]; view: "site" | "app"; section: Parameters<ReturnType<typeof nav>["setSiteSection"]>[0]; panel: "admin" | "client" }>) => () => {
      const s = nav();
      if (p.admin) s.setAdminModule(p.admin);
      if (p.view) s.setClientView(p.view);
      if (p.section) s.setSiteSection(p.section);
      if (p.panel) s.setMobilePanel(p.panel);
    };
    if (role === "secretaire") {
      return [
        { target: "bo-nav", title: "Votre console, rien de plus", body: "Seulement les modules utiles à votre commune. La taille (village, bourg, ville) se règle au-dessus de l'écran.", before: go({ admin: "dashboard", panel: "admin" }) },
        { target: "bo-kpis", title: "Ce qui attend une réponse", body: "Demandes de salle, actes à publier, signalements : le tableau de bord montre ce qu'il reste à faire aujourd'hui.", before: go({ admin: "dashboard", panel: "admin" }) },
        { target: "bo-publier", title: "Publier en 30 secondes", body: "Un modèle (coupure d'eau, travaux…), deux lignes, un clic : le site, l'application et l'écran de la mairie se mettent à jour ensemble.", before: go({ admin: "publier", panel: "admin" }) },
        { target: "site-nav", title: "Le site suit tout seul", body: "Ce que vous publiez apparaît aussitôt côté habitants. Essayez : publiez une alerte et regardez le bandeau rouge.", before: go({ view: "site", section: "accueil", panel: "client" }) },
        { target: "bo-conseil", title: "Délibérations en ligne", body: "Déposez le PDF signé, cliquez « Publier » : l'acte est en ligne avec sa date de mise en ligne.", before: go({ admin: "conseil", panel: "admin" }) },
        { target: "site-calendar", title: "Salle des fêtes sans coup de fil", body: "Les habitants voient les dates libres et envoient leur demande. Vous validez ; le calendrier se met à jour.", before: go({ admin: "salle", view: "site", section: "salle", panel: "client" }) },
      ];
    }
    if (role === "maire") {
      return [
        { target: "bo-kpis", title: "La commune d'un coup d'œil", body: "Publications, demandes en attente, actes en ligne, conformité du site : l'essentiel pour un élu.", before: go({ admin: "dashboard", panel: "admin" }) },
        { target: "site-quick", title: "Ce que voient les habitants", body: "Horaires, démarches, salle des fêtes, conseil municipal : l'essentiel en un clic, sur téléphone comme sur ordinateur.", before: go({ view: "site", section: "accueil", panel: "client" }) },
        { target: "site-a11y", title: "Accessible à tous", body: "Texte agrandi et contraste renforcé en un clic. Le site est conçu pour le RGAA, avec une déclaration d'accessibilité.", before: go({ view: "site", section: "accueil", panel: "client" }) },
        { target: "site-acts", title: "Transparence de la vie municipale", body: "Délibérations, arrêtés et procès-verbaux en ligne, chacun avec sa date de mise en ligne.", before: go({ view: "site", section: "mairie", panel: "client" }) },
        { target: "bo-conformite", title: "Conformité suivie", body: "Accessibilité, données personnelles, transparence de l'assistant : un module dédié suit tout cela.", before: go({ admin: "conformite", panel: "admin" }) },
      ];
    }
    return [
      { target: "site-nav", title: "Tout est rangé simplement", body: "Les rubriques du site, sans jargon. Sur téléphone, le menu défile.", before: go({ view: "site", section: "accueil", panel: "client" }) },
      { target: "site-assistant", title: "Une question ? Réponse immédiate", body: "Les questions fréquentes renvoient vers la bonne page. Pour un cas personnel, on écrit au secrétariat.", before: go({ view: "site", section: "accueil", panel: "client" }) },
      { target: "site-calendar", title: "Réserver la salle des fêtes", body: "Dates libres, demande en ligne, réponse de la mairie : plus besoin de passer aux heures d'ouverture.", before: go({ view: "site", section: "salle", panel: "client" }) },
      { target: "client-switch", title: "Option : l'application", body: "Pour recevoir les alertes (coupure d'eau, travaux) sur son téléphone. Le site suffit pour démarrer.", before: go({ view: "app", panel: "client" }) },
    ];
  }, [role, nav]);
}

function TourLauncher() {
  const [chooser, setChooser] = useState(false);
  const [role, setRole] = useState<Role | null>(null);
  const steps = useTourSteps(role ?? "secretaire");
  const ROLES: { id: Role; label: string; hint: string; icon: typeof Users }[] = [
    { id: "secretaire", label: "Secrétaire de mairie", hint: "Publier, gérer la salle, mettre les actes en ligne", icon: ClipboardList },
    { id: "maire", label: "Maire ou élu", hint: "Vue d'ensemble, image de la commune, conformité", icon: Landmark },
    { id: "habitant", label: "Habitant", hint: "Ce que le site change au quotidien", icon: UserRound },
  ];
  return (
    <>
      <button onClick={() => setChooser(true)} className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-lime/30 bg-lime/10 px-3 text-xs font-semibold text-lime transition hover:bg-lime/15" data-tour="tour-button">
        <Compass className="h-4 w-4" /> Visite guidée
      </button>
      <Modal open={chooser} onClose={() => setChooser(false)} title="Visite guidée" subtitle="2 minutes, à votre rythme" icon={<Compass className="h-5 w-5" />}>
        <p className="mb-3 text-sm text-white/65">Vous êtes :</p>
        <div className="space-y-2">
          {ROLES.map((r) => (
            <button
              key={r.id}
              onClick={() => {
                setChooser(false);
                setRole(r.id);
              }}
              className="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 text-left transition hover:border-lime/40 hover:bg-white/8"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lime/10 text-lime">
                <r.icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-white">{r.label}</span>
                <span className="block text-xs text-white/50">{r.hint}</span>
              </span>
            </button>
          ))}
        </div>
      </Modal>
      <GuidedTour steps={steps} open={role !== null} onClose={() => setRole(null)} />
    </>
  );
}

/* ── Avant / après ───────────────────────────────────────────────────────── */
function BeforeAfter() {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(50);
  const profile = useCommuneStore((s) => s.profile);
  const t = SITE_THEMES[profile.theme];
  return (
    <>
      <button onClick={() => setOpen(true)} className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-3 text-xs font-medium text-white/75 transition hover:text-white">
        <ArrowLeftRight className="h-4 w-4" /> Avant / après
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Avant / après" subtitle={mairieDe(profile.name)} icon={<ArrowLeftRight className="h-5 w-5" />} className="max-w-2xl">
        <div className="relative aspect-[16/10] w-full select-none overflow-hidden rounded-2xl border border-white/10">
          {/* Avant : panneau d'affichage */}
          <div className="absolute inset-0 bg-[#b88a5a] p-4" aria-hidden>
            <div className="h-full rounded-lg border-4 border-[#7a5633] bg-[repeating-linear-gradient(45deg,#c99a68_0_6px,#c2925f_6px_12px)] p-3">
              <p className="mb-2 text-center text-xs font-bold uppercase tracking-widest text-[#4b3217]">Panneau d&apos;affichage</p>
              <div className="grid grid-cols-3 gap-2">
                {["Arrêté n° 118 — travaux", "Avis : coupure d'eau", "Horaires de la mairie", "Compte rendu du conseil", "Salle des fêtes : se renseigner en mairie", "Collecte : nouveau calendrier"].map((x, i) => (
                  <div key={x} className={cn("rounded-sm bg-[#fdfbf4] p-1.5 text-[9px] leading-tight text-[#3d2a12] shadow", i % 2 ? "rotate-1" : "-rotate-1")}>
                    <span className="mx-auto mb-1 block h-1.5 w-1.5 rounded-full bg-[#b42318]" />
                    {x}
                  </div>
                ))}
              </div>
            </div>
          </div>
          {/* Après : le site */}
          <div className="absolute inset-0 bg-[#f5f3ec]" style={{ clipPath: `inset(0 0 0 ${pos}%)` }} aria-hidden>
            <div className="px-4 py-2.5 text-white" style={{ background: t.primary }}>
              <p className="text-sm font-bold">{mairieDe(profile.name)}</p>
              <p className="text-[10px] opacity-80">Démarches · Salle des fêtes · Vie municipale · Infos pratiques</p>
            </div>
            <div className="bg-[#b42318] px-4 py-1.5 text-[10px] font-semibold text-white">⚠️ Coupure d&apos;eau demain de 8 h à 12 h — rue de l&apos;Église</div>
            <div className="grid grid-cols-3 gap-2 p-4">
              {["Horaires", "Salle des fêtes", "Délibérations", "Collectes", "Démarches", "Contact"].map((x) => (
                <div key={x} className="rounded-lg border border-black/8 bg-white p-2 text-center text-[10px] font-semibold text-[#2a2721] shadow-sm">
                  <span className="mx-auto mb-1 block h-5 w-5 rounded-full" style={{ background: `${t.primary}22` }} />
                  {x}
                </div>
              ))}
            </div>
          </div>
          {/* Curseur */}
          <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_0_1px_rgba(0,0,0,.2)]" style={{ left: `${pos}%` }} />
          <span className="pointer-events-none absolute left-2 top-2 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white">Aujourd&apos;hui</span>
          <span className="pointer-events-none absolute right-2 top-2 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white">Avec un site</span>
        </div>
        <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} aria-label="Comparer avant et après" className="mt-3 w-full accent-[#c5f277]" />
        <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
          <div className="rounded-xl bg-white/5 p-3 text-white/65">
            <p className="mb-1 font-semibold text-white">Aujourd&apos;hui</p>
            L&apos;information est au panneau ou sur une page Facebook ; l&apos;habitant appelle ou passe aux heures d&apos;ouverture.
          </div>
          <div className="rounded-xl bg-lime/10 p-3 text-white/75">
            <p className="mb-1 font-semibold text-white">Avec un site</p>
            Tout est en ligne 24 h/24, publié par le secrétariat en quelques secondes, et les alertes peuvent arriver sur le téléphone.
          </div>
        </div>
      </Modal>
    </>
  );
}

/* ── Barre d'options de la démo ──────────────────────────────────────────── */
function Toolbar() {
  const profile = useCommuneStore((s) => s.profile);
  const loading = useCommuneStore((s) => s.loading);
  const notFound = useCommuneStore((s) => s.notFound);
  const unavailable = useCommuneStore((s) => s.unavailable);
  const loadFromInsee = useCommuneStore((s) => s.loadFromInsee);
  const setSize = useCommuneStore((s) => s.setSize);
  const setTheme = useCommuneStore((s) => s.setTheme);
  const light = useCommuneStore((s) => s.backofficeLight);
  const setLight = useCommuneStore((s) => s.setBackofficeLight);
  const reset = useCommuneStore((s) => s.resetCommune);

  return (
    <div className="mb-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5">
          {loading ? <Loader2 className="h-4 w-4 animate-spin text-sky-300" /> : <Landmark className="h-4 w-4 text-sky-300" />}
          <span className="font-semibold text-white">{mairieDe(profile.name)}</span>
          {profile.population ? <span className="text-xs text-white/45">{profile.population.toLocaleString("fr-FR")} hab.</span> : null}
          {profile.personalized && <span className="rounded-full bg-lime/15 px-2 py-0.5 text-[10px] font-semibold text-lime">maquette personnalisée</span>}
        </span>
        {profile.personalized && (
          <button onClick={reset} className="inline-flex min-h-9 items-center gap-1 rounded-xl px-2 text-xs text-white/55 hover:text-white">
            <RotateCcw className="h-3.5 w-3.5" /> Revenir à la commune fictive
          </button>
        )}
        {notFound && <span className="text-xs text-coral">Code commune {notFound} introuvable : la démo reste sur Néauville.</span>}
        {unavailable && (
          <span className="inline-flex flex-wrap items-center gap-2 text-xs text-coral">
            Service des communes injoignable : la démo reste sur Néauville.
            <button
              onClick={() => void loadFromInsee(unavailable)}
              disabled={loading}
              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-coral/40 px-2 font-medium text-coral transition hover:bg-coral/10 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Réessayer
            </button>
          </span>
        )}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <TourLauncher />
          <BeforeAfter />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-white/8 bg-white/[0.03] px-3 py-2.5" data-tour="toolbar">
        <div className="flex items-center gap-2">
          <span className="text-xs text-white/45">Taille</span>
          <div role="radiogroup" aria-label="Taille de la commune" className="inline-flex rounded-full border border-white/10 bg-white/5 p-0.5">
            {(Object.keys(SIZE_LABEL) as CommuneSize[]).map((k) => (
              <button
                key={k}
                role="radio"
                aria-checked={profile.size === k}
                title={SIZE_HINT[k]}
                onClick={() => setSize(k)}
                className={cn("min-h-8 rounded-full px-3 text-xs font-medium transition", profile.size === k ? "bg-navy-100 text-navy-950" : "text-white/60 hover:text-white")}
              >
                {SIZE_LABEL[k]}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-white/45">Style du site</span>
          <div role="radiogroup" aria-label="Style du site" className="inline-flex gap-1">
            {(Object.keys(SITE_THEMES) as SiteTheme[]).map((k) => {
              const th = SITE_THEMES[k];
              const on = profile.theme === k;
              return (
                <button
                  key={k}
                  role="radio"
                  aria-checked={on}
                  title={th.hint}
                  onClick={() => setTheme(k)}
                  className={cn("inline-flex min-h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs transition", on ? "border-white/40 bg-white/10 text-white" : "border-white/10 text-white/60 hover:text-white")}
                >
                  <span className="h-3 w-3 rounded-full" style={{ background: th.primary, boxShadow: `inset -4px 0 0 ${th.accent}` }} />
                  {th.label}
                </button>
              );
            })}
          </div>
        </div>
        <button
          onClick={() => setLight(!light)}
          aria-pressed={light}
          className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-white/10 px-2.5 text-xs text-white/70 transition hover:text-white"
        >
          {light ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          Back-office {light ? "clair" : "sombre"}
        </button>
      </div>
    </div>
  );
}

/* ── Lien personnalisé ───────────────────────────────────────────────────── */
/**
 * `?commune=<code INSEE>[&taille=village|bourg|ville][&style=patrimoine|nature|moderne][&vue=site|app]`
 * Lu côté client après le montage (la page reste statique). Toute autre valeur est ignorée.
 */
function useCommuneBootstrap() {
  const loadFromInsee = useCommuneStore((s) => s.loadFromInsee);
  const setSize = useCommuneStore((s) => s.setSize);
  const setTheme = useCommuneStore((s) => s.setTheme);
  const setClientView = useCommuneStore((s) => s.setClientView);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const code = q.get("commune");
    const taille = q.get("taille");
    const style = q.get("style") ?? q.get("theme");
    const vue = q.get("vue");
    let alive = true;
    (async () => {
      if (isInseeCode(code)) await loadFromInsee(code);
      if (!alive) return;
      if (taille === "village" || taille === "bourg" || taille === "ville") setSize(taille);
      if (style === "patrimoine" || style === "nature" || style === "moderne") setTheme(style);
      if (vue === "site" || vue === "app") setClientView(vue);
    })();
    return () => {
      alive = false;
    };
  }, [loadFromInsee, setSize, setTheme, setClientView]);
}

/* ── Site seul (plein écran) ─────────────────────────────────────────────── */
export function CollectiviteSiteStandalone() {
  useCommuneBootstrap();
  const name = useCommuneStore((s) => s.profile.name);
  return (
    <StandaloneSite vertical="collectivite" url={fakeDomain(name)}>
      <CollectiviteSite />
    </StandaloneSite>
  );
}

/* ── Hub ─────────────────────────────────────────────────────────────────── */
export function CollectiviteHub() {
  useCommuneBootstrap();
  const setClientView = useCommuneStore((s) => s.setClientView);
  const clientView = useCommuneStore((s) => s.clientView);
  const mobilePanel = useCommuneStore((s) => s.mobilePanel);
  const setMobilePanel = useCommuneStore((s) => s.setMobilePanel);
  const profile = useCommuneStore((s) => s.profile);

  return (
    <HubShell
      vertical="collectivite"
      switcherLabel={profile.personalized ? mairieDe(profile.name) : undefined}
      admin={<CollectiviteAdmin />}
      presentationControl={<ScenarioMenu />}
      intro={
        <p className="mb-3 text-sm text-white/55">
          Le <span className="font-medium text-white">site de la mairie</span>, le <span className="font-medium text-white">back-office</span> du secrétariat et, en option, l&apos;
          <span className="font-medium text-white">application</span> : tout est relié. Publiez à gauche, regardez à droite.
        </p>
      }
      toolbar={<Toolbar />}
      clientOptions={[
        { key: "site", label: "Site de la mairie", surface: "browser", url: fakeDomain(profile.name), node: <CollectiviteSite /> },
        { key: "app", label: "Application", surface: "phone", node: <CollectiviteApp />, badge: profile.size === "village" ? "option" : undefined },
      ]}
      activeClient={clientView}
      onClientChange={(k) => setClientView(k === "app" ? "app" : "site")}
      mobileTab={mobilePanel}
      onMobileTabChange={setMobilePanel}
    />
  );
}
