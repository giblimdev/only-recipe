/*
path :           components/store/stock/StockMovementFilters.tsx
tag :            ["store", "stock", "movement", "filter", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Filtres URL des mouvements : siteId, type, from, to.
                 Met à jour la query string en préservant les autres
                 paramètres (compatible avec StockSiteFilter).

flow :           champs → router.push(?siteId=…&type=…&from=…&to=…)

ecosystem :      Stock = [ ... idem StockTable ... ]
imports :        [
                   "react",
                   "next/navigation",
                   "@/lib/generated/prisma/client",
                 ]
exports :        ["StockMovementFilters", "StockMovementFiltersProps"]
useBy :          ["@/app/store/[workspaceSlug]/stock/movements/page.tsx"]
userStories :    ["*en tant que professionnel je veux filtrer l'historique des mouvements"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useRouter, useSearchParams } from "next/navigation";

import type { StockMovementType } from "@/lib/generated/prisma/client";

export type StockMovementFiltersProps = {
  readonly sites: readonly {
    readonly id: string;
    readonly name: string;
  }[];
};

const FIELD_CLASS =
  "h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

const TYPE_OPTIONS: readonly {
  readonly value: StockMovementType;
  readonly label: string;
}[] = [
  { value: "IN", label: "Entrée" },
  { value: "OUT", label: "Sortie" },
  { value: "ADJUSTMENT", label: "Ajustement" },
  { value: "WASTE", label: "Perte" },
  { value: "PRODUCTION", label: "Production" },
];

export function StockMovementFilters({
  sites,
}: StockMovementFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const siteId = searchParams.get("siteId") ?? "";
  const type = searchParams.get("type") ?? "";
  const from = searchParams.get("from") ?? "";
  const to = searchParams.get("to") ?? "";

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    const qs = params.toString();
    router.push(qs ? `?${qs}` : "?");
  }

  function reset() {
    router.push("?");
  }

  const hasFilters = Boolean(siteId || type || from || to);

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="space-y-1">
        <label
          htmlFor="filter-site"
          className="text-xs font-medium text-muted-foreground"
        >
          Site
        </label>
        <select
          id="filter-site"
          value={siteId}
          onChange={(e) => update("siteId", e.target.value)}
          className={FIELD_CLASS}
        >
          <option value="">Tous</option>
          {sites.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <label
          htmlFor="filter-type"
          className="text-xs font-medium text-muted-foreground"
        >
          Type
        </label>
        <select
          id="filter-type"
          value={type}
          onChange={(e) => update("type", e.target.value)}
          className={FIELD_CLASS}
        >
          <option value="">Tous</option>
          {TYPE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <label
          htmlFor="filter-from"
          className="text-xs font-medium text-muted-foreground"
        >
          Du
        </label>
        <input
          id="filter-from"
          type="date"
          value={from}
          onChange={(e) => update("from", e.target.value)}
          className={FIELD_CLASS}
        />
      </div>

      <div className="space-y-1">
        <label
          htmlFor="filter-to"
          className="text-xs font-medium text-muted-foreground"
        >
          Au
        </label>
        <input
          id="filter-to"
          type="date"
          value={to}
          onChange={(e) => update("to", e.target.value)}
          className={FIELD_CLASS}
        />
      </div>

      {hasFilters ? (
        <button
          type="button"
          onClick={reset}
          className="h-10 rounded-lg border border-border px-3 text-sm font-medium text-muted-foreground transition hover:bg-accent"
        >
          Réinitialiser
        </button>
      ) : null}
    </div>
  );
}

export default StockMovementFilters;