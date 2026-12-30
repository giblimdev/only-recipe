/*
path :           lib/validations/store/brand.ts
tag :            ["store", "brand", "validation", "zod"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           Schémas Zod brand (enseigne commerciale) : création,
                 update. Le slug est unique par workspace.

flow :           brandCreateSchema → createBrand.
                 brandUpdateSchema → updateBrand.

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

relatedFiles :   ["@/lib/server/store/brands/queries.ts"]

imports :        ["zod"]

exports :        [
                   "brandCreateSchema",
                   "brandUpdateSchema",
                   "BrandCreateInput",
                   "BrandUpdateInput",
                 ]

useBy :          ["@/app/store/actions/brand-actions.ts"]

userStories :    ["*en tant que développeur je veux valider les entrées brand"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { z } from "zod";

/* ------------------------------------------------------------------ */
/* Brand — création                                                    */
/* ------------------------------------------------------------------ */

export const brandCreateSchema = z.object({
  workspaceId: z.string().cuid(),
  name: z.string().min(1).max(200),
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug invalide (kebab-case attendu)"),
  description: z.string().max(2000).optional(),
  logoUrl: z.string().url().optional(),
  coverImageUrl: z.string().url().optional(),
  website: z.string().url().optional(),
  phone: z.string().max(30).optional(),
  email: z.string().email().max(200).optional(),
  displayOrder: z.number().int().nonnegative().optional(),
});

export type BrandCreateInput = z.infer<typeof brandCreateSchema>;

/* ------------------------------------------------------------------ */
/* Brand — update                                                      */
/* ------------------------------------------------------------------ */

export const brandUpdateSchema = z.object({
  brandId: z.string().cuid(),
  name: z.string().min(1).max(200).optional(),
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug invalide (kebab-case attendu)")
    .optional(),
  description: z.string().max(2000).nullable().optional(),
  logoUrl: z.string().url().nullable().optional(),
  coverImageUrl: z.string().url().nullable().optional(),
  website: z.string().url().nullable().optional(),
  phone: z.string().max(30).nullable().optional(),
  email: z.string().email().max(200).nullable().optional(),
  displayOrder: z.number().int().nonnegative().optional(),
});

export type BrandUpdateInput = z.infer<typeof brandUpdateSchema>;