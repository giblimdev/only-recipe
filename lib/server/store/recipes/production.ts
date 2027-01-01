/*
path :           lib/server/store/recipes/production.ts
tag :            ["store", "recipe", "production", "stock", "transaction"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           G10 — createProduction({ recipeId, siteId, batchCount,
                 session }). Résout ingrédients (RecipeIngredientLink +
                 RecipeComponent récursif si non matérialisés), valide
                 stock disponible, crée les StockMovement(PRODUCTION, ±)
                 dans une transaction unique avec idempotencyKey.
                 [FIX] UnitConversionError importé depuis errors.ts
                 (conversion.ts ne l'exporte pas — instanceof cohérent
                 avec handleError).

flow :           createProduction → validate recipe+site+workspace
                 → validate recipe has output Ingredient (sourceRecipeId)
                 → generate batchId (cuid)
                 → resolveInputs (récursif, matérialisé → consume
                 materialized Ingredient ; non matérialisé → récurse)
                 → validate stock disponible
                 → transaction : create PRODUCTION negative on inputs,
                 PRODUCTION positive on output → update Stock.

ecosystem :      Recipe = [ ... même tableau que conversion.ts ... ]

relatedFiles :   [
                   "@/lib/server/store/recipes/conversion.ts",
                   "@/lib/server/store/recipes/cost.ts",
                   "@/lib/server/store/recipes/guards.ts",
                   "@/lib/server/store/errors.ts",
                 ]

imports :        [
                   "@/lib/prisma",
                   "@/lib/server/store/recipes/conversion",
                   "@/lib/server/store/recipes/guards",
                   "@/lib/server/store/errors",
                 ]

exports :        ["createProduction", "ProductionResult"]

useBy :          [
                   "@/app/store/actions/stock-actions.ts",
                   "@/lib/server/store/stock/movements.ts",
                 ]

userStories :    ["*en tant que professionnel je veux produire une préparation maison"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

import { randomUUID } from "node:crypto";

import { prisma } from "@/lib/prisma";

import {
  convertRecipeUnit,
  type RecipeUnit,
} from "@/lib/server/store/recipes/conversion";
import { UnitConversionError } from "@/lib/server/store/errors";
import {
  assertMemberCanAccessRecipe,
  type AuthSession,
} from "@/lib/server/store/recipes/guards";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type ProductionResult = {
  batchId: string;
  recipeId: string;
  siteId: string;
  producedIngredientId: string;
  producedQuantity: number;
  consumed: Array<{
    ingredientId: string;
    quantity: number;
  }>;
};

/* ------------------------------------------------------------------ */
/* Internes                                                            */
/* ------------------------------------------------------------------ */

type InputNeed = {
  ingredientId: string;
  /** Quantité en defaultUnit de l'ingrédient. */
  quantity: number;
};

async function resolveInputs(
  recipeId: string,
  multiplier: number,
  visited: Set<string>,
): Promise<Map<string, number>> {
  if (visited.has(recipeId)) {
    throw new Error(`Cycle détecté lors de la résolution (${recipeId})`);
  }
  visited.add(recipeId);

  const recipe = await prisma.recipe.findUnique({
    where: { id: recipeId },
    include: {
      ingredients: {
        include: {
          ingredient: { select: { id: true, defaultUnit: true } },
        },
      },
      childComponents: {
        include: {
          childRecipe: {
            select: {
              id: true,
              yieldQuantity: true,
              yieldUnit: true,
              output: { select: { id: true, defaultUnit: true } },
            },
          },
        },
      },
    },
  });

  if (!recipe) {
    throw new Error(`Recette ${recipeId} introuvable`);
  }

  const needs = new Map<string, number>();

  // 1. Ingrédients directs
  for (const line of recipe.ingredients) {
    if (!line.ingredient) {
      throw new Error(
        `Ligne orpheline dans la recette ${recipeId} : ingrédient manquant`,
      );
    }
    const defaultUnit = line.ingredient.defaultUnit as RecipeUnit;
    const qtyInDefault = await convertRecipeUnit(
      Number(line.quantity),
      line.unit as RecipeUnit,
      defaultUnit,
      line.ingredient.id,
    );
    const total = qtyInDefault * multiplier;
    needs.set(line.ingredient.id, (needs.get(line.ingredient.id) ?? 0) + total);
  }

  // 2. Composants
  for (const component of recipe.childComponents) {
    const child = component.childRecipe;

    // Cas matérialisé : l'enfant a un output Ingredient
    if (child.output) {
      const childOutputId = child.output.id;
      const childOutputDefaultUnit = child.output.defaultUnit as RecipeUnit;
      const qtyInOutputUnit = await convertRecipeUnit(
        Number(component.quantity) * multiplier,
        component.unit as RecipeUnit,
        childOutputDefaultUnit,
        childOutputId,
      );
      needs.set(
        childOutputId,
        (needs.get(childOutputId) ?? 0) + qtyInOutputUnit,
      );
      continue;
    }

    // Cas non matérialisé : récursion
    if (child.yieldQuantity === null || child.yieldUnit === null) {
      throw new Error(
        `Sous-recette ${child.id} sans rendement exploitable`,
      );
    }
    const qtyInYieldUnit = await convertRecipeUnit(
      Number(component.quantity) * multiplier,
      component.unit as RecipeUnit,
      child.yieldUnit as RecipeUnit,
    );
    const childMultiplier = qtyInYieldUnit / Number(child.yieldQuantity);
    const childNeeds = await resolveInputs(
      child.id,
      childMultiplier,
      visited,
    );
    for (const [ingId, qty] of childNeeds) {
      needs.set(ingId, (needs.get(ingId) ?? 0) + qty);
    }
  }

  return needs;
}

/* ------------------------------------------------------------------ */
/* Point d'entrée                                                      */
/* ------------------------------------------------------------------ */

export async function createProduction(params: {
  workspaceId: string;
  recipeId: string;
  siteId: string;
  batchCount: number;
  session: AuthSession;
}): Promise<ProductionResult> {
  const { workspaceId, recipeId, siteId, batchCount, session } = params;

  // 1. Autorisation + appartenance
  await assertMemberCanAccessRecipe(session, recipeId, "write");

  const [recipe, site] = await Promise.all([
    prisma.recipe.findUnique({
      where: { id: recipeId },
      include: {
        output: { select: { id: true, defaultUnit: true } },
      },
    }),
    prisma.site.findUnique({
      where: { id: siteId },
      select: { workspaceId: true },
    }),
  ]);

  if (!recipe || recipe.workspaceId !== workspaceId) {
    throw new Error("Recette introuvable dans ce workspace");
  }
  if (!site || site.workspaceId !== workspaceId) {
    throw new Error("Site introuvable dans ce workspace");
  }
  if (!recipe.output) {
    throw new Error(
      "La recette n'a pas d'ingrédient de sortie (sourceRecipeId). Lien requis pour la production.",
    );
  }
  if (recipe.yieldQuantity === null || recipe.yieldUnit === null) {
    throw new Error("La recette n'a pas de rendement (yieldQuantity/yieldUnit)");
  }

  // 2. Résolution des besoins
  const needs = await resolveInputs(recipeId, batchCount, new Set());

  // 3. Validation du stock disponible
  const stockRows = await prisma.stock.findMany({
    where: {
      siteId,
      ingredientId: { in: Array.from(needs.keys()) },
    },
    select: { ingredientId: true, quantity: true, reservedQuantity: true },
  });
  const stockMap = new Map(
    stockRows.map((s) => [
      s.ingredientId,
      Number(s.quantity) - Number(s.reservedQuantity),
    ]),
  );

  for (const [ingId, need] of needs) {
    const available = stockMap.get(ingId) ?? 0;
    if (available < need) {
      throw new Error(
        `Stock insuffisant pour l'ingrédient ${ingId} : besoin ${need}, disponible ${available}`,
      );
    }
  }

  // 4. Quantité produite (en defaultUnit de l'output)
  const outputDefaultUnit = recipe.output.defaultUnit as RecipeUnit;
  const producedQuantity = await convertRecipeUnit(
    Number(recipe.yieldQuantity) * batchCount,
    recipe.yieldUnit as RecipeUnit,
    outputDefaultUnit,
    recipe.output.id,
  );

  const batchId = randomUUID();

  // 5. Transaction : mouvements + stock
  await prisma.$transaction(async (tx) => {
    // Mouvements négatifs sur les inputs
    for (const [ingId, qty] of needs) {
      const idempotencyKey = `production:${recipeId}:${siteId}:${batchId}:${ingId}`;
      await tx.stockMovement.create({
        data: {
          siteId,
          ingredientId: ingId,
          type: "PRODUCTION",
          quantity: -qty,
          idempotencyKey,
          reference: `production:${recipeId}`,
          note: `Production recette ${recipeId} (batch ${batchId})`,
        },
      });
      await tx.stock.update({
        where: { siteId_ingredientId: { siteId, ingredientId: ingId } },
        data: { quantity: { decrement: qty } },
      });
    }

    // Mouvement positif sur l'output
    const outputKey = `production:${recipeId}:${siteId}:${batchId}:${recipe.output!.id}`;
    await tx.stockMovement.create({
      data: {
        siteId,
        ingredientId: recipe.output!.id,
        type: "PRODUCTION",
        quantity: producedQuantity,
        idempotencyKey: outputKey,
        reference: `production:${recipeId}`,
        note: `Production recette ${recipeId} (batch ${batchId})`,
      },
    });
    await tx.stock.update({
      where: {
        siteId_ingredientId: { siteId, ingredientId: recipe.output!.id },
      },
      data: { quantity: { increment: producedQuantity } },
    });
  });

  return {
    batchId,
    recipeId,
    siteId,
    producedIngredientId: recipe.output.id,
    producedQuantity,
    consumed: Array.from(needs.entries()).map(([ingredientId, quantity]) => ({
      ingredientId,
      quantity,
    })),
  };
}