/*
path :           components/store/stock/StockMovementTable.tsx
tag :            ["store", "stock", "movement", "table", "server-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Table des mouvements de stock (historique immuable).
                 Affiche type, ingrédient, site, quantité signée,
                 référence, note, auteur, date.

flow :           rows → <table>.

ecosystem :      Stock = [ ... idem StockTable ... ]
imports :        ["@/lib/generated/prisma/client"]
exports :        ["StockMovementTable", "StockMovementTableProps", "StockMovementRow"]
useBy :          ["@/app/store/[workspaceSlug]/stock/movements/page.tsx"]
userStories :    ["*en tant que professionnel je veux consulter l'historique des mouvements de stock"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type {
  StockMovementType,
  Unit,
} from "@/lib/generated/prisma/client";

export type StockMovementRow = {
  readonly id: string;
  readonly type: StockMovementType;
  readonly quantity: number | string;
  readonly unitCost: number | string | null;
  readonly reference: string | null;
  readonly note: string | null;
  readonly createdAt: string | Date;
  readonly site: { readonly id: string; readonly name: string };
  readonly ingredient: {
    readonly id: string;
    readonly name: string;
    readonly defaultUnit: Unit;
  };
  readonly createdBy: {
    readonly id: string;
    readonly name: string;
  } | null;
};

export type StockMovementTableProps = {
  readonly rows: readonly StockMovementRow[];
};

const TYPE_LABEL: Record<StockMovementType, string> = {
  IN: "Entrée",
  OUT: "Sortie",
  ADJUSTMENT: "Ajustement",
  WASTE: "Perte",
  PRODUCTION: "Production",
};

function formatDate(value: string | Date): string {
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

export function StockMovementTable({
  rows,
}: StockMovementTableProps) {
  if (rows.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Aucun mouvement enregistré.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left">
          <tr>
            <th className="px-3 py-2 font-medium">Date</th>
            <th className="px-3 py-2 font-medium">Type</th>
            <th className="px-3 py-2 font-medium">Ingrédient</th>
            <th className="px-3 py-2 font-medium">Site</th>
            <th className="px-3 py-2 text-right font-medium">Quantité</th>
            <th className="px-3 py-2 font-medium">Référence</th>
            <th className="px-3 py-2 font-medium">Auteur</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const qty = Number(row.quantity);
            const isNegative = qty < 0;
            return (
              <tr key={row.id} className="border-t border-border">
                <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                  {formatDate(row.createdAt)}
                </td>
                <td className="px-3 py-2">{TYPE_LABEL[row.type]}</td>
                <td className="px-3 py-2">{row.ingredient.name}</td>
                <td className="px-3 py-2 text-muted-foreground">
                  {row.site.name}
                </td>
                <td
                  className={`px-3 py-2 text-right tabular-nums ${
                    isNegative ? "text-rose-600" : "text-emerald-600"
                  }`}
                >
                  {qty > 0 ? "+" : ""}
                  {qty}{" "}
                  <span className="text-xs text-muted-foreground">
                    {row.ingredient.defaultUnit}
                  </span>
                </td>
                <td className="px-3 py-2 text-muted-foreground">
                  {row.reference ?? row.note ?? "—"}
                </td>
                <td className="px-3 py-2 text-muted-foreground">
                  {row.createdBy?.name ?? "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default StockMovementTable;