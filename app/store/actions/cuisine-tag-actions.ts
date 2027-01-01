/*
path :           app/store/actions/cuisine-tag-actions.ts
tag :            ["store", "cuisine-tag", "action", "server-action"]
projectId :      <MiamMiamListo>
type :           action
generic :        false

role :           Actions CRUD et import en bloc des tags de cuisine
                 (référentiel global). Suppression dure. Contrôle :
                 utilisateur connecté uniquement. Import : upsert par
                 id, sinon par (name|slug). Aucune suppression.
                 [FIX] UnauthorizedError importé depuis errors.ts
                 (le barrel recipes/index.ts ne le ré-exporte pas).

flow :           parse → session → prisma → revalidate.

ecosystem :      Admin = [
                   "@/app/admin/cuisine-tags/page.tsx",
                   "@/app/admin/cuisine-tags/new/page.tsx",
                   "@/app/admin/cuisine-tags/[tagId]/page.tsx",
                 ]

relatedFiles :   [
                   "@/lib/validations/store/cuisine-tag.ts",
                   "@/lib/server/store/cuisine-tags/queries.ts",
                   "@/lib/server/store/errors.ts",
                 ]

imports :        [
                   "next/cache", "zod",
                   "@/lib/auth/session",
                   "@/lib/prisma",
                   "@/lib/validations/store/cuisine-tag",
                   "@/lib/server/store/errors",
                 ]

exports :        [
                   "createCuisineTag",
                   "updateCuisineTag",
                   "deleteCuisineTag",
                   "importCuisineTags",
                 ]

useBy :          [
                   "@/components/admin/cuisine-tags/CuisineTagForm.tsx",
                   "@/components/admin/cuisine-tags/CuisineTagDeleteButton.tsx",
                   "@/components/admin/cuisine-tags/CuisineTagJsonEditor.tsx",
                 ]

userStories :    ["*en tant que superadmin je veux gérer les tags de cuisine"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

import {
  cuisineTagCreateSchema,
  cuisineTagUpdateSchema,
  cuisineTagDeleteSchema,
  cuisineTagImportSchema,
} from "@/lib/validations/store/cuisine-tag";

import { UnauthorizedError } from "@/lib/server/store/errors";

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
  console.error("[cuisine-tag-action]", error);
  return { ok: false, error: "Erreur interne", code: "INTERNAL" };
}

export async function createCuisineTag(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    const data = cuisineTagCreateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const tag = await prisma.cuisineTag.create({
      data: {
        name: data.name,
        slug: data.slug,
        iconUrl: data.iconUrl,
        displayOrder: data.displayOrder ?? 0,
      },
      select: { id: true },
    });

    revalidatePath("/admin/cuisine-tags", "page");
    return { ok: true, data: { id: tag.id } };
  } catch (error) {
    return handleError(error);
  }
}

export async function updateCuisineTag(input: unknown): Promise<ActionResult> {
  try {
    const data = cuisineTagUpdateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.cuisineTag.findUnique({
      where: { id: data.cuisineTagId },
      select: { id: true },
    });
    if (!existing) {
      return { ok: false, error: "Tag introuvable", code: "NOT_FOUND" };
    }

    await prisma.cuisineTag.update({
      where: { id: data.cuisineTagId },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.slug !== undefined ? { slug: data.slug } : {}),
        ...(data.iconUrl !== undefined ? { iconUrl: data.iconUrl } : {}),
        ...(data.displayOrder !== undefined
          ? { displayOrder: data.displayOrder }
          : {}),
      },
    });

    revalidatePath("/admin/cuisine-tags", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

export async function deleteCuisineTag(input: unknown): Promise<ActionResult> {
  try {
    const data = cuisineTagDeleteSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.cuisineTag.findUnique({
      where: { id: data.cuisineTagId },
      select: { id: true },
    });
    if (!existing) {
      return { ok: false, error: "Tag introuvable", code: "NOT_FOUND" };
    }

    await prisma.cuisineTag.delete({ where: { id: data.cuisineTagId } });

    revalidatePath("/admin/cuisine-tags", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

export async function importCuisineTags(input: unknown): Promise<
  ActionResult<{
    created: number;
    updated: number;
    failed: Array<{ index: number; error: string }>;
  }>
> {
  try {
    const data = cuisineTagImportSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    let created = 0;
    let updated = 0;
    const failed: Array<{ index: number; error: string }> = [];

    for (let i = 0; i < data.items.length; i++) {
      const item = data.items[i];
      try {
        let existingById: { id: string } | null = null;
        if (item.id) {
          const found = await prisma.cuisineTag.findUnique({
            where: { id: item.id },
            select: { id: true },
          });
          if (found) existingById = { id: found.id };
        }

        if (existingById) {
          await prisma.cuisineTag.update({
            where: { id: existingById.id },
            data: {
              name: item.name,
              slug: item.slug,
              iconUrl: item.iconUrl ?? null,
              ...(item.displayOrder !== undefined
                ? { displayOrder: item.displayOrder }
                : {}),
            },
          });
          updated += 1;
          continue;
        }

        const existingByName = await prisma.cuisineTag.findUnique({
          where: { name: item.name },
          select: { id: true },
        });

        if (existingByName) {
          await prisma.cuisineTag.update({
            where: { id: existingByName.id },
            data: {
              slug: item.slug,
              iconUrl: item.iconUrl ?? null,
              ...(item.displayOrder !== undefined
                ? { displayOrder: item.displayOrder }
                : {}),
            },
          });
          updated += 1;
        } else {
          await prisma.cuisineTag.create({
            data: {
              name: item.name,
              slug: item.slug,
              iconUrl: item.iconUrl ?? null,
              displayOrder: item.displayOrder ?? 0,
            },
          });
          created += 1;
        }
      } catch (error) {
        failed.push({
          index: i,
          error: error instanceof Error ? error.message : "Erreur",
        });
      }
    }

    revalidatePath("/admin/cuisine-tags", "page");
    return { ok: true, data: { created, updated, failed } };
  } catch (error) {
    return handleError(error);
  }
}