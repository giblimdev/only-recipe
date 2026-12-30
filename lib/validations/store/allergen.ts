/*
path :           lib/validations/store/allergen.ts
tag :            ["store", "allergen", "validation", "zod"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           Schémas Zod pour le CRUD et l'import en bloc des
                 allergènes (référentiel global). Suppression dure.

flow :           allergenCreateSchema → createAllergen.
                 allergenUpdateSchema → updateAllergen.
                 allergenDeleteSchema → deleteAllergen.
                 allergenImportSchema → importAllergens.

ecosystem :      Admin = [ ... identique à allergen-actions.ts ... ]

relatedFiles :   [
                   "@/app/admin/allergens/page.tsx",
                   "@/app/store/actions/allergen-actions.ts",
                 ]

imports :        ["zod"]

exports :        [
                   "allergenCreateSchema",
                   "allergenUpdateSchema",
                   "allergenDeleteSchema",
                   "allergenImportItemSchema",
                   "allergenImportSchema",
                   "AllergenCreateInput",
                   "AllergenUpdateInput",
                   "AllergenDeleteInput",
                   "AllergenImportInput",
                 ]

useBy :          ["@/app/store/actions/allergen-actions.ts"]

userStories :    ["*en tant que superadmin je veux gérer les allergènes"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { z } from "zod";

export const allergenCreateSchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().max(1000).optional(),
  displayOrder: z.number().int().nonnegative().optional(),
});

export type AllergenCreateInput = z.infer<typeof allergenCreateSchema>;

export const allergenUpdateSchema = z.object({
  allergenId: z.string().cuid(),
  name: z.string().min(1).max(120).optional(),
  description: z.string().max(1000).nullable().optional(),
  displayOrder: z.number().int().nonnegative().optional(),
});

export type AllergenUpdateInput = z.infer<typeof allergenUpdateSchema>;

export const allergenDeleteSchema = z.object({
  allergenId: z.string().cuid(),
});

export type AllergenDeleteInput = z.infer<typeof allergenDeleteSchema>;

export const allergenImportItemSchema = z
  .object({
    id: z.string().cuid().optional(),
    name: z.string().min(1).max(120),
    description: z.string().max(1000).nullable().optional(),
    displayOrder: z.number().int().nonnegative().optional(),
  })
  .strict();

export const allergenImportSchema = z.object({
  items: z.array(allergenImportItemSchema).min(1).max(500),
});

export type AllergenImportInput = z.infer<typeof allergenImportSchema>;