import type { Metadata } from "next";
import { StandaloneApp } from "@/components/standalone";
import { CollectiviteApp } from "@/components/verticals/collectivite/app";

export const metadata: Metadata = { title: "Application citoyenne — démo collectivité" };

export default function Page() {
  return (
    <StandaloneApp vertical="collectivite">
      <CollectiviteApp />
    </StandaloneApp>
  );
}
