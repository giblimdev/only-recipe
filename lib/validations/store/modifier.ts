/*
path :           lib/validations/store/modifier.ts
tag :            ["store", "modifier", "validation", "zod"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           Schémas Zod modifier group, modifier, attach/detach
                 group à un MenuItem, site modifier (disponibilité).

flow :           modifierGroupCreateSchema → createModifierGroup.
                 modifierGroupUpdateSchema → updateModifierGroup.
                 modifierUpsertSchema → upsertModifier.
                 attachModifierGroupSchema → attachModifierGroup.
                 detachModifierGroupSchema → detachModifierGroup.

ecosystem :      ModifierGroup = [
                   "@/app/store/[workspaceSlug]/modifier-groups/page.tsx",
                   "@/app/store/actions/modifier-actions.ts",
                   "@/components/store/modifiers/ModifierDialog.tsx",
                   "@/components/store/modifiers/ModifierGroupDialog.tsx",
                   "@/components/store/modifiers/ModifierGroupTable.tsx",
                   "@/components/store/modifiers/ModifierIngredientPicker.tsx",
                   "@/components/store/modifiers/ModifierRulesEditor.tsx",
                   "@/lib/server/store/modifiers/queries.ts",
                   "@/lib/validations/store/modifier.ts",
                 ]

relatedFiles :   ["@/lib/server/store/modifiers/queries.ts"]

imports :        ["zod"]

exports :        [
                   "modifierGroupCreateSchema",
                   "modifierGroupUpdateSchema",
                   "modifierUpsertSchema",
                   "attachModifierGroupSchema",
                   "detachModifierGroupSchema",
                   "ModifierGroupInput",
                   "ModifierInput",
                 ]

useBy :          ["@/app/store/actions/modifier-actions.ts"]

userStories :    ["*en tant que développeur je veux valider les entrées modifier"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { z } from "zod";

/* ------------------------------------------------------------------ */
/* ModifierGroup                                                       */
/* ------------------------------------------------------------------ */

export const modifierGroupCreateSchema = z.object({
  workspaceId: z.string().cuid(),
  name: z.string().min(1).max(200),
  minSelect: z.number().int().nonnegative().default(0),
  maxSelect: z.number().int().positive().default(1),
});

export type ModifierGroupInput = z.infer<typeof modifierGroupCreateSchema>;

export const modifierGroupUpdateSchema = z.object({
  groupId: z.string().cuid(),
  name: z.string().min(1).max(200).optional(),
  minSelect: z.number().int().nonnegative().optional(),
  maxSelect: z.number().int().positive().optional(),
});

/* ------------------------------------------------------------------ */
/* Modifier                                                            */
/* ------------------------------------------------------------------ */

export const modifierUpsertSchema = z.object({
  id: z.string().cuid().optional(),
  groupId: z.string().cuid(),
  name: z.string().min(1).max(200),
  priceDelta: z.number().default(0),
  ingredientId: z.string().cuid().nullable().optional(),
  quantity: z.number().positive().nullable().optional(),
  isAvailable: z.boolean().default(true),
  displayOrder: z.number().int().nonnegative().optional(),
}).refine(
  (data) => {
    const hasIngredient = data.ingredientId != null;
    const hasQuantity = data.quantity != null;
    return hasIngredient === hasQuantity;
  },
  {
    message: "ingredientId et quantity doivent être fournis ensemble",
    path: ["quantity"],
  },
);

export type ModifierInput = z.infer<typeof modifierUpsertSchema>;

/* ------------------------------------------------------------------ */
/* Attach / detach ModifierGroup sur MenuItem                         */
/* ------------------------------------------------------------------ */

export const attachModifierGroupSchema = z.object({
  menuItemId: z.string().cuid(),
  groupId: z.string().cuid(),
  displayOrder: z.number().int().nonnegative().optional(),
});

export const detachModifierGroupSchema = z.object({
  menuItemId: z.string().cuid(),
  groupId: z.string().cuid(),
});