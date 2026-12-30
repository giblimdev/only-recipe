/*
path :           lib/server/store/sites/queries.ts
tag :            ["store", "site", "query"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           listSites, getSiteBySlug, getSiteDetail.

flow :           listSites → findMany workspace. getSiteBySlug →
                 findUnique workspaceId_slug.

ecosystem :      Site = [ ... même tableau que site.ts ... ]

relatedFiles :   ["@/lib/validations/store/site.ts"]

imports :        ["@/lib/prisma"]

exports :        ["listSites", "getSiteBySlug", "getSiteDetail"]

useBy :          [
                   "@/app/store/[workspaceSlug]/sites/page.tsx",
                   "@/app/store/[workspaceSlug]/sites/[siteSlug]/page.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux parcourir mes établissements"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { prisma } from "@/lib/prisma";

export async function listSites(workspaceId: string) {
  return prisma.site.findMany({
    where: { workspaceId, deletedAt: null },
    include: {
      brands: { include: { brand: { select: { id: true, name: true } } } },
    },
    orderBy: { displayOrder: "asc" },
  });
}

export async function getSiteBySlug(workspaceId: string, slug: string) {
  return prisma.site.findUnique({
    where: { workspaceId_slug: { workspaceId, slug } },
    include: {
      brands: { include: { brand: { select: { id: true, name: true } } } },
      openingHours: true,
      deliveryZones: true,
      closures: true,
    },
  });
}

export async function getSiteDetail(siteId: string) {
  return prisma.site.findUnique({
    where: { id: siteId },
    include: {
      brands: { include: { brand: true } },
      openingHours: { orderBy: { weekday: "asc" } },
      deliveryZones: true,
      closures: true,
    },
  });
}