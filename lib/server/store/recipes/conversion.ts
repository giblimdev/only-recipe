/*
path :           lib/server/store/recipes/conversion.ts
tag :            ["store", "recipe", "conversion", "unit", "helper"]
projectId :      <MiamMiamListo>
type :           helper
generic :        true

role :           G2 — Conversion d'unités métriques implicites (G↔KG↔MG,
                 ML↔CL↔L) + fallback IngredientUnit (query DB).
                 [FIX] UnitConversionError importé depuis errors.ts
                 (plus de doublon local — instanceof cohérent avec
                 handleError). Le message détaillé (from/to/ingredientId)
                 est construit dans conversion.ts et passé au constructeur.

flow :           convertRecipeUnit(qty, from, to, ingredientId?) →
                 if from === to → return qty
                 if both metric same family → convert
                 if ingredientId → query IngredientUnit → convert
                 else → throw UnitConversionError.

ecosystem :      Recipe = [
                   "@/app/store/[workspaceSlug]/recipes/[recipeSlug]/loading.tsx",
                   "@/app/store/[workspaceSlug]/recipes/[recipeSlug]/not-found.tsx",
                   "@/app/store/[workspaceSlug]/recipes/[recipeSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/recipes/loading.tsx",
                   "@/app/store/[workspaceSlug]/recipes/page.tsx",
                   "@/app/store/actions/recipe-actions.ts",
                   "@/app/store/actions/stock-actions.ts",
                   "@/components/store/recipes/CostStaleBadge.tsx",
                   "@/components/store/recipes/RecipeAllergens.tsx",
                   "@/components/store/recipes/RecipeArchiveDialog.tsx",
                   "@/components/store/recipes/RecipeComponentsEditor.tsx",
                   "@/components/store/recipes/RecipeCostBreakdown.tsx",
                   "@/components/store/recipes/RecipeCostTab.tsx",
                   "@/components/store/recipes/RecipeDetailsForm.tsx",
                   "@/components/store/recipes/RecipeDialog.tsx",
                   "@/components/store/recipes/RecipeDuplicateDialog.tsx",
                   "@/components/store/recipes/RecipeFilters.tsx",
                   "@/components/store/recipes/RecipeGalleryTab.tsx",
                   "@/components/store/recipes/RecipeGrid.tsx",
                   "@/components/store/recipes/RecipeHeader.tsx",
                   "@/components/store/recipes/RecipeIngredientPicker.tsx",
                   "@/components/store/recipes/RecipeIngredientsEditor.tsx",
                   "@/components/store/recipes/RecipeOverviewTab.tsx",
                   "@/components/store/recipes/RecipePrintView.tsx",
                   "@/components/store/recipes/RecipeProductionTab.tsx",
                   "@/components/store/recipes/RecipePublicationChecklist.tsx",
                   "@/components/store/recipes/RecipePublicationTab.tsx",
                   "@/components/store/recipes/RecipeStatusBadge.tsx",
                   "@/components/store/recipes/RecipeStepsEditor.tsx",
                   "@/components/store/recipes/RecipeTable.tsx",
                   "@/components/store/recipes/RecipeTabs.tsx",
                   "@/components/store/recipes/RecipeToolbar.tsx",
                   "@/components/store/recipes/RecipeYieldFields.tsx",
                   "@/lib/server/store/recipes/allergens.ts",
                   "@/lib/server/store/recipes/conversion.ts",
                   "@/lib/server/store/recipes/cost.ts",
                   "@/lib/server/store/recipes/cycles.ts",
                   "@/lib/server/store/recipes/guards.ts",
                   "@/lib/server/store/recipes/index.ts",
                   "@/lib/server/store/recipes/production.ts",
                   "@/lib/server/store/recipes/queries.ts",
                   "@/lib/server/store/recipes/slug.ts",
                   "@/lib/validations/store/recipe.ts",
                 ]

relatedFiles :   [
                   "@/lib/server/store/recipes/cost.ts",
                   "@/lib/server/store/recipes/production.ts",
                 ]

imports :        ["@/lib/prisma", "@/lib/server/store/errors"]

exports :        ["convertRecipeUnit", "isMetricUnit", "RecipeUnit"]

useBy :          [
                   "@/lib/server/store/recipes/cost.ts",
                   "@/lib/server/store/recipes/production.ts",
                   "@/lib/validations/store/ingredient.ts",
                 ]

userStories :    ["*en tant que développeur je veux convertir les unités de recette"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

import { prisma } from "@/lib/prisma";
import { UnitConversionError } from "@/lib/server/store/errors";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type RecipeUnit =
  | "G"
  | "KG"
  | "MG"
  | "ML"
  | "CL"
  | "L"
  | "PIECE"
  | "CUILLERE_A_CAFE"
  | "CUILLERE_A_SOUPE"
  | "PINCEE"
  | "PORTION"
  | "BOTTLE"
  | "PACK";

/* ------------------------------------------------------------------ */
/* Métrique implicite                                                  */
/* ------------------------------------------------------------------ */

const MASS_FACTORS: Record<"MG" | "G" | "KG", number> = {
  MG: 1,
  G: 1000,
  KG: 1_000_000,
};

const VOLUME_FACTORS: Record<"ML" | "CL" | "L", number> = {
  ML: 1,
  CL: 10,
  L: 1000,
};

function isMass(unit: RecipeUnit): unit is "MG" | "G" | "KG" {
  return unit === "MG" || unit === "G" || unit === "KG";
}

function isVolume(unit: RecipeUnit): unit is "ML" | "CL" | "L" {
  return unit === "ML" || unit === "CL" || unit === "L";
}

export function isMetricUnit(unit: RecipeUnit): boolean {
  return isMass(unit) || isVolume(unit);
}

/* ------------------------------------------------------------------ */
/* Conversion métrique pure (sans DB)                                  */
/* ------------------------------------------------------------------ */

function convertMetric(
  quantity: number,
  from: RecipeUnit,
  to: RecipeUnit,
): number | null {
  if (isMass(from) && isMass(to)) {
    const base = quantity * MASS_FACTORS[from];
    return base / MASS_FACTORS[to];
  }
  if (isVolume(from) && isVolume(to)) {
    const base = quantity * VOLUME_FACTORS[from];
    return base / VOLUME_FACTORS[to];
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Conversion via IngredientUnit (DB)                                  */
/* ------------------------------------------------------------------ */

async function convertViaIngredient(
  quantity: number,
  from: RecipeUnit,
  to: RecipeUnit,
  ingredientId: string,
): Promise<number | null> {
  const ingredient = await prisma.ingredient.findUnique({
    where: { id: ingredientId },
    select: { defaultUnit: true },
  });

  if (!ingredient) return null;

  const defaultUnit = ingredient.defaultUnit as RecipeUnit;

  const conversions = await prisma.ingredientUnit.findMany({
    where: {
      ingredientId,
      unit: { in: [from, to] },
    },
    select: { unit: true, factor: true },
  });

  const factorMap = new Map<string, number>();
  for (const c of conversions) {
    factorMap.set(c.unit, Number(c.factor));
  }

  let valueInDefault: number;
  if (from === defaultUnit) {
    valueInDefault = quantity;
  } else {
    const fromFactor = factorMap.get(from);
    if (fromFactor === undefined) return null;
    valueInDefault = quantity * fromFactor;
  }

  if (to === defaultUnit) {
    return valueInDefault;
  }
  const toFactor = factorMap.get(to);
  if (toFactor === undefined) return null;
  return valueInDefault / toFactor;
}

/* ------------------------------------------------------------------ */
/* Point d'entrée                                                      */
/* ------------------------------------------------------------------ */

export async function convertRecipeUnit(
  quantity: number,
  from: RecipeUnit,
  to: RecipeUnit,
  ingredientId?: string,
): Promise<number> {
  if (from === to) return quantity;

  const metric = convertMetric(quantity, from, to);
  if (metric !== null) return metric;

  if (ingredientId) {
    const viaIngredient = await convertViaIngredient(
      quantity,
      from,
      to,
      ingredientId,
    );
    if (viaIngredient !== null) return viaIngredient;
  }

  throw new UnitConversionError(
    `Conversion impossible : ${from} → ${to}${
      ingredientId ? ` (ingredientId=${ingredientId})` : ""
    }`,
  );
}