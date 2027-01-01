/*
path :           app/store/actions/stock-actions.ts
tag :            ["store", "stock", "action", "server-action"]
projectId :      <MiamMiamListo>
type :           action
generic :        false

role :           Actions stock : createStockMovement (IN/OUT/WASTE/ADJUSTMENT),
                 createProduction (délègue à recipes/production.ts).
                 [FIX] UnauthorizedError importé depuis errors.ts
                 (le barrel recipes/index.ts ne le ré-exporte pas).

flow :           parse → session → garde workspace → service → revalidate.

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
                   "@/lib/server/store/recipes/production.ts",
                   "@/lib/validations/store/stock.ts",
                   "@/lib/server/store/errors.ts",
                 ]

imports :        [
                   "next/cache",
                   "zod",
                   "@/lib/auth/session",
                   "@/lib/validations/store/stock",
                   "@/lib/server/store/stock/movements",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/errors",
                 ]

exports :        ["createStockMovement", "createProduction"]

useBy :          [
                   "@/components/store/stock/StockMovementDialog.tsx",
                   "@/components/store/stock/StockAdjustmentDialog.tsx",
                   "@/components/store/recipes/RecipeProductionTab.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux enregistrer un mouvement de stock"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getSession } from "@/lib/auth/session";

import {
  stockMovementCreateSchema,
  createProductionSchema,
} from "@/lib/validations/store/stock";

import {
  createStockMovement as createStockMovementService,
  createProduction as createProductionService,
} from "@/lib/server/store/stock/movements";

import {
  assertMembershipActive,
  WorkspaceGuardError,
} from "@/lib/server/store/workspaces/guards";

import { UnauthorizedError } from "@/lib/server/store/errors";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type ActionResult<T = void> =
  | { ok: true; data?: T }
  | { ok: false; error: string; code?: string };

function handleError(
  error: unknown,
): { ok: false; error: string; code?: string } {
  if (error instanceof z.ZodError) {
    return {
      ok: false,
      error: error.issues[0]?.message ?? "Validation échouée",
      code: "VALIDATION",
    };
  }
  if (error instanceof UnauthorizedError) {
    return { ok: false, error: error.message, code: "UNAUTHORIZED" };
  }
  if (error instanceof WorkspaceGuardError) {
    return { ok: false, error: error.message, code: error.code };
  }
  console.error("[stock-action]", error);
  return { ok: false, error: "Erreur interne", code: "INTERNAL" };
}

/* ------------------------------------------------------------------ */
/* createStockMovement                                                 */
/* ------------------------------------------------------------------ */

export async function createStockMovement(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    const data = stockMovementCreateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) {
      throw new UnauthorizedError("Non authentifié");
    }

    await assertMembershipActive(data.workspaceId, session.user.id);

    // Normalisation du signe selon le type
    let quantity = data.quantity;
    if (data.type === "IN") quantity = Math.abs(quantity);
    if (data.type === "OUT" || data.type === "WASTE") {
      quantity = -Math.abs(quantity);
    }

    const movement = await createStockMovementService({
      workspaceId: data.workspaceId,
      siteId: data.siteId,
      ingredientId: data.ingredientId,
      type: data.type,
      quantity,
      unitCost: data.unitCost,
      reference: data.reference,
      note: data.note,
      createdById: session.user.id,
    });

    revalidatePath("/store/[workspaceSlug]/stock", "page");
    revalidatePath("/store/[workspaceSlug]/stock/movements", "page");
    return { ok: true, data: { id: movement.id } };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* createProduction (G10)                                              */
/* ------------------------------------------------------------------ */

export async function createProduction(
  input: unknown,
): Promise<
  ActionResult<{
    batchId: string;
    producedQuantity: number;
    consumed: Array<{ ingredientId: string; quantity: number }>;
  }>
> {
  try {
    const data = createProductionSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) {
      throw new UnauthorizedError("Non authentifié");
    }

    await assertMembershipActive(data.workspaceId, session.user.id);

    const result = await createProductionService({
      workspaceId: data.workspaceId,
      recipeId: data.recipeId,
      siteId: data.siteId,
      batchCount: data.batchCount,
      session: {
        user: {
          id: session.user.id,
          email: session.user.email ?? undefined,
          name: session.user.name ?? null,
        },
      },
    });

    revalidatePath("/store/[workspaceSlug]/stock", "page");
    revalidatePath("/store/[workspaceSlug]/stock/movements", "page");
    return {
      ok: true,
      data: {
        batchId: result.batchId,
        producedQuantity: result.producedQuantity,
        consumed: result.consumed,
      },
    };
  } catch (error) {
    return handleError(error);
  }
}