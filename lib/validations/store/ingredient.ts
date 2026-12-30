/*
path :           lib/validations/store/ingredient.ts
tag :            ["store", "ingredient", "validation", "zod"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           Schémas Zod ingrédient : création, update, upsert
                 conversion, linkRecipeOutput (G9), import/export JSON.
                 La validation de compatibilité d'unité pour linkRecipeOutput
                 est faite dans l'action via convertRecipeUnit (accès DB
                 requis pour les unités non métriques).

flow :           ingredientCreateSchema → createIngredient.
                 ingredientUpdateSchema → updateIngredient.
                 ingredientUnitUpsertSchema → createIngredientConversion.
                 linkRecipeOutputSchema → linkRecipeOutput.
                 ingredientExportJsonSchema → exportIngredientsJson.
                 ingredientImportJsonSchema → importIngredientsJson.

ecosystem :      Ingredient = [ ... identique à l'original ... ]

relatedFiles :   [
                   "@/lib/server/store/recipes/conversion.ts",
                   "@/lib/server/store/recipes/slug.ts",
                 ]

imports :        ["zod"]

exports :        [
                   "ingredientCreateSchema",
                   "ingredientUpdateSchema",
                   "ingredientUnitUpsertSchema",
                   "linkRecipeOutputSchema",
                   "unlinkRecipeOutputSchema",
                   "ingredientExportJsonSchema",
                   "ingredientImportJsonSchema",
                   "IngredientCreateInput",
                   "IngredientUpdateInput",
                   "IngredientUnitUpsertInput",
                   "LinkRecipeOutputInput",
                   "IngredientExportJsonInput",
                   "IngredientImportJsonInput",
                 ]

useBy :          ["@/app/store/actions/ingredient-actions.ts"]

userStories :    ["*en tant que développeur je veux valider les entrées ingrédient"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { z } from "zod";

/* ------------------------------------------------------------------ */
/* Enums alignés sur schema.prisma                                     */
/* ------------------------------------------------------------------ */

const unitEnum = z.enum([
  "G",
  "KG",
  "MG",
  "ML",
  "CL",
  "L",
  "PIECE",
  "CUILLERE_A_CAFE",
  "CUILLERE_A_SOUPE",
  "PINCEE",
  "PORTION",
  "BOTTLE",
  "PACK",
]);

/* ------------------------------------------------------------------ */
/* Ingredient — création                                               */
/* ------------------------------------------------------------------ */

export const ingredientCreateSchema = z
  .object({
    workspaceId: z.string().cuid(),
    name: z.string().min(1).max(200),
    /** null/absent → l'action génère via generateIngredientSlug. */
    slug: z.string().min(1).max(120).optional(),
    description: z.string().max(2000).optional(),
    imageUrl: z.string().url().optional(),
    defaultUnit: unitEnum,
    unitPrice: z.number().nonnegative().default(0),
    purchaseUnit: unitEnum.nullable().optional(),
    purchaseQuantity: z.number().positive().nullable().optional(),
    purchasePrice: z.number().nonnegative().nullable().optional(),
    isActive: z.boolean().default(true),
    displayOrder: z.number().int().nonnegative().optional(),
    /** Catégories à lier à la création (atomique avec l'ingrédient). */
    categoryIds: z.array(z.string().cuid()).optional(),
  })
  .refine(
    (data) => {
      const hasPurchaseQty = data.purchaseQuantity != null;
      const hasPurchasePrice = data.purchasePrice != null;
      return hasPurchaseQty === hasPurchasePrice;
    },
    {
      message:
        "purchaseQuantity et purchasePrice doivent être fournis ensemble",
      path: ["purchasePrice"],
    },
  );

export type IngredientCreateInput = z.infer<typeof ingredientCreateSchema>;

/* ------------------------------------------------------------------ */
/* Ingredient — update                                                 */
/* ------------------------------------------------------------------ */

export const ingredientUpdateSchema = z.object({
  ingredientId: z.string().cuid(),
  name: z.string().min(1).max(200).optional(),
  slug: z.string().min(1).max(120).optional(),
  description: z.string().max(2000).nullable().optional(),
  imageUrl: z.string().url().nullable().optional(),
  defaultUnit: unitEnum.optional(),
  unitPrice: z.number().nonnegative().optional(),
  purchaseUnit: unitEnum.nullable().optional(),
  purchaseQuantity: z.number().positive().nullable().optional(),
  purchasePrice: z.number().nonnegative().nullable().optional(),
  isActive: z.boolean().optional(),
  displayOrder: z.number().int().nonnegative().optional(),
});

export type IngredientUpdateInput = z.infer<typeof ingredientUpdateSchema>;

/* ------------------------------------------------------------------ */
/* IngredientUnit — upsert                                             */
/* ------------------------------------------------------------------ */

export const ingredientUnitUpsertSchema = z.object({
  ingredientId: z.string().cuid(),
  unit: unitEnum,
  /** 1 unit = factor × Ingredient.defaultUnit. */
  factor: z.number().positive(),
});

export type IngredientUnitUpsertInput = z.infer<
  typeof ingredientUnitUpsertSchema
>;

/* ------------------------------------------------------------------ */
/* linkRecipeOutput (G9)                                               */
/* ------------------------------------------------------------------ */

export const linkRecipeOutputSchema = z.object({
  workspaceId: z.string().cuid(),
  ingredientId: z.string().cuid(),
  recipeId: z.string().cuid(),
});

export type LinkRecipeOutputInput = z.infer<typeof linkRecipeOutputSchema>;

export const unlinkRecipeOutputSchema = z.object({
  ingredientId: z.string().cuid(),
});

/* ------------------------------------------------------------------ */
/* Import / Export JSON                                                */
/* ------------------------------------------------------------------ */

export const ingredientExportJsonSchema = z.object({
  workspaceId: z.string().cuid(),
});

export type IngredientExportJsonInput = z.infer<
  typeof ingredientExportJsonSchema
>;

export const ingredientImportJsonRowSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  defaultUnit: unitEnum,
  unitPrice: z.number().nonnegative().optional(),
  purchaseUnit: unitEnum.nullable().optional(),
  purchaseQuantity: z.number().positive().nullable().optional(),
  purchasePrice: z.number().nonnegative().nullable().optional(),
  isActive: z.boolean().optional(),
});

export const ingredientImportJsonSchema = z.object({
  workspaceId: z.string().cuid(),
  ingredients: z
    .array(ingredientImportJsonRowSchema)
    .min(1)
    .max(1000),
});

export type IngredientImportJsonInput = z.infer<
  typeof ingredientImportJsonSchema
>;