import type { Metadata } from "next";
import { CollectiviteHub } from "@/components/verticals/collectivite/hub";

export const metadata: Metadata = {
  title: "Collectivité — site de mairie, back-office et application",
  description:
    "Démo NeuraWeb : site de la mairie, back-office du secrétariat et application citoyenne reliés en temps réel, adaptés à la taille de la commune.",
};

export default function Page() {
  return <CollectiviteHub />;
}
