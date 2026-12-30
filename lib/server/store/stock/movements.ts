/*
path :           lib/server/store/stock/movements.ts
tag :            ["store", "stock", "movement", "transaction"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           createStockMovement générique (IN/OUT/WASTE/ADJUSTMENT)
                 avec idempotencyKey, met à jour Stock dans la même
                 transaction. Réexporte createProduction depuis
                 recipes/production.ts.

flow :           createStockMovement → validate sign vs type
                 → transaction : insert StockMovement + update Stock.
                 Réexport createProduction.

ecosystem :      Stock = [ ... même tableau que stock.ts ... ]

relatedFiles :   [
                   "@/lib/server/store/recipes/production.ts",
                   "@/lib/validations/store/stock.ts",
                 ]

imports :        [
                   "@/lib/prisma",
                   "@/lib/server/store/recipes/production",
                 ]

exports :        ["createStockMovement", "createProduction"]

useBy :          ["@/app/store/actions/stock-actions.ts"]

userStories :    ["*en tant que professionnel je veux créer un mouvement de stock"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { randomUUID } from "node:crypto";

import { prisma } from "@/lib/prisma";

export { createProduction } from "@/lib/server/store/recipes/production";

/* ------------------------------------------------------------------ */
/* Signe par type                                                      */
/* ------------------------------------------------------------------ */

const POSITIVE_TYPES = new Set(["IN", "PRODUCTION"]);
const NEGATIVE_TYPES = new Set(["OUT", "WASTE"]);

function validateSign(type: string, quantity: number): void {
  if (type === "ADJUSTMENT") return;
  if (POSITIVE_TYPES.has(type) && quantity <= 0) {
    throw new Error(`Type ${type} requiert une quantité positive`);
  }
  if (NEGATIVE_TYPES.has(type) && quantity >= 0) {
    throw new Error(`Type ${type} requiert une quantité négative`);
  }
}

/* ------------------------------------------------------------------ */
/* createStockMovement                                                 */
/* ------------------------------------------------------------------ */

export async function createStockMovement(input: {
  workspaceId: string;
  siteId: string;
  ingredientId: string;
  type: "IN" | "OUT" | "ADJUSTMENT" | "WASTE" | "PRODUCTION";
  quantity: number;
  unitCost?: number;
  reference?: string;
  note?: string;
  createdById?: string;
}) {
  validateSign(input.type, input.quantity);

  const idempotencyKey =
    input.type === "ADJUSTMENT"
      ? `adjustment:${input.siteId}:${input.ingredientId}:${randomUUID()}`
      : undefined;

  return prisma.$transaction(async (tx) => {
    const movement = await tx.stockMovement.create({
      data: {
        siteId: input.siteId,
        ingredientId: input.ingredientId,
        type: input.type,
        quantity: input.quantity,
        unitCost: input.unitCost,
        reference: input.reference,
        note: input.note,
        createdById: input.createdById,
        idempotencyKey,
      },
    });

    if (input.quantity >= 0) {
      await tx.stock.update({
        where: {
          siteId_ingredientId: {
            siteId: input.siteId,
            ingredientId: input.ingredientId,
          },
        },
        data: { quantity: { increment: input.quantity } },
      });
    } else {
      await tx.stock.update({
        where: {
          siteId_ingredientId: {
            siteId: input.siteId,
            ingredientId: input.ingredientId,
          },
        },
        data: { quantity: { decrement: Math.abs(input.quantity) } },
      });
    }

    return movement;
  });
}