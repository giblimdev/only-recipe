/*
path :           lib/validations/store/stock.ts
tag :            ["store", "stock", "validation", "zod"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           Schémas Zod mouvement de stock (IN/OUT/WASTE/ADJUSTMENT),
                 ajustement manuel et production (G10).

flow :           stockMovementCreateSchema → createStockMovement.
                 stockAdjustmentSchema → ajustement via dialog.
                 createProductionSchema → createProduction (recipes).

ecosystem :      Stock = [
                   "@/app/store/[workspaceSlug]/stock/movements/page.tsx",
                   "@/app/store/[workspaceSlug]/stock/page.tsx",
                   "@/app/store/actions/stock-actions.ts",
                   "@/components/store/stock/StockAdjustmentDialog.tsx",
                   "@/components/store/stock/StockAlerts.tsx",
                   "@/components/store/stock/StockMovementDialog.tsx",
                   "@/components/store/stock/StockMovementFilters.tsx",
                   "@/components/store/stock/StockMovementTable.tsx",
                   "@/components/store/stock/StockOverview.tsx",
                   "@/components/store/stock/StockSiteFilter.tsx",
                   "@/components/store/stock/StockTable.tsx",
                   "@/lib/server/store/stock/movements.ts",
                   "@/lib/server/store/stock/queries.ts",
                   "@/lib/validations/store/stock.ts",
                 ]

relatedFiles :   [
                   "@/lib/server/store/stock/movements.ts",
                   "@/lib/server/store/recipes/production.ts",
                 ]

imports :        ["zod"]

exports :        [
                   "stockMovementCreateSchema",
                   "stockAdjustmentSchema",
                   "createProductionSchema",
                   "StockMovementInput",
                   "StockAdjustmentInput",
                   "CreateProductionInput",
                 ]

useBy :          ["@/app/store/actions/stock-actions.ts"]

userStories :    ["*en tant que développeur je veux valider les mouvements de stock"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { z } from "zod";

/* ------------------------------------------------------------------ */
/* Enum aligné sur schema.prisma                                       */
/* ------------------------------------------------------------------ */

const stockMovementTypeEnum = z.enum([
  "IN",
  "OUT",
  "ADJUSTMENT",
  "WASTE",
  "PRODUCTION",
]);

/* ------------------------------------------------------------------ */
/* Mouvement de stock                                                  */
/* ------------------------------------------------------------------ */

export const stockMovementCreateSchema = z.object({
  workspaceId: z.string().cuid(),
  siteId: z.string().cuid(),
  ingredientId: z.string().cuid(),
  type: stockMovementTypeEnum,
  /**
   * Quantité signée : + entrée, − sortie. L'action valide le signe
   * en fonction de `type`.
   */
  quantity: z.number(),
  unitCost: z.number().nonnegative().optional(),
  reference: z.string().max(200).optional(),
  note: z.string().max(1000).optional(),
});

export type StockMovementInput = z.infer<typeof stockMovementCreateSchema>;

/* ------------------------------------------------------------------ */
/* Ajustement manuel                                                   */
/* ------------------------------------------------------------------ */

export const stockAdjustmentSchema = z.object({
  workspaceId: z.string().cuid(),
  siteId: z.string().cuid(),
  ingredientId: z.string().cuid(),
  /** Quantité cible après ajustement (positive ou nulle). */
  targetQuantity: z.number().nonnegative(),
  reason: z.string().max(1000).optional(),
});

export type StockAdjustmentInput = z.infer<typeof stockAdjustmentSchema>;

/* ------------------------------------------------------------------ */
/* Production (G10)                                                    */
/* ------------------------------------------------------------------ */

export const createProductionSchema = z.object({
  workspaceId: z.string().cuid(),
  recipeId: z.string().cuid(),
  siteId: z.string().cuid(),
  /** Nombre de lots à produire (> 0). */
  batchCount: z.number().int().positive().default(1),
});

export type CreateProductionInput = z.infer<
  typeof createProductionSchema
>;