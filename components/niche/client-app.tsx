"use client";

import { useState } from "react";
import { ArrowLeft, Bell, CalendarClock, Check, ChevronRight, Clock, LockKeyhole, MapPin, ShieldCheck } from "lucide-react";
import { NICHES, type NicheId } from "@/lib/niche/configs";
import { EMAIL_MAX, useLiveItems, useNicheStore } from "@/lib/niche/store";
import { cn } from "@/lib/utils";
import { FrameLayer } from "@/components/frame-layer";

const EMAIL_RE = /^[^\s@]{1,40}@[^\s@]{1,30}\.[a-z]{2,10}$/i;

/** Site du client (enseigne fictive) tel qu'il s'affiche sur un téléphone. */
export function NicheClientApp({ niche }: { niche: NicheId }) {
  const c = NICHES[niche];
  const phone = useNicheStore((s) => s.phone[niche]);
  const setPhone = useNicheStore((s) => s.setPhone);
  const running = useNicheStore((s) => s.seq[niche].running);
  const style = {
    "--n-accent": c.palette.accent,
    "--n-ink": c.palette.ink,
    "--n-soft": c.palette.soft,
    "--n-paper": c.palette.paper,
  } as React.CSSProperties;

  const back = () => {
    const prev = { items: "home", slots: "items", login: "slots", recap: "login", done: "home", home: "home" } as const;
    setPhone(niche, { screen: prev[phone.screen] });
  };

  return (
    <div style={style} className={cn("flex min-h-full flex-col bg-[var(--n-paper)] text-[var(--n-ink)]", running && "pointer-events-none")}>
      <ClientNotice niche={niche} />
      <header className="flex items-center gap-2 border-b border-black/5 px-4 py-3">
        {phone.screen !== "home" ? (
          <button onClick={back} aria-label="Retour" className="-ml-1 flex h-8 w-8 items-center justify-center rounded-full hover:bg-black/5">
            <ArrowLeft className="h-4 w-4" />
          </button>
        ) : null}
        <div className="min-w-0">
          <p className="truncate font-serif text-[15px] font-semibold leading-tight">{c.brand}</p>
          <p className="truncate text-[11px] opacity-60">{c.baseline}</p>
        </div>
      </header>

      <div className="flex-1 px-4 py-4">
        {phone.screen === "home" && <Home niche={niche} />}
        {phone.screen === "items" && <Items niche={niche} />}
        {phone.screen === "slots" && <Slots niche={niche} />}
        {phone.screen === "login" && <Login niche={niche} />}
        {phone.screen === "recap" && <Recap niche={niche} />}
        {phone.screen === "done" && <Done niche={niche} />}
      </div>
    </div>
  );
}

function PrimaryButton({ children, onClick, disabled }: { children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--n-accent)] px-4 text-sm font-semibold text-white transition active:scale-[0.99] disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function StepTitle({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="mb-3">
      <h3 className="font-serif text-lg font-semibold leading-snug">{children}</h3>
      {hint && <p className="mt-0.5 text-xs opacity-60">{hint}</p>}
    </div>
  );
}

function Home({ niche }: { niche: NicheId }) {
  const c = NICHES[niche];
  const setPhone = useNicheStore((s) => s.setPhone);
  const items = useLiveItems(niche).filter((i) => i.active);
  const cta = { beaute: "Prendre rendez-vous", sante: "Prendre rendez-vous", sport: "Essayer un cours", tourisme: "Réserver une sortie", commerce: "Commander", artisan: "Demander une visite" }[niche];
  return (
    <div className="space-y-5">
      <section className="rounded-2xl bg-[var(--n-soft)] p-4">
        <p className="font-serif text-xl font-semibold leading-snug">{c.hero}</p>
        <div className="mt-4">
          <PrimaryButton onClick={() => setPhone(niche, { screen: "items" })}>
            {cta} <ChevronRight className="h-4 w-4" />
          </PrimaryButton>
        </div>
      </section>
      <section>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide opacity-50">{c.itemsTitle}</p>
        <ul className="divide-y divide-black/5 rounded-2xl border border-black/5 bg-white">
          {items.slice(0, 3).map((i) => (
            <li key={i.id}>
              <button
                onClick={() => setPhone(niche, { itemId: i.id, slot: null, screen: i.stock === 0 ? "items" : "slots" })}
                className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-sm transition hover:bg-black/[0.03]"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{i.name}</span>
                  <span className="block text-[11px] opacity-55">{i.stock === 0 ? "Épuisé" : i.meta}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5">
                  {i.price && <span className="font-mono text-xs">{i.price}</span>}
                  <ChevronRight className="h-4 w-4 opacity-35" />
                </span>
              </button>
            </li>
          ))}
        </ul>
        {items.length > 3 && (
          <button onClick={() => setPhone(niche, { screen: "items" })} className="mt-2 text-xs font-medium underline underline-offset-2 opacity-70">
            Tout voir ({items.length})
          </button>
        )}
      </section>
      <section className="space-y-1.5 text-xs opacity-70">
        <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> {c.baseline.split("·")[1]?.trim()}</p>
        <p className="flex items-center gap-2"><Clock className="h-3.5 w-3.5" /> Réponse sous 24 h ouvrées</p>
      </section>
    </div>
  );
}

function Items({ niche }: { niche: NicheId }) {
  const c = NICHES[niche];
  const phone = useNicheStore((s) => s.phone[niche]);
  const setPhone = useNicheStore((s) => s.setPhone);
  const items = useLiveItems(niche).filter((i) => i.active);
  return (
    <div>
      <StepTitle hint="Étape 1 sur 3">{c.itemsTitle}</StepTitle>
      <ul className="space-y-2">
        {items.map((i) => {
          const on = phone.itemId === i.id;
          const out = i.stock === 0;
          return (
            <li key={i.id}>
              <button
                disabled={out}
                onClick={() => setPhone(niche, { itemId: i.id, screen: "slots" })}
                className={cn(
                  "flex w-full items-center justify-between gap-3 rounded-xl border bg-white px-3.5 py-3 text-left text-sm transition",
                  on ? "border-[var(--n-accent)] ring-2 ring-[var(--n-accent)]/20" : "border-black/8 hover:border-black/20",
                  out && "opacity-45",
                )}
              >
                <span className="min-w-0">
                  <span className="block font-medium">{i.name}</span>
                  <span className="block text-[11px] opacity-55">
                    {i.meta}
                    {i.stock !== undefined && (out ? " · Épuisé" : i.stock <= 3 ? ` · plus que ${i.stock}` : "")}
                  </span>
                </span>
                {i.price ? <span className="shrink-0 font-mono text-xs">{i.price}</span> : <ChevronRight className="h-4 w-4 shrink-0 opacity-40" />}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Slots({ niche }: { niche: NicheId }) {
  const c = NICHES[niche];
  const phone = useNicheStore((s) => s.phone[niche]);
  const setPhone = useNicheStore((s) => s.setPhone);
  const item = useLiveItems(niche).find((i) => i.id === phone.itemId);
  const closed = useNicheStore((s) => s.settings[niche].closedSlots);
  const slots = c.slots.filter((s) => !closed.includes(s));
  return (
    <div>
      <StepTitle hint={`Étape 2 sur 3 · ${item?.name ?? ""}`}>{c.slotsTitle}</StepTitle>
      {slots.length === 0 && <p className="text-sm opacity-60">Plus de disponibilité cette semaine.</p>}
      <div className="grid grid-cols-2 gap-2">
        {slots.map((sl) => {
          const on = phone.slot === sl;
          return (
            <button
              key={sl}
              onClick={() => setPhone(niche, { slot: sl, screen: "login" })}
              className={cn(
                "min-h-11 rounded-xl border bg-white px-2 py-2 text-[13px] font-medium transition",
                on ? "border-[var(--n-accent)] bg-[var(--n-accent)] text-white" : "border-black/8 hover:border-black/25",
              )}
            >
              {sl}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Login({ niche }: { niche: NicheId }) {
  const phone = useNicheStore((s) => s.phone[niche]);
  const setPhone = useNicheStore((s) => s.setPhone);
  const [touched, setTouched] = useState(false);
  const valid = EMAIL_RE.test(phone.email.trim());
  return (
    <div>
      <StepTitle hint="Étape 3 sur 3">Connexion</StepTitle>
      <label className="block text-xs font-medium opacity-70" htmlFor={`email-${niche}`}>
        Votre e-mail
      </label>
      <input
        id={`email-${niche}`}
        type="email"
        inputMode="email"
        autoComplete="off"
        maxLength={EMAIL_MAX}
        value={phone.email}
        onChange={(e) => setPhone(niche, { email: e.target.value })}
        onBlur={() => setTouched(true)}
        placeholder="prenom@exemple.fr"
        className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none focus:border-[var(--n-accent)]"
      />
      {touched && !valid && <p className="mt-1 text-[11px] text-red-700">Adresse e-mail incomplète.</p>}
      <p className="mt-2 flex items-start gap-1.5 text-[11px] opacity-60">
        <LockKeyhole className="mt-px h-3.5 w-3.5 shrink-0" />
        Un code à usage unique vous est envoyé : pas de mot de passe à retenir. (Démo : rien n&apos;est envoyé.)
      </p>
      <div className="mt-4">
        <PrimaryButton disabled={!valid} onClick={() => setPhone(niche, { screen: "recap" })}>
          Continuer
        </PrimaryButton>
      </div>
    </div>
  );
}

function Recap({ niche }: { niche: NicheId }) {
  const c = NICHES[niche];
  const phone = useNicheStore((s) => s.phone[niche]);
  const submit = useNicheStore((s) => s.submit);
  const item = useLiveItems(niche).find((i) => i.id === phone.itemId);
  const [refused, setRefused] = useState(false);
  return (
    <div>
      <StepTitle>Récapitulatif</StepTitle>
      <dl className="space-y-2 rounded-2xl border border-black/5 bg-white p-3.5 text-sm">
        <Row label={c.itemsTitle} value={item?.name ?? "—"} />
        <Row label={c.slotsTitle} value={phone.slot ?? "—"} />
        <Row label="E-mail" value={phone.email || "—"} />
        {item?.price && <Row label="Total" value={item.price} />}
      </dl>
      <p className="mt-2 flex items-center gap-1.5 text-[11px] opacity-60">
        <ShieldCheck className="h-3.5 w-3.5" /> Vos données servent uniquement à cette {c.noun}.
      </p>
      <div className="mt-4">
        <PrimaryButton onClick={() => setRefused(submit(niche, "visitor") === null)}>{c.confirmLabel}</PrimaryButton>
        {refused && <p className="mt-2 text-[11px] text-red-700">Ce choix n&apos;est plus disponible : revenez en arrière pour en prendre un autre.</p>}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="shrink-0 text-xs opacity-55">{label}</dt>
      {/* Texte saisi par le visiteur : rendu comme texte (React échappe), tronqué */}
      <dd className="min-w-0 truncate text-right font-medium">{value}</dd>
    </div>
  );
}

function Done({ niche }: { niche: NicheId }) {
  const c = NICHES[niche];
  const phone = useNicheStore((s) => s.phone[niche]);
  const req = useNicheStore((s) => s.requests.find((r) => r.id === phone.requestId));
  const setPhone = useNicheStore((s) => s.setPhone);
  const item = useLiveItems(niche).find((i) => i.id === req?.itemId);
  const confirmed = req?.status === "validee";
  const refused = req?.status === "refusee";
  return (
    <div className="space-y-4">
      <div className={cn("rounded-2xl p-4", confirmed ? "bg-[var(--n-accent)] text-white" : "bg-[var(--n-soft)]")}>
        <p className="flex items-center gap-2 text-sm font-semibold">
          {confirmed ? <Check className="h-4 w-4" /> : <CalendarClock className="h-4 w-4" />}
          {confirmed ? "Confirmé" : refused ? "Créneau indisponible" : "Demande envoyée"}
        </p>
        <p className="mt-1.5 text-sm leading-snug opacity-90">
          {confirmed ? c.confirmedText : refused ? "Un autre créneau vous est proposé par e-mail." : `En attente de confirmation par ${c.staff}.`}
        </p>
        {req && (
          <p className="mt-3 font-mono text-[11px] opacity-75">
            {req.ref} · {item?.name} · {req.slot}
          </p>
        )}
      </div>
      <button onClick={() => setPhone(niche, { screen: "home", itemId: null, slot: null, requestId: null })} className="text-xs font-medium underline underline-offset-2 opacity-70">
        Retour à l&apos;accueil
      </button>
    </div>
  );
}

/** Notification reçue par le client (confirmation), affichée comme une notification du téléphone. */
function ClientNotice({ niche }: { niche: NicheId }) {
  const notice = useNicheStore((s) => s.notices.find((n) => n.niche === niche && n.audience === "client"));
  const [seen, setSeen] = useState<string | null>(null);
  if (!notice || seen === notice.id) return null;
  // sur mobile, la page défile : la notification reste visible en haut de l'écran
  return (
    <FrameLayer>
    <button
      onClick={() => setSeen(notice.id)}
      className="pointer-events-auto sticky top-0 z-10 m-2 flex items-start gap-2.5 rounded-2xl bg-white/95 p-3 text-left text-[var(--n-ink)] shadow-lg ring-1 ring-black/5 backdrop-blur"
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--n-accent)] text-white">
        <Bell className="h-3.5 w-3.5" />
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-semibold">{notice.title}</span>
        <span className="block text-[11px] leading-snug opacity-70">{notice.body}</span>
      </span>
    </button>
    </FrameLayer>
  );
}
