/*
path :           components/store/ingredients/UnitBadge.tsx
tag :            ["store", "ingredient", "unit", "badge", "server-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Badge d'unité (enum Unit Prisma). Affiche un label court
                 et lisible. Server Component pur.
                 Import Unit depuis @/lib/generated/prisma (client custom).

flow :           unit → lookup table → <span> avec classes.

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
imports :        ["@/lib/generated/prisma"]
exports :        ["UnitBadge", "UnitBadgeProps", "unitLabel"]
useBy :          [
                   "@/components/store/ingredients/IngredientTable.tsx",
                   "@/components/store/ingredients/IngredientConversionEditor.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux voir l'unité d'un ingrédient de façon lisible"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type { Unit } from "@/lib/generated/prisma/client";

const UNIT_LABEL: Record<Unit, string> = {
  G: "g",
  KG: "kg",
  MG: "mg",
  ML: "ml",
  CL: "cl",
  L: "l",
  PIECE: "pce",
  CUILLERE_A_CAFE: "c.à.c",
  CUILLERE_A_SOUPE: "c.à.s",
  PINCEE: "pincée",
  PORTION: "portion",
  BOTTLE: "bouteille",
  PACK: "pack",
};

export function unitLabel(unit: Unit): string {
  return UNIT_LABEL[unit] ?? unit;
}

export type UnitBadgeProps = {
  readonly unit: Unit;
  readonly className?: string;
};

export function UnitBadge({ unit, className }: UnitBadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {unitLabel(unit)}
    </span>
  );
}

export default UnitBadge;
