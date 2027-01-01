/*
path :           lib/server/store/errors.ts
tag :            ["errors", "action-result", "helper", "shared"]
projectId :      <MiamMiamListo>
type :           helper
generic :        true

role :           Erreurs métier partagées entre Server Actions + helper
                 handleError uniforme (Zod → UNAUTHORIZED → Guard →
                 Prisma P2002/P2025/P2003 → INTERNAL). Centralise les
                 classes d'erreur précédemment éparpillées dans
                 lib/server/store/recipes (UnauthorizedError, etc.).

flow :           Actions appellent handleError(error) dans leur catch →
                 retourne { ok:false, error, code } discriminé.
                 Aucune exception ne remonte au client.

ecosystem :      Shared = [
                   "@/components/ui/field.ts",
                   "@/components/ui/status-badge.tsx",
                   "@/lib/server/store/errors.ts",
                   "@/lib/utils/search-params.ts",
                 ]

relatedFiles :   [
                   "@/lib/server/store/workspaces/guards.ts",
                   "@/lib/server/store/recipes/index.ts",
                 ]

imports :        [
                   "zod",
                   "@/lib/generated/prisma/client",
                   "@/lib/server/store/workspaces/guards",
                 ]

exports :        [
                   "ActionResult",
                   "UnauthorizedError",
                   "BrandNotFoundError",
                   "RecipeNotFoundError",
                   "UnitConversionError",
                   "RecipeCycleError",
                   "handleError",
                 ]

useBy :          [
                   "@/app/store/actions/brand-actions.ts",
                   "@/app/store/actions/ingredient-actions.ts",
                   "@/app/store/actions/menu-actions.ts",
                   "@/app/store/actions/menu-picker-actions.ts",
                   "@/app/store/actions/modifier-actions.ts",
                   "@/app/store/actions/recipe-actions.ts",
                   "@/app/store/actions/site-actions.ts",
                 ]

userStories :    ["*en tant que développeur je veux un traitement d'erreur uniforme dans les Server Actions"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

import { z } from "zod";
import { Prisma } from "@/lib/generated/prisma/client";

import { WorkspaceGuardError } from "@/lib/server/store/workspaces/guards";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type ActionResult<T = void> =
  | { ok: true; data?: T }
  | { ok: false; error: string; code?: string };

/* ------------------------------------------------------------------ */
/* Erreurs métier                                                      */
/* ------------------------------------------------------------------ */

export class UnauthorizedError extends Error {
  constructor(message = "Non authentifié") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export class BrandNotFoundError extends Error {
  readonly brandId: string;
  readonly workspaceId: string;

  constructor(brandId: string, workspaceId: string) {
    super(`Enseigne introuvable : ${brandId}`);
    this.name = "BrandNotFoundError";
    this.brandId = brandId;
    this.workspaceId = workspaceId;
  }
}

export class RecipeNotFoundError extends Error {
  readonly recipeId: string;
  readonly workspaceId: string;

  constructor(recipeId: string, workspaceId: string) {
    super(`Recette introuvable : ${recipeId}`);
    this.name = "RecipeNotFoundError";
    this.recipeId = recipeId;
    this.workspaceId = workspaceId;
  }
}

export class UnitConversionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnitConversionError";
  }
}

export class RecipeCycleError extends Error {
  constructor(message = "Cycle détecté dans les sous-recettes") {
    super(message);
    this.name = "RecipeCycleError";
  }
}

/* ------------------------------------------------------------------ */
/* handleError                                                         */
/* ------------------------------------------------------------------ */

/**
 * Transforme toute exception en ActionResult "ko" discriminé.
 * Jamais de throw vers le client.
 *
 * Ordre de résolution (du plus spécifique au plus général) :
 *   1. z.ZodError           → VALIDATION
 *   2. UnitConversionError  → UNIT_CONVERSION
 *   3. RecipeCycleError     → CYCLE
 *   4. UnauthorizedError    → UNAUTHORIZED
 *   5. BrandNotFoundError   → BRAND_NOT_FOUND
 *   6. RecipeNotFoundError  → RECIPE_NOT_FOUND
 *   7. WorkspaceGuardError  → code de la garde (NO_MEMBERSHIP, etc.)
 *   8. Prisma P2002         → CONFLICT   (contrainte unique)
 *   9. Prisma P2025         → NOT_FOUND  (update/delete inexistant)
 *  10. Prisma P2003         → CONFLICT   (FK violée)
 *  11. Autre                → INTERNAL
 */
export function handleError(error: unknown): {
  ok: false;
  error: string;
  code?: string;
} {
  if (error instanceof z.ZodError) {
    return {
      ok: false,
      error: error.issues[0]?.message ?? "Validation échouée",
      code: "VALIDATION",
    };
  }

  if (error instanceof UnitConversionError) {
    return { ok: false, error: error.message, code: "UNIT_CONVERSION" };
  }

  if (error instanceof RecipeCycleError) {
    return { ok: false, error: error.message, code: "CYCLE" };
  }

  if (error instanceof UnauthorizedError) {
    return { ok: false, error: error.message, code: "UNAUTHORIZED" };
  }

  if (error instanceof BrandNotFoundError) {
    return { ok: false, error: error.message, code: "BRAND_NOT_FOUND" };
  }

  if (error instanceof RecipeNotFoundError) {
    return { ok: false, error: error.message, code: "RECIPE_NOT_FOUND" };
  }

  if (error instanceof WorkspaceGuardError) {
    return { ok: false, error: error.message, code: error.code };
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      const target = Array.isArray(error.meta?.target)
        ? (error.meta.target as string[]).join(", ")
        : ((error.meta?.target as string | undefined) ?? "champ unique");
      return {
        ok: false,
        error: `Un enregistrement existe déjà pour : ${target}`,
        code: "CONFLICT",
      };
    }
    if (error.code === "P2025") {
      return {
        ok: false,
        error: "Ressource introuvable",
        code: "NOT_FOUND",
      };
    }
    if (error.code === "P2003") {
      return {
        ok: false,
        error: "Référence invalide (clé étrangère)",
        code: "CONFLICT",
      };
    }
  }

  console.error("[server-action]", error);
  return { ok: false, error: "Erreur interne", code: "INTERNAL" };
}
