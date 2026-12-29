/*
path :           lib/validations/brand.ts
tag :            ["validations", "brand", "zod", "onboarding"]
projectId:       <MiamMiamListo>
type :           helper
generic:         true

role:            Schémas Zod pour la création de marque. Exporte
                 createBrandSchema et CreateBrandInput. Le slug est unique
                 dans le workspace, le nom requis, la description facultative,
                 les cuisineTagIds optionnels (tableau d'IDs).

flow:            createBrandSchema.safeParse(input) → { success, data }
                 ou { success: false, error }.

ecosystem:       Store = [
                   "@/app/store/page.tsx",
                   "@/app/store/layout.tsx",
                   "@/app/store/onboarding/page.tsx",
                   "@/app/store/[workspaceSlug]/layout.tsx",
                   "@/app/store/[workspaceSlug]/onboarding/layout.tsx",
                   "@/app/store/[workspaceSlug]/onboarding/brand/page.tsx",
                   "@/app/store/actions/create-brand.ts",
                   "@/lib/validations/brand.ts",
                 ]
relatedFiles:    ["@/app/store/actions/create-brand.ts",
                  "@/app/store/[workspaceSlug]/onboarding/brand/page.tsx"]
imports:         ["zod", "@/lib/validations/workspace"]
exports:         ["createBrandSchema", "CreateBrandInput"]
useBy:           ["@/app/store/actions/create-brand.ts",
                  "@/app/store/[workspaceSlug]/onboarding/brand/page.tsx"]

userStories:     ["*en tant que développeur je veux valider les marques"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { z } from "zod";
import { SLUG_REGEX, RESERVED_SLUGS } from "@/lib/validations/workspace";

export const createBrandSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Le nom doit contenir au moins 2 caractères.")
    .max(80, "Le nom ne doit pas dépasser 80 caractères."),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Le slug doit contenir au moins 3 caractères.")
    .max(40, "Le slug ne doit pas dépasser 40 caractères.")
    .regex(SLUG_REGEX, "Minuscules, chiffres et tirets uniquement.")
    .refine((v) => !RESERVED_SLUGS.has(v), { message: "Ce slug est réservé." }),
  description: z
    .string()
    .trim()
    .max(280, "La description ne doit pas dépasser 280 caractères.")
    .optional()
    .or(z.literal("")),
  cuisineTagIds: z.array(z.string()).default([]),
});

export type CreateBrandInput = z.infer<typeof createBrandSchema>;