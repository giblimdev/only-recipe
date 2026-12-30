/*
path :           components/store/ingredients/CostCell.tsx
tag :            ["store", "ingredient", "cost", "cell", "server-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Cellule de coût formatée. Accepte Prisma.Decimal, string
                 ou number (type `unknown`) — Number() coerce au runtime.
                 Précision 6 décimales par défaut pour préserver
                 @db.Decimal(14,6). Server Component pur.

flow :           value + unit? → Number → toFixed → <span>.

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

relatedFiles :   ["@/components/store/ingredients/IngredientTable.tsx"]
imports :        [
                   "@/lib/generated/prisma",
                   "@/components/store/ingredients/UnitBadge.tsx",
                 ]
exports :        ["CostCell", "CostCellProps"]
useBy :          ["@/components/store/ingredients/IngredientTable.tsx"]

userStories :    ["*en tant que professionnel je veux voir le coût d'un ingrédient sans perdre la précision"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type { Unit } from "@/lib/generated/prisma/client";

import { unitLabel } from "@/components/store/ingredients/UnitBadge";

export type CostCellProps = {
  readonly value: unknown;
  readonly unit?: Unit;
  readonly precision?: number;
  readonly className?: string;
};

export function CostCell({
  value,
  unit,
  precision = 6,
  className,
}: CostCellProps) {
  if (value === null || value === undefined || value === "") {
    return (
      <span className={className ? className : "text-muted-foreground"}>—</span>
    );
  }

  const n = Number(value);
  if (!Number.isFinite(n)) {
    return (
      <span className={className ? className : "text-muted-foreground"}>—</span>
    );
  }

  return (
    <span
      className={["tabular-nums", className ?? ""].filter(Boolean).join(" ")}
    >
      {n.toFixed(precision)} €
      {unit ? (
        <span className="ml-1 text-xs text-muted-foreground">
          /{unitLabel(unit)}
        </span>
      ) : null}
    </span>
  );
}

export default CostCell;
