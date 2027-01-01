/*
path :           lib/server/store/recipes/cost.ts
tag :            ["store", "recipe", "cost", "lazy", "helper"]
projectId :      <MiamMiamListo>
type :           helper
generic :        true

role :           G4 — Mode lazy. isRecipeCostStale(recipeId) parcourt
                 récursivement les composants (propagation lazy : on ne
                 marque pas les descendants au moment de l'update prix).
                 recalculateRecipeCost(recipeId) calcule et persiste
                 estimatedCost + costStale=false. getRecipeCostBreakdown
                 retourne le détail par ligne et par composant.
                 [FIX] UnitConversionError importé depuis errors.ts
                 (conversion.ts ne l'exporte pas — instanceof cohérent
                 avec handleError).

flow :           isRecipeCostStale → load recipe (costStale + childComponents)
                 → if recipe.costStale → true
                 → pour chaque childComponents → récursif → si stale → true
                 → false.
                 recalculateRecipeCost → load recipe + ingredients +
                 components → calcul → update Recipe.

                 Note : le champ Recipe.estimatedCostComputedAt n'existe
                 pas dans le schéma actuel. La détection de staleness
                 repose sur le flag costStale (mis à jour par
                 updateIngredientPrice). Si on ajoute le champ, on
                 pourra détecter les changements de prix des ingrédients
                 directs à la lecture sans dépendre du flag.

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
                   "@/lib/server/store/recipes/conversion.ts",
                   "@/lib/server/store/recipes/allergens.ts",
                   "@/lib/server/store/errors.ts",
                 ]

imports :        [
                   "@/lib/prisma",
                   "@/lib/server/store/recipes/conversion",
                   "@/lib/server/store/errors",
                 ]

exports :        [
                   "isRecipeCostStale",
                   "recalculateRecipeCost",
                   "getRecipeCostBreakdown",
                   "RecipeCostBreakdown",
                 ]

useBy :          [
                   "@/lib/server/store/recipes/queries.ts",
                   "@/app/store/actions/recipe-actions.ts",
                 ]

userStories :    ["*en tant que développeur je veux calculer le coût d'une recette de façon lazy"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

import { prisma } from "@/lib/prisma";

import {
  convertRecipeUnit,
  type RecipeUnit,
} from "@/lib/server/store/recipes/conversion";
import { UnitConversionError } from "@/lib/server/store/errors";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type RecipeCostBreakdown = {
  totalCost: number;
  isStale: boolean;
  computedAt: Date;
  missingCount: number;
  ingredients: Array<{
    ingredientId: string | null;
    name: string;
    quantity: number;
    unit: RecipeUnit;
    unitPrice: number | null;
    lineCost: number | null;
    missing: boolean;
    stale: boolean;
  }>;
  components: Array<{
    recipeId: string;
    title: string;
    quantity: number;
    unit: RecipeUnit;
    componentCost: number | null;
    missing: boolean;
    stale: boolean;
  }>;
};

/* ------------------------------------------------------------------ */
/* isRecipeCostStale — lazy récursif                                   */
/* ------------------------------------------------------------------ */

async function isStaleInternal(
  recipeId: string,
  visited: Set<string>,
): Promise<boolean> {
  if (visited.has(recipeId)) return false;
  visited.add(recipeId);

  const recipe = await prisma.recipe.findUnique({
    where: { id: recipeId },
    select: {
      costStale: true,
      childComponents: { select: { childRecipeId: true } },
    },
  });

  if (!recipe) return false;
  if (recipe.costStale) return true;

  for (const component of recipe.childComponents) {
    if (await isStaleInternal(component.childRecipeId, visited)) {
      return true;
    }
  }

  return false;
}

export async function isRecipeCostStale(recipeId: string): Promise<boolean> {
  return isStaleInternal(recipeId, new Set<string>());
}

/* ------------------------------------------------------------------ */
/* getRecipeCostBreakdown                                              */
/* ------------------------------------------------------------------ */

export async function getRecipeCostBreakdown(
  recipeId: string,
): Promise<RecipeCostBreakdown | null> {
  const recipe = await prisma.recipe.findUnique({
    where: { id: recipeId },
    include: {
      ingredients: {
        orderBy: { displayOrder: "asc" },
        include: {
          ingredient: {
            select: { id: true, defaultUnit: true, unitPrice: true },
          },
        },
      },
      childComponents: {
        orderBy: { displayOrder: "asc" },
        include: {
          childRecipe: {
            select: {
              id: true,
              title: true,
              yieldQuantity: true,
              yieldUnit: true,
              estimatedCost: true,
              costStale: true,
            },
          },
        },
      },
    },
  });

  if (!recipe) return null;

  const ingredientLines: RecipeCostBreakdown["ingredients"] = [];
  const componentLines: RecipeCostBreakdown["components"] = [];

  let totalCost = 0;
  let missingCount = 0;

  // 1. Lignes ingrédient
  for (const line of recipe.ingredients) {
    const lineUnit = line.unit as RecipeUnit;
    const quantity = Number(line.quantity);
    const waste = Number(line.wastePercent);

    if (!line.ingredient) {
      missingCount += 1;
      ingredientLines.push({
        ingredientId: null,
        name: line.name,
        quantity,
        unit: lineUnit,
        unitPrice: null,
        lineCost: null,
        missing: true,
        stale: false,
      });
      continue;
    }

    const defaultUnit = line.ingredient.defaultUnit as RecipeUnit;
    const unitPrice = Number(line.ingredient.unitPrice);

    let lineCost: number | null = null;
    try {
      const qtyInDefault = await convertRecipeUnit(
        quantity,
        lineUnit,
        defaultUnit,
        line.ingredient.id,
      );
      const netQty = qtyInDefault / (1 - waste / 100);
      lineCost = netQty * unitPrice;
      totalCost += lineCost;
    } catch (error) {
      if (!(error instanceof UnitConversionError)) throw error;
      missingCount += 1;
    }

    ingredientLines.push({
      ingredientId: line.ingredient.id,
      name: line.name,
      quantity,
      unit: lineUnit,
      unitPrice,
      lineCost,
      missing: lineCost === null,
      stale: false,
    });
  }

  // 2. Composants (sous-recettes)
  for (const component of recipe.childComponents) {
    const child = component.childRecipe;
    const quantity = Number(component.quantity);
    const unit = component.unit as RecipeUnit;

    if (
      child.yieldQuantity === null ||
      child.yieldUnit === null ||
      child.estimatedCost === null
    ) {
      missingCount += 1;
      componentLines.push({
        recipeId: child.id,
        title: child.title,
        quantity,
        unit,
        componentCost: null,
        missing: true,
        stale: child.costStale,
      });
      continue;
    }

    let componentCost: number | null = null;
    try {
      const yieldQty = Number(child.yieldQuantity);
      const yieldUnit = child.yieldUnit as RecipeUnit;

      const qtyInYieldUnit = await convertRecipeUnit(quantity, unit, yieldUnit);
      const ratio = qtyInYieldUnit / yieldQty;
      componentCost = Number(child.estimatedCost) * ratio;
      totalCost += componentCost;
    } catch (error) {
      if (!(error instanceof UnitConversionError)) throw error;
      missingCount += 1;
    }

    componentLines.push({
      recipeId: child.id,
      title: child.title,
      quantity,
      unit,
      componentCost,
      missing: componentCost === null,
      stale: child.costStale,
    });
  }

  const isStale = await isRecipeCostStale(recipeId);

  return {
    totalCost,
    isStale,
    computedAt: new Date(),
    missingCount,
    ingredients: ingredientLines,
    components: componentLines,
  };
}

/* ------------------------------------------------------------------ */
/* recalculateRecipeCost                                               */
/* ------------------------------------------------------------------ */

export async function recalculateRecipeCost(
  recipeId: string,
): Promise<RecipeCostBreakdown | null> {
  const breakdown = await getRecipeCostBreakdown(recipeId);
  if (!breakdown) return null;

  await prisma.recipe.update({
    where: { id: recipeId },
    data: {
      estimatedCost: breakdown.totalCost,
      costStale: false,
    },
  });

  return { ...breakdown, isStale: false };
}