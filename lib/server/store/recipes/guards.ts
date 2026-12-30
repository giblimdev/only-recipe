/*
path :           lib/server/store/recipes/guards.ts
tag :            ["store", "recipe", "guard", "tenant", "rbac"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           Garde-fous d'accès et d'isolation tenant.
                 assertBrandInWorkspace(workspaceId, brandId).
                 assertRecipeInWorkspace(recipeId, workspaceId).
                 assertMemberCanAccessBrand(session, workspaceId, brandId, mode).
                 assertMemberCanAccessRecipe(session, recipeId, mode).

flow :           Chaque garde lève une erreur typée si la condition
                 n'est pas remplie. Les pages et actions les capturent
                 pour renvoyer notFound() ou { ok: false, error }.

ecosystem :      Recipe = [ ... même tableau que conversion.ts ... ]

relatedFiles :   [
                   "@/lib/server/store/brands/queries.ts",
                   "@/lib/server/store/workspaces/guards.ts",
                 ]

imports :        [
                   "@/lib/prisma",
                   "@/lib/server/store/brands/queries",
                 ]

exports :        [
                   "assertBrandInWorkspace",
                   "assertRecipeInWorkspace",
                   "assertMemberCanAccessBrand",
                   "assertMemberCanAccessRecipe",
                   "BrandNotFoundError",
                   "RecipeNotFoundError",
                   "UnauthorizedError",
                 ]

useBy :          [
                   "@/app/store/actions/recipe-actions.ts",
                   "@/lib/server/store/recipes/queries.ts",
                 ]

userStories :    ["*en tant que développeur je veux protéger l'accès aux ressources recipe"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { prisma } from "@/lib/prisma";

import { listBrandsForMember } from "@/lib/server/store/brands/queries";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type AuthSession = {
  user: {
    id: string;
    email?: string;
    name?: string | null;
  };
};

export type AccessMode = "read" | "write";

/* ------------------------------------------------------------------ */
/* Errors                                                              */
/* ------------------------------------------------------------------ */

export class BrandNotFoundError extends Error {
  constructor(brandId: string, workspaceId: string) {
    super(`Brand ${brandId} introuvable dans le workspace ${workspaceId}`);
    this.name = "BrandNotFoundError";
  }
}

export class RecipeNotFoundError extends Error {
  constructor(recipeId: string, workspaceId: string) {
    super(`Recipe ${recipeId} introuvable dans le workspace ${workspaceId}`);
    this.name = "RecipeNotFoundError";
  }
}

export class UnauthorizedError extends Error {
  public readonly reason: string;
  constructor(reason: string) {
    super(`Accès refusé : ${reason}`);
    this.name = "UnauthorizedError";
    this.reason = reason;
  }
}

/* ------------------------------------------------------------------ */
/* assertBrandInWorkspace                                              */
/* ------------------------------------------------------------------ */

export async function assertBrandInWorkspace(
  workspaceId: string,
  brandId: string,
): Promise<void> {
  const brand = await prisma.brand.findUnique({
    where: { id: brandId },
    select: { workspaceId: true },
  });
  if (!brand || brand.workspaceId !== workspaceId) {
    throw new BrandNotFoundError(brandId, workspaceId);
  }
}

/* ------------------------------------------------------------------ */
/* assertRecipeInWorkspace                                             */
/* ------------------------------------------------------------------ */

export async function assertRecipeInWorkspace(
  recipeId: string,
  workspaceId: string,
): Promise<void> {
  const recipe = await prisma.recipe.findUnique({
    where: { id: recipeId },
    select: { workspaceId: true },
  });
  if (!recipe || recipe.workspaceId !== workspaceId) {
    throw new RecipeNotFoundError(recipeId, workspaceId);
  }
}

/* ------------------------------------------------------------------ */
/* assertMemberCanAccessBrand                                          */
/* ------------------------------------------------------------------ */

export async function assertMemberCanAccessBrand(
  session: AuthSession,
  workspaceId: string,
  brandId: string,
  mode: AccessMode,
): Promise<void> {
  const membership = await prisma.jointTableMembership.findUnique({
    where: {
      workspaceId_userId: { workspaceId, userId: session.user.id },
    },
    select: { role: true, status: true },
  });

  if (!membership || membership.status !== "ACTIVE") {
    throw new UnauthorizedError("Membership actif requis");
  }

  const role = membership.role;

  if (role === "GUEST" && mode === "write") {
    throw new UnauthorizedError("GUEST ne peut pas modifier");
  }

  if (role === "OWNER" || role === "ADMIN" || role === "GUEST") {
    return; // accès à toutes les brands du workspace
  }

  // MEMBER : doit avoir accès via ses équipes
  const brands = await listBrandsForMember({
    workspaceId,
    userId: session.user.id,
  });
  const allowed = brands.some((b) => b.id === brandId);
  if (!allowed) {
    throw new UnauthorizedError(
      `MEMBER n'a pas accès à la brand ${brandId}`,
    );
  }
}

/* ------------------------------------------------------------------ */
/* assertMemberCanAccessRecipe                                         */
/* ------------------------------------------------------------------ */

export async function assertMemberCanAccessRecipe(
  session: AuthSession,
  recipeId: string,
  mode: AccessMode,
): Promise<void> {
  const recipe = await prisma.recipe.findUnique({
    where: { id: recipeId },
    select: { workspaceId: true, brandId: true },
  });
  if (!recipe) {
    throw new RecipeNotFoundError(recipeId, "<unknown>");
  }
  await assertMemberCanAccessBrand(
    session,
    recipe.workspaceId,
    recipe.brandId,
    mode,
  );
}