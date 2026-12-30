/*
path :           lib/server/store/menus/queries.ts
tag :            ["store", "menu", "query"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           listMenus, getMenuBySlug, getMenuDetail (avec sections,
                 items, modifiers, site overrides). Champ `Slug`
                 (PascalCase) conformément au schéma Prisma actuel.

flow :           getMenuBySlug → findUnique where Slug.

ecosystem :      Menu = [ ... même tableau que menu.ts ... ]

relatedFiles :   ["@/lib/validations/store/menu.ts"]

imports :        ["@/lib/prisma"]

exports :        ["listMenus", "getMenuBySlug", "getMenuDetail"]

useBy :          [
                   "@/app/store/[workspaceSlug]/menus/page.tsx",
                   "@/app/store/[workspaceSlug]/menus/[menuSlug]/page.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux parcourir mes menus"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { prisma } from "@/lib/prisma";

export async function listMenus(workspaceId: string, brandId?: string) {
  return prisma.menu.findMany({
    where: {
      workspaceId,
      deletedAt: null,
      ...(brandId ? { brandId } : {}),
    },
    include: {
      brand: { select: { id: true, name: true, slug: true } },
      _count: { select: { sections: true } },
    },
    orderBy: { displayOrder: "asc" },
  });
}

export async function getMenuBySlug(menuSlug: string) {
  // Slug @unique global
  return prisma.menu.findUnique({
    where: { Slug: menuSlug },
    include: {
      brand: { select: { id: true, name: true, slug: true } },
      sections: {
        orderBy: { displayOrder: "asc" },
        include: {
          items: {
            orderBy: { displayOrder: "asc" },
            include: {
              modifierGroups: {
                orderBy: { displayOrder: "asc" },
                include: {
                  group: {
                    include: {
                      modifiers: { orderBy: { displayOrder: "asc" } },
                    },
                  },
                },
              },
              recipe: {
                select: {
                  id: true,
                  title: true,
                  estimatedCost: true,
                  costStale: true,
                  yieldQuantity: true,
                  yieldUnit: true,
                },
              },
              siteOverrides: {
                include: { site: { select: { id: true, name: true } } },
              },
            },
          },
        },
      },
    },
  });
}

export async function getMenuDetail(menuId: string) {
  return prisma.menu.findUnique({
    where: { id: menuId },
    include: {
      brand: { select: { id: true, name: true, slug: true } },
      sections: {
        orderBy: { displayOrder: "asc" },
        include: {
          items: {
            orderBy: { displayOrder: "asc" },
            include: { modifierGroups: true, siteOverrides: true },
          },
        },
      },
    },
  });
}