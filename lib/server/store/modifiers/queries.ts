/*
path :           lib/server/store/modifiers/queries.ts
tag :            ["store", "modifier", "query"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           listModifierGroups, getModifierGroupDetail.

flow :           findMany scoped workspace.

ecosystem :      ModifierGroup = [ ... même tableau que modifier.ts ... ]

relatedFiles :   ["@/lib/validations/store/modifier.ts"]

imports :        ["@/lib/prisma"]

exports :        ["listModifierGroups", "getModifierGroupDetail"]

useBy :          [
                   "@/app/store/[workspaceSlug]/modifier-groups/page.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux parcourir mes groupes d'options"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { prisma } from "@/lib/prisma";

export async function listModifierGroups(workspaceId: string) {
  return prisma.modifierGroup.findMany({
    where: { workspaceId },
    include: {
      modifiers: { orderBy: { displayOrder: "asc" } },
      _count: { select: { menuItems: true } },
    },
    orderBy: { name: "asc" },
  });
}

export async function getModifierGroupDetail(groupId: string) {
  return prisma.modifierGroup.findUnique({
    where: { id: groupId },
    include: {
      modifiers: {
        orderBy: { displayOrder: "asc" },
        include: {
          ingredient: { select: { id: true, name: true, defaultUnit: true } },
        },
      },
    },
  });
}