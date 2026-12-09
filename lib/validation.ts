// Validation commune aux routes serveur (listes blanches, nettoyage).

/** Garde les valeurs connues, sans doublon, au plus `max`. */
export function pickList<T extends string>(raw: unknown, allowed: readonly T[], max: number): T[] {
  if (!Array.isArray(raw)) return [];
  const out: T[] = [];
  for (const v of raw) {
    if (typeof v === "string" && (allowed as readonly string[]).includes(v) && !out.includes(v as T)) out.push(v as T);
    if (out.length >= max) break;
  }
  return out;
}

export function isInsee(v: unknown): v is string {
  return typeof v === "string" && /^(?:\d{5}|2[AB]\d{3})$/.test(v);
}

/** Nom de commune : lettres, espaces, tirets, apostrophes ; 80 caractères au plus. */
export function cleanCommuneName(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const s = v.normalize("NFC").replace(/[^\p{L}\p{M}\s'’\-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 80);
  return s || null;
}
