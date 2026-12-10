"use client";

import { useState } from "react";
import { AlertTriangle, BarChart3, ClipboardList, Package, Settings, ShoppingBasket, Users } from "lucide-react";
import { NICHES, type RequestStatus } from "@/lib/niche/configs";
import { fmtEur, useLiveItems } from "@/lib/niche/store";
import { itemName, useHighlight, useNicheRequests, useSetStatus } from "./admin-kit";
import { AdminShell, Btn, Card, useShell, type AdminTheme } from "./admin-shell";
import { CatalogView, ClientsView, Kpi, SettingsView, StatsView, requestAmount } from "./admin-views";
import { cn } from "@/lib/utils";

const COLUMNS: { status: RequestStatus; title: string; next?: { to: RequestStatus; label: string } }[] = [
  { status: "attente", title: "Nouvelles", next: { to: "validee", label: "Marquer prête" } },
  { status: "validee", title: "Prêtes", next: { to: "terminee", label: "Remise au client" } },
  { status: "terminee", title: "Retirées" },
];

const THEME: AdminTheme = {
  dark: false,
  bg: "#fdfaf2",
  panel: "#ffffff",
  line: "#eadfc4",
  ink: "#2a2213",
  accent: "#8a5a12",
  onAccent: "#ffffff",
  soft: "#f6efdc",
};

/** Fromagerie : préparation des commandes, produits et stock, clients, ventes, réglages. */
export function CommerceAdmin() {
  const [view, setView] = useState("commandes");
  const items = useLiveItems("commerce");
  const fresh = useNicheRequests("commerce").filter((r) => r.status === "attente").length;
  const low = items.filter((i) => (i.stock ?? 99) <= 3).length;
  return (
    <AdminShell
      niche="commerce"
      theme={THEME}
      view={view}
      onView={setView}
      title={NICHES.commerce.brand}
      subtitle="Commandes en ligne · retrait en boutique"
      nav={[
        { id: "commandes", label: "Commandes", icon: ClipboardList, badge: fresh },
        { id: "stock", label: "Produits et stock", icon: Package, badge: low },
        { id: "clients", label: "Clients", icon: Users },
        { id: "ventes", label: "Ventes", icon: BarChart3 },
        { id: "reglages", label: "Réglages", icon: Settings },
      ]}
    >
      {view === "commandes" && <Orders onStock={() => setView("stock")} />}
      {view === "stock" && <CatalogView niche="commerce" title="Produits en vente" stock />}
      {view === "clients" && <ClientsView niche="commerce" loyalty={8} />}
      {view === "ventes" && <StatsView niche="commerce" />}
      {view === "reglages" && <SettingsView niche="commerce" />}
    </AdminShell>
  );
}

function Orders({ onStock }: { onStock: () => void }) {
  const reqs = useNicheRequests("commerce");
  const items = useLiveItems("commerce");
  const highlight = useHighlight("commerce");
  const setStatus = useSetStatus();
  const { open } = useShell();
  const low = items.filter((i) => i.stock !== undefined && i.stock <= 3);
  const today = reqs.filter((r) => r.status !== "refusee");
  const revenue = today.reduce((s, r) => s + requestAmount(r, items), 0);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        <Kpi label="Commandes" value={String(today.length)} />
        <Kpi label="À préparer" value={String(reqs.filter((r) => r.status === "attente").length)} />
        <Kpi label="Montant" value={fmtEur(Math.round(revenue * 100) / 100)} />
      </div>
      {low.length > 0 && (
        <button onClick={onStock} className="flex w-full items-center gap-2 rounded-xl bg-[#fdecd8] px-3 py-2 text-left text-[11px] text-[#7a3d0c]">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          Stock bas : {low.map((i) => `${i.name} (${i.stock})`).join(", ")}. Réapprovisionner →
        </button>
      )}
      <div className="grid grid-cols-3 gap-2">
        {COLUMNS.map((col) => {
          const list = reqs.filter((r) => r.status === col.status);
          return (
            <section key={col.status} className="min-w-0 rounded-xl bg-[#f6efdc] p-2">
              <p className="mb-2 flex items-center justify-between px-1 text-[11px] font-semibold">
                {col.title} <span className="font-mono opacity-60">{list.length}</span>
              </p>
              <ul className="space-y-1.5">
                {list.map((r) => (
                  <li key={r.id} className={cn("rounded-lg bg-white text-[11px] shadow-sm", highlight === r.id && "ring-2 ring-[#8a5a12]")}>
                    <button onClick={() => open(r.id)} className="block w-full p-2 pb-1 text-left">
                      <span className="flex justify-between gap-1 font-mono text-[10px] opacity-55">
                        <span>{r.ref}</span>
                        <span className="truncate">{r.slot}</span>
                      </span>
                      <span className="block truncate font-semibold">{itemName(r)}</span>
                      <span className="block truncate opacity-60">
                        {r.client}
                        {r.flag ? " · payé" : ""}
                      </span>
                    </button>
                    {col.next && (
                      <div className="px-2 pb-2">
                        <Btn small primary onClick={() => setStatus(r.id, col.next!.to)}>
                          {col.next.label}
                        </Btn>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <Card title="Stock en direct" icon={ShoppingBasket}>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px]">
          {items.map((i) => (
            <li key={i.id} className="flex items-center justify-between gap-2">
              <span className="truncate">{i.name}</span>
              <span className={cn("font-mono font-semibold", (i.stock ?? 0) <= 3 ? "text-[#b4512f]" : "")}>{i.stock}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[10px] opacity-55">Chaque commande du site retire une unité. À zéro, le produit s&apos;affiche « Épuisé » sur le site.</p>
      </Card>
    </div>
  );
}
