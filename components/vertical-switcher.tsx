"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Dumbbell, Mountain, Scissors, ShoppingBasket, Stethoscope, Zap, type LucideIcon } from "lucide-react";
import { VERTICAL_LIST } from "@/lib/verticals";
import { NICHES, NICHE_IDS, type NicheId } from "@/lib/niche/configs";
import type { VerticalId } from "@/lib/types";
import { cn } from "@/lib/utils";
import { VerticalIcon } from "@/components/brand/icons";

export const NICHE_ICON: Record<NicheId, LucideIcon> = {
  beaute: Scissors,
  sante: Stethoscope,
  sport: Dumbbell,
  tourisme: Mountain,
  commerce: ShoppingBasket,
  artisan: Zap,
};

const NICHE_SECTOR: Record<NicheId, string> = {
  beaute: "Salon",
  sante: "Cabinet de santé",
  sport: "Salle de sport",
  tourisme: "Activités, tourisme",
  commerce: "Commerce",
  artisan: "Artisan",
};

type Entry = { key: string; href: string; name: string; sector: string; icon: React.ReactNode };

function entries(): Entry[] {
  return [
    ...VERTICAL_LIST.map((v) => ({ key: v.id, href: `/${v.slug}`, name: v.name, sector: v.sector, icon: <VerticalIcon id={v.id} className="h-6 w-6 text-sky-300" /> })),
    ...NICHE_IDS.map((n) => {
      const Icon = NICHE_ICON[n];
      return { key: n, href: `/n/${n}`, name: NICHES[n].brand, sector: NICHE_SECTOR[n], icon: <Icon className="h-5 w-5 text-sky-300" /> };
    }),
  ];
}

/** Passe d'une démo connectée à l'autre sans repasser par l'accueil. */
export function VerticalSwitcher({ current, label }: { current: VerticalId | NicheId; /** nom affiché (ex. commune personnalisée) */ label?: string }) {
  const [open, setOpen] = useState(false);
  const list = entries();
  const cur = list.find((e) => e.key === current) ?? list[0];
  const curName = label || cur.name;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Changer de démo (actuelle : ${curName})`}
        className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-sm font-medium text-white transition hover:border-sky-400/40"
      >
        {cur.icon}
        <span className="hidden max-w-[12rem] truncate sm:inline">{curName}</span>
        <ChevronDown className={cn("h-4 w-4 text-white/50 transition", open && "rotate-180")} />
      </button>

      {open && (
        <div role="menu" className="absolute left-0 top-full z-50 mt-2 max-h-[70vh] w-64 overflow-y-auto rounded-2xl border border-white/12 bg-navy-900 p-1.5 shadow-2xl">
          {list.map((e) => (
            <Link
              key={e.key}
              href={e.href}
              role="menuitem"
              className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 transition", e.key === current ? "bg-white/8" : "hover:bg-white/5")}
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center">{e.icon}</span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-white">{e.name}</span>
                <span className="block truncate text-xs text-white/45">{e.sector}</span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
