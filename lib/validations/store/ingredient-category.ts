/*
path :           lib/validations/store/ingredient-category.ts
tag :            ["store", "ingredient", "category", "validation", "zod"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           Schémas Zod pour le CRUD et l'import en bloc des
                 catégories d'ingrédients. Suppression dure (pas de soft
                 delete). Import : upsert par id (globales uniquement),
                 sinon par (workspaceId=null, name). Aucune suppression.

flow :           ingredientCategoryCreateSchema → createIngredientCategory.
                 ingredientCategoryUpdateSchema → updateIngredientCategory.
                 ingredientCategoryDeleteSchema → deleteIngredientCategory.
                 ingredientCategoryImportSchema → importIngredientCategories.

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
                   "ingredientCategoryImportItemSchema",
                   "ingredientCategoryImportSchema",
                   "IngredientCategoryCreateInput",
                   "IngredientCategoryUpdateInput",
                   "IngredientCategoryDeleteInput",
                   "IngredientCategoryImportInput",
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

/* ------------------------------------------------------------------ */
/* Import en bloc (globales uniquement, pas de workspaceId)           */
/* ------------------------------------------------------------------ */

export const ingredientCategoryImportItemSchema = z
  .object({
    id: z.string().cuid().optional(),
    name: z.string().min(1).max(120),
    description: z.string().max(1000).nullable().optional(),
    displayOrder: z.number().int().nonnegative().optional(),
  })
  .strict();

export const ingredientCategoryImportSchema = z.object({
  items: z.array(ingredientCategoryImportItemSchema).min(1).max(500),
});

export type IngredientCategoryImportInput = z.infer<
  typeof ingredientCategoryImportSchema
>;