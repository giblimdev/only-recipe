/*
path :           app/store/actions/team-actions.ts
tag :            ["store", "team", "action", "server-action"]
projectId :      <MiamMiamListo>
type :           action
generic :        false

role :           Actions team : createTeam, updateTeam, archiveTeam,
                 upsertTeamMember, removeTeamMember, attachTeamBrand,
                 detachTeamBrand.
                 [FIX] UnauthorizedError importé depuis errors.ts
                 (le barrel recipes/index.ts ne le ré-exporte pas).

flow :           parse → session → garde workspace → service → revalidate.

ecosystem :      Team = [ ... voir validation team.ts ... ]

relatedFiles :   [
                   "@/lib/server/store/teams/queries.ts",
                   "@/lib/server/store/errors.ts",
                 ]

imports :        [
                   "next/cache",
                   "zod",
                   "@/lib/auth/session",
                   "@/lib/prisma",
                   "@/lib/validations/store/team",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/errors",
                 ]

exports :        [
                   "createTeam",
                   "updateTeam",
                   "archiveTeam",
                   "upsertTeamMember",
                   "removeTeamMember",
                   "attachTeamBrand",
                   "detachTeamBrand",
                 ]

useBy :          [
                   "@/components/store/teams/TeamDialog.tsx",
                   "@/components/store/teams/TeamMemberDialog.tsx",
                   "@/components/store/teams/TeamBrandPicker.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux gérer mes équipes"]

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
  teamCreateSchema,
  teamUpdateSchema,
  teamMemberUpsertSchema,
  teamBrandAttachSchema,
  teamBrandDetachSchema,
} from "@/lib/validations/store/team";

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
  console.error("[team-action]", error);
  return { ok: false, error: "Erreur interne", code: "INTERNAL" };
}

/* ------------------------------------------------------------------ */
/* createTeam                                                          */
/* ------------------------------------------------------------------ */

export async function createTeam(
  input: unknown,
): Promise<ActionResult<{ id: string; slug: string }>> {
  try {
    const data = teamCreateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    await assertMembershipActive(data.workspaceId, session.user.id);

    const team = await prisma.team.create({
      data: {
        workspaceId: data.workspaceId,
        name: data.name,
        slug: data.slug,
        description: data.description,
        displayOrder: data.displayOrder ?? 0,
      },
      select: { id: true, slug: true },
    });

    revalidatePath("/store/[workspaceSlug]/teams", "page");
    return { ok: true, data: team };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* updateTeam                                                          */
/* ------------------------------------------------------------------ */

export async function updateTeam(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = teamUpdateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.team.findUnique({
      where: { id: data.teamId },
      select: { workspaceId: true, slug: true },
    });
    if (!existing) {
      return { ok: false, error: "Équipe introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(existing.workspaceId, session.user.id);

    const updated = await prisma.team.update({
      where: { id: data.teamId },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.slug !== undefined ? { slug: data.slug } : {}),
        ...(data.description !== undefined
          ? { description: data.description }
          : {}),
        ...(data.displayOrder !== undefined
          ? { displayOrder: data.displayOrder }
          : {}),
      },
      select: { slug: true },
    });

    revalidatePath("/store/[workspaceSlug]/teams", "page");
    revalidatePath(`/store/[workspaceSlug]/teams/${updated.slug}`, "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* archiveTeam                                                         */
/* ------------------------------------------------------------------ */

export async function archiveTeam(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = z.object({ teamId: z.string().cuid() }).parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.team.findUnique({
      where: { id: data.teamId },
      select: { workspaceId: true },
    });
    if (!existing) {
      return { ok: false, error: "Équipe introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(existing.workspaceId, session.user.id);

    await prisma.team.update({
      where: { id: data.teamId },
      data: { status: "ARCHIVED" },
    });

    revalidatePath("/store/[workspaceSlug]/teams", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* upsertTeamMember                                                    */
/* ------------------------------------------------------------------ */

export async function upsertTeamMember(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = teamMemberUpsertSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const team = await prisma.team.findUnique({
      where: { id: data.teamId },
      select: { workspaceId: true, slug: true },
    });
    if (!team) {
      return { ok: false, error: "Équipe introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(team.workspaceId, session.user.id);

    // Vérifie que l'utilisateur cible est membre du workspace
    const targetMembership = await prisma.jointTableMembership.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: team.workspaceId,
          userId: data.userId,
        },
      },
      select: { status: true },
    });
    if (!targetMembership || targetMembership.status !== "ACTIVE") {
      return {
        ok: false,
        error: "L'utilisateur cible n'est pas membre actif du workspace",
        code: "VALIDATION",
      };
    }

    await prisma.jointTableMemberTeam.upsert({
      where: {
        teamId_userId: { teamId: data.teamId, userId: data.userId },
      },
      create: {
        teamId: data.teamId,
        userId: data.userId,
        role: data.role,
      },
      update: { role: data.role },
    });

    revalidatePath(`/store/[workspaceSlug]/teams/${team.slug}`, "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* removeTeamMember                                                    */
/* ------------------------------------------------------------------ */

export async function removeTeamMember(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = z
      .object({
        teamId: z.string().cuid(),
        userId: z.string().cuid(),
      })
      .parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const team = await prisma.team.findUnique({
      where: { id: data.teamId },
      select: { workspaceId: true, slug: true },
    });
    if (!team) {
      return { ok: false, error: "Équipe introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(team.workspaceId, session.user.id);

    await prisma.jointTableMemberTeam.delete({
      where: {
        teamId_userId: { teamId: data.teamId, userId: data.userId },
      },
    });

    revalidatePath(`/store/[workspaceSlug]/teams/${team.slug}`, "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* attachTeamBrand                                                     */
/* ------------------------------------------------------------------ */

export async function attachTeamBrand(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = teamBrandAttachSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const [team, brand] = await Promise.all([
      prisma.team.findUnique({
        where: { id: data.teamId },
        select: { workspaceId: true, slug: true },
      }),
      prisma.brand.findUnique({
        where: { id: data.brandId },
        select: { workspaceId: true },
      }),
    ]);
    if (!team || !brand) {
      return {
        ok: false,
        error: "Équipe ou enseigne introuvable",
        code: "NOT_FOUND",
      };
    }
    if (team.workspaceId !== brand.workspaceId) {
      return {
        ok: false,
        error: "Workspaces différents",
        code: "VALIDATION",
      };
    }

    await assertMembershipActive(team.workspaceId, session.user.id);

    await prisma.jointTableBrandTeam.upsert({
      where: {
        brandId_teamId: { brandId: data.brandId, teamId: data.teamId },
      },
      create: { brandId: data.brandId, teamId: data.teamId },
      update: {},
    });

    revalidatePath(`/store/[workspaceSlug]/teams/${team.slug}`, "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* detachTeamBrand                                                     */
/* ------------------------------------------------------------------ */

export async function detachTeamBrand(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = teamBrandDetachSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const team = await prisma.team.findUnique({
      where: { id: data.teamId },
      select: { workspaceId: true, slug: true },
    });
    if (!team) {
      return { ok: false, error: "Équipe introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(team.workspaceId, session.user.id);

    await prisma.jointTableBrandTeam.delete({
      where: {
        brandId_teamId: { brandId: data.brandId, teamId: data.teamId },
      },
    });

    revalidatePath(`/store/[workspaceSlug]/teams/${team.slug}`, "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}