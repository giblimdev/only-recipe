/*
path :           lib/validations/store/cuisine-tag.ts
tag :            ["store", "cuisine-tag", "validation", "zod"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           Schémas Zod pour le CRUD et l'import en bloc des tags
                 de cuisine (référentiel global). Suppression dure.

flow :           cuisineTagCreateSchema → createCuisineTag.
                 cuisineTagUpdateSchema → updateCuisineTag.
                 cuisineTagDeleteSchema → deleteCuisineTag.
                 cuisineTagImportSchema → importCuisineTags.

ecosystem :      Admin = [ ... identique à cuisine-tag-actions.ts ... ]

relatedFiles :   [
                   "@/app/admin/cuisine-tags/page.tsx",
                   "@/app/store/actions/cuisine-tag-actions.ts",
                 ]

imports :        ["zod"]

exports :        [
                   "cuisineTagCreateSchema",
                   "cuisineTagUpdateSchema",
                   "cuisineTagDeleteSchema",
                   "cuisineTagImportItemSchema",
                   "cuisineTagImportSchema",
                   "CuisineTagCreateInput",
                   "CuisineTagUpdateInput",
                   "CuisineTagDeleteInput",
                   "CuisineTagImportInput",
                 ]

useBy :          ["@/app/store/actions/cuisine-tag-actions.ts"]

userStories :    ["*en tant que superadmin je veux gérer les tags de cuisine"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { z } from "zod";

export const cuisineTagCreateSchema = z.object({
  name: z.string().min(1).max(120),
  slug: z.string().min(1).max(120),
  iconUrl: z.string().url().optional(),
  displayOrder: z.number().int().nonnegative().optional(),
});

export type CuisineTagCreateInput = z.infer<typeof cuisineTagCreateSchema>;

export const cuisineTagUpdateSchema = z.object({
  cuisineTagId: z.string().cuid(),
  name: z.string().min(1).max(120).optional(),
  slug: z.string().min(1).max(120).optional(),
  iconUrl: z.string().url().nullable().optional(),
  displayOrder: z.number().int().nonnegative().optional(),
});

export type CuisineTagUpdateInput = z.infer<typeof cuisineTagUpdateSchema>;

export const cuisineTagDeleteSchema = z.object({
  cuisineTagId: z.string().cuid(),
});

export type CuisineTagDeleteInput = z.infer<typeof cuisineTagDeleteSchema>;

export const cuisineTagImportItemSchema = z
  .object({
    id: z.string().cuid().optional(),
    name: z.string().min(1).max(120),
    slug: z.string().min(1).max(120),
    iconUrl: z.string().url().nullable().optional(),
    displayOrder: z.number().int().nonnegative().optional(),
  })
  .strict();

export const cuisineTagImportSchema = z.object({
  items: z.array(cuisineTagImportItemSchema).min(1).max(500),
});

export type CuisineTagImportInput = z.infer<typeof cuisineTagImportSchema>;