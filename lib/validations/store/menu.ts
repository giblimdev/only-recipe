/*
path :           lib/validations/store/menu.ts
tag :            ["store", "menu", "validation", "zod"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           Schémas Zod menu, section, item, site override, reorder,
                 duplicate. Champ `MenuSlug` (PascalCase) aligné sur
                 schema.prisma (Menu.MenuSlug @unique global).

flow :           menuCreateSchema → createMenu.
                 menuUpdateSchema → updateMenu.
                 menuSectionUpsertSchema → upsertMenuSection.
                 menuItemUpsertSchema → upsertMenuItem.
                 siteMenuItemUpsertSchema → upsertSiteMenuItem.
                 menuReorderSchema → reorderMenu*.
                 menuDuplicateSchema → duplicateMenu.

ecosystem :      Menu = [ ... tableau identique à celui de menu-actions.ts ... ]

relatedFiles :   ["@/lib/server/store/menus/queries.ts"]

imports :        ["zod"]

exports :        [
                   "menuCreateSchema",
                   "menuUpdateSchema",
                   "menuSectionUpsertSchema",
                   "menuItemUpsertSchema",
                   "siteMenuItemUpsertSchema",
                   "menuReorderSchema",
                   "menuDuplicateSchema",
                   "MenuCreateInput",
                   "MenuUpdateInput",
                   "MenuSectionUpsertInput",
                   "MenuItemUpsertInput",
                   "SiteMenuItemUpsertInput",
                   "MenuReorderInput",
                   "MenuDuplicateInput",
                 ]

useBy :          ["@/app/store/actions/menu-actions.ts"]

userStories :    ["*en tant que développeur je veux valider les entrées menu"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { z } from "zod";

/* ------------------------------------------------------------------ */
/* Enums alignés sur schema.prisma                                     */
/* ------------------------------------------------------------------ */

const menuStatusEnum = z.enum(["ACTIVE", "INACTIVE", "ARCHIVED"]);
const menuItemStatusEnum = z.enum([
  "AVAILABLE",
  "UNAVAILABLE",
  "ARCHIVED",
]);

/* ------------------------------------------------------------------ */
/* Menu — création                                                     */
/* ------------------------------------------------------------------ */

export const menuCreateSchema = z.object({
  workspaceId: z.string().cuid(),
  brandId: z.string().cuid(),
  name: z.string().min(1).max(200),
  /** Aligné sur Menu.MenuSlug @unique (global) */
  MenuSlug: z.string().min(1).max(120),
  description: z.string().max(2000).optional(),
  status: menuStatusEnum.default("ACTIVE"),
  validFrom: z.coerce.date().nullable().optional(),
  validUntil: z.coerce.date().nullable().optional(),
  displayOrder: z.number().int().nonnegative().optional(),
});

export type MenuCreateInput = z.infer<typeof menuCreateSchema>;

/* ------------------------------------------------------------------ */
/* Menu — update                                                       */
/* ------------------------------------------------------------------ */

export const menuUpdateSchema = z.object({
  menuId: z.string().cuid(),
  name: z.string().min(1).max(200).optional(),
  MenuSlug: z.string().min(1).max(120).optional(),
  description: z.string().max(2000).nullable().optional(),
  status: menuStatusEnum.optional(),
  validFrom: z.coerce.date().nullable().optional(),
  validUntil: z.coerce.date().nullable().optional(),
  displayOrder: z.number().int().nonnegative().optional(),
});

export type MenuUpdateInput = z.infer<typeof menuUpdateSchema>;

/* ------------------------------------------------------------------ */
/* MenuSection — upsert                                                */
/* ------------------------------------------------------------------ */

export const menuSectionUpsertSchema = z.object({
  id: z.string().cuid().optional(),
  menuId: z.string().cuid(),
  name: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  displayOrder: z.number().int().nonnegative().optional(),
  isActive: z.boolean().default(true),
});

export type MenuSectionUpsertInput = z.infer<
  typeof menuSectionUpsertSchema
>;

/* ------------------------------------------------------------------ */
/* MenuItem — upsert                                                   */
/* ------------------------------------------------------------------ */

export const menuItemUpsertSchema = z.object({
  id: z.string().cuid().optional(),
  sectionId: z.string().cuid(),
  recipeId: z.string().cuid().nullable().optional(),
  name: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  imageUrl: z.string().url().optional(),
  sellingPrice: z.number().nonnegative(),
  taxRate: z.number().min(0).max(100).default(10),
  recipeMultiplier: z.number().positive().default(1),
  displayOrder: z.number().int().nonnegative().optional(),
  status: menuItemStatusEnum.default("AVAILABLE"),
  isVegetarian: z.boolean().default(false),
  isVegan: z.boolean().default(false),
  isSpicy: z.boolean().default(false),
  isGlutenFree: z.boolean().default(false),
  isAlcoholic: z.boolean().default(false),
});

export type MenuItemUpsertInput = z.infer<typeof menuItemUpsertSchema>;

/* ------------------------------------------------------------------ */
/* SiteMenuItem — upsert                                               */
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

/* ------------------------------------------------------------------ */
/* Reorder sections / items                                            */
/* ------------------------------------------------------------------ */

export const menuReorderSchema = z
  .object({
    menuId: z.string().cuid(),
    type: z.enum(["sections", "items"]),
    orderedIds: z.array(z.string().cuid()).min(1),
    /** Required quand type = "items" : la section parente. */
    sectionId: z.string().cuid().optional(),
  })
  .refine(
    (data) => data.type !== "items" || Boolean(data.sectionId),
    {
      message: "sectionId requis pour reorder des items",
      path: ["sectionId"],
    },
  );

export type MenuReorderInput = z.infer<typeof menuReorderSchema>;

/* ------------------------------------------------------------------ */
/* Duplicate                                                           */
/* ------------------------------------------------------------------ */

export const menuDuplicateSchema = z.object({
  menuId: z.string().cuid(),
  newName: z.string().min(1).max(200).optional(),
  newMenuSlug: z.string().min(1).max(120).optional(),
});

export type MenuDuplicateInput = z.infer<typeof menuDuplicateSchema>;