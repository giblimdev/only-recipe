/*
path :           lib/server/store/workspaces/queries.ts
tag :            ["store", "workspace", "query"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           getWorkspaceDashboard, listWorkspacesForUser,
                 getWorkspaceSettings, getWorkspaceBySlug,
                 getWorkspaceTeamSummary.

flow :           listWorkspacesForUser → JointTableMembership (userId,
                 status ACTIVE) → Workspace (id, name, slug,
                 description, logoUrl, status) + role aplati.
                 getWorkspaceBySlug → Workspace + settings (pour le hub).
                 getWorkspaceDashboard → counts (brands, sites, teams,
                 ingredients, recipes, menus, stocks) scopés workspace.

ecosystem :      Workspace = [ ... même tableau que workspace.ts ... ]
relatedFiles :   ["@/lib/server/store/workspaces/guards.ts"]
imports :        ["@/lib/prisma", "@/lib/generated/prisma/client"]
exports :        [
                   "getWorkspaceDashboard",
                   "listWorkspacesForUser",
                   "getWorkspaceSettings",
                   "getWorkspaceBySlug",
                   "getWorkspaceTeamSummary",
                   "WorkspaceForUser",
                   "WorkspaceBySlug",
                 ]
useBy :          ["@/app/store/page.tsx", "@/app/store/[workspaceSlug]/page.tsx"]
userStories :    ["*en tant que professionnel je veux voir mes workspaces"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { prisma } from "@/lib/prisma";
import type {
  MembershipRole,
  WorkspaceStatus,
} from "@/lib/generated/prisma/client";

export type WorkspaceForUser = {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly description: string | null;
  readonly logoUrl: string | null;
  readonly status: WorkspaceStatus;
  readonly role: MembershipRole;
};

export type WorkspaceBySlug = NonNullable<
  Awaited<ReturnType<typeof getWorkspaceBySlug>>
>;

export async function listWorkspacesForUser(
  userId: string,
): Promise<WorkspaceForUser[]> {
  const memberships = await prisma.jointTableMembership.findMany({
    where: { userId, status: "ACTIVE", workspace: { deletedAt: null } },
    include: {
      workspace: {
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          logoUrl: true,
          status: true,
        },
      },
    },
    orderBy: { workspace: { name: "asc" } },
  });

  return memberships.map((m) => ({
    ...m.workspace,
    role: m.role,
  }));
}

export async function getWorkspaceSettings(workspaceId: string) {
  return prisma.workspaceSettings.findUnique({ where: { workspaceId } });
}

export async function getWorkspaceBySlug(slug: string) {
  return prisma.workspace.findUnique({
    where: { slug },
    include: { settings: true },
  });
}

export async function getWorkspaceTeamSummary(workspaceId: string) {
  const [members, pendingInvitations] = await Promise.all([
    prisma.jointTableMembership.count({
      where: { workspaceId, status: "ACTIVE" },
    }),
    prisma.invitation.count({
      where: {
        workspaceId,
        acceptedAt: null,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
    }),
  ]);

  return { members, pendingInvitations };
}

export async function getWorkspaceDashboard(workspaceId: string) {
  const [brands, sites, teams, ingredients, recipes, menus, stocks] =
    await Promise.all([
      prisma.brand.count({ where: { workspaceId, deletedAt: null } }),
      prisma.site.count({ where: { workspaceId, deletedAt: null } }),
      prisma.team.count({ where: { workspaceId, status: "ACTIVE" } }),
      prisma.ingredient.count({ where: { workspaceId, deletedAt: null } }),
      prisma.recipe.count({ where: { workspaceId, deletedAt: null } }),
      prisma.menu.count({ where: { workspaceId, deletedAt: null } }),
      // Stock est rattaché au Site (pas de workspaceId direct).
      prisma.stock.count({
        where: { site: { workspaceId, deletedAt: null } },
      }),
    ]);

  return { brands, sites, teams, ingredients, recipes, menus, stocks };
}