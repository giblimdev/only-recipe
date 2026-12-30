/*
path :           components/store/recipes/RecipeCostBreakdown.tsx
tag :            ["store", "recipe", "cost", "breakdown", "table"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Tableau du détail de coût : lignes d'ingrédients
                 (quantité, unité, perte %, coût) + sous-recettes
                 (quantité, coût enfant) + ligne de total. Composant
                 de présentation pure (server-safe).

                 ⚠️ Les champs `lines` / `components` / `total` sont lus
                 avec garde défensive car la forme exacte du type
                 `RecipeCostBreakdown` dépend de cost.ts. Si ta
                 structure diffère, adapte uniquement l'extraction.

flow :           breakdown → lines[] → tableau 1 → components[] →
                 tableau 2 → total.

ecosystem :      Recipe = [ ... identique à recipes/page.tsx ... ]

relatedFiles :   [
                   "@/lib/server/store/recipes/cost.ts",
                   "@/components/store/recipes/RecipeCostTab.tsx",
                 ]

imports :        ["@/lib/server/store/recipes/cost"]

exports :        ["RecipeCostBreakdown", "RecipeCostBreakdownProps"]

useBy :          ["@/components/store/recipes/RecipeCostTab.tsx"]

userStories :    ["*en tant que professionnel je veux voir le détail du coût d'une recette"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type { RecipeCostBreakdown as RecipeCostBreakdownType } from "@/lib/server/store/recipes/cost";

export type RecipeCostBreakdownProps = {
  readonly breakdown: RecipeCostBreakdownType;
};

type DefensiveBreakdown = {
  total?: number | string | null;
  lines?: ReadonlyArray<{
    id?: string;
    name?: string;
    quantity?: number | string;
    unit?: string;
    unitPrice?: number | string;
    wastePercent?: number | string;
    cost?: number | string;
  }>;
  components?: ReadonlyArray<{
    id?: string;
    name?: string;
    quantity?: number | string;
    unit?: string;
    cost?: number | string;
  }>;
};

function toNumber(v: unknown): number {
  const n = typeof v === "number" ? v : Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function toStr(v: unknown): string {
  if (v == null) return "—";
  return String(v);
}

export function RecipeCostBreakdown({
  breakdown,
}: RecipeCostBreakdownProps) {
  const b = breakdown as unknown as DefensiveBreakdown;
  const lines = b.lines ?? [];
  const components = b.components ?? [];
  const total = b.total;

  return (
    <div className="space-y-4">
      {lines.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border border-border/60">
          <table className="w-full text-sm">
            <thead className="border-b border-border/60 bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th scope="col" className="px-3 py-2">Ingrédient</th>
                <th scope="col" className="px-3 py-2 text-right">Qté</th>
                <th scope="col" className="px-3 py-2">Unité</th>
                <th scope="col" className="px-3 py-2 text-right">Perte %</th>
                <th scope="col" className="px-3 py-2 text-right">Coût</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {lines.map((l, i) => (
                <tr key={l.id ?? `${l.name ?? "line"}-${i}`}>
                  <td className="px-3 py-2 font-medium text-foreground">
                    {toStr(l.name)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">
                    {toNumber(l.quantity).toFixed(3)}
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">
                    {toStr(l.unit)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">
                    {toNumber(l.wastePercent).toFixed(1)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums font-medium text-foreground">
                    {toNumber(l.cost).toFixed(2)} €
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {components.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border border-border/60">
          <table className="w-full text-sm">
            <thead className="border-b border-border/60 bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th scope="col" className="px-3 py-2">Sous-recette</th>
                <th scope="col" className="px-3 py-2 text-right">Qté</th>
                <th scope="col" className="px-3 py-2">Unité</th>
                <th scope="col" className="px-3 py-2 text-right">Coût</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {components.map((c, i) => (
                <tr key={c.id ?? `${c.name ?? "comp"}-${i}`}>
                  <td className="px-3 py-2 font-medium text-foreground">
                    {toStr(c.name)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">
                    {toNumber(c.quantity).toFixed(3)}
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">
                    {toStr(c.unit)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums font-medium text-foreground">
                    {toNumber(c.cost).toFixed(2)} €
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {lines.length === 0 && components.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Aucune ligne de coût. Recalculez le coût pour générer le détail.
        </p>
      ) : null}

      {total != null ? (
        <div className="flex items-center justify-between border-t border-border/60 pt-3">
          <span className="text-sm font-medium text-foreground">Total</span>
          <span className="text-base font-semibold tabular-nums text-foreground">
            {toNumber(total).toFixed(2)} €
          </span>
        </div>
      ) : null}
    </div>
  );
}

export default RecipeCostBreakdown;