"use client";

import { useMemo, useState } from "react";
import {
  Accessibility,
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  Camera,
  Check,
  Clock,
  Contrast,
  Download,
  ExternalLink,
  FileText,
  Home,
  Info,
  Landmark,
  Loader2,
  Mail,
  MapPin,
  MessageCircleQuestion,
  Paperclip,
  Phone,
  Recycle,
  Send,
  Type,
  Utensils,
} from "lucide-react";
import { useDemoStore } from "@/lib/store";
import { useCommuneStore } from "@/lib/commune-store";
import { SITE_SECTIONS_BY_SIZE, SITE_THEMES, mairieDe, type SiteSection } from "@/lib/commune";
import { toast } from "@/lib/ui-store";
import { useMounted, useNow } from "@/lib/use-mounted";
import { DemoLink } from "@/components/demo-link";
import type { ActKind, ReportCategory } from "@/lib/types";
import { cn, isPostActive, sleep } from "@/lib/utils";

/* ──────────────────────────────────────────────────────────────────────────
   Site de la mairie (maquette) — affiché dans le cadre « navigateur ».
   S'adapte à la largeur du cadre (requêtes de conteneur @container), à la
   taille de la commune (rubriques), au thème choisi et à l'accessibilité
   (texte agrandi, contraste renforcé). Tout est relié au back-office.
   ────────────────────────────────────────────────────────────────────────── */

const SECTION_META: Record<SiteSection, { label: string; icon: typeof Home }> = {
  accueil: { label: "Accueil", icon: Home },
  mairie: { label: "Vie municipale", icon: Landmark },
  demarches: { label: "Démarches", icon: FileText },
  salle: { label: "Salle des fêtes", icon: CalendarDays },
  agenda: { label: "Agenda", icon: CalendarDays },
  pratique: { label: "Infos pratiques", icon: Info },
  signaler: { label: "Signaler", icon: Camera },
  contact: { label: "Contact", icon: Mail },
};

const ACT_LABEL: Record<ActKind, string> = {
  deliberation: "Délibération",
  arrete: "Arrêté",
  proces_verbal: "Procès-verbal",
  liste_deliberations: "Liste des délibérations",
};

const DEFAULT_HORAIRES = ["Lundi – Vendredi : 9h–12h / 14h–17h", "Samedi : 9h–12h (état civil)"];

/** Démarches courantes : liens réels vers les fiches officielles de service-public.fr. */
const DEMARCHES = [
  { label: "Carte d'identité et passeport", hint: "Prendre rendez-vous, pièces à fournir", href: "https://www.service-public.fr/particuliers/vosdroits/N358" },
  { label: "Acte de naissance", hint: "Copie intégrale ou extrait", href: "https://www.service-public.fr/particuliers/vosdroits/F1427" },
  { label: "Inscription sur les listes électorales", hint: "Première inscription, déménagement", href: "https://www.service-public.fr/particuliers/vosdroits/F1367" },
  { label: "Recensement citoyen (16 ans)", hint: "À faire dans les 3 mois après 16 ans", href: "https://www.service-public.fr/particuliers/vosdroits/F870" },
  { label: "Déclaration préalable de travaux", hint: "Clôture, abri de jardin, façade…", href: "https://www.service-public.fr/particuliers/vosdroits/F17578" },
  { label: "Permis de construire", hint: "Construction, agrandissement", href: "https://www.service-public.fr/particuliers/vosdroits/F1986" },
];

const STREETS = [
  { street: "Rue de l'Église", ordures: "Lundi", emballages: "Mardi (semaines paires)" },
  { street: "Rue du Moulin", ordures: "Lundi", emballages: "Mardi (semaines impaires)" },
  { street: "Rue des Lilas", ordures: "Jeudi", emballages: "Mardi (semaines paires)" },
  { street: "Chemin du Parc", ordures: "Jeudi", emballages: "Mardi (semaines impaires)" },
];

const MENU_CANTINE = [
  { day: "Lundi", dish: "Carottes râpées · Hachis parmentier · Yaourt" },
  { day: "Mardi", dish: "Velouté de potiron · Poisson pané, riz · Fruit" },
  { day: "Jeudi", dish: "Salade verte · Lasagnes végétariennes · Compote" },
  { day: "Vendredi", dish: "Betteraves · Poulet rôti, haricots verts · Fromage" },
];

const ASSISTANT_QA: { q: string; a: string; to: SiteSection }[] = [
  { q: "Quels sont les horaires de la mairie ?", a: "Les horaires d'ouverture sont affichés sur la page d'accueil et la page Contact.", to: "contact" },
  { q: "Comment louer la salle des fêtes ?", a: "Choisissez une date libre dans le calendrier de la salle des fêtes et envoyez votre demande : la mairie vous répond.", to: "salle" },
  { q: "Quand passe la collecte dans ma rue ?", a: "Le calendrier de collecte par rue est dans « Infos pratiques ».", to: "pratique" },
  { q: "Comment refaire ma carte d'identité ?", a: "La démarche se fait sur rendez-vous ; la fiche officielle de service-public.fr est dans « Démarches ».", to: "demarches" },
];

/* ── Outils de date (rendus après montage : pas de décalage serveur / navigateur) ── */
function dayKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function fmtDay(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) {
  return new Date(iso).toLocaleDateString("fr-FR", opts);
}
function DateText({ iso, opts, prefix = "" }: { iso: string; opts?: Intl.DateTimeFormatOptions; prefix?: string }) {
  const mounted = useMounted();
  return <time dateTime={iso}>{mounted ? `${prefix}${fmtDay(iso, opts)}` : ""}</time>;
}


/* ── Composant principal ─────────────────────────────────────────────────── */
export function CollectiviteSite() {
  const profile = useCommuneStore((s) => s.profile);
  const section = useCommuneStore((s) => s.siteSection);
  const setSection = useCommuneStore((s) => s.setSiteSection);
  const large = useCommuneStore((s) => s.a11yLarge);
  const contrast = useCommuneStore((s) => s.a11yContrast);
  const setA11y = useCommuneStore((s) => s.setA11y);
  const posts = useDemoStore((s) => s.posts);

  const sections = SITE_SECTIONS_BY_SIZE[profile.size];
  const current = sections.includes(section) ? section : "accueil";
  const t = SITE_THEMES[profile.theme];
  const vars = (contrast
    ? { "--c-primary": "#000000", "--c-dark": "#000000", "--c-accent": "#000000", "--c-surface": "#ffffff" }
    : { "--c-primary": t.primary, "--c-dark": t.primaryDark, "--c-accent": t.accent, "--c-surface": t.surface }) as React.CSSProperties;
  const now = useNow();
  const alerts = now ? posts.filter((p) => p.kind === "alerte" && p.channels.includes("site") && isPostActive(p, now)) : [];

  return (
    <div
      style={vars}
      className={cn(
        "@container relative flex min-h-full flex-col bg-[var(--c-surface)] text-[#1d1b16]",
        contrast && "[&_a]:underline [&_button]:outline [&_button]:outline-1 [&_button]:outline-black/40",
      )}
    >
      {/* Vraie commune (code INSEE) : la page ne doit jamais passer pour son site officiel */}
      {profile.personalized && <div className="flex items-center justify-center gap-1.5 bg-[repeating-linear-gradient(135deg,#fde68a_0_10px,#fcd34d_10px_20px)] px-3 py-1 text-center text-[10px] font-semibold text-[#5b4300]">
        <Info className="h-3 w-3 shrink-0" />
        Maquette non officielle · démonstration NeuraWeb · données fictives
      </div>}

      <header className="relative top-0 z-20 bg-[var(--c-primary)] lg:sticky text-white shadow-sm">
        <div className="flex items-center gap-2.5 px-4 py-3">
          <span aria-hidden className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-white/70 text-lg font-bold", t.serif && "font-impact")}>
            {profile.name.charAt(0)}
          </span>
          <div className="min-w-0">
            <p className={cn("truncate text-[15px] font-bold leading-tight", t.serif && "font-impact tracking-wide")}>{mairieDe(profile.name)}</p>
            <p className="truncate text-[11px] text-white/80">{profile.departement ?? "Site officiel de la commune (maquette)"}</p>
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-1" data-tour="site-a11y">
            <button
              onClick={() => setA11y({ a11yLarge: !large })}
              aria-pressed={large}
              aria-label="Agrandir le texte"
              title="Agrandir le texte"
              className={cn("flex h-9 w-9 items-center justify-center rounded-full border border-white/40 transition", large ? "bg-white text-[var(--c-primary)]" : "hover:bg-white/15")}
            >
              <Type className="h-4 w-4" />
            </button>
            <button
              onClick={() => setA11y({ a11yContrast: !contrast })}
              aria-pressed={contrast}
              aria-label="Contraste renforcé"
              title="Contraste renforcé"
              className={cn("flex h-9 w-9 items-center justify-center rounded-full border border-white/40 transition", contrast ? "bg-white text-black" : "hover:bg-white/15")}
            >
              <Contrast className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <nav
        aria-label="Rubriques du site"
        className="grid gap-1 bg-[var(--c-dark)] p-1.5"
        style={{ gridTemplateColumns: `repeat(${sections.length <= 5 ? sections.length : Math.ceil(sections.length / 2)}, minmax(0, 1fr))` }}
        data-tour="site-nav"
      >
        {sections.map((key) => {
          const m = SECTION_META[key];
          const on = current === key;
          return (
            <button
              key={key}
              onClick={() => setSection(key)}
              aria-current={on ? "page" : undefined}
              className={cn(
                "flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg px-1 py-1.5 text-center text-[11px] font-medium leading-tight transition",
                on ? "bg-white text-[var(--c-dark)]" : "text-white/85 hover:bg-white/10",
              )}
            >
              <m.icon className="h-4 w-4 shrink-0" />
              {m.label}
            </button>
          );
        })}
      </nav>

      {alerts.length > 0 && (
        <div className="space-y-px" data-tour="site-alert" role="alert">
          {alerts.map((a) => (
            <div key={a.id} className="flex items-start gap-2 bg-[#b42318] px-4 py-2.5 text-white">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="min-w-0 text-xs">
                <p className="font-bold">{a.title}</p>
                <p className="text-white/90">{a.body}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <main className="flex-1" style={large ? { zoom: 1.18 } : undefined}>
        {current === "accueil" && <Accueil onGo={setSection} sections={sections} />}
        {current === "mairie" && <VieMunicipale />}
        {current === "demarches" && <Demarches onGo={setSection} />}
        {current === "salle" && <SalleDesFetes />}
        {current === "agenda" && <Agenda />}
        {current === "pratique" && <Pratique />}
        {current === "signaler" && <Signaler />}
        {current === "contact" && <Contact />}
      </main>

      <footer className="border-t border-black/10 bg-white px-4 py-3 text-[10px] text-[#5d5a52]">
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          <DemoLink feature="Mentions légales du site de la mairie" className="hover:underline">Mentions légales</DemoLink>
          <DemoLink feature="Déclaration d'accessibilité (RGAA)" className="hover:underline">Accessibilité : déclaration</DemoLink>
          <DemoLink feature="Politique de données personnelles" className="hover:underline">Données personnelles</DemoLink>
          <DemoLink feature="Plan du site" className="hover:underline">Plan du site</DemoLink>
        </div>
        <p className="mt-1.5">{profile.personalized ? "Maquette réalisée par NeuraWeb · non affiliée à la commune · données fictives" : "Site réalisé par NeuraWeb"}</p>
      </footer>
    </div>
  );
}

/* ── Blocs communs ───────────────────────────────────────────────────────── */
function Block({ title, children, className, action }: { title?: string; children: React.ReactNode; className?: string; action?: React.ReactNode }) {
  const serif = SITE_THEMES[useCommuneStore((s) => s.profile.theme)].serif;
  return (
    <section className={cn("px-4 py-4", className)}>
      {(title || action) && (
        <div className="mb-2.5 flex items-center justify-between gap-2">
          {title && <h2 className={cn("text-base font-bold text-[var(--c-dark)]", serif ? "font-impact tracking-wide" : "font-display")}>{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

function Card({ children, className, onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag onClick={onClick} className={cn("block w-full rounded-xl border border-black/8 bg-white p-3 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)]", onClick && "transition hover:border-[var(--c-primary)]/40", className)}>
      {children}
    </Tag>
  );
}

function PrimaryButton({ children, onClick, disabled, type = "button" }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean; type?: "button" | "submit" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--c-primary)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--c-dark)] disabled:opacity-50"
    >
      {children}
    </button>
  );
}

function Horaires() {
  const mairie = useCommuneStore((s) => s.profile.mairie);
  const horaires = mairie?.horaires?.length ? mairie.horaires : DEFAULT_HORAIRES;
  return (
    <Card>
      <p className="flex items-center gap-1.5 text-sm font-semibold text-[var(--c-dark)]">
        <Clock className="h-4 w-4" /> Horaires de la mairie
      </p>
      <ul className="mt-1.5 space-y-0.5 text-xs text-[#3d3a33]">
        {horaires.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      {mairie?.adresse && (
        <p className="mt-2 flex items-start gap-1.5 text-xs text-[#3d3a33]">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {mairie.adresse}
        </p>
      )}
      {mairie && <p className="mt-2 text-[10px] text-[#77736a]">Source : Annuaire de l&apos;administration (service-public.fr)</p>}
    </Card>
  );
}

/* ── Accueil ─────────────────────────────────────────────────────────────── */
function Accueil({ onGo, sections }: { onGo: (s: SiteSection) => void; sections: SiteSection[] }) {
  const profile = useCommuneStore((s) => s.profile);
  const posts = useDemoStore((s) => s.posts);
  const t = SITE_THEMES[profile.theme];
  const mounted = useMounted();
  const news = posts.filter((p) => p.kind !== "alerte" && p.channels.includes("site")).slice(0, 3);
  const quick = sections.filter((s) => s !== "accueil");

  return (
    <div>
      {/* Bandeau d'accueil : dégradé + silhouette générique (aucune photo réelle de la commune) */}
      <div className="relative overflow-hidden bg-[var(--c-primary)] px-4 pb-16 pt-6 text-white">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/75">Bienvenue à</p>
        <h1 className={cn("mt-1 text-[1.65rem] font-bold leading-tight", t.serif ? "font-impact tracking-wide" : "font-display")}>{profile.name}</h1>
        {profile.population ? (
          <p className="mt-1 text-xs text-white/80">
            {profile.population.toLocaleString("fr-FR")} habitants{profile.departement ? ` · ${profile.departement}` : ""}
          </p>
        ) : null}
        <Skyline className="absolute inset-x-0 bottom-0 h-14 w-full text-white/15" />
      </div>

      <Block className="relative z-10 -mt-10">
        <div className="grid grid-cols-3 gap-2 @md:grid-cols-4" data-tour="site-quick">
          {quick.map((key) => {
            const m = SECTION_META[key];
            return (
              <button
                key={key}
                onClick={() => onGo(key)}
                className="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-xl border border-black/8 bg-white p-2 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--c-primary)]/40"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--c-primary)]/10 text-[var(--c-primary)]">
                  <m.icon className="h-4.5 w-4.5" />
                </span>
                <span className="text-[11px] font-semibold leading-tight text-[#2a2721]">{m.label}</span>
              </button>
            );
          })}
        </div>
      </Block>

      <Block title="Actualités" action={sections.includes("agenda") ? <button onClick={() => onGo("agenda")} className="text-xs font-semibold text-[var(--c-primary)]">Tout voir</button> : undefined}>
        <div className="grid gap-2 @2xl:grid-cols-3">
          {news.map((p) => (
            <Card key={p.id}>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--c-accent)]">
                {p.kind === "evenement" ? "Événement" : "Actualité"} · {mounted && <DateText iso={p.publishedAt} opts={{ day: "numeric", month: "long" }} />}
              </p>
              <p className="mt-1 text-sm font-semibold leading-snug text-[#1d1b16]">{p.title}</p>
              <p className="mt-1 line-clamp-3 text-xs text-[#4a463e]">{p.body}</p>
            </Card>
          ))}
        </div>
      </Block>

      <Block title="La mairie">
        <div className="grid gap-2 @2xl:grid-cols-2">
          <Horaires />
          <MiniAssistant onGo={onGo} />
        </div>
      </Block>
    </div>
  );
}

function Skyline({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden className={className} fill="currentColor">
      <path d="M0 60V44h22v-8h14v8h18V30l12-10 12 10v14h20V38h16v6h14V24h6V10h4v14h6v20h18V36l14-8 14 8v8h22V40h18v4h16V30h20v14h14V34l10-6 10 6v10h18V42h20v18Z" />
    </svg>
  );
}

/* Assistant du site : réponses tirées des pages (scripté — aucune IA appelée dans la démo) */
function MiniAssistant({ onGo }: { onGo: (s: SiteSection) => void }) {
  const sections = SITE_SECTIONS_BY_SIZE[useCommuneStore((s) => s.profile.size)];
  const [open, setOpen] = useState<number | null>(null);
  const qa = ASSISTANT_QA.filter((x) => sections.includes(x.to));
  return (
    <Card className="p-0">
      <div className="flex items-center gap-2 border-b border-black/8 px-3 py-2.5" data-tour="site-assistant">
        <MessageCircleQuestion className="h-4 w-4 text-[var(--c-primary)]" />
        <p className="text-sm font-semibold text-[var(--c-dark)]">Une question ?</p>
        <span className="ml-auto rounded-full bg-[var(--c-primary)]/10 px-2 py-0.5 text-[9px] font-semibold text-[var(--c-primary)]">Réponse automatique</span>
      </div>
      <ul className="divide-y divide-black/5">
        {qa.map((x, i) => (
          <li key={x.q}>
            <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs font-medium text-[#2a2721]">
              {x.q}
              <ArrowRight className={cn("h-3.5 w-3.5 shrink-0 transition", open === i && "rotate-90")} />
            </button>
            {open === i && (
              <div className="px-3 pb-2.5 text-xs text-[#4a463e]">
                {x.a}{" "}
                <button onClick={() => onGo(x.to)} className="font-semibold text-[var(--c-primary)] underline">
                  Voir la page
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
      <p className="border-t border-black/5 px-3 py-1.5 text-[9px] text-[#77736a]">
        Réponses issues des pages du site. Pour une question personnelle, écrivez au secrétariat.
      </p>
    </Card>
  );
}

/* ── Vie municipale : conseil & actes publiés ────────────────────────────── */
function VieMunicipale() {
  const acts = useDemoStore((s) => s.acts);
  const posts = useDemoStore((s) => s.posts);
  const mounted = useMounted();
  const published = acts.filter((a) => a.publishedAt).sort((a, b) => (b.publishedAt! > a.publishedAt! ? 1 : -1));
  const seance = posts.find((p) => p.kind === "evenement" && /conseil/i.test(p.title));

  return (
    <div>
      <Block title="Conseil municipal">
        {seance && (
          <Card className="border-[var(--c-accent)]/40">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--c-accent)]">Prochaine séance publique</p>
            <p className="mt-1 text-sm font-semibold">{seance.title}</p>
            <p className="mt-1 text-xs text-[#4a463e]">{seance.body}</p>
            {mounted && seance.until && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--c-dark)]">
                <CalendarDays className="h-3.5 w-3.5" /> <DateText iso={seance.until} opts={{ weekday: "long", day: "numeric", month: "long" }} /> · 19 h, salle du conseil
              </p>
            )}
          </Card>
        )}
      </Block>
      <Block title="Délibérations, arrêtés et procès-verbaux">
        <ul className="space-y-2" data-tour="site-acts">
          {published.map((a) => (
            <li key={a.id}>
              <Card>
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--c-primary)]/10 text-[var(--c-primary)]">
                    <FileText className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--c-accent)]">
                      {ACT_LABEL[a.kind]} · {a.ref}
                    </p>
                    <p className="text-sm font-semibold leading-snug">{a.title}</p>
                    <p className="mt-0.5 text-[11px] text-[#5d5a52]">
                      {mounted && a.publishedAt ? <DateText iso={a.publishedAt} opts={{ day: "numeric", month: "long", year: "numeric" }} prefix="Mis en ligne le " /> : null} · PDF, {a.pages} p.
                    </p>
                  </div>
                  <button onClick={() => toast(`Ouverture de ${a.ref} (PDF de démonstration)`, "info")} aria-label={`Télécharger ${a.ref}`} className="rounded-lg border border-black/10 p-2 text-[#3d3a33] hover:bg-black/5">
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[10px] text-[#77736a]">Chaque acte garde sa date de mise en ligne, visible de tous.</p>
      </Block>
    </div>
  );
}

/* ── Démarches ───────────────────────────────────────────────────────────── */
function Demarches({ onGo }: { onGo: (s: SiteSection) => void }) {
  const size = useCommuneStore((s) => s.profile.size);
  const setClientView = useCommuneStore((s) => s.setClientView);
  const setAppTab = useCommuneStore((s) => s.setAppTab);
  return (
    <div>
      <Block title="Vos démarches">
        <p className="mb-2.5 text-xs text-[#4a463e]">
          Les démarches nationales se font sur les sites officiels : nous vous envoyons directement vers la bonne fiche.
        </p>
        <ul className="grid gap-2 @2xl:grid-cols-2">
          {DEMARCHES.map((d) => (
            <li key={d.href}>
              <a href={d.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 rounded-xl border border-black/8 bg-white p-3 transition hover:border-[var(--c-primary)]/40">
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[#1d1b16]">{d.label}</span>
                  <span className="block text-[11px] text-[#5d5a52]">{d.hint} · service-public.fr</span>
                </span>
                <ExternalLink className="h-4 w-4 shrink-0 text-[var(--c-primary)]" />
              </a>
            </li>
          ))}
        </ul>
      </Block>
      <Block title="Démarches auprès de la mairie">
        <div className="grid gap-2">
          <Card onClick={() => onGo("salle")}>
            <p className="text-sm font-semibold">Réserver la salle des fêtes</p>
            <p className="text-[11px] text-[#5d5a52]">Calendrier des disponibilités et demande en ligne</p>
          </Card>
          {size !== "village" ? (
            <Card
              onClick={() => {
                setClientView("app");
                setAppTab("demarches");
              }}
            >
              <p className="text-sm font-semibold">Suivre un dossier en ligne</p>
              <p className="text-[11px] text-[#5d5a52]">État civil, inscription scolaire, urbanisme : suivi et pièces à fournir (espace habitant)</p>
            </Card>
          ) : (
            <Card onClick={() => onGo("contact")}>
              <p className="text-sm font-semibold">Écrire au secrétariat</p>
              <p className="text-[11px] text-[#5d5a52]">Une question sur une démarche ? Réponse par e-mail.</p>
            </Card>
          )}
        </div>
      </Block>
    </div>
  );
}

/* ── Salle des fêtes : calendrier public + demande ───────────────────────── */
const HALL = "Salle des fêtes";
const HALL_SLOTS = ["Journée (9 h – 18 h)", "Soirée (18 h – 1 h)", "Week-end complet"];

function SalleDesFetes() {
  const bookings = useDemoStore((s) => s.roomBookings);
  const createRoomBooking = useDemoStore((s) => s.createRoomBooking);
  const mounted = useMounted();
  const [picked, setPicked] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [people, setPeople] = useState(40);
  const [slot, setSlot] = useState(HALL_SLOTS[1]);
  const [insurance, setInsurance] = useState(false);
  const [sending, setSending] = useState(false);
  const [sentRef, setSentRef] = useState<string | null>(null);

  const status = useMemo(() => {
    const m = new Map<string, "validee" | "demande">();
    for (const b of bookings) {
      if (b.resource !== HALL || (b.status !== "validee" && b.status !== "demande")) continue;
      const k = dayKey(new Date(b.date));
      if (m.get(k) !== "validee") m.set(k, b.status);
    }
    return m;
  }, [bookings]);

  const days = useMemo(() => {
    if (!mounted) return [];
    const start = new Date();
    start.setHours(12, 0, 0, 0);
    return Array.from({ length: 28 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [mounted]);

  const submit = async () => {
    if (!picked || !name.trim()) {
      toast("Choisissez une date libre et indiquez votre nom", "warn");
      return;
    }
    setSending(true);
    await sleep(700);
    const d = new Date(`${picked}T18:00:00`);
    createRoomBooking({ resource: HALL, date: d.toISOString(), slot, applicant: name.trim().slice(0, 60), people: Math.max(1, Math.min(200, people)) });
    const ref = useDemoStore.getState().roomBookings[0]?.ref ?? "SAL";
    setSentRef(ref);
    setSending(false);
    setPicked(null);
    toast("Demande envoyée à la mairie 📬", "success");
  };

  return (
    <div>
      <Block title="Salle des fêtes">
        <Card>
          <p className="text-xs text-[#4a463e]">
            Capacité 120 personnes · cuisine équipée · accessible en fauteuil roulant. Tarifs votés par le conseil municipal (délibération DEL-2026-041, dans « Vie municipale »).
          </p>
        </Card>
      </Block>

      <Block title="Disponibilités (4 semaines)">
        <div data-tour="site-calendar">
          {!mounted ? (
            <div className="flex h-40 items-center justify-center rounded-xl bg-white">
              <Loader2 className="h-5 w-5 animate-spin text-[var(--c-primary)]" />
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-1">
              {["L", "M", "M", "J", "V", "S", "D"].map((l, i) => (
                <span key={i} className="text-center text-[10px] font-semibold text-[#77736a]">{l}</span>
              ))}
              {Array.from({ length: (days[0].getDay() + 6) % 7 }, (_, i) => (
                <span key={`pad${i}`} />
              ))}
              {days.map((d) => {
                const k = dayKey(d);
                const st = status.get(k);
                const isPicked = picked === k;
                return (
                  <button
                    key={k}
                    disabled={!!st}
                    onClick={() => setPicked(k)}
                    aria-label={`${d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}${st === "validee" ? " — réservé" : st === "demande" ? " — demande en cours" : " — libre"}`}
                    className={cn(
                      "flex aspect-square flex-col items-center justify-center rounded-lg text-[11px] font-semibold transition",
                      st === "validee" && "cursor-not-allowed bg-[#b42318]/12 text-[#8a1c13] line-through",
                      st === "demande" && "cursor-not-allowed bg-amber-100 text-amber-800",
                      !st && !isPicked && "bg-white text-[#2a2721] ring-1 ring-black/8 hover:ring-[var(--c-primary)]",
                      isPicked && "bg-[var(--c-primary)] text-white",
                    )}
                  >
                    {d.getDate()}
                  </button>
                );
              })}
            </div>
          )}
          <div className="mt-2 flex flex-wrap gap-3 text-[10px] text-[#5d5a52]">
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-white ring-1 ring-black/15" /> Libre</span>
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-amber-100" /> Demande en cours</span>
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-[#b42318]/20" /> Réservé</span>
          </div>
        </div>
      </Block>

      <Block title="Demander la salle">
        {sentRef ? (
          <Card className="text-center">
            <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <Check className="h-5 w-5" />
            </span>
            <p className="mt-2 text-sm font-semibold">Demande {sentRef} envoyée</p>
            <p className="mt-1 text-xs text-[#4a463e]">La mairie l&apos;examine et vous répond par e-mail. La date apparaît « demande en cours » dans le calendrier.</p>
            <button onClick={() => setSentRef(null)} className="mt-2 text-xs font-semibold text-[var(--c-primary)] underline">Nouvelle demande</button>
          </Card>
        ) : (
          <Card>
            <div className="space-y-2.5">
              <p className="text-xs text-[#4a463e]">
                Date choisie : <span className="font-semibold text-[#1d1b16]">{picked ? new Date(`${picked}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }) : "touchez une date libre"}</span>
              </p>
              <label className="block text-[11px] font-medium text-[#4a463e]">
                Nom ou association
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className="mt-1 h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-sm text-[#1d1b16] focus:border-[var(--c-primary)] focus:outline-none" placeholder="Famille Martin" />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block text-[11px] font-medium text-[#4a463e]">
                  Créneau
                  <select value={slot} onChange={(e) => setSlot(e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-black/15 bg-white px-2 text-xs text-[#1d1b16]">
                    {HALL_SLOTS.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <label className="block text-[11px] font-medium text-[#4a463e]">
                  Personnes
                  <input type="number" min={1} max={120} value={people} onChange={(e) => setPeople(Number(e.target.value) || 1)} className="mt-1 h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-sm text-[#1d1b16]" />
                </label>
              </div>
              <button
                onClick={() => setInsurance(true)}
                className={cn("flex w-full items-center gap-2 rounded-lg border border-dashed px-3 py-2 text-xs", insurance ? "border-emerald-400 bg-emerald-50 text-emerald-800" : "border-black/20 text-[#4a463e] hover:bg-black/5")}
              >
                {insurance ? <Check className="h-4 w-4" /> : <Paperclip className="h-4 w-4" />}
                {insurance ? "Attestation d'assurance jointe (démo)" : "Joindre l'attestation d'assurance"}
              </button>
              <PrimaryButton onClick={submit} disabled={sending}>
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Envoyer la demande
              </PrimaryButton>
            </div>
          </Card>
        )}
      </Block>
    </div>
  );
}

/* ── Agenda ──────────────────────────────────────────────────────────────── */
const EVENTS = [
  { title: "Concert de l'harmonie municipale", place: "Église Saint-Martin · 17 h", inDays: 3 },
  { title: "Séance de cinéma", place: "Salle des fêtes · 20 h 30", inDays: 9 },
  { title: "Course solidaire (5 et 10 km)", place: "Départ devant la mairie · 9 h 30", inDays: 16 },
  { title: "Nuit de la lecture", place: "Bibliothèque · jusqu'à 23 h", inDays: 23 },
];

function Agenda() {
  const posts = useDemoStore((s) => s.posts);
  const mounted = useMounted();
  const now = useNow();
  const news = posts.filter((p) => p.kind !== "alerte" && p.channels.includes("site"));
  return (
    <div>
      <Block title="À venir">
        <ul className="space-y-2">
          {EVENTS.map((e) => {
            const iso = now ? new Date(now + e.inDays * 86400000).toISOString() : "";
            return (
              <li key={e.title}>
                <Card>
                  <div className="flex items-center gap-3">
                    <span className="flex w-12 shrink-0 flex-col items-center rounded-lg bg-[var(--c-primary)] py-1.5 text-white">
                      {mounted ? (
                        <>
                          <span className="text-base font-bold leading-none">{new Date(iso).getDate()}</span>
                          <span className="text-[9px] uppercase">{new Date(iso).toLocaleDateString("fr-FR", { month: "short" })}</span>
                        </>
                      ) : (
                        <span className="h-6" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold leading-snug">{e.title}</p>
                      <p className="text-[11px] text-[#5d5a52]">{e.place}</p>
                    </div>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      </Block>
      <Block title="Toutes les actualités">
        <ul className="space-y-2">
          {news.map((p) => (
            <li key={p.id}>
              <Card>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--c-accent)]">
                  {mounted && <DateText iso={p.publishedAt} opts={{ day: "numeric", month: "long" }} prefix="Publié le " />}
                </p>
                <p className="text-sm font-semibold">{p.title}</p>
                <p className="mt-0.5 text-xs text-[#4a463e]">{p.body}</p>
              </Card>
            </li>
          ))}
        </ul>
      </Block>
    </div>
  );
}

/* ── Infos pratiques ─────────────────────────────────────────────────────── */
function Pratique() {
  const [street, setStreet] = useState(STREETS[0].street);
  const s = STREETS.find((x) => x.street === street) ?? STREETS[0];
  return (
    <div>
      <Block title="Collecte des déchets">
        <Card>
          <label className="block text-[11px] font-medium text-[#4a463e]">
            Votre rue
            <select value={street} onChange={(e) => setStreet(e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-black/15 bg-white px-2 text-sm text-[#1d1b16]">
              {STREETS.map((x) => (
                <option key={x.street}>{x.street}</option>
              ))}
            </select>
          </label>
          <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-black/[0.04] p-2.5">
              <p className="font-semibold text-[var(--c-dark)]">Ordures ménagères</p>
              <p className="text-[#3d3a33]">{s.ordures} matin</p>
            </div>
            <div className="rounded-lg bg-black/[0.04] p-2.5">
              <p className="flex items-center gap-1 font-semibold text-[var(--c-dark)]"><Recycle className="h-3.5 w-3.5" /> Emballages</p>
              <p className="text-[#3d3a33]">{s.emballages}</p>
            </div>
          </div>
        </Card>
      </Block>
      <Block title="École et cantine">
        <Card>
          <p className="flex items-center gap-1.5 text-sm font-semibold text-[var(--c-dark)]">
            <Utensils className="h-4 w-4" /> Menu de la semaine
          </p>
          <ul className="mt-1.5 space-y-1 text-xs text-[#3d3a33]">
            {MENU_CANTINE.map((m) => (
              <li key={m.day}>
                <span className="font-semibold">{m.day} :</span> {m.dish}
              </li>
            ))}
          </ul>
        </Card>
      </Block>
      <Block title="Numéros utiles">
        <Card>
          <ul className="grid grid-cols-2 gap-1.5 text-xs">
            {[
              ["Urgences (Europe)", "112"],
              ["SAMU", "15"],
              ["Police / gendarmerie", "17"],
              ["Pompiers", "18"],
            ].map(([l, n]) => (
              <li key={n} className="flex items-center gap-1.5 rounded-lg bg-black/[0.04] px-2 py-1.5">
                <Phone className="h-3.5 w-3.5 text-[var(--c-primary)]" />
                <span className="font-semibold">{n}</span> <span className="truncate text-[#5d5a52]">{l}</span>
              </li>
            ))}
          </ul>
        </Card>
      </Block>
    </div>
  );
}

/* ── Signaler (bourg / ville) ────────────────────────────────────────────── */
const CATS: { key: ReportCategory; label: string }[] = [
  { key: "voirie", label: "Voirie, trottoir" },
  { key: "eclairage", label: "Éclairage public" },
  { key: "proprete", label: "Propreté" },
  { key: "espaces_verts", label: "Espaces verts" },
];

function Signaler() {
  const createReport = useDemoStore((s) => s.createReport);
  const [cat, setCat] = useState<ReportCategory>("voirie");
  const [address, setAddress] = useState("");
  const [desc, setDesc] = useState("");
  const [photo, setPhoto] = useState(false);
  const [sending, setSending] = useState(false);
  const [ref, setRef] = useState<string | null>(null);

  const submit = async () => {
    if (!address.trim() || !desc.trim()) {
      toast("Indiquez le lieu et décrivez le problème", "warn");
      return;
    }
    setSending(true);
    await sleep(700);
    const id = createReport({ title: desc.trim().slice(0, 80), category: cat, address: address.trim().slice(0, 80), citizen: "Habitant (site)" });
    setRef(useDemoStore.getState().reports.find((r) => r.id === id)?.ref ?? "SIG");
    setSending(false);
    toast("Signalement transmis à la mairie", "success");
  };

  return (
    <Block title="Signaler un problème">
      {ref ? (
        <Card className="text-center">
          <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <Check className="h-5 w-5" />
          </span>
          <p className="mt-2 text-sm font-semibold">Signalement {ref} reçu</p>
          <p className="mt-1 text-xs text-[#4a463e]">Il apparaît aussitôt dans le back-office de la mairie, qui l&apos;assigne au bon service.</p>
          <button onClick={() => { setRef(null); setDesc(""); setAddress(""); setPhoto(false); }} className="mt-2 text-xs font-semibold text-[var(--c-primary)] underline">Nouveau signalement</button>
        </Card>
      ) : (
        <Card>
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {CATS.map((c) => (
                <button key={c.key} onClick={() => setCat(c.key)} aria-pressed={cat === c.key} className={cn("rounded-full px-3 py-1.5 text-xs font-medium", cat === c.key ? "bg-[var(--c-primary)] text-white" : "bg-black/5 text-[#3d3a33]")}>
                  {c.label}
                </button>
              ))}
            </div>
            <input value={address} onChange={(e) => setAddress(e.target.value)} maxLength={80} placeholder="Lieu (ex. rue de l'École, devant le n° 4)" className="h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-sm text-[#1d1b16] focus:border-[var(--c-primary)] focus:outline-none" />
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} maxLength={200} rows={2} placeholder="Décrivez le problème" className="w-full resize-none rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-[#1d1b16] focus:border-[var(--c-primary)] focus:outline-none" />
            <button onClick={() => setPhoto(true)} className={cn("flex w-full items-center gap-2 rounded-lg border border-dashed px-3 py-2 text-xs", photo ? "border-emerald-400 bg-emerald-50 text-emerald-800" : "border-black/20 text-[#4a463e]")}>
              {photo ? <Check className="h-4 w-4" /> : <Camera className="h-4 w-4" />} {photo ? "Photo ajoutée (démo)" : "Ajouter une photo"}
            </button>
            <PrimaryButton onClick={submit} disabled={sending}>
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Envoyer
            </PrimaryButton>
          </div>
        </Card>
      )}
    </Block>
  );
}

/* ── Contact ─────────────────────────────────────────────────────────────── */
function Contact() {
  const [msg, setMsg] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <div>
      <Block title="Contacter la mairie">
        <div className="grid gap-2 @2xl:grid-cols-2">
          <Horaires />
          <Card>
            {sent ? (
              <div className="py-3 text-center">
                <Check className="mx-auto h-6 w-6 text-emerald-600" />
                <p className="mt-1 text-sm font-semibold">Message transmis au secrétariat (démo)</p>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-sm font-semibold text-[var(--c-dark)]">Écrire au secrétariat</p>
                <textarea value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={400} rows={3} placeholder="Votre message" className="w-full resize-none rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-[#1d1b16] focus:border-[var(--c-primary)] focus:outline-none" />
                <PrimaryButton
                  onClick={() => {
                    if (!msg.trim()) return toast("Écrivez votre message", "warn");
                    setSent(true);
                  }}
                >
                  <Send className="h-4 w-4" /> Envoyer
                </PrimaryButton>
                <p className="flex items-center gap-1 text-[10px] text-[#77736a]">
                  <Accessibility className="h-3 w-3" /> Formulaire utilisable au clavier et avec un lecteur d&apos;écran.
                </p>
              </div>
            )}
          </Card>
        </div>
      </Block>
    </div>
  );
}
