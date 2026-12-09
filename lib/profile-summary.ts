// Résumé lisible d'un profil de l'assistant (e-mails internes). Serveur et client.
import { ALL_DEMOS, NEEDS, SECTORS, type NeedId, type SectorId } from "./catalog";

export interface ProfileRow {
  sector: string;
  needs: string[] | null;
  commune_name?: string | null;
  commune_insee?: string | null;
  size?: string | null;
  demos_opened?: string[] | null;
  instances?: string[] | null;
}

export function describeProfile(p: ProfileRow): string {
  const sector = SECTORS.find((s) => s.id === (p.sector as SectorId))?.label ?? p.sector;
  const needs = (p.needs ?? []).map((n) => NEEDS[n as NeedId]?.label ?? n);
  const opened = (p.demos_opened ?? []).map((d) => ALL_DEMOS.find((x) => x.id === d)?.name ?? d);
  const parts = [`Vous êtes : ${sector}`];
  if (needs.length) parts.push(`Souhaite : ${needs.join(", ")}`);
  if (p.commune_name) parts.push(`Commune : ${p.commune_name}${p.commune_insee ? ` (${p.commune_insee})` : ""}`);
  if (p.size) parts.push(`Taille : ${p.size}`);
  if (opened.length) parts.push(`Démos ouvertes : ${opened.join(", ")}`);
  if (p.instances?.length) parts.push(`Espaces d'essai créés : ${p.instances.join(", ")}`);
  return parts.join(" · ");
}
