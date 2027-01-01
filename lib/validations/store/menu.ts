/*
path :           lib/validations/store/menu.ts
tag :            ["store", "menu", "validation", "zod"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           Schémas Zod menu, section, item, site override, reorder,
                 duplicate, reorderMenus. Champs nullable DB en
                 `.nullable().optional()`. Séparation create/update pour
                 section et item afin d'éviter les defaults qui écrasent
                 les valeurs en edit. Champ `menuSlug` (camelCase) aligné
                 sur schema.prisma (@@unique([workspaceId, menuSlug])).
                 [FIX] ajout siteMenuItemDeleteSchema et
                 menuReorderListSchema (vrais manques CRUD).
                 [FIX] retrait des 3 schémas modifierGroup (doublons de
                 validations/store/modifier.ts — attachModifierGroup /
                 detachModifierGroup vivent dans modifier-actions.ts).

flow :           menuCreateSchema / menuUpdateSchema → menu-actions.
                 menuSectionCreateSchema / menuSectionUpdateSchema.
                 menuItemCreateSchema / menuItemUpdateSchema.
                 siteMenuItemUpsertSchema / siteMenuItemDeleteSchema.
                 menuReorderSchema / menuReorderListSchema.
                 menuDuplicateSchema.

ecosystem :      Menu = [
                   "@/app/store/[workspaceSlug]/menus/[menuSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/menus/page.tsx",
                   "@/app/store/actions/menu-actions.ts",
                   "@/components/store/menus/MenuArchiveDialog.tsx",
                   "@/components/store/menus/MenuCustomerPreview.tsx",
                   "@/components/store/menus/MenuDialog.tsx",
                   "@/components/store/menus/MenuDuplicateDialog.tsx",
                   "@/components/store/menus/MenuEditor.tsx",
                   "@/components/store/menus/MenuFilters.tsx",
                   "@/components/store/menus/MenuHeader.tsx",
                   "@/components/store/menus/MenuItemCard.tsx",
                   "@/components/store/menus/MenuItemDialog.tsx",
                   "@/components/store/menus/MenuItemMarginPreview.tsx",
                   "@/components/store/menus/MenuItemModifierEditor.tsx",
                   "@/components/store/menus/MenuItemPricingFields.tsx",
                   "@/components/store/menus/MenuItemRecipePicker.tsx",
                   "@/components/store/menus/MenuSectionDialog.tsx",
                   "@/components/store/menus/MenuSectionEditor.tsx",
                   "@/components/store/menus/MenuSiteAvailability.tsx",
                   "@/components/store/menus/MenuTable.tsx",
                   "@/components/store/menus/MenuTabs.tsx",
                   "@/lib/server/store/menus/queries.ts",
                   "@/lib/validations/store/menu.ts",
                 ]

relatedFiles :   ["@/lib/server/store/menus/queries.ts"]

imports :        ["zod"]

exports :        [
                   "menuCreateSchema",
                   "menuUpdateSchema",
                   "menuSectionCreateSchema",
                   "menuSectionUpdateSchema",
                   "menuItemCreateSchema",
                   "menuItemUpdateSchema",
                   "siteMenuItemUpsertSchema",
                   "siteMenuItemDeleteSchema",
                   "menuReorderSchema",
                   "menuReorderListSchema",
                   "menuDuplicateSchema",
                   "MenuCreateInput",
                   "MenuUpdateInput",
                   "MenuSectionCreateInput",
                   "MenuSectionUpdateInput",
                   "MenuItemCreateInput",
                   "MenuItemUpdateInput",
                   "SiteMenuItemUpsertInput",
                   "SiteMenuItemDeleteInput",
                   "MenuReorderInput",
                   "MenuReorderListInput",
                   "MenuDuplicateInput",
                 ]

useBy :          [
                   "@/app/store/actions/menu-actions.ts",
                   "@/components/store/menus/MenuSectionDialog.tsx",
                   "@/components/store/menus/MenuItemDialog.tsx",
                   "@/components/store/menus/MenuSiteAvailability.tsx",
                 ]

userStories :    ["*en tant que développeur je veux valider les entrées menu"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

import { z } from "zod";

/* ------------------------------------------------------------------ */
/* Enums alignés sur schema.prisma                                     */
/* ------------------------------------------------------------------ */

const menuStatusEnum = z.enum(["ACTIVE", "INACTIVE", "ARCHIVED"]);
const menuItemStatusEnum = z.enum(["AVAILABLE", "UNAVAILABLE", "ARCHIVED"]);

/* ------------------------------------------------------------------ */
/* Menu — création / update                                            */
/* ------------------------------------------------------------------ */

export const menuCreateSchema = z
  .object({
    workspaceId: z.string().cuid(),
    brandId: z.string().cuid(),
    name: z.string().min(1).max(200),
    /** Aligné sur Menu.menuSlug @@unique([workspaceId, menuSlug]) */
    menuSlug: z.string().min(1).max(120),
    description: z.string().max(2000).nullable().optional(),
    status: menuStatusEnum.default("ACTIVE"),
    validFrom: z.coerce.date().nullable().optional(),
    validUntil: z.coerce.date().nullable().optional(),
    displayOrder: z.number().int().nonnegative().optional(),
  })
  .refine(
    (data) =>
      !data.validFrom || !data.validUntil || data.validUntil > data.validFrom,
    { message: "validUntil doit être postérieur à validFrom", path: ["validUntil"] },
  );

export type MenuCreateInput = z.infer<typeof menuCreateSchema>;

export const menuUpdateSchema = z
  .object({
    menuId: z.string().cuid(),
    name: z.string().min(1).max(200).optional(),
    menuSlug: z.string().min(1).max(120).optional(),
    description: z.string().max(2000).nullable().optional(),
    status: menuStatusEnum.optional(),
    validFrom: z.coerce.date().nullable().optional(),
    validUntil: z.coerce.date().nullable().optional(),
    displayOrder: z.number().int().nonnegative().optional(),
  })
  .refine(
    (data) =>
      !data.validFrom || !data.validUntil || data.validUntil > data.validFrom,
    { message: "validUntil doit être postérieur à validFrom", path: ["validUntil"] },
  );

export type MenuUpdateInput = z.infer<typeof menuUpdateSchema>;

/* ------------------------------------------------------------------ */
/* MenuSection — create / update                                       */
/* ------------------------------------------------------------------ */

export const menuSectionCreateSchema = z.object({
  menuId: z.string().cuid(),
  name: z.string().min(1).max(200),
  description: z.string().max(2000).nullable().optional(),
  displayOrder: z.number().int().nonnegative().optional(),
  isActive: z.boolean().default(true),
});

export type MenuSectionCreateInput = z.infer<typeof menuSectionCreateSchema>;

export const menuSectionUpdateSchema = z.object({
  id: z.string().cuid(),
  menuId: z.string().cuid(),
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).nullable().optional(),
  displayOrder: z.number().int().nonnegative().optional(),
  isActive: z.boolean().optional(),
});

export type MenuSectionUpdateInput = z.infer<typeof menuSectionUpdateSchema>;

/* ------------------------------------------------------------------ */
/* MenuItem — create / update                                          */
/* ------------------------------------------------------------------ */

const menuItemBaseFields = {
  sectionId: z.string().cuid(),
  recipeId: z.string().cuid().nullable().optional(),
  name: z.string().min(1).max(200),
  description: z.string().max(2000).nullable().optional(),
  imageUrl: z.string().url().nullable().optional(),
  sellingPrice: z.number().nonnegative(),
  taxRate: z.number().min(0).max(100).default(10),
  recipeMultiplier: z.number().positive().max(9999).default(1),
  displayOrder: z.number().int().nonnegative().optional(),
  status: menuItemStatusEnum.default("AVAILABLE"),
  isVegetarian: z.boolean().default(false),
  isVegan: z.boolean().default(false),
  isSpicy: z.boolean().default(false),
  isGlutenFree: z.boolean().default(false),
  isAlcoholic: z.boolean().default(false),
};

export const menuItemCreateSchema = z.object(menuItemBaseFields);

export type MenuItemCreateInput = z.infer<typeof menuItemCreateSchema>;

export const menuItemUpdateSchema = z.object({
  id: z.string().cuid(),
  sectionId: z.string().cuid(),
  recipeId: z.string().cuid().nullable().optional(),
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).nullable().optional(),
  imageUrl: z.string().url().nullable().optional(),
  sellingPrice: z.number().nonnegative().optional(),
  taxRate: z.number().min(0).max(100).optional(),
  recipeMultiplier: z.number().positive().max(9999).optional(),
  displayOrder: z.number().int().nonnegative().optional(),
  status: menuItemStatusEnum.optional(),
  isVegetarian: z.boolean().optional(),
  isVegan: z.boolean().optional(),
  isSpicy: z.boolean().optional(),
  isGlutenFree: z.boolean().optional(),
  isAlcoholic: z.boolean().optional(),
});

export type MenuItemUpdateInput = z.infer<typeof menuItemUpdateSchema>;

/* ------------------------------------------------------------------ */
/* SiteMenuItem — upsert / delete                                      */
/* ------------------------------------------------------------------ */

export const siteMenuItemUpsertSchema = z.object({
  siteId: z.string().cuid(),
  menuItemId: z.string().cuid(),
  isAvailable: z.boolean().default(true),
  priceOverride: z.number().nonnegative().nullable().optional(),
  unavailableUntil: z.coerce.date().nullable().optional(),
});

export type SiteMenuItemUpsertInput = z.infer<
  typeof siteMenuItemUpsertSchema
>;

export const siteMenuItemDeleteSchema = z.object({
  siteId: z.string().cuid(),
  menuItemId: z.string().cuid(),
});

export type SiteMenuItemDeleteInput = z.infer<
  typeof siteMenuItemDeleteSchema
>;

/* ------------------------------------------------------------------ */
/* Reorder sections / items (par menu)                                 */
/* ------------------------------------------------------------------ */

export const menuReorderSchema = z
  .object({
    menuId: z.string().cuid(),
    type: z.enum(["sections", "items"]),
    orderedIds: z.array(z.string().cuid()).min(1),
    /** Requis quand type = "items" : la section parente. */
    sectionId: z.string().cuid().optional(),
  })
  .refine((data) => data.type !== "items" || Boolean(data.sectionId), {
    message: "sectionId requis pour reorder des items",
    path: ["sectionId"],
  });

export type MenuReorderInput = z.infer<typeof menuReorderSchema>;

/* ------------------------------------------------------------------ */
/* Reorder liste de menus (par workspace)                              */
/* ------------------------------------------------------------------ */

export const menuReorderListSchema = z.object({
  workspaceId: z.string().cuid(),
  orderedIds: z.array(z.string().cuid()).min(1),
});

export type MenuReorderListInput = z.infer<typeof menuReorderListSchema>;

/* ------------------------------------------------------------------ */
/* Duplicate                                                           */
/* ------------------------------------------------------------------ */

export const menuDuplicateSchema = z.object({
  menuId: z.string().cuid(),
  newName: z.string().min(1).max(200).optional(),
  newMenuSlug: z.string().min(1).max(120).optional(),
});

export type MenuDuplicateInput = z.infer<typeof menuDuplicateSchema>;