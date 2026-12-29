/*
path :           app/store/actions/check-brand-slug.ts
tag :            ["store", "brand", "slug", "action", "onboarding"]
projectId:       <MiamMiamListo>
type :           action
generic:         false

role:            Server Action qui vérifie si un slug de marque est
                 disponible dans un workspace donné. Vérifie la session,
                 l'appartenance au workspace, le format du slug, les mots
                 réservés, puis l'unicité (workspaceId + slug).

flow:            checkBrandSlug(workspaceSlug, slug) → getSession() →
                 vérifie membership ACTIVE → validation format → findUnique
                 sur Brand (workspaceId, slug) → { available }.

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
relatedFiles:    ["@/app/store/[workspaceSlug]/onboarding/brand/page.tsx"]
imports:         ["@/lib/auth/session", "@/lib/prisma",
                  "@/lib/validations/workspace"]
exports:         ["checkBrandSlug", "CheckBrandSlugResult"]
useBy:           ["@/app/store/[workspaceSlug]/onboarding/brand/brand-form.tsx"]

userStories:     ["*en tant que professionnel je veux savoir si mon slug de marque est disponible"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { RESERVED_SLUGS, SLUG_REGEX } from "@/lib/validations/workspace";

export type CheckBrandSlugResult =
  | { available: true }
  | { available: false; reason: string };

export async function checkBrandSlug(
  workspaceSlug: string,
  slug: string,
): Promise<CheckBrandSlugResult> {
  const session = await getSession();
  if (!session) {
    return { available: false, reason: "Vous devez être connecté." };
  }

  const workspace = await prisma.workspace.findUnique({
    where: { slug: workspaceSlug },
    select: { id: true, deletedAt: true },
  });
  if (!workspace || workspace.deletedAt) {
    return { available: false, reason: "Workspace introuvable." };
  }

  const membership = await prisma.jointTableMembership.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId: workspace.id,
        userId: session.user.id,
      },
    },
    select: { role: true, status: true },
  });
  if (
    !membership ||
    membership.status !== "ACTIVE" ||
    (membership.role !== "OWNER" && membership.role !== "ADMIN")
  ) {
    return { available: false, reason: "Accès refusé." };
  }

  const value = slug.trim().toLowerCase();
  if (!value) return { available: false, reason: "Le slug est requis." };
  if (value.length < 3 || value.length > 40) {
    return { available: false, reason: "3 à 40 caractères." };
  }
  if (!SLUG_REGEX.test(value)) {
    return { available: false, reason: "Minuscules, chiffres et tirets uniquement." };
  }
  if (RESERVED_SLUGS.has(value)) {
    return { available: false, reason: "Ce slug est réservé." };
  }

  const existing = await prisma.brand.findUnique({
    where: { workspaceId_slug: { workspaceId: workspace.id, slug: value } },
    select: { id: true },
  });
  if (existing) {
    return { available: false, reason: "Ce slug est déjà utilisé." };
  }

  return { available: true };
}