/*
path :           lib/validations/store/recipe.ts
tag :            ["store", "recipe", "validation", "zod"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           Schémas Zod de toutes les entrées liées aux recettes :
                 création, update, upsert ligne ingrédient, upsert
                 composant, upsert étape, reorder, publish/unpublish,
                 duplicate. La validation de compatibilité des unités
                 (G2) est faite dans les actions via convertRecipeUnit
                 (accès DB nécessaire pour les unités non métriques).

flow :           recipeCreateSchema → action createRecipe.
                 recipeUpdateSchema → action updateRecipe.
                 recipeIngredientUpsertSchema → upsertRecipeIngredient.
                 recipeComponentUpsertSchema → upsertRecipeComponent.
                 recipeStepUpsertSchema → upsertRecipeStep.
                 recipeReorderSchema → reorderRecipe* actions.
                 recipePublishSchema / recipeUnpublishSchema → publish/unpublish.
                 recipeDuplicateSchema → duplicateRecipe.

ecosystem :      Recipe = [
                   "@/app/store/[workspaceSlug]/recipes/[recipeSlug]/loading.tsx",
                   "@/app/store/[workspaceSlug]/recipes/[recipeSlug]/not-found.tsx",
                   "@/app/store/[workspaceSlug]/recipes/[recipeSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/recipes/loading.tsx",
                   "@/app/store/[workspaceSlug]/recipes/page.tsx",
                   "@/app/store/actions/recipe-actions.ts",
                   "@/app/store/actions/stock-actions.ts",
                   "@/components/store/recipes/CostStaleBadge.tsx",
                   "@/components/store/recipes/RecipeAllergens.tsx",
                   "@/components/store/recipes/RecipeArchiveDialog.tsx",
                   "@/components/store/recipes/RecipeComponentsEditor.tsx",
                   "@/components/store/recipes/RecipeCostBreakdown.tsx",
                   "@/components/store/recipes/RecipeCostTab.tsx",
                   "@/components/store/recipes/RecipeDetailsForm.tsx",
                   "@/components/store/recipes/RecipeDialog.tsx",
                   "@/components/store/recipes/RecipeDuplicateDialog.tsx",
                   "@/components/store/recipes/RecipeFilters.tsx",
                   "@/components/store/recipes/RecipeGalleryTab.tsx",
                   "@/components/store/recipes/RecipeGrid.tsx",
                   "@/components/store/recipes/RecipeHeader.tsx",
                   "@/components/store/recipes/RecipeIngredientPicker.tsx",
                   "@/components/store/recipes/RecipeIngredientsEditor.tsx",
                   "@/components/store/recipes/RecipeOverviewTab.tsx",
                   "@/components/store/recipes/RecipePrintView.tsx",
                   "@/components/store/recipes/RecipeProductionTab.tsx",
                   "@/components/store/recipes/RecipePublicationChecklist.tsx",
                   "@/components/store/recipes/RecipePublicationTab.tsx",
                   "@/components/store/recipes/RecipeStatusBadge.tsx",
                   "@/components/store/recipes/RecipeStepsEditor.tsx",
                   "@/components/store/recipes/RecipeTable.tsx",
                   "@/components/store/recipes/RecipeTabs.tsx",
                   "@/components/store/recipes/RecipeToolbar.tsx",
                   "@/components/store/recipes/RecipeYieldFields.tsx",
                   "@/lib/server/store/recipes/allergens.ts",
                   "@/lib/server/store/recipes/conversion.ts",
                   "@/lib/server/store/recipes/cost.ts",
                   "@/lib/server/store/recipes/cycles.ts",
                   "@/lib/server/store/recipes/guards.ts",
                   "@/lib/server/store/recipes/index.ts",
                   "@/lib/server/store/recipes/production.ts",
                   "@/lib/server/store/recipes/queries.ts",
                   "@/lib/server/store/recipes/slug.ts",
                   "@/lib/validations/store/recipe.ts",
                 ]

relatedFiles :   [
                   "@/lib/server/store/recipes/conversion.ts",
                   "@/lib/server/store/recipes/cycles.ts",
                   "@/lib/server/store/recipes/slug.ts",
                 ]

imports :        ["zod", "@/lib/helpLocale"]

exports :        [
                   "recipeCreateSchema",
                   "recipeUpdateSchema",
                   "recipeIngredientUpsertSchema",
                   "recipeComponentUpsertSchema",
                   "recipeStepUpsertSchema",
                   "recipeReorderSchema",
                   "recipePublishSchema",
                   "recipeUnpublishSchema",
                   "recipeDuplicateSchema",
                   "RecipeCreateInput",
                   "RecipeUpdateInput",
                   "RecipeIngredientUpsertInput",
                   "RecipeComponentUpsertInput",
                   "RecipeStepUpsertInput",
                   "RecipeReorderInput",
                 ]

useBy :          ["@/app/store/actions/recipe-actions.ts"]

userStories :    ["*en tant que développeur je veux valider les entrées recette"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { z } from "zod";

import { isAppLocale } from "@/lib/helpLocale";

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

const difficultyEnum = z.enum(["EASY", "MEDIUM", "HARD"]);

/* ------------------------------------------------------------------ */
/* Recipe — création                                                   */
/* ------------------------------------------------------------------ */

export const recipeCreateSchema = z.object({
  workspaceId: z.string().cuid(),
  brandId: z.string().cuid(),
  title: z.string().min(1).max(200),
  description: z.string().max(5000).optional(),
  imageUrl: z.string().url().optional(),
  category: z.string().max(100).optional(),
  cuisine: z.string().max(100).optional(),
  language: z
    .string()
    .refine((value) => isAppLocale(value), "Langue non supportée")
    .optional(),
  tags: z.array(z.string().max(50)).max(20).default([]),
  difficulty: difficultyEnum.default("MEDIUM"),
  servings: z.number().int().positive().optional(),
  yieldQuantity: z.number().positive().optional(),
  yieldUnit: unitEnum.optional(),
  prepMinutes: z.number().int().nonnegative().optional(),
  cookMinutes: z.number().int().nonnegative().optional(),
});

export type RecipeCreateInput = z.infer<typeof recipeCreateSchema>;

/* ------------------------------------------------------------------ */
/* Recipe — update (partiel)                                           */
/* ------------------------------------------------------------------ */

export const recipeUpdateSchema = z.object({
  recipeId: z.string().cuid(),
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(5000).optional(),
  imageUrl: z.string().url().optional(),
  category: z.string().max(100).optional(),
  cuisine: z.string().max(100).optional(),
  language: z
    .string()
    .refine((value) => isAppLocale(value), "Langue non supportée")
    .optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
  difficulty: difficultyEnum.optional(),
  servings: z.number().int().positive().nullable().optional(),
  yieldQuantity: z.number().positive().nullable().optional(),
  yieldUnit: unitEnum.nullable().optional(),
  prepMinutes: z.number().int().nonnegative().nullable().optional(),
  cookMinutes: z.number().int().nonnegative().nullable().optional(),
});

export type RecipeUpdateInput = z.infer<typeof recipeUpdateSchema>;

/* ------------------------------------------------------------------ */
/* RecipeIngredientLink — upsert                                       */
/* ------------------------------------------------------------------ */

export const recipeIngredientUpsertSchema = z.object({
  /** id présent = update, absent = create */
  id: z.string().cuid().optional(),
  recipeId: z.string().cuid(),
  /** null autorisé : ligne orpheline (ingrédient supprimé). */
  ingredientId: z.string().cuid().nullable(),
  /** Copie du nom, conservée si l'ingrédient disparaît. */
  name: z.string().min(1).max(200),
  /** Utilisé comme note de ligne (décision actée). */
  description: z.string().max(1000).optional(),
  quantity: z.number().positive(),
  unit: unitEnum,
  wastePercent: z.number().min(0).max(100).default(0),
  displayOrder: z.number().int().nonnegative().optional(),
});

export type RecipeIngredientUpsertInput = z.infer<
  typeof recipeIngredientUpsertSchema
>;

/* ------------------------------------------------------------------ */
/* RecipeComponent — upsert                                            */
/* ------------------------------------------------------------------ */

export const recipeComponentUpsertSchema = z.object({
  id: z.string().cuid().optional(),
  parentRecipeId: z.string().cuid(),
  childRecipeId: z.string().cuid(),
  quantity: z.number().positive(),
  unit: unitEnum,
  displayOrder: z.number().int().nonnegative().optional(),
  notes: z.string().max(1000).optional(),
});

export type RecipeComponentUpsertInput = z.infer<
  typeof recipeComponentUpsertSchema
>;

/* ------------------------------------------------------------------ */
/* RecipeStep — upsert                                                 */
/* ------------------------------------------------------------------ */

export const recipeStepUpsertSchema = z.object({
  id: z.string().cuid().optional(),
  recipeId: z.string().cuid(),
  displayOrder: z.number().int().nonnegative().optional(),
  title: z.string().max(200).optional(),
  instruction: z.string().min(1).max(5000),
  durationMin: z.number().int().nonnegative().optional(),
  temperatureC: z.number().min(-50).max(500).optional(),
  imageUrl: z.string().url().optional(),
});

export type RecipeStepUpsertInput = z.infer<typeof recipeStepUpsertSchema>;

/* ------------------------------------------------------------------ */
/* Reorder (ingrédients, composants, étapes)                           */
/* ------------------------------------------------------------------ */

export const recipeReorderSchema = z.object({
  recipeId: z.string().cuid(),
  type: z.enum(["ingredients", "components", "steps"]),
  orderedIds: z.array(z.string().cuid()).min(1),
});

export type RecipeReorderInput = z.infer<typeof recipeReorderSchema>;

/* ------------------------------------------------------------------ */
/* Publication / dépublication / duplication                           */
/* ------------------------------------------------------------------ */

export const recipePublishSchema = z.object({
  recipeId: z.string().cuid(),
});

export const recipeUnpublishSchema = z.object({
  recipeId: z.string().cuid(),
});

export const recipeDuplicateSchema = z.object({
  recipeId: z.string().cuid(),
  /** Titre du clone. Si absent, l'action génère "<titre> (copie)". */
  newTitle: z.string().min(1).max(200).optional(),
});