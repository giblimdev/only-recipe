/*
path :           lib/validations/store/team.ts
tag :            ["store", "team", "validation", "zod"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           Schémas Zod team : création, update, upsert membre
                 (LEAD/MEMBER), attach/detach brand.

flow :           teamCreateSchema → createTeam.
                 teamUpdateSchema → updateTeam.
                 teamMemberUpsertSchema → upsertTeamMember.
                 teamBrandAttachSchema → attachTeamBrand.
                 teamBrandDetachSchema → detachTeamBrand.

ecosystem :      Team = [
                   "@/app/store/[workspaceSlug]/teams/[teamSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/teams/page.tsx",
                   "@/app/store/actions/team-actions.ts",
                   "@/components/store/teams/TeamBrandPicker.tsx",
                   "@/components/store/teams/TeamBrandsTab.tsx",
                   "@/components/store/teams/TeamDialog.tsx",
                   "@/components/store/teams/TeamHeader.tsx",
                   "@/components/store/teams/TeamList.tsx",
                   "@/components/store/teams/TeamMemberDialog.tsx",
                   "@/components/store/teams/TeamMembersTab.tsx",
                   "@/lib/server/store/teams/queries.ts",
                   "@/lib/validations/store/team.ts",
                 ]

relatedFiles :   ["@/lib/server/store/teams/queries.ts"]

imports :        ["zod"]

exports :        [
                   "teamCreateSchema",
                   "teamUpdateSchema",
                   "teamMemberUpsertSchema",
                   "teamBrandAttachSchema",
                   "teamBrandDetachSchema",
                   "TeamCreateInput",
                   "TeamUpdateInput",
                   "TeamMemberUpsertInput",
                   "TeamBrandAttachInput",
                 ]

useBy :          ["@/app/store/actions/team-actions.ts"]

userStories :    ["*en tant que développeur je veux valider les entrées team"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { z } from "zod";

/* ------------------------------------------------------------------ */
/* Enum aligné sur schema.prisma                                       */
/* ------------------------------------------------------------------ */

const teamRoleEnum = z.enum(["LEAD", "MEMBER"]);

/* ------------------------------------------------------------------ */
/* Team — création                                                     */
/* ------------------------------------------------------------------ */

export const teamCreateSchema = z.object({
  workspaceId: z.string().cuid(),
  name: z.string().min(1).max(200),
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug invalide (kebab-case attendu)"),
  description: z.string().max(2000).optional(),
  displayOrder: z.number().int().nonnegative().optional(),
});

export type TeamCreateInput = z.infer<typeof teamCreateSchema>;

/* ------------------------------------------------------------------ */
/* Team — update                                                       */
/* ------------------------------------------------------------------ */

export const teamUpdateSchema = z.object({
  teamId: z.string().cuid(),
  name: z.string().min(1).max(200).optional(),
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug invalide (kebab-case attendu)")
    .optional(),
  description: z.string().max(2000).nullable().optional(),
  displayOrder: z.number().int().nonnegative().optional(),
});

export type TeamUpdateInput = z.infer<typeof teamUpdateSchema>;

/* ------------------------------------------------------------------ */
/* TeamMember — upsert                                                 */
/* ------------------------------------------------------------------ */

export const teamMemberUpsertSchema = z.object({
  teamId: z.string().cuid(),
  userId: z.string().cuid(),
  role: teamRoleEnum.default("MEMBER"),
});

export type TeamMemberUpsertInput = z.infer<
  typeof teamMemberUpsertSchema
>;

/* ------------------------------------------------------------------ */
/* Brand ↔ Team                                                        */
/* ------------------------------------------------------------------ */

export const teamBrandAttachSchema = z.object({
  teamId: z.string().cuid(),
  brandId: z.string().cuid(),
});

export type TeamBrandAttachInput = z.infer<
  typeof teamBrandAttachSchema
>;

export const teamBrandDetachSchema = z.object({
  teamId: z.string().cuid(),
  brandId: z.string().cuid(),
});