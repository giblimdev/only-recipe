/*
path :           lib/server/store/workspaces/queries.ts
tag :            ["store", "workspace", "query"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           getWorkspaceDashboard, listWorkspacesForUser,
                 getWorkspaceSettings.

flow :           listWorkspacesForUser → JointTableMembership (userId,
                 status ACTIVE) → Workspace (id, name, slug,
                 description, status) + role aplati.

ecosystem :      Workspace = [ ... même tableau que workspace.ts ... ]

relatedFiles :   ["@/lib/server/store/workspaces/guards.ts"]

imports :        ["@/lib/prisma", "@/lib/generated/prisma/client"]

exports :        [
                   "getWorkspaceDashboard",
                   "listWorkspacesForUser",
                   "getWorkspaceSettings",
                   "WorkspaceForUser",
                 ]

useBy :          [
                   "@/app/store/page.tsx",
                   "@/app/store/[workspaceSlug]/page.tsx",
                 ]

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

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

/**
 * Forme aplatie d'un workspace + le rôle de l'utilisateur dedans.
 * `description` est REQUISE : la page d'entrée /store l'affiche et le
 * select Prisma la projette désormais systématiquement.
 */
export type WorkspaceForUser = {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly description: string | null;
  readonly status: WorkspaceStatus;
  readonly role: MembershipRole;
};

/* ------------------------------------------------------------------ */
/* Queries                                                             */
/* ------------------------------------------------------------------ */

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
          description: true, // ← seule ligne ajoutée vs ta version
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

export async function getWorkspaceDashboard(workspaceId: string) {
  const [brands, sites, teams, ingredients, recipes, menus] = await Promise.all(
    [
      prisma.brand.count({ where: { workspaceId, deletedAt: null } }),
      prisma.site.count({ where: { workspaceId, deletedAt: null } }),
      prisma.team.count({ where: { workspaceId, status: "ACTIVE" } }),
      prisma.ingredient.count({ where: { workspaceId, deletedAt: null } }),
      prisma.recipe.count({ where: { workspaceId, deletedAt: null } }),
      prisma.menu.count({ where: { workspaceId, deletedAt: null } }),
    ],
  );

  return { brands, sites, teams, ingredients, recipes, menus };
}
