/*
path :           components/store/stock/StockAlerts.tsx
tag :            ["store", "stock", "alerts", "server-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Liste des alertes seuil : lignes où disponible
                 (quantity - reservedQuantity) <= minimumQuantity.

flow :           rows → filtre → liste (vide = rien à signaler).

ecosystem :      Stock = [ ... idem StockTable ... ]
imports :        ["@/components/store/stock/StockTable"]
exports :        ["StockAlerts", "StockAlertsProps"]
useBy :          ["@/app/store/[workspaceSlug]/stock/page.tsx"]
userStories :    ["*en tant que professionnel je veux être alerté quand un stock passe sous le seuil"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type { StockRow } from "@/components/store/stock/StockTable";

export type StockAlertsProps = {
  readonly rows: readonly StockRow[];
};

export function StockAlerts({ rows }: StockAlertsProps) {
  const alerts = rows.filter((row) => {
    const available =
      Number(row.quantity) - Number(row.reservedQuantity);
    const min =
      row.minimumQuantity != null
        ? Number(row.minimumQuantity)
        : null;
    return min != null && available <= min;
  });

  if (alerts.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Aucune alerte. Tous les stocks sont au-dessus du seuil.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {alerts.map((row) => {
        const available =
          Number(row.quantity) - Number(row.reservedQuantity);
        const min = Number(row.minimumQuantity);
        return (
          <li
            key={row.id}
            className="flex items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm"
          >
            <div className="min-w-0">
              <p className="truncate font-medium text-amber-900">
                {row.ingredient.name}
              </p>
              <p className="text-xs text-amber-700">
                {row.site.name}
              </p>
            </div>
            <p className="shrink-0 text-right text-xs text-amber-900 tabular-nums">
              {available} / seuil {min}{" "}
              <span className="text-amber-700">
                ({row.ingredient.defaultUnit})
              </span>
            </p>
          </li>
        );
      })}
    </ul>
  );
}

export default StockAlerts;