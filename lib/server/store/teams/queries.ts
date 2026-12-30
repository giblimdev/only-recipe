/*
path :           lib/server/store/teams/queries.ts
tag :            ["store", "team", "query"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           listTeams, getTeamBySlug, getTeamDetail.

flow :           listTeams → findMany workspace. getTeamBySlug →
                 findUnique workspaceId_slug.

ecosystem :      Team = [ ... même tableau que team.ts ... ]

relatedFiles :   ["@/lib/validations/store/team.ts"]

imports :        ["@/lib/prisma"]

exports :        ["listTeams", "getTeamBySlug", "getTeamDetail"]

useBy :          [
                   "@/app/store/[workspaceSlug]/teams/page.tsx",
                   "@/app/store/[workspaceSlug]/teams/[teamSlug]/page.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux parcourir mes équipes"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { prisma } from "@/lib/prisma";

export async function listTeams(workspaceId: string) {
  return prisma.team.findMany({
    where: { workspaceId, status: "ACTIVE" },
    include: {
      _count: { select: { members: true, brands: true } },
    },
    orderBy: { displayOrder: "asc" },
  });
}

export async function getTeamBySlug(workspaceId: string, slug: string) {
  return prisma.team.findUnique({
    where: { workspaceId_slug: { workspaceId, slug } },
    include: {
      members: {
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
      },
      brands: {
        include: { brand: { select: { id: true, name: true, slug: true } } },
      },
    },
  });
}

export async function getTeamDetail(teamId: string) {
  return prisma.team.findUnique({
    where: { id: teamId },
    include: {
      members: {
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
      },
      brands: {
        include: { brand: { select: { id: true, name: true, slug: true } } },
      },
    },
  });
}