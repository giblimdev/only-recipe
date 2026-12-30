/*
path :           lib/validations/store/workspace.ts
tag :            ["store", "workspace", "validation", "zod"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           Schémas Zod workspace : création (transaction Workspace
                 + Settings + Membership OWNER), update, update settings.

flow :           workspaceCreateSchema → createWorkspace.
                 workspaceUpdateSchema → updateWorkspace.
                 workspaceSettingsUpdateSchema → updateSettings.

ecosystem :      Workspace = [
                   "@/app/store/[workspaceSlug]/layout.tsx",
                   "@/app/store/[workspaceSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/settings/page.tsx",
                   "@/app/store/actions/workspace-actions.ts",
                   "@/app/store/page.tsx",
                   "@/components/store/layout/store-breadcrumbs.tsx",
                   "@/components/store/layout/store-header.tsx",
                   "@/components/store/layout/store-sidebar.tsx",
                   "@/components/store/layout/workspace-switcher.tsx",
                   "@/components/store/workspace/WorkspaceAppearanceForm.tsx",
                   "@/components/store/workspace/WorkspaceDangerZone.tsx",
                   "@/components/store/workspace/WorkspaceDashboard.tsx",
                   "@/components/store/workspace/WorkspaceLegalForm.tsx",
                   "@/components/store/workspace/WorkspaceSettingsForm.tsx",
                   "@/lib/server/store/workspaces/guards.ts",
                   "@/lib/server/store/workspaces/queries.ts",
                   "@/lib/validations/store/workspace.ts",
                 ]

relatedFiles :   [
                   "@/lib/server/store/workspaces/guards.ts",
                   "@/lib/server/store/workspaces/queries.ts",
                 ]

imports :        ["zod", "@/lib/helpLocale"]

exports :        [
                   "workspaceCreateSchema",
                   "workspaceUpdateSchema",
                   "workspaceSettingsUpdateSchema",
                   "WorkspaceCreateInput",
                   "WorkspaceUpdateInput",
                   "WorkspaceSettingsUpdateInput",
                 ]

useBy :          ["@/app/store/actions/workspace-actions.ts"]

userStories :    ["*en tant que développeur je veux valider les entrées workspace"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { z } from "zod";

import { isAppLocale } from "@/lib/helpLocale";

/* ------------------------------------------------------------------ */
/* Workspace — création                                                */
/* ------------------------------------------------------------------ */

export const workspaceCreateSchema = z.object({
  name: z.string().min(1).max(200),
  /** Slug global unique (Workspace.slug @unique). */
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug invalide (kebab-case attendu)"),
  logoUrl: z.string().url().optional(),
  description: z.string().max(2000).optional(),
  legalName: z.string().max(200).optional(),
  taxId: z.string().max(100).optional(),
  vatNumber: z.string().max(100).optional(),
});

export type WorkspaceCreateInput = z.infer<typeof workspaceCreateSchema>;

/* ------------------------------------------------------------------ */
/* Workspace — update                                                  */
/* ------------------------------------------------------------------ */

export const workspaceUpdateSchema = z.object({
  workspaceId: z.string().cuid(),
  name: z.string().min(1).max(200).optional(),
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug invalide (kebab-case attendu)")
    .optional(),
  logoUrl: z.string().url().nullable().optional(),
  description: z.string().max(2000).nullable().optional(),
  legalName: z.string().max(200).nullable().optional(),
  taxId: z.string().max(100).nullable().optional(),
  vatNumber: z.string().max(100).nullable().optional(),
  commissionRate: z.number().min(0).max(100).optional(),
});

export type WorkspaceUpdateInput = z.infer<typeof workspaceUpdateSchema>;

/* ------------------------------------------------------------------ */
/* WorkspaceSettings — update                                          */
/* ------------------------------------------------------------------ */

export const workspaceSettingsUpdateSchema = z.object({
  workspaceId: z.string().cuid(),
  locale: z
    .string()
    .refine((value) => isAppLocale(value), "Langue non supportée")
    .optional(),
  timezone: z.string().max(60).optional(),
  logoUrl: z.string().url().nullable().optional(),
  primaryColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Couleur hexadécimale attendue")
    .nullable()
    .optional(),
  secondaryColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Couleur hexadécimale attendue")
    .nullable()
    .optional(),
  dateFormat: z.string().max(30).optional(),
  settings: z.record(z.string(), z.unknown()).optional(),
});

export type WorkspaceSettingsUpdateInput = z.infer<
  typeof workspaceSettingsUpdateSchema
>;