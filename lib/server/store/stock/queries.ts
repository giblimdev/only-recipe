/*
path :           lib/server/store/stock/queries.ts
tag :            ["store", "stock", "query"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           listStock, listStockMovements, getStockForSiteIngredient.

flow :           findMany scoped workspace / site / ingredient.

ecosystem :      Stock = [ ... même tableau que stock.ts ... ]

relatedFiles :   ["@/lib/validations/store/stock.ts"]

imports :        ["@/lib/prisma"]

exports :        [
                   "listStock",
                   "listStockMovements",
                   "getStockForSiteIngredient",
                 ]

useBy :          [
                   "@/app/store/[workspaceSlug]/stock/page.tsx",
                   "@/app/store/[workspaceSlug]/stock/movements/page.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux consulter mes stocks et mouvements"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { prisma } from "@/lib/prisma";

export async function listStock(params: {
  workspaceId: string;
  siteId?: string;
  ingredientId?: string;
}) {
  return prisma.stock.findMany({
    where: {
      site: { workspaceId: params.workspaceId },
      ...(params.siteId ? { siteId: params.siteId } : {}),
      ...(params.ingredientId ? { ingredientId: params.ingredientId } : {}),
    },
    include: {
      site: { select: { id: true, name: true, slug: true } },
      ingredient: {
        select: {
          id: true,
          name: true,
          slug: true,
          defaultUnit: true,
        },
      },
    },
    orderBy: [{ site: { name: "asc" } }, { ingredient: { name: "asc" } }],
  });
}

export async function listStockMovements(params: {
  workspaceId: string;
  siteId?: string;
  ingredientId?: string;
  type?: "IN" | "OUT" | "ADJUSTMENT" | "WASTE" | "PRODUCTION";
  take?: number;
}) {
  return prisma.stockMovement.findMany({
    where: {
      site: { workspaceId: params.workspaceId },
      ...(params.siteId ? { siteId: params.siteId } : {}),
      ...(params.ingredientId ? { ingredientId: params.ingredientId } : {}),
      ...(params.type ? { type: params.type } : {}),
    },
    include: {
      site: { select: { id: true, name: true } },
      ingredient: { select: { id: true, name: true, defaultUnit: true } },
      createdBy: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: params.take ?? 100,
  });
}

export async function getStockForSiteIngredient(
  siteId: string,
  ingredientId: string,
) {
  return prisma.stock.findUnique({
    where: { siteId_ingredientId: { siteId, ingredientId } },
  });
}