// ============================================================
// app/api/lead/route.ts
// Sollicitations de la démo (formulaire « Discuter de votre projet » + escalade
// depuis l'assistant). En parallèle :
//   (a) insert dans Supabase `demo_leads` via service-role (→ Realtime →
//       notification dans le cockpit mobile) ;
//   (b) e-mail de notification via Resend (contact@neuraweb.fr).
// Best-effort : succès tant que l'un des deux aboutit.
// Protections (lib/security.ts) : origine, en-tête X-Demo, robots déclarés, taille,
// preuve de travail à usage unique, limites par IP (mémoire + base) et globale.
// Le profil de l'assistant de choix (?ref) est joint à la demande.
// ============================================================

import type { NextRequest } from "next/server";
import { getServiceSupabase } from "@/lib/supabase-server";
import { sendDemoLeadEmail } from "@/lib/email-service";
import { describeProfile, type ProfileRow } from "@/lib/profile-summary";
import {
  PROFILE_REF_RE,
  clientIp,
  dbRate,
  ipHash,
  jsonError,
  jsonOk,
  logSecurity,
  memoryRate,
  readGuardedJson,
  verifyChallenge,
} from "@/lib/security";

// Exécution Node (le SDK Supabase service-role et Resend ne tournent pas sur Edge).
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ROUTE = "lead";
const VALID_SECTORS = new Set(["collectivite", "restaurant", "hotel", "general"]);
const VALID_SOURCES = new Set(["contact", "assistant", "wizard"]);
const EMAIL_RE = /^[^\s@<>"']{1,64}@[^\s@<>"']{1,190}\.[a-z]{2,24}$/i;
// Caractères de contrôle (hors retour à la ligne et tabulation)
const CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(CONTROL_RE, "").trim().slice(0, max) : "");

export async function POST(request: NextRequest) {
  try {
    const read = await readGuardedJson(request, ROUTE, 8192);
    if ("error" in read) return read.error;
    const body = read.body;
    const h = ipHash(clientIp(request));

    // Pot de miel : champ leurre rempli = robot → on acquitte sans rien traiter.
    if (typeof body.company === "string" && body.company.trim().length > 0) {
      logSecurity("honeypot", "medium", request, ROUTE);
      return jsonOk({ success: true, emailSent: false });
    }
    if (!memoryRate(`lead|${h}`, 4, 10 * 60_000)) {
      logSecurity("rate_limited", "low", request, ROUTE);
      return jsonError("Trop de demandes. Réessayez dans quelques minutes.", 429, { "Retry-After": "600" });
    }
    const pow = verifyChallenge(request, "lead", body.challenge, body.solution);
    if (!pow.ok) {
      logSecurity(`pow_${pow.reason}`, pow.reason === "signature" || pow.reason === "replay" ? "medium" : "low", request, ROUTE);
      return jsonError("pow", 403);
    }

    const name = clean(body.name, 120);
    const email = clean(body.email, 200);
    const message = clean(body.message, 4000);
    if (!name || !email || !message) {
      return jsonError("Merci de renseigner votre nom, votre e-mail et votre message.", 400);
    }
    if (!EMAIL_RE.test(email)) {
      return jsonError("Adresse e-mail invalide.", 400);
    }
    // Liens en masse = spam
    if ((message.match(/https?:\/\//gi) ?? []).length > 3) {
      logSecurity("spam_links", "medium", request, ROUTE);
      return jsonError("Message refusé : trop de liens.", 400);
    }

    if (!(await dbRate(`lead|${h}`, 8, 24 * 3600))) {
      logSecurity("rate_limited_db", "medium", request, ROUTE);
      return jsonError("Trop de demandes aujourd'hui. Écrivez-nous à contact@neuraweb.fr.", 429, { "Retry-After": "3600" });
    }
    if (!(await dbRate("lead|global", 120, 3600))) {
      logSecurity("global_cap", "high", request, ROUTE);
      return jsonError("Service momentanément saturé. Écrivez-nous à contact@neuraweb.fr.", 503, { "Retry-After": "600" });
    }

    const sectorRaw = typeof body.sector === "string" ? body.sector.trim().toLowerCase() : "";
    const sector = VALID_SECTORS.has(sectorRaw) ? sectorRaw : "general";
    const source = typeof body.source === "string" && VALID_SOURCES.has(body.source) ? body.source : "contact";
    const context = clean(body.context, 300) || null;
    const profileRef = typeof body.profileRef === "string" && PROFILE_REF_RE.test(body.profileRef) ? body.profileRef : null;

    const supabase = getServiceSupabase();

    // Profil de l'assistant de choix (facultatif) : marqué « lié » et résumé dans l'e-mail
    let profile: string | undefined;
    if (supabase && profileRef) {
      const { data, error } = await supabase.rpc("demo_profile_link", { p_ref: profileRef });
      if (error) console.warn("[demo_profile_link]", error.message);
      else if (data) profile = describeProfile(data as ProfileRow);
    }

    // (a) Insert Supabase (best-effort) + (b) e-mail (best-effort), en parallèle.
    const insertPromise = supabase
      ? supabase
          .from("demo_leads")
          .insert({ name, email, message, sector, source, context, ip: h, demo_profile_ref: profileRef })
          .then(({ error }) => {
            if (error) console.warn("[demo_leads] insert warning:", error.message);
            return !error;
          })
      : Promise.resolve(false);

    const emailPromise = sendDemoLeadEmail({ name, email, message, sector, source, context: context ?? undefined, profile });

    const [inserted, emailResult] = await Promise.all([insertPromise, emailPromise]);

    if (!inserted && !emailResult.success) {
      return jsonError("L'envoi a échoué. Écrivez-nous à contact@neuraweb.fr.", 502);
    }
    return jsonOk({ success: true, emailSent: emailResult.success });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("Demo lead error:", msg);
    return jsonError("Erreur serveur.", 500);
  }
}
