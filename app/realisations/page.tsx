import { DEMOS, isPortfolio } from "@/lib/catalog";
import type { Metadata } from "next";
import { Gallery } from "@/components/gallery";

export const metadata: Metadata = {
  title: "Galerie de sites conçus par NeuraWeb",
  description: `${DEMOS.filter(isPortfolio).length} sites complets conçus par NeuraWeb pour des enseignes fictives : hôtel, restaurant, spa, cabinet, salle de sport, boutique. À visiter comme un client.`,
  alternates: { canonical: "/realisations" },
};

export default function RealisationsPage() {
  return <Gallery />;
}
