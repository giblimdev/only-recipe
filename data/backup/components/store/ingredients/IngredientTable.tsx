/*
path :           components/store/ingredients/IngredientTable.tsx
tag :            ["store", "ingredient", "table", "server-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Vue tableau des ingrédients. Server Component. Affiche
                 nom, unité par défaut, prix unitaire, lien vers la
                 fiche ingrédient (slug @unique global).

flow :           Reçoit items (listIngredientsForWorkspace result) →
                 rend table.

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

exports :        ["IngredientTable"]

useBy :          ["@/app/store/[workspaceSlug]/ingredients/page.tsx"]

userStories :    ["*en tant que professionnel je veux lister mes ingrédients"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import Link from "next/link";

type IngredientItem = {
  readonly id: string;
  readonly name: string;
  readonly slug: string | null;
  readonly defaultUnit: string;
  readonly unitPrice: unknown; // Decimal → string
};

export type IngredientTableProps = {
  readonly items: readonly IngredientItem[];
  readonly workspaceSlug: string;
};

export function IngredientTable({
  items,
  workspaceSlug,
}: IngredientTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border/60 bg-card">
      <table className="w-full text-sm">
        <thead className="border-b border-border/60 bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th scope="col" className="px-4 py-3">Nom</th>
            <th scope="col" className="px-4 py-3">Unité</th>
            <th scope="col" className="px-4 py-3 text-right">Prix unitaire</th>
            <th scope="col" className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/40">
          {items.map((item) => (
            <tr key={item.id} className="transition hover:bg-muted/30">
              <td className="px-4 py-3 font-medium text-foreground">
                {item.name}
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                {item.defaultUnit}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                {Number(item.unitPrice).toFixed(4)} €
              </td>
              <td className="px-4 py-3 text-right">
                {item.slug ? (
                  <Link
                    href={`/store/${workspaceSlug}/ingredients/${item.slug}`}
                    className="text-primary underline-offset-4 hover:underline"
                  >
                    Ouvrir
                  </Link>
                ) : (
                  <span className="text-xs text-muted-foreground">sans slug</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default IngredientTable;