/*
path :           lib/server/store/recipes/slug.ts
tag :            ["store", "recipe", "slug", "generation", "helper"]
projectId :      <MiamMiamListo>
type :           helper
generic :        true

role :           G8 — Génération de slugs uniques avec suffixe numérique.
                 generateRecipeSlug(title) : Recipe.recipeSlug est @unique
                 GLOBAL → vérification globale.
                 generateIngredientSlug(name, workspaceId) : Ingredient.slug
                 est @unique GLOBAL dans le schéma → vérification globale,
                 le workspaceId reste dans la signature pour compatibilité.

flow :           slugify(input) → vérification globale → suffixe -2, -3, …
                 jusqu'à disponibilité.

ecosystem :      Recipe = [ ... tableau identique à celui de conversion.ts ... ]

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
/* Ingredient — global unique (schema : slug String @unique)           */
/* ------------------------------------------------------------------ */

export async function generateIngredientSlug(
  name: string,
  _workspaceId: string,
): Promise<string> {
  const base = slugify(name);

  let candidate = base;
  let suffix = 2;

  while (true) {
    // slug est @unique GLOBAL dans le schéma → pas de filtre workspace
    const existing = await prisma.ingredient.findFirst({
      where: { slug: candidate },
      select: { id: true },
    });

    if (!existing) return candidate;

    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
}