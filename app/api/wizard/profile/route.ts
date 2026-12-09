// Enregistre les choix de l'assistant (secteur, besoins, démos proposées), sans donnée personnelle.
// La référence renvoyée est jointe à la prise de rendez-vous sur neuraweb.fr (?demo=<ref>).
import type { NextRequest } from "next/server";
import { DEMO_IDS, NEED_IDS, SECTOR_IDS } from "@/lib/catalog";
import { getServiceSupabase } from "@/lib/supabase-server";
import {
  clientIp,
  dbRate,
  ipHash,
  jsonError,
  jsonOk,
  logSecurity,
  memoryRate,
  newProfileRef,
  profileToken,
  readGuardedJson,
  verifyChallenge,
} from "@/lib/security";
import { cleanCommuneName, isInsee, pickList } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ROUTE = "wizard/profile";

export async function POST(req: NextRequest) {
  const read = await readGuardedJson(req, ROUTE, 4096);
  if ("error" in read) return read.error;
  const b = read.body;
  const h = ipHash(clientIp(req));

  // Pot de miel : on fait croire au robot que tout s'est bien passé
  if (typeof b.website === "string" && b.website.length > 0) {
    logSecurity("honeypot", "medium", req, ROUTE);
    const ref = newProfileRef();
    return jsonOk({ ref, token: profileToken(ref) });
  }
  if (!memoryRate(`pf|${h}`, 6, 10 * 60_000)) {
    logSecurity("rate_limited", "low", req, ROUTE);
    return jsonError("rate_limited", 429, { "Retry-After": "600" });
  }
  const pow = verifyChallenge(req, "profile", b.challenge, b.solution);
  if (!pow.ok) {
    logSecurity(`pow_${pow.reason}`, pow.reason === "signature" || pow.reason === "replay" ? "medium" : "low", req, ROUTE);
    return jsonError("pow", 403);
  }

  // Validation stricte : uniquement des identifiants connus
  const sector = typeof b.sector === "string" && (SECTOR_IDS as string[]).includes(b.sector) ? b.sector : null;
  if (!sector) return jsonError("bad_request", 400);
  const needs = pickList(b.needs, NEED_IDS, 13);
  const demos = pickList(b.demos, DEMO_IDS, 8);
  const size = b.size === "village" || b.size === "bourg" || b.size === "ville" ? b.size : null;
  const communeCode = isInsee(b.communeCode) ? b.communeCode : null;
  const communeName = communeCode ? cleanCommuneName(b.communeName) : null;

  // Limites partagées entre instances : par visiteur et pour tout le site
  if (!(await dbRate(`pf|${h}`, 12, 3600))) {
    logSecurity("rate_limited_db", "medium", req, ROUTE);
    return jsonError("rate_limited", 429, { "Retry-After": "3600" });
  }
  if (!(await dbRate("pf|global", 600, 3600))) {
    logSecurity("global_cap", "high", req, ROUTE);
    return jsonError("busy", 503, { "Retry-After": "600" });
  }

  const ref = newProfileRef();
  const sb = getServiceSupabase();
  if (sb) {
    const { error } = await sb.from("demo_profiles").insert({
      ref,
      sector,
      needs,
      size,
      commune_insee: communeCode,
      commune_name: communeName,
      demos_recommended: demos,
      pow_nonce: pow.nonce,
    });
    if (error?.code === "23505") {
      logSecurity("pow_replay_db", "medium", req, ROUTE);
      return jsonError("pow", 403);
    }
    if (error) console.warn("[demo_profiles]", error.message);
  }
  return jsonOk({ ref, token: profileToken(ref) });
}
