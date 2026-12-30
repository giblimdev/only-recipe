/*
path :           components/store/stock/StockSiteFilter.tsx
tag :            ["store", "stock", "filter", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Filtre site pour la page stock. Met à jour le param
                 URL `?siteId=` en préservant les autres params.

flow :           select → router.push(?siteId=…)

ecosystem :      Stock = [ ... idem StockTable ... ]
imports :        ["react", "next/navigation"]
exports :        ["StockSiteFilter", "StockSiteFilterProps"]
useBy :          ["@/app/store/[workspaceSlug]/stock/page.tsx"]
userStories :    ["*en tant que professionnel je veux filtrer mes stocks par site"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useRouter, useSearchParams } from "next/navigation";

export type StockSiteFilterProps = {
  readonly sites: readonly {
    readonly id: string;
    readonly name: string;
  }[];
};

export function StockSiteFilter({ sites }: StockSiteFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const current = searchParams.get("siteId") ?? "";

  function onChange(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set("siteId", value);
    else params.delete("siteId");
    const qs = params.toString();
    router.push(qs ? `?${qs}` : "?");
  }

  return (
    <select
      aria-label="Filtrer par site"
      value={current}
      onChange={(e) => onChange(e.target.value)}
      className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <option value="">Tous les sites</option>
      {sites.map((s) => (
        <option key={s.id} value={s.id}>
          {s.name}
        </option>
      ))}
    </select>
  );
}

export default StockSiteFilter;