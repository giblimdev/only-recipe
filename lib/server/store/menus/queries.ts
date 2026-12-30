/*
path :           lib/server/store/menus/queries.ts
tag :            ["store", "menu", "query"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           listMenus, getMenuBySlug, getMenuDetail. Champ
                 `menuSlug` (camelCase) scopé au workspace via
                 @@unique([workspaceId, menuSlug]).

flow :           getMenuBySlug → findUnique where workspaceId_menuSlug
                 (clé composée workspaceId + menuSlug).

ecosystem :      Menu = [ ... tableau identique à celui de menu-actions.ts ... ]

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

export async function getMenuBySlug(workspaceId: string, menuSlug: string) {
  // menuSlug @unique par workspace (clé composée workspaceId_menuSlug)
  return prisma.menu.findUnique({
    where: { workspaceId_menuSlug: { workspaceId, menuSlug } },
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
