/*
path :           app/store/actions/modifier-actions.ts
tag :            ["store", "modifier", "action", "server-action"]
projectId :      <MiamMiamListo>
type :           action
generic :        false

role :           Actions modifier : createModifierGroup,
                 updateModifierGroup, upsertModifier, deleteModifier,
                 attachModifierGroup, detachModifierGroup.
                 Champ Prisma `menuSlug` (camelCase).
                 [FIX] UnauthorizedError importé depuis errors.ts
                 (le barrel recipes/index.ts ne le ré-exporte pas).

flow :           parse → session → garde workspace → service → revalidate.

ecosystem :      ModifierGroup = [ ... tableau identique à celui de modifier.ts ... ]

relatedFiles :   [
                   "@/lib/server/store/modifiers/queries.ts",
                   "@/lib/server/store/errors.ts",
                 ]

imports :        [
                   "next/cache",
                   "zod",
                   "@/lib/auth/session",
                   "@/lib/prisma",
                   "@/lib/validations/store/modifier",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/errors",
                 ]

exports :        [
                   "createModifierGroup",
                   "updateModifierGroup",
                   "upsertModifier",
                   "deleteModifier",
                   "attachModifierGroup",
                   "detachModifierGroup",
                 ]

useBy :          [
                   "@/components/store/modifiers/ModifierGroupDialog.tsx",
                   "@/components/store/modifiers/ModifierDialog.tsx",
                   "@/components/store/menus/MenuItemModifierEditor.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux gérer les groupes d'options"]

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
  modifierGroupCreateSchema,
  modifierGroupUpdateSchema,
  modifierUpsertSchema,
  attachModifierGroupSchema,
  detachModifierGroupSchema,
} from "@/lib/validations/store/modifier";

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
  console.error("[modifier-action]", error);
  return { ok: false, error: "Erreur interne", code: "INTERNAL" };
}

/* ------------------------------------------------------------------ */
/* createModifierGroup                                                 */
/* ------------------------------------------------------------------ */

export async function createModifierGroup(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    const data = modifierGroupCreateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    await assertMembershipActive(data.workspaceId, session.user.id);

    const group = await prisma.modifierGroup.create({
      data: {
        workspaceId: data.workspaceId,
        name: data.name,
        minSelect: data.minSelect,
        maxSelect: data.maxSelect,
      },
      select: { id: true },
    });

    revalidatePath("/store/[workspaceSlug]/modifier-groups", "page");
    return { ok: true, data: group };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* updateModifierGroup                                                 */
/* ------------------------------------------------------------------ */

export async function updateModifierGroup(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = modifierGroupUpdateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.modifierGroup.findUnique({
      where: { id: data.groupId },
      select: { workspaceId: true },
    });
    if (!existing) {
      return { ok: false, error: "Groupe introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(existing.workspaceId, session.user.id);

    await prisma.modifierGroup.update({
      where: { id: data.groupId },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.minSelect !== undefined ? { minSelect: data.minSelect } : {}),
        ...(data.maxSelect !== undefined ? { maxSelect: data.maxSelect } : {}),
      },
    });

    revalidatePath("/store/[workspaceSlug]/modifier-groups", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* upsertModifier                                                      */
/* ------------------------------------------------------------------ */

export async function upsertModifier(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    const data = modifierUpsertSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const group = await prisma.modifierGroup.findUnique({
      where: { id: data.groupId },
      select: { workspaceId: true },
    });
    if (!group) {
      return { ok: false, error: "Groupe introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(group.workspaceId, session.user.id);

    const modifier = data.id
      ? await prisma.modifier.update({
          where: { id: data.id },
          data: {
            name: data.name,
            priceDelta: data.priceDelta,
            ingredientId: data.ingredientId,
            quantity: data.quantity,
            isAvailable: data.isAvailable,
            displayOrder: data.displayOrder,
          },
          select: { id: true },
        })
      : await prisma.modifier.create({
          data: {
            groupId: data.groupId,
            name: data.name,
            priceDelta: data.priceDelta,
            ingredientId: data.ingredientId,
            quantity: data.quantity,
            isAvailable: data.isAvailable,
            displayOrder: data.displayOrder ?? 0,
          },
          select: { id: true },
        });

    revalidatePath("/store/[workspaceSlug]/modifier-groups", "page");
    return { ok: true, data: modifier };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* deleteModifier                                                      */
/* ------------------------------------------------------------------ */

export async function deleteModifier(input: unknown): Promise<ActionResult> {
  try {
    const data = z.object({ modifierId: z.string().cuid() }).parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const modifier = await prisma.modifier.findUnique({
      where: { id: data.modifierId },
      select: { group: { select: { workspaceId: true } } },
    });
    if (!modifier) {
      return { ok: false, error: "Modifier introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(modifier.group.workspaceId, session.user.id);

    await prisma.modifier.delete({ where: { id: data.modifierId } });

    revalidatePath("/store/[workspaceSlug]/modifier-groups", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* attachModifierGroup                                                 */
/* ------------------------------------------------------------------ */

export async function attachModifierGroup(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = attachModifierGroupSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const [menuItem, group] = await Promise.all([
      prisma.menuItem.findUnique({
        where: { id: data.menuItemId },
        select: {
          section: {
            select: {
              menu: { select: { workspaceId: true, menuSlug: true } },
            },
          },
        },
      }),
      prisma.modifierGroup.findUnique({
        where: { id: data.groupId },
        select: { workspaceId: true },
      }),
    ]);

    if (!menuItem || !group) {
      return {
        ok: false,
        error: "Article ou groupe introuvable",
        code: "NOT_FOUND",
      };
    }
    if (menuItem.section.menu.workspaceId !== group.workspaceId) {
      return {
        ok: false,
        error: "Workspaces différents",
        code: "VALIDATION",
      };
    }

    await assertMembershipActive(group.workspaceId, session.user.id);

    await prisma.menuItemModifierGroup.upsert({
      where: {
        menuItemId_groupId: {
          menuItemId: data.menuItemId,
          groupId: data.groupId,
        },
      },
      create: {
        menuItemId: data.menuItemId,
        groupId: data.groupId,
        displayOrder: data.displayOrder ?? 0,
      },
      update: { displayOrder: data.displayOrder },
    });

    revalidatePath(
      `/store/[workspaceSlug]/menus/${menuItem.section.menu.menuSlug}`,
      "page",
    );
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* detachModifierGroup                                                 */
/* ------------------------------------------------------------------ */

export async function detachModifierGroup(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = detachModifierGroupSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const menuItem = await prisma.menuItem.findUnique({
      where: { id: data.menuItemId },
      select: {
        section: {
          select: {
            menu: { select: { workspaceId: true, menuSlug: true } },
          },
        },
      },
    });
    if (!menuItem) {
      return { ok: false, error: "Article introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(
      menuItem.section.menu.workspaceId,
      session.user.id,
    );

    await prisma.menuItemModifierGroup.delete({
      where: {
        menuItemId_groupId: {
          menuItemId: data.menuItemId,
          groupId: data.groupId,
        },
      },
    });

    revalidatePath(
      `/store/[workspaceSlug]/menus/${menuItem.section.menu.menuSlug}`,
      "page",
    );
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}