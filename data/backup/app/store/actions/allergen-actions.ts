/*
path :           app/store/actions/allergen-actions.ts
tag :            ["store", "allergen", "action", "server-action"]
projectId :      <MiamMiamListo>
type :           action
generic :        false

role :           Actions CRUD des allergènes (référentiel global).
                 Suppression dure. Contrôle : utilisateur connecté
                 uniquement (guard superadmin à ajouter plus tard).

flow :           parse → session → prisma → revalidate.

ecosystem :      Admin = [
                   "@/app/admin/allergens/page.tsx",
                   "@/app/admin/allergens/new/page.tsx",
                   "@/app/admin/allergens/[allergenId]/page.tsx",
                 ]

relatedFiles :   [
                   "@/lib/validations/store/allergen.ts",
                   "@/lib/server/store/allergens/queries.ts",
                 ]

imports :        [
                   "next/cache", "zod",
                   "@/lib/auth/session",
                   "@/lib/prisma",
                   "@/lib/validations/store/allergen",
                   "@/lib/server/store/recipes",
                 ]

exports :        [
                   "createAllergen",
                   "updateAllergen",
                   "deleteAllergen",
                 ]

useBy :          [
                   "@/components/admin/allergens/AllergenForm.tsx",
                   "@/components/admin/allergens/AllergenDeleteButton.tsx",
                 ]

userStories :    ["*en tant que superadmin je veux gérer les allergènes"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

import {
  allergenCreateSchema,
  allergenUpdateSchema,
  allergenDeleteSchema,
} from "@/lib/validations/store/allergen";

import { UnauthorizedError } from "@/lib/server/store/recipes";

type ActionResult<T = void> =
  | { ok: true; data?: T }
  | { ok: false; error: string; code?: string };

function handleError(error: unknown): {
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
  if (error instanceof UnauthorizedError) {
    return { ok: false, error: error.message, code: "UNAUTHORIZED" };
  }
  console.error("[allergen-action]", error);
  return { ok: false, error: "Erreur interne", code: "INTERNAL" };
}

export async function createAllergen(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    const data = allergenCreateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const allergen = await prisma.allergen.create({
      data: {
        name: data.name,
        description: data.description,
        displayOrder: data.displayOrder ?? 0,
      },
      select: { id: true },
    });

    revalidatePath("/admin/allergens", "page");
    revalidatePath("/store/[workspaceSlug]/ingredients", "page");
    return { ok: true, data: { id: allergen.id } };
  } catch (error) {
    return handleError(error);
  }
}

export async function updateAllergen(input: unknown): Promise<ActionResult> {
  try {
    const data = allergenUpdateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.allergen.findUnique({
      where: { id: data.allergenId },
      select: { id: true },
    });
    if (!existing) {
      return { ok: false, error: "Allergène introuvable", code: "NOT_FOUND" };
    }

    await prisma.allergen.update({
      where: { id: data.allergenId },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.description !== undefined
          ? { description: data.description }
          : {}),
        ...(data.displayOrder !== undefined
          ? { displayOrder: data.displayOrder }
          : {}),
      },
    });

    revalidatePath("/admin/allergens", "page");
    revalidatePath("/store/[workspaceSlug]/ingredients", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

export async function deleteAllergen(input: unknown): Promise<ActionResult> {
  try {
    const data = allergenDeleteSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.allergen.findUnique({
      where: { id: data.allergenId },
      select: { id: true },
    });
    if (!existing) {
      return { ok: false, error: "Allergène introuvable", code: "NOT_FOUND" };
    }

    await prisma.allergen.delete({ where: { id: data.allergenId } });

    revalidatePath("/admin/allergens", "page");
    revalidatePath("/store/[workspaceSlug]/ingredients", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}