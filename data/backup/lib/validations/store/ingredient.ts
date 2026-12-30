/*
path :           lib/validations/store/ingredient.ts
tag :            ["store", "ingredient", "validation", "zod"]
projectId :      <MiamMiamListo> 
type :           helper
generic :        false

role :           Schémas Zod ingrédient : création, update, upsert
                 conversion, linkRecipeOutput (G9). La validation de
                 compatibilité d'unité pour linkRecipeOutput est faite
                 dans l'action via convertRecipeUnit (accès DB requis
                 pour les unités non métriques).

flow :           ingredientCreateSchema → createIngredient.
                 ingredientUpdateSchema → updateIngredient.
                 ingredientUnitUpsertSchema → createIngredientConversion / update.
                 linkRecipeOutputSchema → linkRecipeOutput.

ecosystem :      Ingredient = [
                   "@/app/store/[workspaceSlug]/ingredient-categories/page.tsx",
                   "@/app/store/[workspaceSlug]/ingredients/[ingredientSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/ingredients/page.tsx",
                   "@/app/store/actions/ingredient-actions.ts",
                   "@/components/store/ingredients/AllergenBadges.tsx",
                   "@/components/store/ingredients/CostCell.tsx",
                   "@/components/store/ingredients/IngredientAllergenPicker.tsx",
                   "@/components/store/ingredients/IngredientAllergensTab.tsx",
                   "@/components/store/ingredients/IngredientCategoriesTab.tsx",
                   "@/components/store/ingredients/IngredientCategoryPicker.tsx",
                   "@/components/store/ingredients/IngredientConversionEditor.tsx",
                   "@/components/store/ingredients/IngredientConversionsTab.tsx",
                   "@/components/store/ingredients/IngredientDialog.tsx",
                   "@/components/store/ingredients/IngredientFilters.tsx",
                   "@/components/store/ingredients/IngredientHeader.tsx",
                   "@/components/store/ingredients/IngredientImportWizard.tsx",
                   "@/components/store/ingredients/IngredientOverviewTab.tsx",
                   "@/components/store/ingredients/IngredientPurchaseTab.tsx",
                   "@/components/store/ingredients/IngredientRecipeUsageTab.tsx",
                   "@/components/store/ingredients/IngredientSourceRecipeTab.tsx",
                   "@/components/store/ingredients/IngredientStockTab.tsx",
                   "@/components/store/ingredients/IngredientTable.tsx",
                   "@/components/store/ingredients/IngredientToolbar.tsx",
                   "@/components/store/ingredients/PurchasePricingFields.tsx",
                   "@/components/store/ingredients/UnitBadge.tsx",
                   "@/components/store/recipes/RecipeProductionLink.tsx",
                   "@/lib/server/store/ingredients/queries.ts",
                   "@/lib/validations/store/ingredient.ts",
                 ]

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
                   "IngredientCreateInput",
                   "IngredientUpdateInput",
                   "IngredientUnitUpsertInput",
                   "LinkRecipeOutputInput",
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
  })
  .refine(
    (data) => {
      const hasPurchaseQty = data.purchaseQuantity != null;
      const hasPurchasePrice = data.purchasePrice != null;
      // Si l'un est fourni, l'autre doit l'être aussi.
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
/* linkRecipeOutput (G9) — la validation de compatibilité d'unité     */
/* est faite dans l'action via convertRecipeUnit (DB).                */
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
