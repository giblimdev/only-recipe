/*
path :           lib/validations/workspace.ts
tag :            ["validations", "workspace", "zod", "slug"]
projectId:       <MiamMiamListo>
type :           helper
generic:         true

role:            Schémas Zod et constantes pour la validation des workspaces.
                 Exporte SLUG_REGEX, RESERVED_SLUGS, createWorkspaceSchema
                 et le type CreateWorkspaceInput. Utilisé par les Server
                 Actions de création et de vérification de slug.

flow:            createWorkspaceSchema.safeParse(input) → { success, data }
                 ou { success: false, error }. SLUG_REGEX.test(slug) →
                 boolean. RESERVED_SLUGS.has(slug) → boolean.

ecosystem:       Store = [
                   "@/app/store/page.tsx",
                   "@/app/store/layout.tsx",
                   "@/app/store/onboarding/page.tsx",
                   "@/app/store/actions/check-slug.ts",
                   "@/app/store/actions/create-workspace.ts",
                   "@/lib/auth/session.ts",
                   "@/lib/validations/workspace.ts",
                 ]
relatedFiles:    ["@/app/store/actions/create-workspace.ts",
                  "@/app/store/actions/check-slug.ts"]
imports:         ["zod"]
exports:         ["SLUG_REGEX", "RESERVED_SLUGS", "createWorkspaceSchema",
                  "CreateWorkspaceInput"]
useBy:           ["@/app/store/actions/create-workspace.ts",
                  "@/app/store/actions/check-slug.ts",
                  "@/app/store/onboarding/page.tsx"]

userStories:     ["*en tant que développeur je veux valider les slugs de workspace"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { z } from "zod";

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "auth",
  "store",
  "courier",
  "account",
  "public",
  "login",
  "register",
  "onboarding",
  "settings",
  "support",
  "help",
  "legal",
  "terms",
  "privacy",
  "cookies",
  "about",
  "contact",
  "new",
  "edit",
  "create",
  "delete",
  "dashboard",
]);

export const createWorkspaceSchema = z.object({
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
    .regex(
      SLUG_REGEX,
      "Le slug doit contenir uniquement des minuscules, chiffres et tirets.",
    )
    .refine((v) => !RESERVED_SLUGS.has(v), {
      message: "Ce slug est réservé.",
    }),
  description: z
    .string()
    .trim()
    .max(280, "La description ne doit pas dépasser 280 caractères.")
    .optional()
    .or(z.literal("")),
});

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>;