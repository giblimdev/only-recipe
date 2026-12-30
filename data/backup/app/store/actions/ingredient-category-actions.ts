/*
path :           app/store/actions/ingredient-category-actions.ts
tag :            ["store", "ingredient", "category", "action", "server-action"]
projectId :      <MiamMiamListo>
type :           action
generic :        false

role :           Actions CRUD des catégories d'ingrédients. Suppression
                 dure (pas de soft delete). Contrôle : utilisateur
                 connecté uniquement (guard superadmin à ajouter plus tard).
                 workspaceId null = catégorie globale.

flow :           parse → session → (guard membership si workspaceId non-null)
                 → prisma → revalidate.

ecosystem :      Ingredient = [ ... identique à ingredient-actions.ts ... ]

relatedFiles :   [
                   "@/lib/validations/store/ingredient-category.ts",
                   "@/lib/server/store/ingredients/queries.ts",
                 ]

imports :        [
                   "next/cache",
                   "zod",
                   "@/lib/auth/session",
                   "@/lib/prisma",
                   "@/lib/validations/store/ingredient-category",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/recipes",
                 ]

exports :        [
                   "createIngredientCategory",
                   "updateIngredientCategory",
                   "deleteIngredientCategory",
                 ]

useBy :          [
                   "@/components/admin/ingredient-categories/IngredientCategoryDialog.tsx",
                   "@/components/admin/ingredient-categories/IngredientCategoryDeleteDialog.tsx",
                 ]

userStories :    ["*en tant que superadmin je veux gérer les catégories d'ingrédients"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

import {
  ingredientCategoryCreateSchema,
  ingredientCategoryUpdateSchema,
  ingredientCategoryDeleteSchema,
} from "@/lib/validations/store/ingredient-category";

import {
  assertMembershipActive,
  WorkspaceGuardError,
} from "@/lib/server/store/workspaces/guards";
import { UnauthorizedError } from "@/lib/server/store/recipes";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type ActionResult<T = void> =
  | { ok: true; data?: T }
  | { ok: false; error: string; code?: string };

function handleError(error: unknown): {
  ok: false;
  error: string;
  code?: string;
} {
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
  console.error("[ingredient-category-action]", error);
  return { ok: false, error: "Erreur interne", code: "INTERNAL" };
}

/* ------------------------------------------------------------------ */
/* createIngredientCategory                                            */
/* ------------------------------------------------------------------ */

export async function createIngredientCategory(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    const data = ingredientCategoryCreateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    // Catégorie de workspace → vérifier le membership.
    if (data.workspaceId) {
      await assertMembershipActive(data.workspaceId, session.user.id);
    }

    const category = await prisma.ingredientCategory.create({
      data: {
        workspaceId: data.workspaceId ?? null,
        name: data.name,
        description: data.description,
        displayOrder: data.displayOrder ?? 0,
      },
      select: { id: true },
    });

    revalidatePath("/admin/ingredient-categories", "page");
    revalidatePath("/store/[workspaceSlug]/ingredients", "page");
    return { ok: true, data: { id: category.id } };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* updateIngredientCategory                                            */
/* ------------------------------------------------------------------ */

export async function updateIngredientCategory(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = ingredientCategoryUpdateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.ingredientCategory.findUnique({
      where: { id: data.categoryId },
      select: { workspaceId: true },
    });
    if (!existing) {
      return { ok: false, error: "Catégorie introuvable", code: "NOT_FOUND" };
    }

    if (existing.workspaceId) {
      await assertMembershipActive(existing.workspaceId, session.user.id);
    }

    await prisma.ingredientCategory.update({
      where: { id: data.categoryId },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.description !== undefined
          ? { description: data.description }
          : {}),
        ...(data.displayOrder !== undefined
          ? { displayOrder: data.displayOrder }
          : {}),
      },
    });

    revalidatePath("/admin/ingredient-categories", "page");
    revalidatePath("/store/[workspaceSlug]/ingredients", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* deleteIngredientCategory (suppression dure)                         */
/* ------------------------------------------------------------------ */

export async function deleteIngredientCategory(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = ingredientCategoryDeleteSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.ingredientCategory.findUnique({
      where: { id: data.categoryId },
      select: { workspaceId: true },
    });
    if (!existing) {
      return { ok: false, error: "Catégorie introuvable", code: "NOT_FOUND" };
    }

    if (existing.workspaceId) {
      await assertMembershipActive(existing.workspaceId, session.user.id);
    }

    // Suppression dure : les liens IngredientCategoryLink sont supprimés
    // en cascade (onDelete: Cascade dans le schéma).
    await prisma.ingredientCategory.delete({
      where: { id: data.categoryId },
    });

    revalidatePath("/admin/ingredient-categories", "page");
    revalidatePath("/store/[workspaceSlug]/ingredients", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}