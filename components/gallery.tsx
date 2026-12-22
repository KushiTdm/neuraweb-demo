"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ExternalLink, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand";
import { HoverClip } from "@/components/hover-clip";
import { BookingCta } from "@/components/booking-cta";
import { TrialButton } from "@/components/wizard/demo-wizard";
import { DEMOS, SECTORS, isPortfolio, type SectorId } from "@/lib/catalog";
import { track } from "@/lib/tracking";

const SECTOR_TITLE: Partial<Record<SectorId, string>> = {
  hotel: "Hôtellerie",
  restaurant: "Restauration",
  beaute: "Beauté et bien-être",
  sante: "Santé",
  sport: "Sport",
  tourisme: "Tourisme",
  commerce: "Commerce et e-commerce",
};

/**
 * Galerie des sites du portfolio : chaque site s'ouvre tel qu'il est en production (pas de bandeau,
 * pas de capture découpée). Là où une gestion existe, le visiteur demande un accès temporaire :
 * une copie rien qu'à lui, effacée au bout de 24 heures.
 */
export function Gallery() {
  const sites = DEMOS.filter(isPortfolio);
  // En tête, les sites animés au défilement ; puis les autres. Chaque groupe est trié par secteur.
  const bySector = (list: typeof sites) => SECTORS.flatMap((s) => list.filter((d) => d.sectors[0] === s.id));
  const animated = bySector(sites.filter((d) => d.clip));
  const others = bySector(sites.filter((d) => !d.clip));
  // L'ancre d'un secteur (#restaurant, #hotel…) va sur la première carte du groupe où il est le plus présent
  const anchor = (sector: SectorId) => {
    const [a, b] = [animated, others].map((group) => group.filter((d) => d.sectors[0] === sector));
    return (a.length > b.length ? a : b)[0]?.id;
  };
  const ordered = [...animated, ...others].map((d) => ({ d, sector: d.sectors[0], first: anchor(d.sectors[0]) === d.id }));

  return (
    <div className="min-h-screen">
      <header className="sticky top-9 z-40 border-b border-white/8 bg-navy-950/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-2.5">
          <Link href="/" aria-label="Retour à l'accueil des démos" className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-white/5 text-white/70 transition hover:text-white">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <Logo withTag={false} />
          <div className="ml-auto">
            <BookingCta />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-16 pt-10">
        <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">Galerie de sites</h1>
        <p className="mt-3 max-w-2xl text-white/65">
          {sites.length} sites complets conçus par NeuraWeb pour des enseignes fictives. Ils s&apos;ouvrent tels qu&apos;un client les verrait : navigation,
          réservation, panier. Quand un site a un espace de gestion, demandez un accès : il est créé pour vous seul et se ferme tout seul au bout de 24 heures.
        </p>

        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ordered.map(({ d, sector, first }) => (
            <li key={d.id} id={first ? sector : undefined} className="scroll-mt-28">
              <article data-clip-card className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]">
                <a href={d.url} target="_blank" rel="noopener noreferrer" onClick={() => track("demo_open", d.id)} className="relative block aspect-[16/10] overflow-hidden bg-navy-900">
                  <Image src={d.image} alt={`Page d'accueil du site ${d.name}`} fill sizes="(max-width: 768px) 92vw, 360px" className="object-cover object-top" />
                  {d.clip && <HoverClip src={d.clip} />}
                </a>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-sky-300">{SECTOR_TITLE[sector]}</p>
                  <h2 className="mt-1 font-display text-lg font-semibold text-white">{d.name}</h2>
                  <p className="mt-1 text-sm text-white/65">{d.summary}</p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-4">
                    <a
                      href={d.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => track("demo_open", d.id)}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-sky-300 px-5 text-sm font-semibold text-navy-950 transition hover:bg-sky-200"
                    >
                      Visiter le site <ExternalLink className="h-4 w-4" />
                    </a>
                    {d.template && <TrialButton demo={d} label="Demander un accès à la gestion" />}
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>

        <p className="mt-12 flex items-start gap-2 text-xs leading-relaxed text-white/45">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Les accès à la gestion ouvrent une copie séparée des données d&apos;exemple : vous ne voyez que votre copie, jamais celles des autres visiteurs, et tout est effacé à
          l&apos;expiration de l&apos;accès.
        </p>
      </main>
    </div>
  );
}
