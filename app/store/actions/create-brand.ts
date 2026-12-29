/*
path :           app/store/actions/create-brand.ts
tag :            ["store", "brand", "create", "action", "onboarding"]
projectId:       <MiamMiamListo>
type :           action
generic:         false

role:            Server Action de création d'une marque. Vérifie la session,
                 l'appartenance au workspace (OWNER ou ADMIN), le format du
                 slug et son unicité dans le workspace. Filtre les
                 cuisineTagIds pour ne garder que ceux qui existent réellement
                 en base (évite les FK constraint failed). Crée la Brand et
                 les liaisons BrandCuisineTag dans une transaction. Logge
                 l'erreur Prisma réelle en cas d'échec pour faciliter le
                 diagnostic. Retourne { ok, brandId, slug } ou { ok: false,
                 error }.

flow:            createBrand({ workspaceSlug, name, slug, description,
                 cuisineTagIds }) → getSession() → membership ACTIVE
                 (OWNER ou ADMIN) → Zod → unicité slug dans workspace →
                 filtre cuisineTagIds via prisma.cuisineTag.findMany →
                 prisma.$transaction([brand.create, brandCuisineTag.createMany])
                 → retourne { ok, brandId, slug }.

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
relatedFiles:    ["@/app/store/[workspaceSlug]/onboarding/brand/page.tsx",
                  "@/lib/validations/brand.ts"]
imports:         ["@/lib/auth/session", "@/lib/prisma",
                  "@/lib/validations/brand"]
exports:         ["createBrand", "CreateBrandResult"]
useBy:           ["@/app/store/[workspaceSlug]/onboarding/brand/brand-form.tsx"]

userStories:     ["*en tant que professionnel je veux créer ma première marque",
                  "*en tant que professionnel je veux associer des cuisines à ma marque"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import {
  createBrandSchema,
  type CreateBrandInput,
} from "@/lib/validations/brand";

export type CreateBrandResult =
  | { ok: true; brandId: string; slug: string }
  | { ok: false; error: string };

export async function createBrand(
  workspaceSlug: string,
  input: CreateBrandInput,
): Promise<CreateBrandResult> {
  const session = await getSession();
  if (!session) return { ok: false, error: "Vous devez être connecté." };

  const workspace = await prisma.workspace.findUnique({
    where: { slug: workspaceSlug },
    select: { id: true, deletedAt: true },
  });
  if (!workspace || workspace.deletedAt) {
    return { ok: false, error: "Workspace introuvable." };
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
    return { ok: false, error: "Accès refusé." };
  }

  const parsed = createBrandSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Données invalides.",
    };
  }

  const { name, slug, description, cuisineTagIds } = parsed.data;
  const normalizedSlug = slug.trim().toLowerCase();

  const existing = await prisma.brand.findUnique({
    where: {
      workspaceId_slug: {
        workspaceId: workspace.id,
        slug: normalizedSlug,
      },
    },
    select: { id: true },
  });
  if (existing) {
    return { ok: false, error: "Ce slug est déjà utilisé dans ce workspace." };
  }

  // Filtre les cuisineTagIds : ne garde que ceux qui existent réellement
  // en base. Évite un Foreign key constraint failed si l'utilisateur envoie
  // un ID inconnu (ex. "pizza" hardcodé côté client alors que la table
  // CuisineTag utilise des cuid()).
  let validCuisineTagIds: string[] = [];
  if (cuisineTagIds.length > 0) {
    const found = await prisma.cuisineTag.findMany({
      where: { id: { in: cuisineTagIds } },
      select: { id: true },
    });
    validCuisineTagIds = found.map((c) => c.id);
  }

  try {
    const brand = await prisma.$transaction(async (tx) => {
      const created = await tx.brand.create({
        data: {
          workspaceId: workspace.id,
          name: name.trim(),
          slug: normalizedSlug,
          description: description?.trim() || null,
          status: "ACTIVE",
        },
      });

      if (validCuisineTagIds.length > 0) {
        await tx.brandCuisineTag.createMany({
          data: validCuisineTagIds.map((cuisineTagId) => ({
            brandId: created.id,
            cuisineTagId,
          })),
          skipDuplicates: true,
        });
      }

      return created;
    });

    return { ok: true, brandId: brand.id, slug: brand.slug };
  } catch (e) {
    // Log l'erreur Prisma réelle pour diagnostic dans la console serveur.
    console.error("[createBrand] failed:", e);

    if (e instanceof Error) {
      if (e.message.includes("Unique constraint failed")) {
        return { ok: false, error: "Ce slug est déjà utilisé." };
      }
      if (e.message.includes("Foreign key constraint failed")) {
        return {
          ok: false,
          error: "Une des cuisines sélectionnées est invalide.",
        };
      }
      // Renvoie le message réel pour aider au diagnostic (à retirer en prod
      // si tu ne veux pas exposer les détails Prisma aux clients).
      return { ok: false, error: e.message };
    }
    return { ok: false, error: "Création impossible. Réessayez." };
  }
}