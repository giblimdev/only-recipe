/*
path :           app/store/actions/workspace-actions.ts
tag :            ["store", "workspace", "action", "server-action"]
projectId :      <MiamMiamListo>
type :           action
generic :        false

role :           Actions workspace : createWorkspace (transaction Workspace
                 + Settings + Membership OWNER), updateWorkspace,
                 archiveWorkspace, updateSettings.
                 [FIX] UnauthorizedError importé depuis errors.ts
                 (le barrel recipes/index.ts ne le ré-exporte pas).

flow :           parse → session → service → revalidate.

ecosystem :      Workspace = [ ... voir validation workspace.ts ... ]

relatedFiles :   [
                   "@/lib/server/store/workspaces/queries.ts",
                   "@/lib/server/store/errors.ts",
                 ]

imports :        [
                   "next/cache",
                   "zod",
                   "@/lib/auth/session",
                   "@/lib/prisma",
                   "@/lib/validations/store/workspace",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/errors",
                 ]

exports :        [
                   "createWorkspace",
                   "updateWorkspace",
                   "archiveWorkspace",
                   "updateSettings",
                 ]

useBy :          [
                   "@/components/store/workspace/WorkspaceSettingsForm.tsx",
                   "@/components/store/workspace/WorkspaceDangerZone.tsx",
                   "@/components/store/workspace/WorkspaceLegalForm.tsx",
                   "@/components/store/workspace/WorkspaceAppearanceForm.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux créer et gérer mon workspace"]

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
  workspaceCreateSchema,
  workspaceUpdateSchema,
  workspaceSettingsUpdateSchema,
} from "@/lib/validations/store/workspace";

import {
  assertMembershipActive,
  assertRole,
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
  console.error("[workspace-action]", error);
  return { ok: false, error: "Erreur interne", code: "INTERNAL" };
}

/* ------------------------------------------------------------------ */
/* createWorkspace (transaction Workspace + Settings + Membership)     */
/* ------------------------------------------------------------------ */

export async function createWorkspace(
  input: unknown,
): Promise<ActionResult<{ id: string; slug: string }>> {
  try {
    const data = workspaceCreateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    // Vérifie que le slug est unique
    const existing = await prisma.workspace.findUnique({
      where: { slug: data.slug },
      select: { id: true },
    });
    if (existing) {
      return {
        ok: false,
        error: "Ce slug est déjà utilisé",
        code: "SLUG_TAKEN",
      };
    }

    const workspace = await prisma.$transaction(async (tx) => {
      const created = await tx.workspace.create({
        data: {
          name: data.name,
          slug: data.slug,
          logoUrl: data.logoUrl,
          description: data.description,
          legalName: data.legalName,
          taxId: data.taxId,
          vatNumber: data.vatNumber,
          status: "PENDING_REVIEW",
        },
      });

      await tx.workspaceSettings.create({
        data: { workspaceId: created.id },
      });

      await tx.jointTableMembership.create({
        data: {
          workspaceId: created.id,
          userId: session.user.id,
          role: "OWNER",
          status: "ACTIVE",
        },
      });

      return created;
    });

    revalidatePath("/store", "page");
    return { ok: true, data: { id: workspace.id, slug: workspace.slug } };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* updateWorkspace                                                     */
/* ------------------------------------------------------------------ */

export async function updateWorkspace(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = workspaceUpdateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    await assertRole(data.workspaceId, session.user.id, ["OWNER", "ADMIN"]);

    // Si slug modifié, vérifier l'unicité
    if (data.slug) {
      const collision = await prisma.workspace.findFirst({
        where: {
          slug: data.slug,
          id: { not: data.workspaceId },
        },
        select: { id: true },
      });
      if (collision) {
        return {
          ok: false,
          error: "Ce slug est déjà utilisé",
          code: "SLUG_TAKEN",
        };
      }
    }

    // Commission : OWNER uniquement
    if (data.commissionRate !== undefined) {
      await assertRole(data.workspaceId, session.user.id, ["OWNER"]);
    }

    const updated = await prisma.workspace.update({
      where: { id: data.workspaceId },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.slug !== undefined ? { slug: data.slug } : {}),
        ...(data.logoUrl !== undefined ? { logoUrl: data.logoUrl } : {}),
        ...(data.description !== undefined
          ? { description: data.description }
          : {}),
        ...(data.legalName !== undefined
          ? { legalName: data.legalName }
          : {}),
        ...(data.taxId !== undefined ? { taxId: data.taxId } : {}),
        ...(data.vatNumber !== undefined
          ? { vatNumber: data.vatNumber }
          : {}),
        ...(data.commissionRate !== undefined
          ? { commissionRate: data.commissionRate }
          : {}),
      },
      select: { slug: true },
    });

    revalidatePath("/store", "page");
    revalidatePath(`/store/${updated.slug}`, "layout");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* archiveWorkspace (OWNER uniquement)                                 */
/* ------------------------------------------------------------------ */

export async function archiveWorkspace(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = z
      .object({ workspaceId: z.string().cuid() })
      .parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    await assertRole(data.workspaceId, session.user.id, ["OWNER"]);

    await prisma.workspace.update({
      where: { id: data.workspaceId },
      data: { status: "ARCHIVED", deletedAt: new Date() },
    });

    revalidatePath("/store", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* updateSettings                                                      */
/* ------------------------------------------------------------------ */

export async function updateSettings(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = workspaceSettingsUpdateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    await assertRole(data.workspaceId, session.user.id, ["OWNER", "ADMIN"]);

    await prisma.workspaceSettings.upsert({
      where: { workspaceId: data.workspaceId },
      create: {
        workspaceId: data.workspaceId,
        locale: data.locale ?? "fr",
        timezone: data.timezone ?? "Europe/Paris",
        logoUrl: data.logoUrl,
        primaryColor: data.primaryColor,
        secondaryColor: data.secondaryColor,
        dateFormat: data.dateFormat ?? "DD/MM/YYYY",
        settings: data.settings as object | undefined,
      },
      update: {
        ...(data.locale !== undefined ? { locale: data.locale } : {}),
        ...(data.timezone !== undefined ? { timezone: data.timezone } : {}),
        ...(data.logoUrl !== undefined ? { logoUrl: data.logoUrl } : {}),
        ...(data.primaryColor !== undefined
          ? { primaryColor: data.primaryColor }
          : {}),
        ...(data.secondaryColor !== undefined
          ? { secondaryColor: data.secondaryColor }
          : {}),
        ...(data.dateFormat !== undefined
          ? { dateFormat: data.dateFormat }
          : {}),
        ...(data.settings !== undefined
          ? { settings: data.settings as object }
          : {}),
      },
    });

    revalidatePath("/store/[workspaceSlug]/settings", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}