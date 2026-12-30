/*
path :           lib/server/store/ingredients/queries.ts
tag :            ["store", "ingredient", "query"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           getIngredientBySlug, listIngredientsForWorkspace (pour
                 RecipeIngredientPicker), getIngredientDetail.

flow :           listIngredientsForWorkspace → findMany scoped workspace.
                 getIngredientBySlug → findFirst where workspaceId+slug
                 (slug nullable dans le schéma actuel ; migration G1
                 ajoutera @@unique([workspaceId, slug])).

ecosystem :      Ingredient = [ ... même tableau que ingredient.ts ... ]

relatedFiles :   ["@/lib/validations/store/ingredient.ts"]

imports :        ["@/lib/prisma"]

exports :        [
                   "getIngredientBySlug",
                   "listIngredientsForWorkspace",
                   "getIngredientDetail",
                 ]

useBy :          [
                   "@/app/store/[workspaceSlug]/ingredients/[ingredientSlug]/page.tsx",
                   "@/components/store/recipes/RecipeIngredientPicker.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux parcourir le référentiel ingrédients"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { prisma } from "@/lib/prisma";

export async function listIngredientsForWorkspace(workspaceId: string) {
  return prisma.ingredient.findMany({
    where: { workspaceId, deletedAt: null },
    select: {
      id: true,
      name: true,
      slug: true,
      defaultUnit: true,
      unitPrice: true,
    },
    orderBy: { name: "asc" },
  });
}

export async function getIngredientBySlug(
  workspaceId: string,
  slug: string,
) {
  // slug nullable + non unique dans le schéma actuel → findFirst
  return prisma.ingredient.findFirst({
    where: { workspaceId, slug, deletedAt: null },
  });
}

export async function getIngredientDetail(ingredientId: string) {
  return prisma.ingredient.findUnique({
    where: { id: ingredientId },
    include: {
      conversions: true,
      allergens: { include: { allergen: true } },
      categories: { include: { category: true } },
      recipeIngredients: {
        include: {
          recipe: { select: { id: true, title: true, recipeSlug: true } },
        },
      },
      stocks: { include: { site: { select: { id: true, name: true } } } },
      sourceRecipe: { select: { id: true, title: true, recipeSlug: true } },
    },
  });
}