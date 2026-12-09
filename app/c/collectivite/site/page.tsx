import type { Metadata } from "next";
import { CollectiviteSiteStandalone } from "@/components/verticals/collectivite/hub";

export const metadata: Metadata = {
  title: "Site de mairie — maquette de démonstration",
  description: "Maquette non officielle d'un site de mairie (données fictives) : démarches, salle des fêtes, vie municipale, alertes. Démo NeuraWeb.",
};

export default function Page() {
  return <CollectiviteSiteStandalone />;
}
