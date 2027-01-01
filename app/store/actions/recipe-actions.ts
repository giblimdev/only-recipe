/*
path :           app/store/actions/recipe-actions.ts
tag :            ["store", "recipe", "action", "server-action"]
projectId :      <MiamMiamListo>
type :           action
generic :        false

role :           Toutes les Server Actions du domaine recette.
                 Chaque action : parse Zod → session → garde tenant →
                 service → revalidatePath. Retourne un ActionResult
                 discriminé (jamais de throw).
                 [FIX] imports UnauthorizedError / BrandNotFoundError /
                 RecipeNotFoundError / UnitConversionError /
                 RecipeCycleError / ActionResult / handleError depuis
                 errors.ts (les barrel recipes/index.ts ne ré-exporte
                 pas errors).
                 [FIX] upsertRecipeStep revalidatePath sur recipeSlug.
                 [FIX] archiveRecipe ajoute deletedAt.
                 [FIX] ajout reorderRecipeComponents.
                 [FIX] suppression du doublon upsertRecipeComponent :
                 on conserve la version qui résout parent.workspaceId
                 avant assertNoRecipeCycle.

flow :           withAuth(session) → parse(input) → guards
                 (assertBrandInWorkspace, assertMemberCanAccess*) →
                 service (prisma + helpers) → revalidatePath →
                 return { ok, data? } | { ok:false, error, code? }.

ecosystem :      Recipe = [
                   "@/app/store/[workspaceSlug]/recipes/[recipeSlug]/loading.tsx",
                   "@/app/store/[workspaceSlug]/recipes/[recipeSlug]/not-found.tsx",
                   "@/app/store/[workspaceSlug]/recipes/[recipeSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/recipes/loading.tsx",
                   "@/app/store/[workspaceSlug]/recipes/page.tsx",
                   "@/app/store/actions/recipe-actions.ts",
                   "@/app/store/actions/stock-actions.ts",
                   "@/components/store/recipes/CostStaleBadge.tsx",
                   "@/components/store/recipes/RecipeAllergens.tsx",
                   "@/components/store/recipes/RecipeArchiveDialog.tsx",
                   "@/components/store/recipes/RecipeComponentsEditor.tsx",
                   "@/components/store/recipes/RecipeCostBreakdown.tsx",
                   "@/components/store/recipes/RecipeCostTab.tsx",
                   "@/components/store/recipes/RecipeDetailsForm.tsx",
                   "@/components/store/recipes/RecipeDialog.tsx",
                   "@/components/store/recipes/RecipeDuplicateDialog.tsx",
                   "@/components/store/recipes/RecipeFilters.tsx",
                   "@/components/store/recipes/RecipeGalleryTab.tsx",
                   "@/components/store/recipes/RecipeGrid.tsx",
                   "@/components/store/recipes/RecipeHeader.tsx",
                   "@/components/store/recipes/RecipeIngredientPicker.tsx",
                   "@/components/store/recipes/RecipeIngredientsEditor.tsx",
                   "@/components/store/recipes/RecipeOverviewTab.tsx",
                   "@/components/store/recipes/RecipePrintView.tsx",
                   "@/components/store/recipes/RecipeProductionTab.tsx",
                   "@/components/store/recipes/RecipePublicationChecklist.tsx",
                   "@/components/store/recipes/RecipePublicationTab.tsx",
                   "@/components/store/recipes/RecipeStatusBadge.tsx",
                   "@/components/store/recipes/RecipeStepsEditor.tsx",
                   "@/components/store/recipes/RecipeTable.tsx",
                   "@/components/store/recipes/RecipeTabs.tsx",
                   "@/components/store/recipes/RecipeToolbar.tsx",
                   "@/components/store/recipes/RecipeYieldFields.tsx",
                   "@/lib/server/store/recipes/allergens.ts",
                   "@/lib/server/store/recipes/conversion.ts",
                   "@/lib/server/store/recipes/cost.ts",
                   "@/lib/server/store/recipes/cycles.ts",
                   "@/lib/server/store/recipes/guards.ts",
                   "@/lib/server/store/recipes/index.ts",
                   "@/lib/server/store/recipes/production.ts",
                   "@/lib/server/store/recipes/queries.ts",
                   "@/lib/server/store/recipes/slug.ts",
                   "@/lib/validations/store/recipe.ts",
                 ]

relatedFiles :   [
                   "@/lib/auth/session.ts",
                   "@/lib/validations/store/recipe.ts",
                   "@/lib/validations/store/ingredient.ts",
                   "@/lib/server/store/recipes/index.ts",
                   "@/lib/server/store/errors.ts",
                 ]

imports :        [
                   "next/cache",
                   "zod",
                   "@/lib/auth/session",
                   "@/lib/prisma",
                   "@/lib/validations/store/recipe",
                   "@/lib/validations/store/ingredient",
                   "@/lib/server/store/recipes",
                   "@/lib/server/store/errors",
                 ]

exports :        [
                   "createRecipe",
                   "updateRecipe",
                   "duplicateRecipe",
                   "archiveRecipe",
                   "publishRecipe",
                   "unpublishRecipe",
                   "upsertRecipeIngredient",
                   "removeRecipeIngredient",
                   "reorderRecipeIngredients",
                   "upsertRecipeComponent",
                   "removeRecipeComponent",
                   "reorderRecipeComponents",
                   "upsertRecipeStep",
                   "removeRecipeStep",
                   "reorderRecipeSteps",
                   "recalculateRecipeCost",
                   "linkRecipeOutput",
                   "unlinkRecipeOutput",
                   "attachRecipeGallery",
                   "detachRecipeGallery",
                   "reorderRecipeGalleryItems",
                 ]

useBy :          [
                   "@/components/store/recipes/RecipeDialog.tsx",
                   "@/components/store/recipes/RecipeHeader.tsx",
                   "@/components/store/recipes/RecipeDetailsForm.tsx",
                   "@/components/store/recipes/RecipeIngredientsEditor.tsx",
                   "@/components/store/recipes/RecipeComponentsEditor.tsx",
                   "@/components/store/recipes/RecipeStepsEditor.tsx",
                   "@/components/store/recipes/RecipeCostTab.tsx",
                   "@/components/store/recipes/RecipeGalleryTab.tsx",
                   "@/components/store/recipes/RecipePublicationTab.tsx",
                   "@/components/store/recipes/RecipeDuplicateDialog.tsx",
                   "@/components/store/recipes/RecipeArchiveDialog.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux gérer mes recettes"]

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
  recipeCreateSchema,
  recipeUpdateSchema,
  recipeIngredientUpsertSchema,
  recipeComponentUpsertSchema,
  recipeStepUpsertSchema,
  recipeReorderSchema,
  recipePublishSchema,
  recipeUnpublishSchema,
  recipeDuplicateSchema,
} from "@/lib/validations/store/recipe";

import {
  linkRecipeOutputSchema,
  unlinkRecipeOutputSchema,
} from "@/lib/validations/store/ingredient";

import {
  assertBrandInWorkspace,
  assertRecipeInWorkspace,
  assertMemberCanAccessBrand,
  assertMemberCanAccessRecipe,
  assertNoRecipeCycle,
  convertRecipeUnit,
  generateRecipeSlug,
  recalculateRecipeCost as recalculateRecipeCostService,
  type RecipeUnit,
  type AuthSession,
} from "@/lib/server/store/recipes";

import {
  ActionResult,
  UnauthorizedError,
  BrandNotFoundError,
  RecipeNotFoundError,
  UnitConversionError,
  RecipeCycleError,
  handleError,
} from "@/lib/server/store/errors";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

async function requireSession(): Promise<AuthSession> {
  const session = await getSession();
  if (!session?.user?.id) {
    throw new UnauthorizedError("Non authentifié");
  }
  return {
    user: {
      id: session.user.id,
      email: session.user.email ?? undefined,
      name: session.user.name ?? null,
    },
  };
}

/* ------------------------------------------------------------------ */
/* createRecipe                                                        */
/* ------------------------------------------------------------------ */

export async function createRecipe(
  input: unknown,
): Promise<ActionResult<{ id: string; recipeSlug: string }>> {
  try {
    const data = recipeCreateSchema.parse(input);
    const session = await requireSession();

    await assertBrandInWorkspace(data.workspaceId, data.brandId);
    await assertMemberCanAccessBrand(
      session,
      data.workspaceId,
      data.brandId,
      "write",
    );

    if ((data.yieldQuantity !== undefined) !== (data.yieldUnit !== undefined)) {
      return {
        ok: false,
        error: "yieldQuantity et yieldUnit doivent être fournis ensemble",
        code: "VALIDATION",
      };
    }

    const recipeSlug = await generateRecipeSlug(data.workspaceId, data.title);

    const recipe = await prisma.recipe.create({
      data: {
        workspaceId: data.workspaceId,
        brandId: data.brandId,
        authorId: session.user.id,
        title: data.title,
        recipeSlug,
        description: data.description,
        imageUrl: data.imageUrl,
        category: data.category,
        cuisine: data.cuisine,
        language: data.language,
        tags: data.tags,
        difficulty: data.difficulty,
        status: "DRAFT",
        servings: data.servings,
        yieldQuantity: data.yieldQuantity,
        yieldUnit: data.yieldUnit,
        prepMinutes: data.prepMinutes,
        cookMinutes: data.cookMinutes,
      },
      select: { id: true, recipeSlug: true },
    });

    revalidatePath("/store/[workspaceSlug]/recipes", "page");
    return { ok: true, data: recipe };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* updateRecipe                                                        */
/* ------------------------------------------------------------------ */

export async function updateRecipe(
  input: unknown,
): Promise<ActionResult<{ id: string; recipeSlug: string }>> {
  try {
    const data = recipeUpdateSchema.parse(input);
    const session = await requireSession();

    await assertMemberCanAccessRecipe(session, data.recipeId, "write");

    const current = await prisma.recipe.findUnique({
      where: { id: data.recipeId },
      select: { recipeSlug: true },
    });
    if (!current) {
      throw new RecipeNotFoundError(data.recipeId, "<unknown>");
    }

    const updated = await prisma.recipe.update({
      where: { id: data.recipeId },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.description !== undefined
          ? { description: data.description }
          : {}),
        ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
        ...(data.category !== undefined ? { category: data.category } : {}),
        ...(data.cuisine !== undefined ? { cuisine: data.cuisine } : {}),
        ...(data.language !== undefined ? { language: data.language } : {}),
        ...(data.tags !== undefined ? { tags: data.tags } : {}),
        ...(data.difficulty !== undefined
          ? { difficulty: data.difficulty }
          : {}),
        ...(data.servings !== undefined ? { servings: data.servings } : {}),
        ...(data.yieldQuantity !== undefined
          ? { yieldQuantity: data.yieldQuantity }
          : {}),
        ...(data.yieldUnit !== undefined ? { yieldUnit: data.yieldUnit } : {}),
        ...(data.prepMinutes !== undefined
          ? { prepMinutes: data.prepMinutes }
          : {}),
        ...(data.cookMinutes !== undefined
          ? { cookMinutes: data.cookMinutes }
          : {}),
        updatedById: session.user.id,
        costStale: true,
      },
      select: { id: true, recipeSlug: true },
    });

    revalidatePath("/store/[workspaceSlug]/recipes", "page");
    revalidatePath(
      `/store/[workspaceSlug]/recipes/${updated.recipeSlug}`,
      "page",
    );
    return { ok: true, data: updated };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* duplicateRecipe                                                     */
/* ------------------------------------------------------------------ */

export async function duplicateRecipe(
  input: unknown,
): Promise<ActionResult<{ id: string; recipeSlug: string }>> {
  try {
    const data = recipeDuplicateSchema.parse(input);
    const session = await requireSession();

    await assertMemberCanAccessRecipe(session, data.recipeId, "write");

    const original = await prisma.recipe.findUnique({
      where: { id: data.recipeId },
      include: {
        ingredients: true,
        childComponents: true,
        steps: true,
      },
    });
    if (!original) {
      throw new RecipeNotFoundError(data.recipeId, "<unknown>");
    }
    if (original.deletedAt) {
      return { ok: false, error: "Recette archivée", code: "ARCHIVED" };
    }

    const newTitle = data.newTitle ?? `${original.title} (copie)`;
    const newSlug = await generateRecipeSlug(original.workspaceId, newTitle);

    const duplicated = await prisma.$transaction(async (tx) => {
      const created = await tx.recipe.create({
        data: {
          workspaceId: original.workspaceId,
          brandId: original.brandId,
          authorId: session.user.id,
          title: newTitle,
          recipeSlug: newSlug,
          description: original.description,
          imageUrl: original.imageUrl,
          category: original.category,
          cuisine: original.cuisine,
          language: original.language,
          tags: original.tags,
          difficulty: original.difficulty,
          status: "DRAFT",
          servings: original.servings,
          yieldQuantity: original.yieldQuantity,
          yieldUnit: original.yieldUnit,
          prepMinutes: original.prepMinutes,
          cookMinutes: original.cookMinutes,
        },
      });

      for (const ing of original.ingredients) {
        await tx.recipeIngredientLink.create({
          data: {
            recipeId: created.id,
            ingredientId: ing.ingredientId,
            name: ing.name,
            description: ing.description,
            quantity: ing.quantity,
            unit: ing.unit,
            wastePercent: ing.wastePercent,
            displayOrder: ing.displayOrder,
          },
        });
      }

      for (const comp of original.childComponents) {
        await tx.recipeComponent.create({
          data: {
            parentRecipeId: created.id,
            childRecipeId: comp.childRecipeId,
            quantity: comp.quantity,
            unit: comp.unit,
            notes: comp.notes,
            displayOrder: comp.displayOrder,
          },
        });
      }

      for (const step of original.steps) {
        await tx.recipeStep.create({
          data: {
            recipeId: created.id,
            displayOrder: step.displayOrder,
            title: step.title,
            instruction: step.instruction,
            durationMin: step.durationMin,
            temperatureC: step.temperatureC,
            imageUrl: step.imageUrl,
          },
        });
      }

      return created;
    });

    revalidatePath("/store/[workspaceSlug]/recipes", "page");
    return {
      ok: true,
      data: { id: duplicated.id, recipeSlug: duplicated.recipeSlug },
    };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* archiveRecipe                                                       */
/* ------------------------------------------------------------------ */

export async function archiveRecipe(input: unknown): Promise<ActionResult> {
  try {
    const data = z.object({ recipeId: z.string().cuid() }).parse(input);
    const session = await requireSession();

    await assertMemberCanAccessRecipe(session, data.recipeId, "write");

    await prisma.recipe.update({
      where: { id: data.recipeId },
      data: {
        status: "ARCHIVED",
        deletedAt: new Date(),
        updatedById: session.user.id,
      },
    });

    revalidatePath("/store/[workspaceSlug]/recipes", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* publishRecipe                                                       */
/* ------------------------------------------------------------------ */

export async function publishRecipe(input: unknown): Promise<ActionResult> {
  try {
    const data = recipePublishSchema.parse(input);
    const session = await requireSession();

    await assertMemberCanAccessRecipe(session, data.recipeId, "write");

    const recipe = await prisma.recipe.findUnique({
      where: { id: data.recipeId },
      include: {
        ingredients: { select: { ingredientId: true } },
        childComponents: { select: { id: true } },
        output: { select: { id: true } },
      },
    });
    if (!recipe) {
      throw new RecipeNotFoundError(data.recipeId, "<unknown>");
    }

    if (recipe.ingredients.some((i) => i.ingredientId === null)) {
      return {
        ok: false,
        error: "Lignes orphelines à relier avant publication",
        code: "ORPHAN_LINES",
      };
    }
    if (
      recipe.ingredients.length === 0 &&
      recipe.childComponents.length === 0
    ) {
      return {
        ok: false,
        error: "Au moins un ingrédient ou composant requis",
        code: "EMPTY_RECIPE",
      };
    }
    if (
      recipe.output &&
      (recipe.yieldQuantity === null || recipe.yieldUnit === null)
    ) {
      return {
        ok: false,
        error: "Rendement requis pour une préparation stockée",
        code: "MISSING_YIELD",
      };
    }

    await recalculateRecipeCostService(data.recipeId);

    await prisma.recipe.update({
      where: { id: data.recipeId },
      data: {
        status: "PUBLISHED",
        updatedById: session.user.id,
      },
    });

    revalidatePath("/store/[workspaceSlug]/recipes", "page");
    revalidatePath(
      `/store/[workspaceSlug]/recipes/${recipe.recipeSlug}`,
      "page",
    );
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* unpublishRecipe                                                     */
/* ------------------------------------------------------------------ */

export async function unpublishRecipe(input: unknown): Promise<ActionResult> {
  try {
    const data = recipeUnpublishSchema.parse(input);
    const session = await requireSession();

    await assertMemberCanAccessRecipe(session, data.recipeId, "write");

    const recipe = await prisma.recipe.update({
      where: { id: data.recipeId },
      data: { status: "DRAFT", updatedById: session.user.id },
      select: { recipeSlug: true },
    });

    revalidatePath("/store/[workspaceSlug]/recipes", "page");
    revalidatePath(
      `/store/[workspaceSlug]/recipes/${recipe.recipeSlug}`,
      "page",
    );
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* upsertRecipeIngredient                                              */
/* ------------------------------------------------------------------ */

export async function upsertRecipeIngredient(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    const data = recipeIngredientUpsertSchema.parse(input);
    const session = await requireSession();

    await assertMemberCanAccessRecipe(session, data.recipeId, "write");

    const recipe = await prisma.recipe.findUnique({
      where: { id: data.recipeId },
      select: { recipeSlug: true },
    });
    if (!recipe) {
      throw new RecipeNotFoundError(data.recipeId, "<unknown>");
    }

    const line = data.id
      ? await prisma.recipeIngredientLink.update({
          where: { id: data.id },
          data: {
            ingredientId: data.ingredientId,
            name: data.name,
            description: data.description,
            quantity: data.quantity,
            unit: data.unit,
            wastePercent: data.wastePercent,
            displayOrder: data.displayOrder,
          },
          select: { id: true },
        })
      : await prisma.recipeIngredientLink.create({
          data: {
            recipeId: data.recipeId,
            ingredientId: data.ingredientId,
            name: data.name,
            description: data.description,
            quantity: data.quantity,
            unit: data.unit,
            wastePercent: data.wastePercent,
            displayOrder: data.displayOrder ?? 0,
          },
          select: { id: true },
        });

    await prisma.recipe.update({
      where: { id: data.recipeId },
      data: { costStale: true, updatedById: session.user.id },
    });

    revalidatePath(
      `/store/[workspaceSlug]/recipes/${recipe.recipeSlug}`,
      "page",
    );
    return { ok: true, data: line };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* removeRecipeIngredient                                              */
/* ------------------------------------------------------------------ */

export async function removeRecipeIngredient(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = z
      .object({
        id: z.string().cuid(),
        recipeId: z.string().cuid(),
      })
      .parse(input);
    const session = await requireSession();

    await assertMemberCanAccessRecipe(session, data.recipeId, "write");

    await prisma.recipeIngredientLink.delete({ where: { id: data.id } });
    await prisma.recipe.update({
      where: { id: data.recipeId },
      data: { costStale: true, updatedById: session.user.id },
    });

    revalidatePath("/store/[workspaceSlug]/recipes", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* reorderRecipeIngredients                                            */
/* ------------------------------------------------------------------ */

export async function reorderRecipeIngredients(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = recipeReorderSchema.parse(input);
    if (data.type !== "ingredients") {
      return {
        ok: false,
        error: "Type doit être 'ingredients'",
        code: "VALIDATION",
      };
    }
    const session = await requireSession();

    await assertMemberCanAccessRecipe(session, data.recipeId, "write");

    const valid = await prisma.recipeIngredientLink.findMany({
      where: { id: { in: data.orderedIds }, recipeId: data.recipeId },
      select: { id: true },
    });
    if (valid.length !== data.orderedIds.length) {
      return {
        ok: false,
        error: "Certains IDs n'appartiennent pas à la recette",
        code: "VALIDATION",
      };
    }

    await prisma.$transaction(
      data.orderedIds.map((id, index) =>
        prisma.recipeIngredientLink.update({
          where: { id },
          data: { displayOrder: index },
        }),
      ),
    );

    revalidatePath("/store/[workspaceSlug]/recipes", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* upsertRecipeComponent                                               */
/* ------------------------------------------------------------------ */

export async function upsertRecipeComponent(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    const data = recipeComponentUpsertSchema.parse(input);
    const session = await requireSession();

    await assertMemberCanAccessRecipe(session, data.parentRecipeId, "write");
    await assertRecipeInWorkspace(data.childRecipeId, "<unknown>");

    const parent = await prisma.recipe.findUnique({
      where: { id: data.parentRecipeId },
      select: { workspaceId: true },
    });
    if (!parent) {
      throw new RecipeNotFoundError(data.parentRecipeId, "<unknown>");
    }

    await assertNoRecipeCycle(
      parent.workspaceId,
      data.parentRecipeId,
      data.childRecipeId,
    );

    const child = await prisma.recipe.findUnique({
      where: { id: data.childRecipeId },
      select: {
        workspaceId: true,
        yieldUnit: true,
        yieldQuantity: true,
      },
    });
    if (!child || child.workspaceId === undefined) {
      throw new RecipeNotFoundError(data.childRecipeId, "<unknown>");
    }
    if (child.yieldUnit !== null) {
      try {
        await convertRecipeUnit(
          1,
          data.unit as RecipeUnit,
          child.yieldUnit as RecipeUnit,
        );
      } catch (error) {
        if (error instanceof UnitConversionError) {
          return {
            ok: false,
            error: `Unité incompatible avec le rendement de la sous-recette (${child.yieldUnit})`,
            code: "UNIT_CONVERSION",
          };
        }
        throw error;
      }
    }

    const component = data.id
      ? await prisma.recipeComponent.update({
          where: { id: data.id },
          data: {
            quantity: data.quantity,
            unit: data.unit,
            displayOrder: data.displayOrder,
            notes: data.notes,
          },
          select: { id: true },
        })
      : await prisma.recipeComponent.create({
          data: {
            parentRecipeId: data.parentRecipeId,
            childRecipeId: data.childRecipeId,
            quantity: data.quantity,
            unit: data.unit,
            displayOrder: data.displayOrder ?? 0,
            notes: data.notes,
          },
          select: { id: true },
        });

    await prisma.recipe.update({
      where: { id: data.parentRecipeId },
      data: { costStale: true, updatedById: session.user.id },
    });

    revalidatePath("/store/[workspaceSlug]/recipes", "page");
    return { ok: true, data: component };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* removeRecipeComponent                                               */
/* ------------------------------------------------------------------ */

export async function removeRecipeComponent(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = z
      .object({
        id: z.string().cuid(),
        parentRecipeId: z.string().cuid(),
      })
      .parse(input);
    const session = await requireSession();

    await assertMemberCanAccessRecipe(session, data.parentRecipeId, "write");

    await prisma.recipeComponent.delete({ where: { id: data.id } });
    await prisma.recipe.update({
      where: { id: data.parentRecipeId },
      data: { costStale: true, updatedById: session.user.id },
    });

    revalidatePath("/store/[workspaceSlug]/recipes", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* reorderRecipeComponents                                             */
/* ------------------------------------------------------------------ */

export async function reorderRecipeComponents(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = recipeReorderSchema.parse(input);
    if (data.type !== "components") {
      return {
        ok: false,
        error: "Type doit être 'components'",
        code: "VALIDATION",
      };
    }
    const session = await requireSession();

    await assertMemberCanAccessRecipe(session, data.recipeId, "write");

    const valid = await prisma.recipeComponent.findMany({
      where: {
        id: { in: data.orderedIds },
        parentRecipeId: data.recipeId,
      },
      select: { id: true },
    });
    if (valid.length !== data.orderedIds.length) {
      return {
        ok: false,
        error: "Certains IDs n'appartiennent pas à la recette",
        code: "VALIDATION",
      };
    }

    await prisma.$transaction(
      data.orderedIds.map((id, index) =>
        prisma.recipeComponent.update({
          where: { id },
          data: { displayOrder: index },
        }),
      ),
    );

    revalidatePath("/store/[workspaceSlug]/recipes", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* upsertRecipeStep                                                    */
/* ------------------------------------------------------------------ */

export async function upsertRecipeStep(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    const data = recipeStepUpsertSchema.parse(input);
    const session = await requireSession();

    await assertMemberCanAccessRecipe(session, data.recipeId, "write");

    const recipe = await prisma.recipe.findUnique({
      where: { id: data.recipeId },
      select: { recipeSlug: true },
    });
    if (!recipe) {
      throw new RecipeNotFoundError(data.recipeId, "<unknown>");
    }

    const step = data.id
      ? await prisma.recipeStep.update({
          where: { id: data.id },
          data: {
            displayOrder: data.displayOrder,
            title: data.title,
            instruction: data.instruction,
            durationMin: data.durationMin,
            temperatureC: data.temperatureC,
            imageUrl: data.imageUrl,
          },
          select: { id: true },
        })
      : await prisma.recipeStep.create({
          data: {
            recipeId: data.recipeId,
            displayOrder: data.displayOrder ?? 0,
            title: data.title,
            instruction: data.instruction,
            durationMin: data.durationMin,
            temperatureC: data.temperatureC,
            imageUrl: data.imageUrl,
          },
          select: { id: true },
        });

    revalidatePath(
      `/store/[workspaceSlug]/recipes/${recipe.recipeSlug}`,
      "page",
    );
    return { ok: true, data: step };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* removeRecipeStep                                                    */
/* ------------------------------------------------------------------ */

export async function removeRecipeStep(input: unknown): Promise<ActionResult> {
  try {
    const data = z
      .object({
        id: z.string().cuid(),
        recipeId: z.string().cuid(),
      })
      .parse(input);
    const session = await requireSession();

    await assertMemberCanAccessRecipe(session, data.recipeId, "write");

    await prisma.recipeStep.delete({ where: { id: data.id } });

    revalidatePath("/store/[workspaceSlug]/recipes", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* reorderRecipeSteps                                                  */
/* ------------------------------------------------------------------ */

export async function reorderRecipeSteps(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = recipeReorderSchema.parse(input);
    if (data.type !== "steps") {
      return {
        ok: false,
        error: "Type doit être 'steps'",
        code: "VALIDATION",
      };
    }
    const session = await requireSession();

    await assertMemberCanAccessRecipe(session, data.recipeId, "write");

    const valid = await prisma.recipeStep.findMany({
      where: { id: { in: data.orderedIds }, recipeId: data.recipeId },
      select: { id: true },
    });
    if (valid.length !== data.orderedIds.length) {
      return {
        ok: false,
        error: "Certains IDs n'appartiennent pas à la recette",
        code: "VALIDATION",
      };
    }

    await prisma.$transaction(
      data.orderedIds.map((id, index) =>
        prisma.recipeStep.update({
          where: { id },
          data: { displayOrder: index },
        }),
      ),
    );

    revalidatePath("/store/[workspaceSlug]/recipes", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* recalculateRecipeCost                                               */
/* ------------------------------------------------------------------ */

export async function recalculateRecipeCost(input: unknown): Promise<
  ActionResult<{
    totalCost: number;
    missingCount: number;
  }>
> {
  try {
    const data = z.object({ recipeId: z.string().cuid() }).parse(input);
    const session = await requireSession();

    await assertMemberCanAccessRecipe(session, data.recipeId, "write");

    const breakdown = await recalculateRecipeCostService(data.recipeId);
    if (!breakdown) {
      throw new RecipeNotFoundError(data.recipeId, "<unknown>");
    }

    revalidatePath("/store/[workspaceSlug]/recipes", "page");
    return {
      ok: true,
      data: {
        totalCost: breakdown.totalCost,
        missingCount: breakdown.missingCount,
      },
    };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* linkRecipeOutput                                                    */
/* ------------------------------------------------------------------ */

export async function linkRecipeOutput(input: unknown): Promise<ActionResult> {
  try {
    const data = linkRecipeOutputSchema.parse(input);
    const session = await requireSession();

    await assertRecipeInWorkspace(data.recipeId, data.workspaceId);

    const ingredient = await prisma.ingredient.findUnique({
      where: { id: data.ingredientId },
      select: { id: true, workspaceId: true, defaultUnit: true },
    });
    if (!ingredient || ingredient.workspaceId !== data.workspaceId) {
      throw new BrandNotFoundError(data.ingredientId, data.workspaceId);
    }

    const recipe = await prisma.recipe.findUnique({
      where: { id: data.recipeId },
      select: { yieldUnit: true, yieldQuantity: true, brandId: true },
    });
    if (!recipe) {
      throw new RecipeNotFoundError(data.recipeId, data.workspaceId);
    }

    await assertMemberCanAccessBrand(
      session,
      data.workspaceId,
      recipe.brandId,
      "write",
    );

    if (recipe.yieldUnit === null || recipe.yieldQuantity === null) {
      return {
        ok: false,
        error: "La recette n'a pas de rendement (yieldQuantity/yieldUnit)",
        code: "MISSING_YIELD",
      };
    }

    try {
      await convertRecipeUnit(
        1,
        recipe.yieldUnit as RecipeUnit,
        ingredient.defaultUnit as RecipeUnit,
        ingredient.id,
      );
    } catch (error) {
      if (error instanceof UnitConversionError) {
        return {
          ok: false,
          error: `Unités incompatibles : yieldUnit=${recipe.yieldUnit}, defaultUnit=${ingredient.defaultUnit}`,
          code: "UNIT_CONVERSION",
        };
      }
      throw error;
    }

    await prisma.ingredient.update({
      where: { id: data.ingredientId },
      data: { sourceRecipeId: data.recipeId },
    });

    revalidatePath("/store/[workspaceSlug]/ingredients", "page");
    revalidatePath("/store/[workspaceSlug]/recipes", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* unlinkRecipeOutput                                                  */
/* ------------------------------------------------------------------ */

export async function unlinkRecipeOutput(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = unlinkRecipeOutputSchema.parse(input);
    const session = await requireSession();

    const ingredient = await prisma.ingredient.findUnique({
      where: { id: data.ingredientId },
      select: { workspaceId: true, sourceRecipeId: true },
    });
    if (!ingredient) {
      throw new BrandNotFoundError(data.ingredientId, "<unknown>");
    }

    await prisma.ingredient.update({
      where: { id: data.ingredientId },
      data: { sourceRecipeId: null },
    });

    revalidatePath("/store/[workspaceSlug]/ingredients", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* attachRecipeGallery                                                 */
/* ------------------------------------------------------------------ */

export async function attachRecipeGallery(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = z
      .object({
        recipeId: z.string().cuid(),
        galleryId: z.string().cuid(),
      })
      .parse(input);
    const session = await requireSession();

    await assertMemberCanAccessRecipe(session, data.recipeId, "write");

    await prisma.recipe.update({
      where: { id: data.recipeId },
      data: { galleries: { connect: { id: data.galleryId } } },
    });

    revalidatePath(`/store/[workspaceSlug]/recipes/[recipeSlug]`, "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* detachRecipeGallery                                                 */
/* ------------------------------------------------------------------ */

export async function detachRecipeGallery(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = z
      .object({
        recipeId: z.string().cuid(),
        galleryId: z.string().cuid(),
      })
      .parse(input);
    const session = await requireSession();

    await assertMemberCanAccessRecipe(session, data.recipeId, "write");

    await prisma.recipe.update({
      where: { id: data.recipeId },
      data: { galleries: { disconnect: { id: data.galleryId } } },
    });

    revalidatePath(`/store/[workspaceSlug]/recipes/[recipeSlug]`, "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* reorderRecipeGalleryItems                                           */
/* ------------------------------------------------------------------ */

export async function reorderRecipeGalleryItems(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = z
      .object({
        recipeId: z.string().cuid(),
        galleryId: z.string().cuid(),
        orderedItemIds: z.array(z.string().cuid()).min(1),
      })
      .parse(input);
    const session = await requireSession();

    await assertMemberCanAccessRecipe(session, data.recipeId, "write");

    await prisma.$transaction(
      data.orderedItemIds.map((id, index) =>
        prisma.galleryItem.update({
          where: { id },
          data: { order: index },
        }),
      ),
    );

    revalidatePath(`/store/[workspaceSlug]/recipes/[recipeSlug]`, "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}
