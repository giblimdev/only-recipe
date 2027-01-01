/*
path :           app/store/actions/store-picker-actions.ts
tag :            ["store", "picker", "action", "server-action", "selectors"]
projectId :      <MiamMiamListo>
type :           action
generic :        true

role :           Server Actions de sélection (pickers/combobox) pour
                 l'écosystème store : ingrédients, recettes composables,
                 galeries, sites. Chaque action : session → garde
                 membership ACTIVE → query Prisma scopée au workspace →
                 ActionResult<T>.

                 Ces actions remplacent les inline "use server" qui ne
                 sont pas autorisées dans un Client Component (Turbopack
                 refuse, et Prisma est tiré dans le bundle client).
                 [FIX] UnauthorizedError importé depuis errors.ts
                 (le barrel recipes/index.ts ne le ré-exporte pas).

flow :           composant client useEffect → action(workspaceId, …) →
                 assertMembershipActive → prisma.findMany → ActionResult.

ecosystem :      StorePicker = [
                   "@/app/store/actions/store-picker-actions.ts",
                   "@/components/store/recipes/RecipeComponentsEditor.tsx",
                   "@/components/store/recipes/RecipeGalleryTab.tsx",
                   "@/components/store/recipes/RecipeIngredientPicker.tsx",
                   "@/components/store/recipes/RecipeProductionTab.tsx",
                 ]

relatedFiles :   [
                   "@/lib/auth/session.ts",
                   "@/lib/prisma.ts",
                   "@/lib/server/store/workspaces/guards.ts",
                   "@/lib/server/store/recipes/index.ts",
                   "@/lib/server/store/errors.ts",
                 ]

imports :        [
                   "@/lib/auth/session",
                   "@/lib/prisma",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/errors",
                 ]

exports :        [
                   "listIngredientsForPicker",
                   "listRecipesForComponent",
                   "listGalleriesForRecipe",
                   "listSitesForProduction",
                   "PickerIngredient",
                   "PickerRecipe",
                   "PickerGallery",
                   "PickerSite",
                 ]

useBy :          [
                   "@/components/store/recipes/RecipeIngredientPicker.tsx",
                   "@/components/store/recipes/RecipeComponentsEditor.tsx",
                   "@/components/store/recipes/RecipeGalleryTab.tsx",
                   "@/components/store/recipes/RecipeProductionTab.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux choisir des entités du workspace dans un sélecteur"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use server";

import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import {
  assertMembershipActive,
  WorkspaceGuardError,
} from "@/lib/server/store/workspaces/guards";
import { UnauthorizedError } from "@/lib/server/store/errors";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; code?: string };

export type PickerIngredient = {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly defaultUnit: string;
};

export type PickerRecipe = {
  readonly id: string;
  readonly title: string;
  readonly yieldUnit: string | null;
  readonly yieldQuantity: number | null;
};

export type PickerGallery = {
  readonly id: string;
  readonly name: string | null;
  readonly description: string | null;
  readonly itemCount: number;
};

export type PickerSite = {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
};

/* ------------------------------------------------------------------ */
/* Error handling                                                      */
/* ------------------------------------------------------------------ */

function handleError(
  error: unknown,
): { ok: false; error: string; code?: string } {
  if (error instanceof UnauthorizedError) {
    return { ok: false, error: error.message, code: "UNAUTHORIZED" };
  }
  if (error instanceof WorkspaceGuardError) {
    return { ok: false, error: error.message, code: error.code };
  }
  console.error("[store-picker-action]", error);
  return { ok: false, error: "Erreur interne", code: "INTERNAL" };
}

/* ------------------------------------------------------------------ */
/* Auth helper                                                         */
/* ------------------------------------------------------------------ */

async function requireWorkspaceAccess(workspaceId: string): Promise<void> {
  const session = await getSession();
  if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");
  await assertMembershipActive(workspaceId, session.user.id);
}

/* ------------------------------------------------------------------ */
/* listIngredientsForPicker                                            */
/* ------------------------------------------------------------------ */

export async function listIngredientsForPicker(
  workspaceId: string,
): Promise<ActionResult<PickerIngredient[]>> {
  try {
    await requireWorkspaceAccess(workspaceId);

    const rows = await prisma.ingredient.findMany({
      where: {
        workspaceId,
        deletedAt: null,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        defaultUnit: true,
      },
      orderBy: { name: "asc" },
      take: 500,
    });

    return { ok: true, data: rows };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* listRecipesForComponent                                             */
/* ------------------------------------------------------------------ */

export async function listRecipesForComponent(
  workspaceId: string,
  excludeRecipeId: string,
): Promise<ActionResult<PickerRecipe[]>> {
  try {
    await requireWorkspaceAccess(workspaceId);

    const rows = await prisma.recipe.findMany({
      where: {
        workspaceId,
        status: "PUBLISHED",
        deletedAt: null,
        id: { not: excludeRecipeId },
      },
      select: {
        id: true,
        title: true,
        yieldUnit: true,
        yieldQuantity: true,
      },
      orderBy: { title: "asc" },
      take: 500,
    });

    return {
      ok: true,
      data: rows.map((r) => ({
        id: r.id,
        title: r.title,
        yieldUnit: r.yieldUnit,
        yieldQuantity: r.yieldQuantity !== null ? Number(r.yieldQuantity) : null,
      })),
    };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* listGalleriesForRecipe                                              */
/* ------------------------------------------------------------------ */

export async function listGalleriesForRecipe(
  workspaceId: string,
): Promise<ActionResult<PickerGallery[]>> {
  try {
    await requireWorkspaceAccess(workspaceId);

    const rows = await prisma.gallery.findMany({
      where: {
        workspaceId,
        deletedAt: null,
      },
      select: {
        id: true,
        name: true,
        description: true,
        _count: { select: { galleryItems: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    return {
      ok: true,
      data: rows.map((g) => ({
        id: g.id,
        name: g.name,
        description: g.description,
        itemCount: g._count.galleryItems,
      })),
    };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* listSitesForProduction                                              */
/* ------------------------------------------------------------------ */

export async function listSitesForProduction(
  workspaceId: string,
): Promise<ActionResult<PickerSite[]>> {
  try {
    await requireWorkspaceAccess(workspaceId);

    const rows = await prisma.site.findMany({
      where: {
        workspaceId,
        deletedAt: null,
        status: "ACTIVE",
      },
      select: { id: true, name: true, slug: true },
      orderBy: { displayOrder: "asc" },
    });

    return { ok: true, data: rows };
  } catch (error) {
    return handleError(error);
  }
}