import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NicheHub } from "@/components/niche/niche-hub";
import { NICHES, NICHE_IDS, isNicheId } from "@/lib/niche/configs";

export const dynamicParams = false;

export function generateStaticParams() {
  return NICHE_IDS.map((niche) => ({ niche }));
}

export async function generateMetadata({ params }: { params: Promise<{ niche: string }> }): Promise<Metadata> {
  const { niche } = await params;
  if (!isNicheId(niche)) return {};
  const c = NICHES[niche];
  return {
    title: `${c.brand} · site et gestion connectés`,
    description: `${c.baseline} : le site du client sur téléphone et l'outil de gestion, reliés en direct. Démo NeuraWeb, données fictives.`,
  };
}

export default async function NichePage({ params }: { params: Promise<{ niche: string }> }) {
  const { niche } = await params;
  if (!isNicheId(niche)) notFound();
  return <NicheHub niche={niche} />;
}
