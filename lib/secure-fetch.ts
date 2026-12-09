"use client";

// Appels aux routes protégées de la démo : en-tête X-Demo, défi signé + preuve de travail.
import { solvePow } from "./pow";

export type Scope = "profile" | "lead";

interface Solved {
  challenge: string;
  solution: string;
  /** Réception du défi : le serveur le date à sa création, le délai minimal se compte d'ici. */
  receivedAt: number;
}
interface Prepared {
  at: number;
  promise: Promise<Solved>;
}
const prepared = new Map<Scope, Prepared>();
const MIN_AGE_MS = 1300;

async function fetchAndSolve(scope: Scope): Promise<Solved> {
  const res = await fetch(`/api/wizard/challenge?scope=${scope}`, { headers: { "X-Demo": "1" }, cache: "no-store" });
  if (!res.ok) throw new Error(res.status === 429 ? "rate_limited" : "challenge");
  const { challenge, difficulty } = (await res.json()) as { challenge: string; difficulty: number };
  const receivedAt = Date.now();
  const solution = await solvePow(challenge, difficulty);
  return { challenge, solution, receivedAt };
}

/** Prépare un défi en arrière-plan (ouverture d'un formulaire, début de l'assistant). */
export function prepareChallenge(scope: Scope) {
  const cur = prepared.get(scope);
  if (cur && Date.now() - cur.at < 8 * 60_000) return;
  const p: Prepared = { at: Date.now(), promise: fetchAndSolve(scope) };
  p.promise.catch(() => prepared.delete(scope));
  prepared.set(scope, p);
}

async function takeChallenge(scope: Scope) {
  prepareChallenge(scope);
  const p = prepared.get(scope)!;
  prepared.delete(scope); // usage unique
  const { challenge, solution, receivedAt } = await p.promise;
  const wait = MIN_AGE_MS - (Date.now() - receivedAt);
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  return { challenge, solution };
}

export class ApiError extends Error {
  constructor(public code: string, public status: number) {
    super(code);
  }
}

/** POST JSON protégé. Avec `scope`, joint une preuve de travail (un nouvel essai si elle est refusée). */
export async function securePost<T = unknown>(path: string, body: Record<string, unknown>, scope?: Scope): Promise<T> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const extra = scope ? await takeChallenge(scope) : {};
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Demo": "1" },
      body: JSON.stringify({ ...body, ...extra }),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (res.ok) return data as T;
    if (scope && data.error === "pow" && attempt === 0) continue;
    throw new ApiError(data.error || "server", res.status);
  }
  throw new ApiError("pow", 403);
}
