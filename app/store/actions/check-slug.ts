/*
path :           app/store/actions/check-slug.ts
tag :            ["store", "workspace", "slug", "action", "onboarding"]
projectId:       <MiamMiamListo>
type :           action
generic:         false

role:            Server Action qui vérifie si un slug de workspace est
                 disponible. Retourne { available: true } ou
                 { available: false, reason }. Vérifie : format (minuscules,
                 tirets, 3-40 caractères), mots réservés, unicité en base
                 (y compris soft-deleted pour éviter les collisions).

flow:            checkWorkspaceSlug(slug) → validation format → check mots
                 réservés → prisma.workspace.findUnique({ where: { slug } }) →
                 retourne { available }.

ecosystem:       Store = [
                   "@/app/store/page.tsx",
                   "@/app/store/layout.tsx",
                   "@/app/store/onboarding/page.tsx",
                   "@/app/store/actions/check-slug.ts",
                   "@/app/store/actions/create-workspace.ts",
                   "@/lib/auth/session.ts",
                   "@/lib/validations/workspace.ts",
                 ]
relatedFiles:    ["@/app/store/onboarding/page.tsx",
                  "@/lib/validations/workspace.ts"]
imports:         ["@/lib/prisma", "@/lib/validations/workspace"]
exports:         ["checkWorkspaceSlug"]
useBy:           ["@/app/store/onboarding/page.tsx"]

userStories:     ["*en tant que professionnel je veux savoir si mon slug est disponible"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import { prisma } from "@/lib/prisma";
import { RESERVED_SLUGS, SLUG_REGEX } from "@/lib/validations/workspace";

export type CheckSlugResult =
  | { available: true }
  | { available: false; reason: string };

export async function checkWorkspaceSlug(slug: string): Promise<CheckSlugResult> {
  const value = slug.trim().toLowerCase();

  if (!value) {
    return { available: false, reason: "Le slug est requis." };
  }

  if (value.length < 3 || value.length > 40) {
    return { available: false, reason: "3 à 40 caractères." };
  }

  if (!SLUG_REGEX.test(value)) {
    return {
      available: false,
      reason: "Minuscules, chiffres et tirets uniquement.",
    };
  }

  if (RESERVED_SLUGS.has(value)) {
    return { available: false, reason: "Ce slug est réservé." };
  }

  const existing = await prisma.workspace.findUnique({
    where: { slug: value },
    select: { id: true },
  });

  if (existing) {
    return { available: false, reason: "Ce slug est déjà utilisé." };
  }

  return { available: true };
}