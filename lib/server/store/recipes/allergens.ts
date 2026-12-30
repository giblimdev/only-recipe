/*
path :           lib/server/store/recipes/allergens.ts
tag :            ["store", "recipe", "allergen", "recursive", "helper"]
projectId :      <MiamMiamListo>
type :           helper
generic :        true

role :           Union récursive des allergènes d'une recette :
                 ingrédients directs (RecipeIngredientLink → Ingredient →
                 IngredientAllergen) + sous-recettes (RecipeComponent →
                 Recipe récursif). Cache par requête (Map).

flow :           resolveRecipeAllergens(recipeId) → Map<recipeId, Allergen[]>
                 → pour chaque RecipeIngredientLink : récupère Ingredient →
                 récupère IngredientAllergen → ajoute
                 → pour chaque RecipeComponent : récurse sur childRecipeId
                 → union + dédoublonnage par allergenId.

ecosystem :      Recipe = [ ... même tableau que conversion.ts ... ]

relatedFiles :   ["@/lib/server/store/recipes/cost.ts"]

imports :        ["@/lib/prisma"]

exports :        ["resolveRecipeAllergens", "AllergenSummary"]

useBy :          [
                   "@/components/store/recipes/RecipeAllergens.tsx",
                   "@/components/store/recipes/RecipePublicationChecklist.tsx",
                 ]

userStories :    ["*en tant que développeur je veux calculer les allergènes d'une recette"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { prisma } from "@/lib/prisma";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type AllergenSummary = {
  id: string;
  name: string;
  description: string | null;
};

/* ------------------------------------------------------------------ */
/* Cache par requête                                                   */
/* ------------------------------------------------------------------ */

type ResolveContext = {
  cache: Map<string, AllergenSummary[]>;
};

/* ------------------------------------------------------------------ */
/* Résolution récursive                                                */
/* ------------------------------------------------------------------ */

async function resolveInternal(
  recipeId: string,
  ctx: ResolveContext,
  visited: Set<string>,
): Promise<AllergenSummary[]> {
  const cached = ctx.cache.get(recipeId);
  if (cached) return cached;
  if (visited.has(recipeId)) return [];
  visited.add(recipeId);

  const recipe = await prisma.recipe.findUnique({
    where: { id: recipeId },
    include: {
      ingredients: {
        where: { ingredientId: { not: null } },
        include: {
          ingredient: {
            include: {
              allergens: {
                include: { allergen: true },
              },
            },
          },
        },
      },
      childComponents: {
        select: { childRecipeId: true },
      },
    },
  });

  if (!recipe) {
    ctx.cache.set(recipeId, []);
    return [];
  }

  const map = new Map<string, AllergenSummary>();

  // 1. Ingrédients directs
  for (const line of recipe.ingredients) {
    if (!line.ingredient) continue;
    for (const link of line.ingredient.allergens) {
      map.set(link.allergen.id, {
        id: link.allergen.id,
        name: link.allergen.name,
        description: link.allergen.description,
      });
    }
  }

  // 2. Sous-recettes (récursif)
  for (const component of recipe.childComponents) {
    const childAllergens = await resolveInternal(
      component.childRecipeId,
      ctx,
      visited,
    );
    for (const allergen of childAllergens) {
      map.set(allergen.id, allergen);
    }
  }

  const result = Array.from(map.values()).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  ctx.cache.set(recipeId, result);
  return result;
}

/* ------------------------------------------------------------------ */
/* Point d'entrée                                                      */
/* ------------------------------------------------------------------ */

export async function resolveRecipeAllergens(
  recipeId: string,
  ctx?: ResolveContext,
): Promise<AllergenSummary[]> {
  const context: ResolveContext = ctx ?? { cache: new Map() };
  return resolveInternal(recipeId, context, new Set<string>());
}