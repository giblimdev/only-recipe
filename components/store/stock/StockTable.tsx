/*
path :           components/store/stock/StockTable.tsx
tag :            ["store", "stock", "table", "server-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Table des stocks. Affiche ingrédient, site, quantité,
                 réservé, disponible (= quantity - reservedQuantity),
                 seuil minimum, valeur. Surligne l'alerte seuil.
                 Server Component pur (lecture seule).

flow :           rows → <table> → alerte visuelle si dispo <= seuil.

ecosystem :      Stock = [
                   "@/app/store/[workspaceSlug]/stock/page.tsx",
                   "@/app/store/actions/stock-actions.ts",
                   "@/lib/server/store/stock/queries.ts",
                   "@/components/store/stock/StockTable.tsx",
                   "@/components/store/stock/StockOverview.tsx",
                   "@/components/store/stock/StockSiteFilter.tsx",
                   "@/components/store/stock/StockAdjustmentDialog.tsx",
                   "@/components/store/stock/StockAlerts.tsx",
                   "@/components/store/stock/StockMovementTable.tsx",
                   "@/components/store/stock/StockMovementFilters.tsx",
                   "@/components/store/stock/StockMovementDialog.tsx",
                 ]

imports :        ["@/lib/generated/prisma/client"]

exports :        ["StockTable", "StockTableProps", "StockRow"]

useBy :          ["@/app/store/[workspaceSlug]/stock/page.tsx"]

userStories :    ["*en tant que professionnel je veux voir l'état de mes stocks par site"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type { Unit } from "@/lib/generated/prisma/client";

export type StockRow = {
  readonly id: string;
  readonly quantity: number | string;
  readonly reservedQuantity: number | string;
  readonly minimumQuantity: number | string | null;
  readonly site: { readonly id: string; readonly name: string };
  readonly ingredient: {
    readonly id: string;
    readonly name: string;
    readonly defaultUnit: Unit;
    readonly unitPrice: number | string;
  };
};

export type StockTableProps = {
  readonly rows: readonly StockRow[];
};

export function StockTable({ rows }: StockTableProps) {
  if (rows.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Aucun stock à afficher.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left">
          <tr>
            <th className="px-3 py-2 font-medium">Ingrédient</th>
            <th className="px-3 py-2 font-medium">Site</th>
            <th className="px-3 py-2 text-right font-medium">Quantité</th>
            <th className="px-3 py-2 text-right font-medium">Réservé</th>
            <th className="px-3 py-2 text-right font-medium">Disponible</th>
            <th className="px-3 py-2 text-right font-medium">Seuil</th>
            <th className="px-3 py-2 text-right font-medium">Valeur</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const qty = Number(row.quantity);
            const reserved = Number(row.reservedQuantity);
            const available = qty - reserved;
            const min =
              row.minimumQuantity != null
                ? Number(row.minimumQuantity)
                : null;
            const value = available * Number(row.ingredient.unitPrice);
            const isAlert = min != null && available <= min;

            return (
              <tr key={row.id} className="border-t border-border">
                <td className="px-3 py-2">{row.ingredient.name}</td>
                <td className="px-3 py-2 text-muted-foreground">
                  {row.site.name}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {qty}{" "}
                  <span className="text-xs text-muted-foreground">
                    {row.ingredient.defaultUnit}
                  </span>
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {reserved}
                </td>
                <td
                  className={`px-3 py-2 text-right tabular-nums ${
                    isAlert ? "font-medium text-amber-600" : ""
                  }`}
                >
                  {available}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {min ?? "—"}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {value.toFixed(2)} €
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default StockTable;