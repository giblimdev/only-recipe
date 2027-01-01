/*
path :           app/store/actions/brand-actions.ts
tag :            ["store", "brand", "action", "server-action"]
projectId :      <MiamMiamListo>
type :           action
generic :        false

role :           Actions brand : createBrand, updateBrand, archiveBrand.
                 [FIX] UnauthorizedError importé depuis errors.ts
                 (le barrel recipes/index.ts ne le ré-exporte pas).

flow :           parse → session → garde workspace → service → revalidate.

ecosystem :      Brand = [ ... voir validation brand.ts ... ]

relatedFiles :   [
                   "@/lib/server/store/brands/queries.ts",
                   "@/lib/server/store/errors.ts",
                 ]

imports :        [
                   "next/cache",
                   "zod",
                   "@/lib/auth/session",
                   "@/lib/prisma",
                   "@/lib/validations/store/brand",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/errors",
                 ]

exports :        ["createBrand", "updateBrand", "archiveBrand"]

useBy :          [
                   "@/components/store/brands/BrandDialog.tsx",
                   "@/components/store/brands/BrandArchiveDialog.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux gérer mes enseignes"]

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
  brandCreateSchema,
  brandUpdateSchema,
} from "@/lib/validations/store/brand";

import {
  assertMembershipActive,
  WorkspaceGuardError,
} from "@/lib/server/store/workspaces/guards";
import { UnauthorizedError } from "@/lib/server/store/errors";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type ActionResult<T = void> =
  | { ok: true; data?: T }
  | { ok: false; error: string; code?: string };

function handleError(
  error: unknown,
): { ok: false; error: string; code?: string } {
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
  if (error instanceof WorkspaceGuardError) {
    return { ok: false, error: error.message, code: error.code };
  }
  console.error("[brand-action]", error);
  return { ok: false, error: "Erreur interne", code: "INTERNAL" };
}

/* ------------------------------------------------------------------ */
/* createBrand                                                         */
/* ------------------------------------------------------------------ */

export async function createBrand(
  input: unknown,
): Promise<ActionResult<{ id: string; slug: string }>> {
  try {
    const data = brandCreateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    await assertMembershipActive(data.workspaceId, session.user.id);

    const brand = await prisma.brand.create({
      data: {
        workspaceId: data.workspaceId,
        name: data.name,
        slug: data.slug,
        description: data.description,
        logoUrl: data.logoUrl,
        coverImageUrl: data.coverImageUrl,
        website: data.website,
        phone: data.phone,
        email: data.email,
        displayOrder: data.displayOrder ?? 0,
      },
      select: { id: true, slug: true },
    });

    revalidatePath("/store/[workspaceSlug]/brands", "page");
    return { ok: true, data: brand };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* updateBrand                                                         */
/* ------------------------------------------------------------------ */

export async function updateBrand(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = brandUpdateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.brand.findUnique({
      where: { id: data.brandId },
      select: { workspaceId: true },
    });
    if (!existing) {
      return { ok: false, error: "Enseigne introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(existing.workspaceId, session.user.id);

    await prisma.brand.update({
      where: { id: data.brandId },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.slug !== undefined ? { slug: data.slug } : {}),
        ...(data.description !== undefined
          ? { description: data.description }
          : {}),
        ...(data.logoUrl !== undefined ? { logoUrl: data.logoUrl } : {}),
        ...(data.coverImageUrl !== undefined
          ? { coverImageUrl: data.coverImageUrl }
          : {}),
        ...(data.website !== undefined ? { website: data.website } : {}),
        ...(data.phone !== undefined ? { phone: data.phone } : {}),
        ...(data.email !== undefined ? { email: data.email } : {}),
        ...(data.displayOrder !== undefined
          ? { displayOrder: data.displayOrder }
          : {}),
      },
    });

    revalidatePath("/store/[workspaceSlug]/brands", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* archiveBrand                                                        */
/* ------------------------------------------------------------------ */

export async function archiveBrand(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = z.object({ brandId: z.string().cuid() }).parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.brand.findUnique({
      where: { id: data.brandId },
      select: { workspaceId: true },
    });
    if (!existing) {
      return { ok: false, error: "Enseigne introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(existing.workspaceId, session.user.id);

    await prisma.brand.update({
      where: { id: data.brandId },
      data: { status: "ARCHIVED", deletedAt: new Date() },
    });

    revalidatePath("/store/[workspaceSlug]/brands", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}