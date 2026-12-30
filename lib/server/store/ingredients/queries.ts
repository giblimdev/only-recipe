/*
path :           lib/server/store/ingredients/queries.ts
tag :            ["store", "ingredient", "query"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           getIngredientBySlug, listIngredientsForWorkspace,
                 getIngredientDetail, listAllIngredientCategories,
                 listIngredientCategoriesForWorkspace,
                 getIngredientCategoryById. Utilise la clé composée
                 workspaceId_slug (@@unique([workspaceId, slug])).

flow :           listIngredientsForWorkspace → findMany scoped workspace.
                 getIngredientBySlug → findUnique workspaceId_slug.
                 getIngredientDetail → findUnique id + include relations.
                 listAllIngredientCategories → findMany toutes catégories.
                 listIngredientCategoriesForWorkspace → globales + workspace.
                 getIngredientCategoryById → findUnique id + _count.

ecosystem :      Ingredient = [ ... même tableau que ingredient.ts ... ]

relatedFiles :   ["@/lib/validations/store/ingredient.ts"]

imports :        ["@/lib/prisma"]

exports :        [
                   "getIngredientBySlug",
                   "listIngredientsForWorkspace",
                   "getIngredientDetail",
                   "listAllIngredientCategories",
                   "listIngredientCategoriesForWorkspace",
                   "getIngredientCategoryById",
                 ]

useBy :          [
                   "@/app/store/[workspaceSlug]/ingredients/[ingredientSlug]/page.tsx",
                   "@/components/store/recipes/RecipeIngredientPicker.tsx",
                   "@/app/admin/ingredient-categories/page.tsx",
                   "@/app/admin/ingredient-categories/[categoryId]/page.tsx",
                   "@/app/store/[workspaceSlug]/ingredient/new/page.tsx",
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
  // Clé composée workspaceId_slug (@@unique([workspaceId, slug]))
  const ingredient = await prisma.ingredient.findUnique({
    where: { workspaceId_slug: { workspaceId, slug } },
  });
  if (!ingredient || ingredient.deletedAt) return null;
  return ingredient;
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

/* ------------------------------------------------------------------ */
/* Catégories d'ingrédients                                            */
/* ------------------------------------------------------------------ */

export async function listAllIngredientCategories() {
  const categories = await prisma.ingredientCategory.findMany({
    select: {
      id: true,
      name: true,
      description: true,
      displayOrder: true,
      workspaceId: true,
      _count: { select: { ingredients: true } },
    },
    orderBy: [{ workspaceId: "asc" }, { displayOrder: "asc" }, { name: "asc" }],
  });

  return categories.map((c) => ({
    id: c.id,
    name: c.name,
    description: c.description,
    displayOrder: c.displayOrder,
    workspaceId: c.workspaceId,
    ingredientCount: c._count.ingredients,
  }));
}

export async function listIngredientCategoriesForWorkspace(
  workspaceId: string,
) {
  return prisma.ingredientCategory.findMany({
    where: {
      OR: [{ workspaceId: null }, { workspaceId }],
    },
    select: {
      id: true,
      name: true,
      workspaceId: true,
    },
    orderBy: [{ workspaceId: "asc" }, { displayOrder: "asc" }, { name: "asc" }],
  });
}

export async function getIngredientCategoryById(categoryId: string) {
  const category = await prisma.ingredientCategory.findUnique({
    where: { id: categoryId },
    select: {
      id: true,
      name: true,
      description: true,
      displayOrder: true,
      workspaceId: true,
      _count: { select: { ingredients: true } },
    },
  });

  if (!category) return null;

  return {
    id: category.id,
    name: category.name,
    description: category.description,
    displayOrder: category.displayOrder,
    workspaceId: category.workspaceId,
    ingredientCount: category._count.ingredients,
  };
}