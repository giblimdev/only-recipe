/*
path :           lib/server/store/brands/queries.ts
tag :            ["store", "brand", "query", "rbac"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           G11 — listBrandsForMember({ workspaceId, userId }) :
                 retourne les brands autorisées pour un MEMBER via
                 JointTableMemberTeam → JointTableBrandTeam.
                 getBrandBySlug, getBrandById.

flow :           listBrandsForMember → JointTableMembership → si
                 OWNER/ADMIN/GUEST → all workspace brands ;
                 si MEMBER → JointTableMemberTeam (userId, status ACTIVE)
                 → Team → JointTableBrandTeam → Brand.

ecosystem :      Brand = [
                   "@/app/store/[workspaceSlug]/brands/[brandSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/brands/page.tsx",
                   "@/app/store/actions/brand-actions.ts",
                   "@/components/store/brands/BrandArchiveDialog.tsx",
                   "@/components/store/brands/BrandDialog.tsx",
                   "@/components/store/brands/BrandFilters.tsx",
                   "@/components/store/brands/BrandHeader.tsx",
                   "@/components/store/brands/BrandMenusTab.tsx",
                   "@/components/store/brands/BrandOverviewTab.tsx",
                   "@/components/store/brands/BrandRecipesTab.tsx",
                   "@/components/store/brands/BrandSitesTab.tsx",
                   "@/components/store/brands/BrandTable.tsx",
                   "@/components/store/brands/BrandTeamsTab.tsx",
                   "@/lib/server/store/brands/queries.ts",
                   "@/lib/validations/store/brand.ts",
                 ]

relatedFiles :   [
                   "@/lib/server/store/recipes/guards.ts",
                   "@/lib/server/store/recipes/queries.ts",
                 ]

imports :        ["@/lib/prisma"]

exports :        ["listBrandsForMember", "getBrandBySlug", "getBrandById"]

useBy :          [
                   "@/lib/server/store/recipes/guards.ts",
                   "@/lib/server/store/recipes/queries.ts",
                 ]

userStories :    ["*en tant que professionnel je veux voir les brands auxquelles j'ai accès"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { prisma } from "@/lib/prisma";

/* ------------------------------------------------------------------ */
/* listBrandsForMember                                                 */
/* ------------------------------------------------------------------ */

export async function listBrandsForMember(params: {
  workspaceId: string;
  userId: string;
}): Promise<Array<{ id: string; name: string; slug: string }>> {
  const { workspaceId, userId } = params;

  const membership = await prisma.jointTableMembership.findUnique({
    where: { workspaceId_userId: { workspaceId, userId } },
    select: { role: true, status: true },
  });

  if (!membership || membership.status !== "ACTIVE") {
    return [];
  }

  if (
    membership.role === "OWNER" ||
    membership.role === "ADMIN" ||
    membership.role === "GUEST"
  ) {
    return prisma.brand.findMany({
      where: { workspaceId, deletedAt: null },
      select: { id: true, name: true, slug: true },
      orderBy: { name: "asc" },
    });
  }

  // MEMBER : via ses équipes
  const memberTeams = await prisma.jointTableMemberTeam.findMany({
    where: { userId, team: { workspaceId, status: "ACTIVE" } },
    select: { teamId: true },
  });
  const teamIds = memberTeams.map((t) => t.teamId);
  if (teamIds.length === 0) return [];

  const brandTeams = await prisma.jointTableBrandTeam.findMany({
    where: { teamId: { in: teamIds } },
    select: { brandId: true },
  });
  const brandIds = Array.from(new Set(brandTeams.map((bt) => bt.brandId)));
  if (brandIds.length === 0) return [];

  return prisma.brand.findMany({
    where: { id: { in: brandIds }, workspaceId, deletedAt: null },
    select: { id: true, name: true, slug: true },
    orderBy: { name: "asc" },
  });
}

/* ------------------------------------------------------------------ */
/* getBrandBySlug                                                      */
/* ------------------------------------------------------------------ */

export async function getBrandBySlug(
  workspaceId: string,
  slug: string,
) {
  return prisma.brand.findUnique({
    where: { workspaceId_slug: { workspaceId, slug } },
    include: { teams: true, sites: true },
  });
}

/* ------------------------------------------------------------------ */
/* getBrandById                                                        */
/* ------------------------------------------------------------------ */

export async function getBrandById(id: string) {
  return prisma.brand.findUnique({
    where: { id },
    select: { id: true, workspaceId: true, name: true, slug: true },
  });
}