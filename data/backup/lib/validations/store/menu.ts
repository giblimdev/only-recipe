/*
path :           lib/validations/store/menu.ts
tag :            ["store", "menu", "validation", "zod"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           Schémas Zod menu, section, item, site override, reorder,
                 duplicate. Champ `Slug` aligné sur le schéma Prisma
                 actuel (PascalCase, global unique).

flow :           menuCreateSchema → createMenu.
                 menuUpdateSchema → updateMenu.
                 menuSectionUpsertSchema → upsertMenuSection.
                 menuItemUpsertSchema → upsertMenuItem.
                 siteMenuItemUpsertSchema → upsertSiteMenuItem.
                 menuReorderSchema → reorderMenuSections / reorderMenuItems.
                 menuDuplicateSchema → duplicateMenu.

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
  /**
   * Champ `Slug` (PascalCase) pour correspondre au schéma Prisma actuel.
   * Note : renommage en `slug` prévu dans la refonte G1 (à aligner si
   * la migration n'est pas encore appliquée).
   */
  Slug: z.string().min(1).max(120),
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
  Slug: z.string().min(1).max(120).optional(),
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

export const menuReorderSchema = z.object({
  menuId: z.string().cuid(),
  type: z.enum(["sections", "items"]),
  orderedIds: z.array(z.string().cuid()).min(1),
  /** Required quand type = "items" : la section parente. */
  sectionId: z.string().cuid().optional(),
}).refine(
  (data) => data.type !== "items" || Boolean(data.sectionId),
  { message: "sectionId requis pour reorder des items", path: ["sectionId"] },
);

export type MenuReorderInput = z.infer<typeof menuReorderSchema>;

/* ------------------------------------------------------------------ */
/* Duplicate                                                           */
/* ------------------------------------------------------------------ */

export const menuDuplicateSchema = z.object({
  menuId: z.string().cuid(),
  newName: z.string().min(1).max(200).optional(),
  newSlug: z.string().min(1).max(120).optional(),
});

export type MenuDuplicateInput = z.infer<typeof menuDuplicateSchema>;