/*
path :           components/store/stock/StockOverview.tsx
tag :            ["store", "stock", "overview", "kpi", "server-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Vue synthèse des stocks : nombre de lignes, nombre en
                 alerte seuil, valeur totale du disponible. Server
                 Component pur, calculs dérivés de StockRow[].

flow :           rows → 3 KPI cards.

ecosystem :      Stock = [ ... idem StockTable ... ]
imports :        ["@/components/store/stock/StockTable"]
exports :        ["StockOverview", "StockOverviewProps"]
useBy :          ["@/app/store/[workspaceSlug]/stock/page.tsx"]
userStories :    ["*en tant que professionnel je veux voir un résumé global de mon stock"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type { StockRow } from "@/components/store/stock/StockTable";

export type StockOverviewProps = {
  readonly rows: readonly StockRow[];
};

export function StockOverview({ rows }: StockOverviewProps) {
  let alertCount = 0;
  let totalValue = 0;

  for (const row of rows) {
    const available =
      Number(row.quantity) - Number(row.reservedQuantity);
    const min =
      row.minimumQuantity != null
        ? Number(row.minimumQuantity)
        : null;
    if (min != null && available <= min) alertCount += 1;
    totalValue += available * Number(row.ingredient.unitPrice);
  }

  const cards = [
    { label: "Lignes de stock", value: rows.length },
    { label: "Alertes seuil", value: alertCount },
    {
      label: "Valeur disponible",
      value: `${totalValue.toFixed(2)} €`,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {cards.map((c) => (
        <div
          key={c.label}
          className="rounded-lg border border-border bg-card p-4"
        >
          <p className="text-xs text-muted-foreground">{c.label}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {c.value}
          </p>
        </div>
      ))}
    </div>
  );
}

export default StockOverview;