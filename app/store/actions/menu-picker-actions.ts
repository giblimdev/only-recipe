/*
path :           app/store/actions/menu-picker-actions.ts
tag :            ["store", "menu", "picker", "action", "server-action"]
projectId :      <MiamMiamListo>
type :           action
generic :        true

role :           Server Actions de sélection pour l'écosystème Menu :
                 recettes publiées d'une brand (pour MenuItem.recipeId),
                 groupes de modifiers du workspace (pour
                 MenuItemModifierEditor), sites liés à une brand (pour
                 MenuSiteAvailability).

                 Fichier "use server" à part entière : les inline
                 "use server" dans un Client Component sont interdits
                 par Turbopack et tireraient Prisma dans le bundle
                 client.

flow :           composant client → action(workspaceId, brandId?) →
                 session → assertMembershipActive → prisma.findMany →
                 ActionResult<T>.

ecosystem :      MenuPicker = [
                   "@/app/store/actions/menu-picker-actions.ts",
                   "@/components/store/menus/MenuItemModifierEditor.tsx",
                   "@/components/store/menus/MenuItemRecipePicker.tsx",
                   "@/components/store/menus/MenuSiteAvailability.tsx",
                 ]

relatedFiles :   [
                   "@/lib/auth/session.ts",
                   "@/lib/prisma.ts",
                   "@/lib/server/store/workspaces/guards.ts",
                   "@/lib/server/store/recipes/index.ts",
                 ]

imports :        [
                   "@/lib/auth/session",
                   "@/lib/prisma",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/recipes",
                 ]

exports :        [
                   "listRecipesForMenu",
                   "listModifierGroupsForMenu",
                   "listSitesForMenu",
                   "PickerRecipeForMenu",
                   "PickerModifierGroup",
                   "PickerSiteForMenu",
                 ]

useBy :          [
                   "@/components/store/menus/MenuItemRecipePicker.tsx",
                   "@/components/store/menus/MenuItemModifierEditor.tsx",
                   "@/components/store/menus/MenuSiteAvailability.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux choisir recettes et groupes d'options du workspace dans un sélecteur"]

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
import { UnauthorizedError } from "@/lib/server/store/recipes";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; code?: string };

export type PickerRecipeForMenu = {
  readonly id: string;
  readonly title: string;
  readonly recipeSlug: string;
  readonly estimatedCost: number | null;
  readonly costStale: boolean;
  readonly yieldQuantity: number | null;
  readonly yieldUnit: string | null;
};

export type PickerModifierGroup = {
  readonly id: string;
  readonly name: string;
  readonly minSelect: number;
  readonly maxSelect: number;
  readonly modifierCount: number;
};

export type PickerSiteForMenu = {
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
  console.error("[menu-picker-action]", error);
  return { ok: false, error: "Erreur interne", code: "INTERNAL" };
}

async function requireWorkspaceAccess(workspaceId: string): Promise<void> {
  const session = await getSession();
  if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");
  await assertMembershipActive(workspaceId, session.user.id);
}

/* ------------------------------------------------------------------ */
/* listRecipesForMenu — recettes publiées d'une brand                  */
/* ------------------------------------------------------------------ */

export async function listRecipesForMenu(
  workspaceId: string,
  brandId: string,
): Promise<ActionResult<PickerRecipeForMenu[]>> {
  try {
    await requireWorkspaceAccess(workspaceId);

    const rows = await prisma.recipe.findMany({
      where: {
        workspaceId,
        brandId,
        status: "PUBLISHED",
        deletedAt: null,
      },
      select: {
        id: true,
        title: true,
        recipeSlug: true,
        estimatedCost: true,
        costStale: true,
        yieldQuantity: true,
        yieldUnit: true,
      },
      orderBy: { title: "asc" },
      take: 500,
    });

    return {
      ok: true,
      data: rows.map((r) => ({
        id: r.id,
        title: r.title,
        recipeSlug: r.recipeSlug,
        estimatedCost:
          r.estimatedCost !== null ? Number(r.estimatedCost) : null,
        costStale: r.costStale,
        yieldQuantity:
          r.yieldQuantity !== null ? Number(r.yieldQuantity) : null,
        yieldUnit: r.yieldUnit,
      })),
    };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* listModifierGroupsForMenu                                           */
/* ------------------------------------------------------------------ */

export async function listModifierGroupsForMenu(
  workspaceId: string,
): Promise<ActionResult<PickerModifierGroup[]>> {
  try {
    await requireWorkspaceAccess(workspaceId);

    const rows = await prisma.modifierGroup.findMany({
      where: { workspaceId },
      select: {
        id: true,
        name: true,
        minSelect: true,
        maxSelect: true,
        _count: { select: { modifiers: true } },
      },
      orderBy: { name: "asc" },
      take: 200,
    });

    return {
      ok: true,
      data: rows.map((g) => ({
        id: g.id,
        name: g.name,
        minSelect: g.minSelect,
        maxSelect: g.maxSelect,
        modifierCount: g._count.modifiers,
      })),
    };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* listSitesForMenu — sites liés à une brand                           */
/* ------------------------------------------------------------------ */

export async function listSitesForMenu(
  workspaceId: string,
  brandId: string,
): Promise<ActionResult<PickerSiteForMenu[]>> {
  try {
    await requireWorkspaceAccess(workspaceId);

    const links = await prisma.jointTableBrandSite.findMany({
      where: {
        brandId,
        site: {
          workspaceId,
          status: "ACTIVE",
          deletedAt: null,
        },
      },
      select: {
        site: {
          select: { id: true, name: true, slug: true },
        },
      },
      take: 200,
    });

    return {
      ok: true,
      data: links.map((l) => ({
        id: l.site.id,
        name: l.site.name,
        slug: l.site.slug,
      })),
    };
  } catch (error) {
    return handleError(error);
  }
}