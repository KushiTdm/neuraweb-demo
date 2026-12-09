// Suivi léger d'un profil : démo ouverte, copie d'essai créée, commune choisie.
import type { NextRequest } from "next/server";
import { DEMO_IDS } from "@/lib/catalog";
import { getServiceSupabase } from "@/lib/supabase-server";
import { checkProfileToken, clientIp, ipHash, jsonError, jsonOk, logSecurity, memoryRate, readGuardedJson } from "@/lib/security";
import { cleanCommuneName, isInsee } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ROUTE = "wizard/event";

export async function POST(req: NextRequest) {
  const read = await readGuardedJson(req, ROUTE, 1024);
  if ("error" in read) return read.error;
  const b = read.body;
  if (!checkProfileToken(b.ref, b.token)) {
    logSecurity("profile_token", "low", req, ROUTE);
    return jsonError("forbidden", 403);
  }
  if (!memoryRate(`ev|${ipHash(clientIp(req))}`, 40, 10 * 60_000)) {
    logSecurity("rate_limited", "low", req, ROUTE);
    return jsonError("rate_limited", 429, { "Retry-After": "600" });
  }
  let kind: string;
  let value: string;
  let extra: string | null = null;
  if ((b.kind === "demo_open" || b.kind === "instance") && typeof b.value === "string" && DEMO_IDS.includes(b.value)) {
    kind = b.kind;
    value = b.value;
  } else if (b.kind === "commune" && isInsee(b.value)) {
    kind = "commune";
    value = b.value;
    extra = cleanCommuneName(b.name);
  } else {
    return jsonError("bad_request", 400);
  }
  const sb = getServiceSupabase();
  if (sb) {
    const { error } = await sb.rpc("demo_profile_event", { p_ref: b.ref, p_kind: kind, p_value: value, p_extra: extra });
    if (error) console.warn("[demo_profile_event]", error.message);
  }
  return jsonOk({ ok: true });
}
