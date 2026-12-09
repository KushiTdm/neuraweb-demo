// Défi anti-robots (preuve de travail) pour les formulaires de la démo.
import type { NextRequest } from "next/server";
import { clientIp, ipHash, isBotUserAgent, issueChallenge, jsonError, jsonOk, logSecurity, memoryRate } from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const site = req.headers.get("sec-fetch-site");
  if (req.headers.get("x-demo") !== "1" || (site && site !== "same-origin")) {
    logSecurity("header", "low", req, "wizard/challenge", site ?? undefined);
    return jsonError("forbidden", 403);
  }
  if (isBotUserAgent(req.headers.get("user-agent"))) {
    logSecurity("bot_ua", "low", req, "wizard/challenge");
    return jsonError("forbidden", 403);
  }
  if (!memoryRate(`ch|${ipHash(clientIp(req))}`, 20, 60_000)) {
    logSecurity("rate_limited", "low", req, "wizard/challenge");
    return jsonError("rate_limited", 429, { "Retry-After": "60" });
  }
  const scope = req.nextUrl.searchParams.get("scope");
  if (scope !== "lead" && scope !== "profile") return jsonError("bad_request", 400);
  return jsonOk(issueChallenge(req, scope));
}
