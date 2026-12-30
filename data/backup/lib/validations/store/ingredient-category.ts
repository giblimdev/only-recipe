/*
path :           lib/validations/store/ingredient-category.ts
tag :            ["store", "ingredient", "category", "validation", "zod"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           Schémas Zod pour le CRUD des catégories d'ingrédients.
                 Suppression dure (pas de soft delete). workspaceId null
                 = catégorie globale de la plateforme (superadmin).

flow :           ingredientCategoryCreateSchema → createIngredientCategory.
                 ingredientCategoryUpdateSchema → updateIngredientCategory.
                 ingredientCategoryDeleteSchema → deleteIngredientCategory.

ecosystem :      Ingredient = [ ... identique à ingredient.ts ... ]

relatedFiles :   [
                   "@/lib/validations/store/ingredient.ts",
                   "@/app/store/actions/ingredient-category-actions.ts",
                 ]

imports :        ["zod"]

exports :        [
                   "ingredientCategoryCreateSchema",
                   "ingredientCategoryUpdateSchema",
                   "ingredientCategoryDeleteSchema",
                   "IngredientCategoryCreateInput",
                   "IngredientCategoryUpdateInput",
                   "IngredientCategoryDeleteInput",
                 ]

useBy :          ["@/app/store/actions/ingredient-category-actions.ts"]

userStories :    ["*en tant que superadmin je veux gérer les catégories d'ingrédients"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { z } from "zod";

export const ingredientCategoryCreateSchema = z.object({
  /** null = catégorie globale de la plateforme (superadmin). */
  workspaceId: z.string().cuid().nullable().optional(),
  name: z.string().min(1).max(120),
  description: z.string().max(1000).optional(),
  displayOrder: z.number().int().nonnegative().optional(),
});

export type IngredientCategoryCreateInput = z.infer<
  typeof ingredientCategoryCreateSchema
>;

export const ingredientCategoryUpdateSchema = z.object({
  categoryId: z.string().cuid(),
  name: z.string().min(1).max(120).optional(),
  description: z.string().max(1000).nullable().optional(),
  displayOrder: z.number().int().nonnegative().optional(),
});

export type IngredientCategoryUpdateInput = z.infer<
  typeof ingredientCategoryUpdateSchema
>;

export const ingredientCategoryDeleteSchema = z.object({
  categoryId: z.string().cuid(),
});

export type IngredientCategoryDeleteInput = z.infer<
  typeof ingredientCategoryDeleteSchema
>;