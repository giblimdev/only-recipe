/*
path :           app/store/actions/ingredient-category-actions.ts
tag :            ["store", "ingredient", "category", "action", "server-action"]
projectId :      <MiamMiamListo>
type :           action
generic :        false

role :           Actions CRUD et import en bloc des catégories
                 d'ingrédients. Suppression dure. Contrôle : utilisateur
                 connecté uniquement (guard superadmin à ajouter plus tard).
                 Import : upsert par id (globales uniquement), sinon par
                 (workspaceId=null, name). Aucune suppression.
                 [FIX] UnauthorizedError importé depuis errors.ts
                 (le barrel recipes/index.ts ne le ré-exporte pas).

flow :           parse → session → (membership si workspaceId non-null)
                 → prisma → revalidate.

ecosystem :      Ingredient = [ ... identique à ingredient-actions.ts ... ]

relatedFiles :   [
                   "@/lib/validations/store/ingredient-category.ts",
                   "@/lib/server/store/ingredients/queries.ts",
                   "@/lib/server/store/errors.ts",
                 ]

imports :        [
                   "next/cache",
                   "zod",
                   "@/lib/auth/session",
                   "@/lib/prisma",
                   "@/lib/validations/store/ingredient-category",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/errors",
                 ]

exports :        [
                   "createIngredientCategory",
                   "updateIngredientCategory",
                   "deleteIngredientCategory",
                   "importIngredientCategories",
                 ]

useBy :          [
                   "@/components/admin/ingredient-categories/IngredientCategoryForm.tsx",
                   "@/components/admin/ingredient-categories/IngredientCategoryDeleteButton.tsx",
                   "@/components/admin/ingredient-categories/IngredientCategoryJsonEditor.tsx",
                 ]

userStories :    ["*en tant que superadmin je veux gérer les catégories d'ingrédients"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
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
  ingredientCategoryImportSchema,
} from "@/lib/validations/store/ingredient-category";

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

/* ------------------------------------------------------------------ */
/* importIngredientCategories (globales uniquement, pas de suppression)*/
/* ------------------------------------------------------------------ */

export async function importIngredientCategories(input: unknown): Promise<
  ActionResult<{
    created: number;
    updated: number;
    failed: Array<{ index: number; error: string }>;
  }>
> {
  try {
    const data = ingredientCategoryImportSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    let created = 0;
    let updated = 0;
    const failed: Array<{ index: number; error: string }> = [];

    for (let i = 0; i < data.items.length; i++) {
      const item = data.items[i];
      try {
        // 1. id fourni → doit exister ET être global.
        let existingById: { id: string } | null = null;
        if (item.id) {
          const found = await prisma.ingredientCategory.findUnique({
            where: { id: item.id },
            select: { id: true, workspaceId: true },
          });
          if (found && found.workspaceId === null) {
            existingById = { id: found.id };
          } else if (found) {
            throw new Error(
              "Catégorie de workspace : non modifiable via un import global",
            );
          }
        }

        if (existingById) {
          await prisma.ingredientCategory.update({
            where: { id: existingById.id },
            data: {
              name: item.name,
              description: item.description ?? null,
              ...(item.displayOrder !== undefined
                ? { displayOrder: item.displayOrder }
                : {}),
            },
          });
          updated += 1;
          continue;
        }

        // 2. Sinon, clé métier (global = workspaceId null + name).
        const existingByName = await prisma.ingredientCategory.findFirst({
          where: { workspaceId: null, name: item.name },
          select: { id: true },
        });

        if (existingByName) {
          await prisma.ingredientCategory.update({
            where: { id: existingByName.id },
            data: {
              description: item.description ?? null,
              ...(item.displayOrder !== undefined
                ? { displayOrder: item.displayOrder }
                : {}),
            },
          });
          updated += 1;
        } else {
          await prisma.ingredientCategory.create({
            data: {
              workspaceId: null,
              name: item.name,
              description: item.description ?? null,
              displayOrder: item.displayOrder ?? 0,
            },
          });
          created += 1;
        }
      } catch (error) {
        failed.push({
          index: i,
          error: error instanceof Error ? error.message : "Erreur",
        });
      }
    }

    revalidatePath("/admin/ingredient-categories", "page");
    return { ok: true, data: { created, updated, failed } };
  } catch (error) {
    return handleError(error);
  }
}