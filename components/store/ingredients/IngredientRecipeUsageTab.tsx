/*
path :           components/store/ingredients/IngredientRecipeUsageTab.tsx
tag :            ["store", "ingredient", "usage", "tab", "server-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Onglet "Recettes utilisatrices". Liste les RecipeIngredientLink
                 qui référencent cet ingrédient. Server Component pur.
                 Affiche aussi la quantité totale agrégée par recette.

flow :           usages[] (detail.recipeIngredients) → table (recette,
                 quantité, unité, lien fiche).

ecosystem :      Ingredient = [
                   "@/app/store/[workspaceSlug]/ingredient-categories/page.tsx",
                   "@/app/store/[workspaceSlug]/ingredients/[ingredientSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/ingredients/page.tsx",
                   "@/app/store/actions/ingredient-actions.ts",
                   "@/components/store/ingredients/AllergenBadges.tsx",
                   "@/components/store/ingredients/CostCell.tsx",
                   "@/components/store/ingredients/IngredientAllergenPicker.tsx",
                   "@/components/store/ingredients/IngredientAllergensTab.tsx",
                   "@/components/store/ingredients/IngredientCategoriesTab.tsx",
                   "@/components/store/ingredients/IngredientCategoryPicker.tsx",
                   "@/components/store/ingredients/IngredientConversionEditor.tsx",
                   "@/components/store/ingredients/IngredientConversionsTab.tsx",
                   "@/components/store/ingredients/IngredientDialog.tsx",
                   "@/components/store/ingredients/IngredientFilters.tsx",
                   "@/components/store/ingredients/IngredientHeader.tsx",
                   "@/components/store/ingredients/IngredientImportWizard.tsx",
                   "@/components/store/ingredients/IngredientOverviewTab.tsx",
                   "@/components/store/ingredients/IngredientPurchaseTab.tsx",
                   "@/components/store/ingredients/IngredientRecipeUsageTab.tsx",
                   "@/components/store/ingredients/IngredientSourceRecipeTab.tsx",
                   "@/components/store/ingredients/IngredientStockTab.tsx",
                   "@/components/store/ingredients/IngredientTable.tsx",
                   "@/components/store/ingredients/IngredientToolbar.tsx",
                   "@/components/store/ingredients/PurchasePricingFields.tsx",
                   "@/components/store/ingredients/UnitBadge.tsx",
                   "@/components/store/recipes/RecipeProductionLink.tsx",
                   "@/lib/server/store/ingredients/queries.ts",
                   "@/lib/validations/store/ingredient.ts",
                 ]

relatedFiles :   ["@/lib/server/store/ingredients/queries.ts"]
imports :        ["next/link"]
exports :        ["IngredientRecipeUsageTab", "IngredientRecipeUsageTabProps", "UsageRow"]
useBy :          ["@/app/store/[workspaceSlug]/ingredients/[ingredientSlug]/page.tsx"]

userStories :    ["*en tant que professionnel je veux savoir quelles recettes utilisent cet ingrédient"]
status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import Link from "next/link";

export type UsageRow = {
  readonly id: string;
  readonly quantity: string | number;
  readonly unit: string;
  readonly wastePercent: string | number;
  readonly recipe: {
    readonly id: string;
    readonly title: string;
    readonly recipeSlug: string;
  };
};

export type IngredientRecipeUsageTabProps = {
  readonly usages: readonly UsageRow[];
  readonly workspaceSlug: string;
};

export function IngredientRecipeUsageTab({
  usages,
  workspaceSlug,
}: IngredientRecipeUsageTabProps) {
  if (usages.length === 0) {
    return (
      <div className="rounded-2xl border border-border/60 bg-card p-6">
        <h2 className="text-base font-semibold text-foreground">
          Recettes utilisatrices
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Cet ingrédient n&apos;est utilisé dans aucune recette.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <header>
        <h2 className="text-base font-semibold text-foreground">
          Recettes utilisatrices
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {usages.length} utilisation{usages.length > 1 ? "s" : ""}
        </p>
      </header>

      <div className="overflow-x-auto rounded-xl border border-border/60 bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-border/60 bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3">Recette</th>
              <th scope="col" className="px-4 py-3 text-right">Quantité</th>
              <th scope="col" className="px-4 py-3 text-right">Perte</th>
              <th scope="col" className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {usages.map((u) => (
              <tr key={u.id} className="transition hover:bg-muted/30">
                <td className="px-4 py-3 font-medium text-foreground">
                  {u.recipe.title}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {Number(u.quantity).toFixed(3)}{" "}
                  <span className="text-xs text-muted-foreground">{u.unit}</span>
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
                  {Number(u.wastePercent).toFixed(2)} %
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/store/${workspaceSlug}/recipes/${u.recipe.recipeSlug}`}
                    className="text-primary underline-offset-4 hover:underline"
                  >
                    Ouvrir
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default IngredientRecipeUsageTab;