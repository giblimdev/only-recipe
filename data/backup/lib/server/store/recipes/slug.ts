/*
path :           lib/server/store/recipes/slug.ts
tag :            ["store", "recipe", "slug", "generation", "helper"]
projectId :      <MiamMiamListo>
type :           helper
generic :        true

role :           G8 — Génération de slugs uniques avec suffixe numérique.
                 generateRecipeSlug(title) global (Recipe.recipeSlug @unique).
                 generateIngredientSlug(name, workspaceId) scopé au workspace
                 (Ingredient @@unique([workspaceId, name]) — slug unique
                 par convention applicative, à confirmer par migration).

flow :           generateRecipeSlug(title) → slugify(title) → check
                 Recipe where recipeSlug = slug → if exists, try -2, -3, …
                 generateIngredientSlug(name, workspaceId) → slugify(name)
                 → check Ingredient where workspaceId = workspaceId AND
                 name = slug ou slug = slug → même pattern.

ecosystem :      Recipe = [ ... même tableau que conversion.ts ... ]

relatedFiles :   ["@/lib/server/store/recipes/cycles.ts"]

imports :        ["@/lib/prisma"]

exports :        ["generateRecipeSlug", "generateIngredientSlug", "slugify"]

useBy :          [
                   "@/app/store/actions/recipe-actions.ts",
                   "@/app/store/actions/ingredient-actions.ts",
                 ]

userStories :    ["*en tant que développeur je veux générer des slugs uniques"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { prisma } from "@/lib/prisma";

/* ------------------------------------------------------------------ */
/* Slugify                                                             */
/* ------------------------------------------------------------------ */

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "item";
}

/* ------------------------------------------------------------------ */
/* Recipe — global unique                                              */
/* ------------------------------------------------------------------ */

export async function generateRecipeSlug(title: string): Promise<string> {
  const base = slugify(title);

  let candidate = base;
  let suffix = 2;

  while (true) {
    const existing = await prisma.recipe.findUnique({
      where: { recipeSlug: candidate },
      select: { id: true },
    });

    if (!existing) return candidate;

    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
}

/* ------------------------------------------------------------------ */
/* Ingredient — scoped workspace                                       */
/* ------------------------------------------------------------------ */

export async function generateIngredientSlug(
  name: string,
  workspaceId: string,
): Promise<string> {
  const base = slugify(name);

  let candidate = base;
  let suffix = 2;

  while (true) {
    const existing = await prisma.ingredient.findFirst({
      where: {
        workspaceId,
        slug: candidate,
      },
      select: { id: true },
    });

    if (!existing) return candidate;

    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
}