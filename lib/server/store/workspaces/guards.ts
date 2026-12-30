/*
path :           lib/server/store/workspaces/guards.ts
tag :            ["store", "workspace", "guard", "rbac"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           assertMembershipActive, assertRole, resolveMemberScope,
                 getWorkspaceBySlug.

flow :           JointTableMembership → status ACTIVE → role check.

ecosystem :      Workspace = [ ... même tableau que workspace.ts ... ]

relatedFiles :   ["@/lib/server/store/recipes/guards.ts"]

imports :        ["@/lib/prisma"]

exports :        [
                   "assertMembershipActive",
                   "assertRole",
                   "resolveMemberScope",
                   "getWorkspaceBySlug",
                   "WorkspaceGuardError",
                 ]

useBy :          [
                   "@/app/store/[workspaceSlug]/layout.tsx",
                   "@/app/store/actions/workspace-actions.ts",
                 ]

userStories :    ["*en tant que développeur je veux protéger l'accès aux workspaces"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { prisma } from "@/lib/prisma";

export class WorkspaceGuardError extends Error {
  public readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "WorkspaceGuardError";
    this.code = code;
  }
}

export async function getWorkspaceBySlug(slug: string) {
  return prisma.workspace.findUnique({
    where: { slug },
    include: { settings: true },
  });
}

export async function assertMembershipActive(
  workspaceId: string,
  userId: string,
): Promise<{ role: "OWNER" | "ADMIN" | "MEMBER" | "GUEST" }> {
  const membership = await prisma.jointTableMembership.findUnique({
    where: { workspaceId_userId: { workspaceId, userId } },
    select: { role: true, status: true },
  });

  if (!membership) {
    throw new WorkspaceGuardError("NOT_MEMBER", "Utilisateur non membre");
  }
  if (membership.status !== "ACTIVE") {
    throw new WorkspaceGuardError("INACTIVE", "Membership non actif");
  }

  return { role: membership.role };
}

export async function assertRole(
  workspaceId: string,
  userId: string,
  allowed: Array<"OWNER" | "ADMIN" | "MEMBER" | "GUEST">,
): Promise<void> {
  const { role } = await assertMembershipActive(workspaceId, userId);
  if (!allowed.includes(role)) {
    throw new WorkspaceGuardError(
      "ROLE_FORBIDDEN",
      `Rôle ${role} non autorisé`,
    );
  }
}

export async function resolveMemberScope(
  workspaceId: string,
  userId: string,
): Promise<{
  role: "OWNER" | "ADMIN" | "MEMBER" | "GUEST";
  allowedBrandIds: string[] | null;
}> {
  const { role } = await assertMembershipActive(workspaceId, userId);

  if (role === "MEMBER") {
    const memberTeams = await prisma.jointTableMemberTeam.findMany({
      where: { userId, team: { workspaceId, status: "ACTIVE" } },
      select: { teamId: true },
    });
    const teamIds = memberTeams.map((t) => t.teamId);
    if (teamIds.length === 0) {
      return { role, allowedBrandIds: [] };
    }
    const brandTeams = await prisma.jointTableBrandTeam.findMany({
      where: { teamId: { in: teamIds } },
      select: { brandId: true },
    });
    return {
      role,
      allowedBrandIds: Array.from(new Set(brandTeams.map((b) => b.brandId))),
    };
  }

  return { role, allowedBrandIds: null };
}