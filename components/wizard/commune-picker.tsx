"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, MapPin, Search, X } from "lucide-react";
import type { PickedCommune } from "@/lib/wizard-store";

interface GeoCommune {
  nom: string;
  code: string;
  population?: number;
  departement?: { code: string; nom: string };
}

/** Recherche d'une commune (API publique geo.api.gouv.fr, sans cookie ni clé). */
export function CommunePicker({ value, onPick }: { value: PickedCommune | null; onPick: (c: PickedCommune | null) => void }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<GeoCommune[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const ctrl = useRef<AbortController | null>(null);

  useEffect(() => {
    const term = q.trim().slice(0, 60);
    if (term.length < 2) return;
    const t = setTimeout(async () => {
      ctrl.current?.abort();
      const c = new AbortController();
      ctrl.current = c;
      setLoading(true);
      setFailed(false);
      try {
        const res = await fetch(
          `https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(term)}&fields=nom,code,population,departement&boost=population&limit=6`,
          { signal: c.signal, credentials: "omit" },
        );
        const data = (await res.json()) as GeoCommune[];
        setResults(Array.isArray(data) ? data.slice(0, 6) : []);
      } catch (e) {
        if ((e as Error).name !== "AbortError") setFailed(true);
      } finally {
        if (ctrl.current === c) setLoading(false);
      }
    }, 280);
    return () => clearTimeout(t);
  }, [q]);

  if (value) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-lime/30 bg-lime/10 px-3 py-2 text-sm">
        <MapPin className="h-4 w-4 shrink-0 text-lime" />
        <span className="min-w-0 flex-1 truncate text-white">
          {value.nom}
          {value.departement ? <span className="text-white/50"> · {value.departement}</span> : null}
        </span>
        <button onClick={() => onPick(null)} aria-label="Changer de commune" className="rounded-full p-1 text-white/55 hover:text-white">
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  const showList = q.trim().length >= 2 && results.length > 0;
  return (
    <div className="relative">
      <label className="mb-1 block text-xs text-white/55" htmlFor="wizard-commune">
        Voir la démo avec le nom de votre commune (facultatif)
      </label>
      <div className="flex items-center gap-2 rounded-xl border border-white/12 bg-white/5 px-3 focus-within:border-sky-400/60">
        <Search className="h-4 w-4 shrink-0 text-white/40" />
        <input
          id="wizard-commune"
          value={q}
          onChange={(e) => {
            setQ(e.target.value.slice(0, 60));
            if (e.target.value.trim().length < 2) setResults([]);
          }}
          placeholder="Ex. Haubourdin"
          autoComplete="off"
          spellCheck={false}
          className="min-h-11 w-full bg-transparent text-sm text-white placeholder:text-white/35 focus:outline-none"
        />
        {loading && <Loader2 className="h-4 w-4 animate-spin text-white/40" />}
      </div>
      {failed && <p className="mt-1 text-xs text-coral">Recherche indisponible pour le moment.</p>}
      {showList && (
        <ul className="mt-1 max-h-64 overflow-y-auto rounded-xl border border-white/12 bg-navy-900 shadow-2xl">
          {results.map((r) => (
            <li key={r.code}>
              <button
                onClick={() => {
                  onPick({ code: r.code, nom: r.nom, population: r.population, departement: r.departement ? `${r.departement.nom} (${r.departement.code})` : undefined });
                  setQ("");
                  setResults([]);
                }}
                className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-sm transition hover:bg-white/5"
              >
                <span className="text-white">
                  {r.nom} <span className="text-white/45">({r.departement?.code ?? "?"})</span>
                </span>
                {r.population ? <span className="shrink-0 text-xs text-white/40">{r.population.toLocaleString("fr-FR")} hab.</span> : null}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
