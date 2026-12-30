/*
path :           lib/server/store/workspaces/organization.ts
tag :            ["store", "workspace", "organization", "query", "scoped"]
projectId:       <MiamMiamListo>
type:            server-query
generic:         false

role:            Lectures agrégées des marques, sites et équipes d'un Workspace
                 avec respect du périmètre Membership → Team → Brand. Les
                 fonctions listBrandRowsForUser / listSiteRowsForUser /
                 listTeamRowsForUser alimentent respectivement les pages brands,
                 sites et teams.

flow:            listBrandRowsForUser → listBrandsForMember → prisma.brand.findMany
                 (tri displayOrder/name) → BrandRow[].
                 listSiteRowsForUser → si MEMBER : listBrandsForMember + filtre
                 brands.some → prisma.site.findMany (brands filtrés, _count) →
                 SiteRow[].
                 listTeamRowsForUser → prisma.team.findMany (si MEMBER :
                 status ACTIVE + members some userId) → TeamRow[].

ecosystem:       Workspace = [
                   "@/app/store/[workspaceSlug]/brands/page.tsx",
                   "@/app/store/[workspaceSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/sites/page.tsx",
                   "@/app/store/[workspaceSlug]/teams/page.tsx",
                   "@/lib/server/store/workspaces/dashboard.ts",
                   "@/lib/server/store/workspaces/organization.ts",
                   "@/lib/server/store/workspaces/queries.ts",
                   "@/lib/server/store/workspaces/runtime.ts",
                 ]
relatedFiles:    ["@/lib/server/store/brands/queries.ts",
                  "@/lib/server/store/workspaces/dashboard.ts",
                  "@/app/store/[workspaceSlug]/brands/page.tsx",
                  "@/app/store/[workspaceSlug]/sites/page.tsx",
                  "@/app/store/[workspaceSlug]/teams/page.tsx"]
imports:         ["@/lib/generated/prisma/client (MembershipRole)",
                  "@/lib/prisma (prisma)",
                  "@/lib/server/store/brands/queries (listBrandsForMember)"]
exports:         ["listBrandRowsForUser", "listSiteRowsForUser",
                  "listTeamRowsForUser"]

useBy:           ["@/app/store/[workspaceSlug]/brands/page.tsx",
                  "@/app/store/[workspaceSlug]/sites/page.tsx",
                  "@/app/store/[workspaceSlug]/teams/page.tsx",
                  "@/lib/server/store/workspaces/dashboard.ts"]

userStories:     ["*en tant que membre je veux voir uniquement mes marques / sites / équipes accessibles"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import type { MembershipRole } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { listBrandsForMember } from "@/lib/server/store/brands/queries";

export async function listBrandRowsForUser(params: {
  readonly workspaceId: string;
  readonly userId: string;
}) {
  const accessibleBrands = await listBrandsForMember(params);
  if (accessibleBrands.length === 0) return [];

  return prisma.brand.findMany({
    where: {
      workspaceId: params.workspaceId,
      id: { in: accessibleBrands.map((brand) => brand.id) },
      deletedAt: null,
      status: { not: "ARCHIVED" },
    },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      website: true,
      phone: true,
      email: true,
      status: true,
      _count: {
        select: { sites: true, menus: true, recipes: true, teams: true },
      },
    },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  });
}

export async function listSiteRowsForUser(params: {
  readonly workspaceId: string;
  readonly userId: string;
  readonly role: MembershipRole;
}) {
  const isBrandScoped = params.role === "MEMBER";
  const accessibleBrands = isBrandScoped
    ? await listBrandsForMember({
        workspaceId: params.workspaceId,
        userId: params.userId,
      })
    : [];
  if (isBrandScoped && accessibleBrands.length === 0) return [];

  return prisma.site.findMany({
    where: {
      workspaceId: params.workspaceId,
      deletedAt: null,
      ...(isBrandScoped
        ? {
            brands: {
              some: {
                brandId: { in: accessibleBrands.map((brand) => brand.id) },
              },
            },
          }
        : {}),
    },
    select: {
      id: true,
      name: true,
      slug: true,
      address: true,
      city: true,
      postalCode: true,
      country: true,
      phone: true,
      email: true,
      acceptingOrders: true,
      avgPrepMinutes: true,
      status: true,
      brands: {
        where: isBrandScoped
          ? { brandId: { in: accessibleBrands.map((brand) => brand.id) } }
          : {},
        select: { brand: { select: { id: true, name: true } } },
      },
      _count: { select: { stocks: true, orders: true, reviews: true } },
    },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  });
}

export async function listTeamRowsForUser(params: {
  readonly workspaceId: string;
  readonly userId: string;
  readonly role: MembershipRole;
}) {
  const isMember = params.role === "MEMBER";
  return prisma.team.findMany({
    where: {
      workspaceId: params.workspaceId,
      status: isMember ? "ACTIVE" : { not: "ARCHIVED" },
      ...(isMember ? { members: { some: { userId: params.userId } } } : {}),
    },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      displayOrder: true,
      status: true,
      _count: { select: { members: true, brands: true } },
    },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  });
}
