// ============================================================
// lib/security.ts — protections des routes /api/* de la démo
// (serveur uniquement : ne jamais importer depuis un composant client).
//
// Couches, de la moins chère à la plus chère :
//   1. forme de la requête : méthode, origine, Sec-Fetch-Site, en-tête X-Demo,
//      Content-Type JSON, taille du corps ;
//   2. robots déclarés (User-Agent vide, curl, python, navigateurs sans tête…) ;
//   3. limites de débit par IP (mémoire) et globales (base, partagées entre instances) ;
//   4. preuve de travail signée (HMAC), liée à l'IP, à usage unique, avec délai minimal ;
//   5. validation stricte (listes blanches) dans chaque route.
// Les incidents sont journalisés dans `demo_security_events` (IP hachée, jamais en clair).
// ============================================================

import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getServiceSupabase } from "./supabase-server";

const PROD_ORIGINS = ["https://demo.neuraweb.fr"];
const DEV_ORIGINS = ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:3100"];

export function allowedOrigins(): string[] {
  return process.env.NODE_ENV === "production" ? PROD_ORIGINS : [...PROD_ORIGINS, ...DEV_ORIGINS];
}

/* ── Clé de signature ───────────────────────────────────────────────────── */
// Dérivée d'un secret déjà présent (aucun nouveau secret à gérer). Sans lui (dev local),
// clé aléatoire propre au processus : les défis ne valent alors que pour ce processus.
let cachedKey: Buffer | null = null;
function key(): Buffer {
  if (cachedKey) return cachedKey;
  const base = process.env.DEMO_SECURITY_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  cachedKey = base ? createHmac("sha256", base).update("neuraweb-demo-security-v1").digest() : randomBytes(32);
  return cachedKey;
}

const b64url = (buf: Buffer) => buf.toString("base64url");
const sign = (data: string) => b64url(createHmac("sha256", key()).update(data).digest());

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/* ── IP ─────────────────────────────────────────────────────────────────── */
export function clientIp(req: NextRequest): string {
  // Sur Vercel, x-forwarded-for est réécrit par la plateforme (pas falsifiable par le client).
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim().slice(0, 64);
  return (req.headers.get("x-real-ip") || "unknown").slice(0, 64);
}

/** Empreinte d'IP non réversible, renouvelée chaque jour (aucune IP en clair en base). */
export function ipHash(ip: string): string {
  const day = new Date().toISOString().slice(0, 10);
  return createHmac("sha256", key()).update(`ip|${day}|${ip}`).digest("hex").slice(0, 20);
}

/* ── Réponses ───────────────────────────────────────────────────────────── */
const NO_STORE = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
export function jsonError(error: string, status: number, extra: Record<string, string> = {}) {
  return NextResponse.json({ error }, { status, headers: { ...NO_STORE, ...extra } });
}
export function jsonOk(data: unknown) {
  return NextResponse.json(data, { headers: NO_STORE });
}

/* ── Robots déclarés ────────────────────────────────────────────────────── */
const BOT_UA =
  /(curl|wget|python|httpie|go-http-client|java\/|okhttp|node-fetch|axios|undici|aiohttp|scrapy|libwww|perl|ruby|php\/|headlesschrome|phantomjs|puppeteer|playwright|selenium|postman|insomnia|\bbot\b|spider|crawler|scanner)/i;
export function isBotUserAgent(ua: string | null): boolean {
  return !ua || ua.length < 20 || BOT_UA.test(ua);
}

/* ── Journal des incidents (limité pour ne pas se faire inonder) ─────────── */
const logThrottle = new Map<string, number>();
let logWindow = { start: 0, count: 0 };
export function logSecurity(
  kind: string,
  severity: "low" | "medium" | "high",
  req: NextRequest,
  route: string,
  detail?: string,
) {
  const now = Date.now();
  const h = ipHash(clientIp(req));
  const k = `${h}|${kind}`;
  if ((logThrottle.get(k) ?? 0) > now) return;
  logThrottle.set(k, now + 60_000);
  if (now - logWindow.start > 3_600_000) logWindow = { start: now, count: 0 };
  if (++logWindow.count > 300) return;
  if (logThrottle.size > 5000) logThrottle.clear();
  const sb = getServiceSupabase();
  if (!sb) return;
  void sb
    .from("demo_security_events")
    .insert({
      kind,
      severity,
      route,
      ip_hash: h,
      user_agent: (req.headers.get("user-agent") || "").slice(0, 160),
      detail: detail ? detail.slice(0, 200) : null,
    })
    .then(({ error }) => {
      if (error) console.warn("[demo_security_events]", error.message);
    });
}

/* ── Limites de débit ───────────────────────────────────────────────────── */
const hits = new Map<string, { n: number; reset: number }>();
/** Limite en mémoire (par instance). true = autorisé. */
export function memoryRate(keyName: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const e = hits.get(keyName);
  if (!e || now > e.reset) {
    if (hits.size > 20_000) hits.clear();
    hits.set(keyName, { n: 1, reset: now + windowMs });
    return true;
  }
  e.n += 1;
  return e.n <= max;
}

/** Limite partagée entre instances (table demo_rate_limits). Sans base : autorisé. */
export async function dbRate(keyName: string, max: number, windowSeconds: number): Promise<boolean> {
  const sb = getServiceSupabase();
  if (!sb) return true;
  const { data, error } = await sb.rpc("demo_rate_hit", { p_key: keyName.slice(0, 120), p_window_seconds: windowSeconds, p_max: max });
  if (error) {
    console.warn("[demo_rate_hit]", error.message);
    return true;
  }
  return data === true;
}

/* ── Contrôle de forme d'une requête POST ───────────────────────────────── */
/**
 * Lit le corps JSON après les contrôles de forme. Renvoie la réponse d'erreur à
 * retourner telle quelle, ou le corps analysé.
 */
export async function readGuardedJson(
  req: NextRequest,
  route: string,
  maxBytes = 4096,
): Promise<{ error: NextResponse } | { body: Record<string, unknown> }> {
  const origin = req.headers.get("origin");
  if (!origin || !allowedOrigins().includes(origin)) {
    logSecurity("origin", "medium", req, route, origin ?? "absente");
    return { error: jsonError("forbidden", 403) };
  }
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") {
    logSecurity("cross_site", "medium", req, route, site);
    return { error: jsonError("forbidden", 403) };
  }
  if (req.headers.get("x-demo") !== "1") {
    logSecurity("header", "low", req, route);
    return { error: jsonError("forbidden", 403) };
  }
  if (isBotUserAgent(req.headers.get("user-agent"))) {
    logSecurity("bot_ua", "low", req, route);
    return { error: jsonError("forbidden", 403) };
  }
  if (!(req.headers.get("content-type") || "").toLowerCase().startsWith("application/json")) {
    return { error: jsonError("unsupported", 415) };
  }
  const declared = Number(req.headers.get("content-length") || "0");
  if (declared > maxBytes) {
    logSecurity("payload", "medium", req, route, `${declared} octets`);
    return { error: jsonError("too_large", 413) };
  }
  let text: string;
  try {
    text = await req.text();
  } catch {
    return { error: jsonError("bad_request", 400) };
  }
  if (text.length > maxBytes) {
    logSecurity("payload", "medium", req, route, `${text.length} caractères`);
    return { error: jsonError("too_large", 413) };
  }
  try {
    const body = JSON.parse(text);
    if (!body || typeof body !== "object" || Array.isArray(body)) return { error: jsonError("bad_request", 400) };
    return { body: body as Record<string, unknown> };
  } catch {
    return { error: jsonError("bad_request", 400) };
  }
}

/* ── Preuve de travail ──────────────────────────────────────────────────── */
export type PowScope = "profile" | "lead";

const issued = { start: 0, count: 0 };
/** Difficulté adaptée à la charge : plus de défis demandés = plus de calcul par défi. */
function currentDifficulty(): number {
  const now = Date.now();
  if (now - issued.start > 60_000) {
    issued.start = now;
    issued.count = 0;
  }
  issued.count += 1;
  if (issued.count > 200) return 20;
  if (issued.count > 60) return 18;
  return 16;
}

export function issueChallenge(req: NextRequest, scope: PowScope) {
  const payload = {
    s: scope,
    n: b64url(randomBytes(12)),
    t: Date.now(),
    i: ipHash(clientIp(req)).slice(0, 12),
    d: currentDifficulty(),
  };
  const p = b64url(Buffer.from(JSON.stringify(payload)));
  return { challenge: `${p}.${sign(`pow|${p}`)}`, difficulty: payload.d };
}

const usedNonces = new Map<string, number>();
const MIN_AGE_MS = 1200;
const MAX_AGE_MS = 15 * 60_000;

/** Vérifie la preuve. Renvoie le nonce (pour l'unicité en base) ou un code d'erreur. */
export function verifyChallenge(
  req: NextRequest,
  scope: PowScope,
  challenge: unknown,
  solution: unknown,
): { ok: true; nonce: string } | { ok: false; reason: string } {
  if (typeof challenge !== "string" || typeof solution !== "string" || challenge.length > 400 || !/^[a-z0-9]{1,12}$/.test(solution)) {
    return { ok: false, reason: "format" };
  }
  const [p, sig] = challenge.split(".");
  if (!p || !sig || !safeEqual(sig, sign(`pow|${p}`))) return { ok: false, reason: "signature" };
  let payload: { s: string; n: string; t: number; i: string; d: number };
  try {
    payload = JSON.parse(Buffer.from(p, "base64url").toString("utf8"));
  } catch {
    return { ok: false, reason: "format" };
  }
  if (payload.s !== scope) return { ok: false, reason: "scope" };
  const age = Date.now() - payload.t;
  if (age < MIN_AGE_MS) return { ok: false, reason: "too_fast" };
  if (age > MAX_AGE_MS) return { ok: false, reason: "expired" };
  if (payload.i !== ipHash(clientIp(req)).slice(0, 12)) return { ok: false, reason: "ip" };
  const hash = createHash("sha256").update(`${challenge}:${solution}`).digest();
  let zeros = 0;
  for (const byte of hash) {
    if (byte === 0) {
      zeros += 8;
      continue;
    }
    zeros += Math.clz32(byte) - 24;
    break;
  }
  if (zeros < payload.d) return { ok: false, reason: "work" };
  const now = Date.now();
  if ((usedNonces.get(payload.n) ?? 0) > now) return { ok: false, reason: "replay" };
  if (usedNonces.size > 50_000) {
    for (const [k, exp] of usedNonces) if (exp < now) usedNonces.delete(k);
  }
  usedNonces.set(payload.n, now + MAX_AGE_MS);
  return { ok: true, nonce: payload.n };
}

/* ── Profil de l'assistant de choix ─────────────────────────────────────── */
const REF_ALPHABET = "abcdefghijklmnopqrstuvwxyz234567";
export function newProfileRef(): string {
  const bytes = randomBytes(20);
  let s = "dp_";
  for (const b of bytes) s += REF_ALPHABET[b & 31];
  return s;
}
export const PROFILE_REF_RE = /^dp_[a-z2-7]{20}$/;
/** Jeton qui prouve que l'appelant a créé ce profil (aucun stockage nécessaire). */
export function profileToken(ref: string): string {
  return sign(`profile|${ref}`).slice(0, 32);
}
export function checkProfileToken(ref: unknown, token: unknown): ref is string {
  return typeof ref === "string" && PROFILE_REF_RE.test(ref) && typeof token === "string" && safeEqual(token, profileToken(ref));
}
