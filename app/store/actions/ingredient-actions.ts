/*
path :           app/store/actions/ingredient-actions.ts
tag :            ["store", "ingredient", "action", "server-action"]
projectId :      <MiamMiamListo>
type :           action
generic :        false

role :           Actions ingrédient : createIngredient, updateIngredient,
                 archiveIngredient, updateIngredientPrice,
                 createIngredientConversion, updateIngredientConversion,
                 deleteIngredientConversion, updateIngredientCategories,
                 updateIngredientAllergens, importIngredients (CSV),
                 exportIngredientsJson, importIngredientsJson.
                 createIngredient crée les liens de catégorie dans la
                 même opération (création imbriquée Prisma, atomique).
                 [FIX] UnauthorizedError importé depuis errors.ts
                 (le barrel recipes/index.ts ne le ré-exporte pas).

flow :           parse → session → garde workspace → service → revalidate.

ecosystem :      Ingredient = [ ... voir validation ingredient.ts ... ]

relatedFiles :   [
                   "@/lib/server/store/ingredients/queries.ts",
                   "@/lib/server/store/recipes/slug.ts",
                   "@/lib/validations/store/ingredient.ts",
                   "@/lib/server/store/errors.ts",
                 ]

imports :        [
                   "next/cache",
                   "zod",
                   "@/lib/auth/session",
                   "@/lib/prisma",
                   "@/lib/validations/store/ingredient",
                   "@/lib/server/store/ingredients/queries",
                   "@/lib/server/store/recipes/slug",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/errors",
                 ]

exports :        [
                   "createIngredient",
                   "updateIngredient",
                   "archiveIngredient",
                   "updateIngredientPrice",
                   "createIngredientConversion",
                   "updateIngredientConversion",
                   "deleteIngredientConversion",
                   "updateIngredientCategories",
                   "updateIngredientAllergens",
                   "importIngredients",
                   "exportIngredientsJson",
                   "importIngredientsJson",
                 ]

useBy :          [
                   "@/components/store/ingredients/IngredientDialog.tsx",
                   "@/components/store/ingredients/IngredientConversionEditor.tsx",
                   "@/components/store/ingredients/IngredientImportWizard.tsx",
                   "@/components/store/ingredients/IngredientImportExportJson.tsx",
                   "@/components/store/ingredients/IngredientCreateForm.tsx",
                   "@/components/store/ingredients/IngredientCategoryPicker.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux gérer mes ingrédients"]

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
  ingredientCreateSchema,
  ingredientUpdateSchema,
  ingredientUnitUpsertSchema,
  ingredientExportJsonSchema,
  ingredientImportJsonSchema,
} from "@/lib/validations/store/ingredient";

import { generateIngredientSlug } from "@/lib/server/store/recipes/slug";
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
  if (error instanceof WorkspaceGuardError) {
    return { ok: false, error: error.message, code: error.code };
  }
  console.error("[ingredient-action]", error);
  return { ok: false, error: "Erreur interne", code: "INTERNAL" };
}

/* ------------------------------------------------------------------ */
/* createIngredient                                                    */
/* ------------------------------------------------------------------ */

export async function createIngredient(
  input: unknown,
): Promise<ActionResult<{ id: string; slug: string }>> {
  try {
    const data = ingredientCreateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    await assertMembershipActive(data.workspaceId, session.user.id);

    const slug =
      data.slug ?? (await generateIngredientSlug(data.name, data.workspaceId));

    let unitPrice = data.unitPrice;
    if (data.purchaseQuantity && data.purchasePrice) {
      unitPrice = data.purchasePrice / data.purchaseQuantity;
    }

    const ingredient = await prisma.ingredient.create({
      data: {
        workspaceId: data.workspaceId,
        name: data.name,
        slug,
        description: data.description,
        imageUrl: data.imageUrl,
        defaultUnit: data.defaultUnit,
        unitPrice,
        purchaseUnit: data.purchaseUnit,
        purchaseQuantity: data.purchaseQuantity,
        purchasePrice: data.purchasePrice,
        isActive: data.isActive,
        displayOrder: data.displayOrder ?? 0,
        categories: data.categoryIds?.length
          ? {
              create: data.categoryIds.map((categoryId) => ({ categoryId })),
            }
          : undefined,
      },
      select: { id: true, slug: true },
    });

    revalidatePath("/store/[workspaceSlug]/ingredients", "page");
    return { ok: true, data: { id: ingredient.id, slug: ingredient.slug } };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* updateIngredient                                                    */
/* ------------------------------------------------------------------ */

export async function updateIngredient(input: unknown): Promise<ActionResult> {
  try {
    const data = ingredientUpdateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.ingredient.findUnique({
      where: { id: data.ingredientId },
      select: { workspaceId: true },
    });
    if (!existing) {
      return { ok: false, error: "Ingrédient introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(existing.workspaceId, session.user.id);

    const updated = await prisma.ingredient.update({
      where: { id: data.ingredientId },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.slug !== undefined ? { slug: data.slug } : {}),
        ...(data.description !== undefined
          ? { description: data.description }
          : {}),
        ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
        ...(data.defaultUnit !== undefined
          ? { defaultUnit: data.defaultUnit }
          : {}),
        ...(data.unitPrice !== undefined ? { unitPrice: data.unitPrice } : {}),
        ...(data.purchaseUnit !== undefined
          ? { purchaseUnit: data.purchaseUnit }
          : {}),
        ...(data.purchaseQuantity !== undefined
          ? { purchaseQuantity: data.purchaseQuantity }
          : {}),
        ...(data.purchasePrice !== undefined
          ? { purchasePrice: data.purchasePrice }
          : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
        ...(data.displayOrder !== undefined
          ? { displayOrder: data.displayOrder }
          : {}),
      },
      select: { id: true, slug: true },
    });

    revalidatePath("/store/[workspaceSlug]/ingredients", "page");
    revalidatePath(
      `/store/[workspaceSlug]/ingredients/${updated.slug}`,
      "page",
    );
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* archiveIngredient                                                   */
/* ------------------------------------------------------------------ */

export async function archiveIngredient(input: unknown): Promise<ActionResult> {
  try {
    const data = z.object({ ingredientId: z.string().cuid() }).parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.ingredient.findUnique({
      where: { id: data.ingredientId },
      select: { workspaceId: true },
    });
    if (!existing) {
      return { ok: false, error: "Ingrédient introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(existing.workspaceId, session.user.id);

    await prisma.ingredient.update({
      where: { id: data.ingredientId },
      data: { deletedAt: new Date(), isActive: false },
    });

    revalidatePath("/store/[workspaceSlug]/ingredients", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* updateIngredientPrice                                               */
/* ------------------------------------------------------------------ */

export async function updateIngredientPrice(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = z
      .object({
        ingredientId: z.string().cuid(),
        unitPrice: z.number().nonnegative(),
      })
      .parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.ingredient.findUnique({
      where: { id: data.ingredientId },
      select: { workspaceId: true },
    });
    if (!existing) {
      return { ok: false, error: "Ingrédient introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(existing.workspaceId, session.user.id);

    await prisma.ingredient.update({
      where: { id: data.ingredientId },
      data: { unitPrice: data.unitPrice },
    });

    revalidatePath("/store/[workspaceSlug]/ingredients", "page");
    revalidatePath("/store/[workspaceSlug]/recipes", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* createIngredientConversion                                          */
/* ------------------------------------------------------------------ */

export async function createIngredientConversion(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = ingredientUnitUpsertSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.ingredient.findUnique({
      where: { id: data.ingredientId },
      select: { workspaceId: true },
    });
    if (!existing) {
      return { ok: false, error: "Ingrédient introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(existing.workspaceId, session.user.id);

    await prisma.ingredientUnit.upsert({
      where: {
        ingredientId_unit: {
          ingredientId: data.ingredientId,
          unit: data.unit,
        },
      },
      create: {
        ingredientId: data.ingredientId,
        unit: data.unit,
        factor: data.factor,
      },
      update: { factor: data.factor },
    });

    revalidatePath(
      `/store/[workspaceSlug]/ingredients/[ingredientSlug]`,
      "page",
    );
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* updateIngredientConversion — alias                                  */
/* ------------------------------------------------------------------ */

export async function updateIngredientConversion(
  input: unknown,
): Promise<ActionResult> {
  return createIngredientConversion(input);
}

/* ------------------------------------------------------------------ */
/* deleteIngredientConversion                                          */
/* ------------------------------------------------------------------ */

export async function deleteIngredientConversion(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = z
      .object({
        ingredientId: z.string().cuid(),
        unit: z.string(),
      })
      .parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.ingredient.findUnique({
      where: { id: data.ingredientId },
      select: { workspaceId: true },
    });
    if (!existing) {
      return { ok: false, error: "Ingrédient introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(existing.workspaceId, session.user.id);

    await prisma.ingredientUnit.delete({
      where: {
        ingredientId_unit: {
          ingredientId: data.ingredientId,
          unit: data.unit as "G",
        },
      },
    });

    revalidatePath(
      `/store/[workspaceSlug]/ingredients/[ingredientSlug]`,
      "page",
    );
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* updateIngredientCategories                                          */
/* ------------------------------------------------------------------ */

export async function updateIngredientCategories(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = z
      .object({
        ingredientId: z.string().cuid(),
        categoryIds: z.array(z.string().cuid()),
      })
      .parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.ingredient.findUnique({
      where: { id: data.ingredientId },
      select: { workspaceId: true },
    });
    if (!existing) {
      return { ok: false, error: "Ingrédient introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(existing.workspaceId, session.user.id);

    await prisma.$transaction(async (tx) => {
      await tx.ingredientCategoryLink.deleteMany({
        where: { ingredientId: data.ingredientId },
      });
      for (const categoryId of data.categoryIds) {
        await tx.ingredientCategoryLink.create({
          data: { ingredientId: data.ingredientId, categoryId },
        });
      }
    });

    revalidatePath(
      `/store/[workspaceSlug]/ingredients/[ingredientSlug]`,
      "page",
    );
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* updateIngredientAllergens                                           */
/* ------------------------------------------------------------------ */

export async function updateIngredientAllergens(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = z
      .object({
        ingredientId: z.string().cuid(),
        allergenIds: z.array(z.string().cuid()),
      })
      .parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.ingredient.findUnique({
      where: { id: data.ingredientId },
      select: { workspaceId: true },
    });
    if (!existing) {
      return { ok: false, error: "Ingrédient introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(existing.workspaceId, session.user.id);

    await prisma.$transaction(async (tx) => {
      await tx.ingredientAllergen.deleteMany({
        where: { ingredientId: data.ingredientId },
      });
      for (const allergenId of data.allergenIds) {
        await tx.ingredientAllergen.create({
          data: { ingredientId: data.ingredientId, allergenId },
        });
      }
    });

    revalidatePath(
      `/store/[workspaceSlug]/ingredients/[ingredientSlug]`,
      "page",
    );
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* importIngredients (CSV)                                             */
/* ------------------------------------------------------------------ */

export async function importIngredients(input: unknown): Promise<
  ActionResult<{
    created: number;
    failed: Array<{ row: number; error: string }>;
  }>
> {
  try {
    const data = z
      .object({
        workspaceId: z.string().cuid(),
        rows: z
          .array(
            z.object({
              name: z.string().min(1),
              defaultUnit: z.string(),
              unitPrice: z.number().nonnegative().optional(),
              description: z.string().optional(),
            }),
          )
          .min(1)
          .max(1000),
      })
      .parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    await assertMembershipActive(data.workspaceId, session.user.id);

    let created = 0;
    const failed: Array<{ row: number; error: string }> = [];

    for (let i = 0; i < data.rows.length; i++) {
      const row = data.rows[i];
      try {
        const slug = await generateIngredientSlug(row.name, data.workspaceId);
        await prisma.ingredient.create({
          data: {
            workspaceId: data.workspaceId,
            name: row.name,
            slug,
            description: row.description,
            defaultUnit: row.defaultUnit as "G",
            unitPrice: row.unitPrice ?? 0,
            isActive: true,
          },
        });
        created += 1;
      } catch (error) {
        failed.push({
          row: i + 1,
          error: error instanceof Error ? error.message : "Erreur",
        });
      }
    }

    revalidatePath("/store/[workspaceSlug]/ingredients", "page");
    return { ok: true, data: { created, failed } };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* exportIngredientsJson                                               */
/* ------------------------------------------------------------------ */

export async function exportIngredientsJson(input: unknown): Promise<
  ActionResult<{
    json: string;
    fileName: string;
    count: number;
  }>
> {
  try {
    const data = ingredientExportJsonSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    await assertMembershipActive(data.workspaceId, session.user.id);

    const ingredients = await prisma.ingredient.findMany({
      where: { workspaceId: data.workspaceId, deletedAt: null },
      select: {
        name: true,
        slug: true,
        description: true,
        defaultUnit: true,
        unitPrice: true,
        purchaseUnit: true,
        purchaseQuantity: true,
        purchasePrice: true,
        isActive: true,
        conversions: { select: { unit: true, factor: true } },
        allergens: { select: { allergen: { select: { name: true } } } },
        categories: { select: { category: { select: { name: true } } } },
      },
      orderBy: { name: "asc" },
    });

    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      ingredients: ingredients.map((i) => ({
        name: i.name,
        slug: i.slug,
        description: i.description,
        defaultUnit: i.defaultUnit,
        unitPrice: Number(i.unitPrice),
        purchaseUnit: i.purchaseUnit,
        purchaseQuantity: i.purchaseQuantity
          ? Number(i.purchaseQuantity)
          : null,
        purchasePrice: i.purchasePrice ? Number(i.purchasePrice) : null,
        isActive: i.isActive,
        conversions: i.conversions.map((c) => ({
          unit: c.unit,
          factor: Number(c.factor),
        })),
        allergens: i.allergens.map((a) => a.allergen.name),
        categories: i.categories.map((c) => c.category.name),
      })),
    };

    const fileName = `ingredients-${new Date().toISOString().slice(0, 10)}.json`;
    return {
      ok: true,
      data: {
        json: JSON.stringify(payload, null, 2),
        fileName,
        count: ingredients.length,
      },
    };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* importIngredientsJson                                               */
/* ------------------------------------------------------------------ */

export async function importIngredientsJson(input: unknown): Promise<
  ActionResult<{
    created: number;
    failed: Array<{ row: number; error: string }>;
  }>
> {
  try {
    const data = ingredientImportJsonSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    await assertMembershipActive(data.workspaceId, session.user.id);

    let created = 0;
    const failed: Array<{ row: number; error: string }> = [];

    for (let i = 0; i < data.ingredients.length; i++) {
      const row = data.ingredients[i];
      try {
        const slug = await generateIngredientSlug(row.name, data.workspaceId);
        await prisma.ingredient.create({
          data: {
            workspaceId: data.workspaceId,
            name: row.name,
            slug,
            description: row.description,
            defaultUnit: row.defaultUnit,
            unitPrice: row.unitPrice ?? 0,
            purchaseUnit: row.purchaseUnit,
            purchaseQuantity: row.purchaseQuantity ?? null,
            purchasePrice: row.purchasePrice ?? null,
            isActive: row.isActive ?? true,
          },
        });
        created += 1;
      } catch (error) {
        failed.push({
          row: i + 1,
          error: error instanceof Error ? error.message : "Erreur",
        });
      }
    }

    revalidatePath("/store/[workspaceSlug]/ingredients", "page");
    return { ok: true, data: { created, failed } };
  } catch (error) {
    return handleError(error);
  }
}