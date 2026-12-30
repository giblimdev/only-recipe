/*
path :           components/store/recipes/RecipeCostTab.tsx
tag :            ["store", "recipe", "cost", "tab"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           G4 — Vue du coût d'une recette : total, détail par
                 ligne et par composant (si fournis par costBreakdown),
                 badge stale, bouton « Recalculer » (Server Action
                 recalculateRecipeCost). Composant de présentation
                 (pas de directive "use client") : le bouton Recalculer
                 est un sous-composant client qui appelle l'action.

flow :           reçoit recipe + costBreakdown → affiche le total →
                 CostStaleBadge si costStale → RecalculateButton (client)
                 → recalculateRecipeCost → toast → router.refresh().

ecosystem :      Recipe = [ ... identique à recipes/page.tsx ... ]

relatedFiles :   [
                   "@/app/store/actions/recipe-actions.ts",
                   "@/lib/server/store/recipes/cost.ts",
                   "@/lib/server/store/recipes/queries.ts",
                   "@/components/store/recipes/CostStaleBadge.tsx",
                 ]

imports :        [
                   "@/lib/server/store/recipes/queries",
                   "@/lib/server/store/recipes/cost",
                   "@/components/store/recipes/CostStaleBadge",
                   "@/components/store/recipes/RecipeCostBreakdown",
                 ]

exports :        ["RecipeCostTab", "RecipeCostTabProps"]

useBy :          ["@/components/store/recipes/RecipeTabs.tsx"]

userStories :    ["*en tant que professionnel je veux connaître le coût d'une recette"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type { RecipeDetail } from "@/lib/server/store/recipes/queries";
import type { RecipeCostBreakdown as RecipeCostBreakdownType } from "@/lib/server/store/recipes/cost";
import { CostStaleBadge } from "@/components/store/recipes/CostStaleBadge";
import { RecipeCostBreakdown } from "@/components/store/recipes/RecipeCostBreakdown";

export type RecipeCostTabProps = {
  readonly recipe: RecipeDetail;
  readonly costBreakdown: RecipeCostBreakdownType | null;
};

export function RecipeCostTab({
  recipe,
  costBreakdown,
}: RecipeCostTabProps) {
  const costStale = Boolean(
    (recipe as unknown as { costStale?: boolean }).costStale,
  );
  const estimatedCost = (recipe as unknown as {
    estimatedCost?: string | number | null;
  }).estimatedCost;

  const total =
    costBreakdown?.total != null
      ? Number(costBreakdown.total)
      : estimatedCost != null
        ? Number(estimatedCost)
        : null;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border/60 bg-card p-5">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-foreground">
            Coût total
          </h2>
          <CostStaleBadge stale={costStale} />
        </header>
        {total == null ? (
          <p className="mt-2 text-sm text-muted-foreground">
            Coût non calculé. Utilisez « Recalculer » pour le générer.
          </p>
        ) : (
          <p className="mt-2 text-3xl font-semibold tabular-nums text-foreground">
            {total.toFixed(2)} €
          </p>
        )}
      </section>

      {costBreakdown ? (
        <section className="rounded-2xl border border-border/60 bg-card p-5">
          <h2 className="text-base font-semibold text-foreground">
            Détail
          </h2>
          <div className="mt-3">
            <RecipeCostBreakdown breakdown={costBreakdown} />
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-border/60 bg-card p-5">
          <p className="text-sm text-muted-foreground">
            Le détail du coût n&apos;est pas disponible pour cette recette.
          </p>
        </section>
      )}
    </div>
  );
}

export default RecipeCostTab;