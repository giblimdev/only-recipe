/*
path :           app/store/actions/menu-actions.ts
tag :            ["store", "menu", "action", "server-action"]
projectId :      <MiamMiamListo>
type :           action
generic :        false

role :           Actions menu : createMenu, updateMenu, duplicateMenu,
                 archiveMenu, restoreMenu, reorderMenus,
                 upsertMenuSection (create/update), deleteMenuSection,
                 reorderMenuSections, upsertMenuItem (create/update),
                 archiveMenuItem, restoreMenuItem, reorderMenuItems (par
                 section), upsertSiteMenuItem, deleteSiteMenuItem.
                 Champ Prisma `menuSlug` @@unique([workspaceId, menuSlug]).
                 Vérifie : brandId même workspace (createMenu), recipeId
                 PUBLISHED + même workspace (upsertMenuItem), ids de
                 reorder appartiennent au menu/section.
                 [FIX] ajout restoreMenu, restoreMenuItem, reorderMenus,
                 deleteSiteMenuItem (vrais manques CRUD).
                 [FIX] retrait attachMenuItemModifierGroup /
                 detachMenuItemModifierGroup / reorderMenuItemModifierGroups
                 — doublons de modifier-actions.ts (attachModifierGroup /
                 detachModifierGroup) déjà consommés par
                 MenuItemModifierEditor.tsx.

flow :           parse → session → garde workspace → service → revalidate.
                 handleError + ActionResult importés de errors.ts.

ecosystem :      Menu = [
                   "@/app/store/[workspaceSlug]/menus/[menuSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/menus/page.tsx",
                   "@/app/store/actions/menu-actions.ts",
                   "@/components/store/menus/MenuArchiveDialog.tsx",
                   "@/components/store/menus/MenuCustomerPreview.tsx",
                   "@/components/store/menus/MenuDialog.tsx",
                   "@/components/store/menus/MenuDuplicateDialog.tsx",
                   "@/components/store/menus/MenuEditor.tsx",
                   "@/components/store/menus/MenuFilters.tsx",
                   "@/components/store/menus/MenuHeader.tsx",
                   "@/components/store/menus/MenuItemCard.tsx",
                   "@/components/store/menus/MenuItemDialog.tsx",
                   "@/components/store/menus/MenuItemMarginPreview.tsx",
                   "@/components/store/menus/MenuItemModifierEditor.tsx",
                   "@/components/store/menus/MenuItemPricingFields.tsx",
                   "@/components/store/menus/MenuItemRecipePicker.tsx",
                   "@/components/store/menus/MenuSectionDialog.tsx",
                   "@/components/store/menus/MenuSectionEditor.tsx",
                   "@/components/store/menus/MenuSiteAvailability.tsx",
                   "@/components/store/menus/MenuTable.tsx",
                   "@/components/store/menus/MenuTabs.tsx",
                   "@/lib/server/store/menus/queries.ts",
                   "@/lib/validations/store/menu.ts",
                 ]

relatedFiles :   [
                   "@/lib/server/store/menus/queries.ts",
                   "@/lib/server/store/errors.ts",
                   "@/lib/validations/store/menu.ts",
                 ]

imports :        [
                   "next/cache",
                   "zod",
                   "@/lib/auth/session",
                   "@/lib/prisma",
                   "@/lib/validations/store/menu",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/errors",
                 ]

exports :        [
                   "createMenu",
                   "updateMenu",
                   "duplicateMenu",
                   "archiveMenu",
                   "restoreMenu",
                   "reorderMenus",
                   "upsertMenuSection",
                   "deleteMenuSection",
                   "reorderMenuSections",
                   "upsertMenuItem",
                   "archiveMenuItem",
                   "restoreMenuItem",
                   "reorderMenuItems",
                   "upsertSiteMenuItem",
                   "deleteSiteMenuItem",
                 ]

useBy :          [
                   "@/components/store/menus/MenuDialog.tsx",
                   "@/components/store/menus/MenuEditor.tsx",
                   "@/components/store/menus/MenuItemDialog.tsx",
                   "@/components/store/menus/MenuDuplicateDialog.tsx",
                   "@/components/store/menus/MenuArchiveDialog.tsx",
                   "@/components/store/menus/MenuSectionDialog.tsx",
                   "@/components/store/menus/MenuSiteAvailability.tsx",
                   "@/components/store/menus/MenuTable.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux gérer mes menus"]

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
  menuCreateSchema,
  menuUpdateSchema,
  menuSectionCreateSchema,
  menuSectionUpdateSchema,
  menuItemCreateSchema,
  menuItemUpdateSchema,
  siteMenuItemUpsertSchema,
  siteMenuItemDeleteSchema,
  menuReorderSchema,
  menuReorderListSchema,
  menuDuplicateSchema,
} from "@/lib/validations/store/menu";

import { assertMembershipActive } from "@/lib/server/store/workspaces/guards";
import {
  ActionResult,
  UnauthorizedError,
  handleError,
} from "@/lib/server/store/errors";

/* ------------------------------------------------------------------ */
/* createMenu                                                          */
/* ------------------------------------------------------------------ */

export async function createMenu(
  input: unknown,
): Promise<ActionResult<{ id: string; menuSlug: string }>> {
  try {
    const data = menuCreateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    await assertMembershipActive(data.workspaceId, session.user.id);

    const brand = await prisma.brand.findUnique({
      where: { id: data.brandId },
      select: { workspaceId: true },
    });
    if (!brand || brand.workspaceId !== data.workspaceId) {
      return {
        ok: false,
        error: "Enseigne introuvable dans ce workspace",
        code: "BRAND_NOT_FOUND",
      };
    }

    const menu = await prisma.menu.create({
      data: {
        workspaceId: data.workspaceId,
        brandId: data.brandId,
        name: data.name,
        menuSlug: data.menuSlug,
        description: data.description ?? null,
        status: data.status,
        validFrom: data.validFrom ?? null,
        validUntil: data.validUntil ?? null,
        displayOrder: data.displayOrder ?? 0,
      },
      select: { id: true, menuSlug: true },
    });

    revalidatePath("/store/[workspaceSlug]/menus", "page");
    return { ok: true, data: menu };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* updateMenu                                                          */
/* ------------------------------------------------------------------ */

export async function updateMenu(input: unknown): Promise<ActionResult> {
  try {
    const data = menuUpdateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.menu.findUnique({
      where: { id: data.menuId },
      select: { workspaceId: true, menuSlug: true },
    });
    if (!existing) {
      return { ok: false, error: "Menu introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(existing.workspaceId, session.user.id);

    const updated = await prisma.menu.update({
      where: { id: data.menuId },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.menuSlug !== undefined ? { menuSlug: data.menuSlug } : {}),
        ...(data.description !== undefined
          ? { description: data.description }
          : {}),
        ...(data.status !== undefined ? { status: data.status } : {}),
        ...(data.validFrom !== undefined ? { validFrom: data.validFrom } : {}),
        ...(data.validUntil !== undefined
          ? { validUntil: data.validUntil }
          : {}),
        ...(data.displayOrder !== undefined
          ? { displayOrder: data.displayOrder }
          : {}),
      },
      select: { id: true, menuSlug: true },
    });

    revalidatePath("/store/[workspaceSlug]/menus", "page");
    revalidatePath(`/store/[workspaceSlug]/menus/${updated.menuSlug}`, "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* duplicateMenu — copie sections, items, modifierGroups, siteOverrides */
/* ------------------------------------------------------------------ */

export async function duplicateMenu(
  input: unknown,
): Promise<ActionResult<{ id: string; menuSlug: string }>> {
  try {
    const data = menuDuplicateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const original = await prisma.menu.findUnique({
      where: { id: data.menuId },
      include: {
        sections: {
          orderBy: { displayOrder: "asc" },
          include: {
            items: {
              orderBy: { displayOrder: "asc" },
              include: {
                modifierGroups: true,
                siteOverrides: true,
              },
            },
          },
        },
      },
    });
    if (!original) {
      return { ok: false, error: "Menu introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(original.workspaceId, session.user.id);

    const newName = data.newName ?? `${original.name} (copie)`;
    const newMenuSlug =
      data.newMenuSlug ?? `${original.menuSlug}-${Date.now().toString(36)}`;

    const created = await prisma.$transaction(async (tx) => {
      const menu = await tx.menu.create({
        data: {
          workspaceId: original.workspaceId,
          brandId: original.brandId,
          name: newName,
          menuSlug: newMenuSlug,
          description: original.description,
          status: "INACTIVE",
          validFrom: original.validFrom,
          validUntil: original.validUntil,
          displayOrder: original.displayOrder,
        },
      });

      for (const section of original.sections) {
        const createdSection = await tx.menuSection.create({
          data: {
            menuId: menu.id,
            name: section.name,
            description: section.description,
            displayOrder: section.displayOrder,
            isActive: section.isActive,
          },
        });

        for (const item of section.items) {
          const createdItem = await tx.menuItem.create({
            data: {
              sectionId: createdSection.id,
              recipeId: item.recipeId,
              name: item.name,
              description: item.description,
              imageUrl: item.imageUrl,
              sellingPrice: item.sellingPrice,
              taxRate: item.taxRate,
              recipeMultiplier: item.recipeMultiplier,
              displayOrder: item.displayOrder,
              status: item.status,
              isVegetarian: item.isVegetarian,
              isVegan: item.isVegan,
              isSpicy: item.isSpicy,
              isGlutenFree: item.isGlutenFree,
              isAlcoholic: item.isAlcoholic,
            },
          });

          if (item.modifierGroups.length > 0) {
            await tx.menuItemModifierGroup.createMany({
              data: item.modifierGroups.map((mg) => ({
                menuItemId: createdItem.id,
                groupId: mg.groupId,
                displayOrder: mg.displayOrder,
              })),
            });
          }

          if (item.siteOverrides.length > 0) {
            await tx.siteMenuItem.createMany({
              data: item.siteOverrides.map((so) => ({
                siteId: so.siteId,
                menuItemId: createdItem.id,
                isAvailable: so.isAvailable,
                priceOverride: so.priceOverride,
                unavailableUntil: so.unavailableUntil,
              })),
            });
          }
        }
      }

      return menu;
    });

    revalidatePath("/store/[workspaceSlug]/menus", "page");
    return { ok: true, data: { id: created.id, menuSlug: created.menuSlug } };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* archiveMenu                                                         */
/* ------------------------------------------------------------------ */

export async function archiveMenu(input: unknown): Promise<ActionResult> {
  try {
    const data = z.object({ menuId: z.string().cuid() }).parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.menu.findUnique({
      where: { id: data.menuId },
      select: { workspaceId: true },
    });
    if (!existing) {
      return { ok: false, error: "Menu introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(existing.workspaceId, session.user.id);

    await prisma.menu.update({
      where: { id: data.menuId },
      data: { status: "ARCHIVED", deletedAt: new Date() },
    });

    revalidatePath("/store/[workspaceSlug]/menus", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* restoreMenu                                                         */
/* ------------------------------------------------------------------ */

export async function restoreMenu(input: unknown): Promise<ActionResult> {
  try {
    const data = z.object({ menuId: z.string().cuid() }).parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.menu.findUnique({
      where: { id: data.menuId },
      select: { workspaceId: true, deletedAt: true },
    });
    if (!existing) {
      return { ok: false, error: "Menu introuvable", code: "NOT_FOUND" };
    }
    if (existing.deletedAt === null) {
      return {
        ok: false,
        error: "Ce menu n'est pas archivé",
        code: "NOT_ARCHIVED",
      };
    }

    await assertMembershipActive(existing.workspaceId, session.user.id);

    await prisma.menu.update({
      where: { id: data.menuId },
      data: { status: "INACTIVE", deletedAt: null },
    });

    revalidatePath("/store/[workspaceSlug]/menus", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* reorderMenus                                                        */
/* ------------------------------------------------------------------ */

export async function reorderMenus(input: unknown): Promise<ActionResult> {
  try {
    const data = menuReorderListSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    await assertMembershipActive(data.workspaceId, session.user.id);

    const owned = await prisma.menu.findMany({
      where: {
        id: { in: data.orderedIds },
        workspaceId: data.workspaceId,
      },
      select: { id: true },
    });
    if (owned.length !== data.orderedIds.length) {
      return {
        ok: false,
        error: "Menus invalides pour ce workspace",
        code: "VALIDATION",
      };
    }

    await prisma.$transaction(
      data.orderedIds.map((id, index) =>
        prisma.menu.update({
          where: { id },
          data: { displayOrder: index },
        }),
      ),
    );

    revalidatePath("/store/[workspaceSlug]/menus", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* upsertMenuSection — create (sans id) ou update (avec id)            */
/* ------------------------------------------------------------------ */

export async function upsertMenuSection(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    const isUpdate =
      typeof input === "object" && input !== null && "id" in input;

    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    if (isUpdate) {
      const data = menuSectionUpdateSchema.parse(input);

      const menu = await prisma.menu.findUnique({
        where: { id: data.menuId },
        select: { workspaceId: true, menuSlug: true },
      });
      if (!menu) {
        return { ok: false, error: "Menu introuvable", code: "NOT_FOUND" };
      }
      await assertMembershipActive(menu.workspaceId, session.user.id);

      const existing = await prisma.menuSection.findUnique({
        where: { id: data.id },
        select: { menuId: true },
      });
      if (!existing || existing.menuId !== data.menuId) {
        return { ok: false, error: "Section introuvable", code: "NOT_FOUND" };
      }

      const section = await prisma.menuSection.update({
        where: { id: data.id },
        data: {
          ...(data.name !== undefined ? { name: data.name } : {}),
          ...(data.description !== undefined
            ? { description: data.description }
            : {}),
          ...(data.displayOrder !== undefined
            ? { displayOrder: data.displayOrder }
            : {}),
          ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
        },
        select: { id: true },
      });

      revalidatePath(`/store/[workspaceSlug]/menus/${menu.menuSlug}`, "page");
      return { ok: true, data: section };
    }

    const data = menuSectionCreateSchema.parse(input);

    const menu = await prisma.menu.findUnique({
      where: { id: data.menuId },
      select: { workspaceId: true, menuSlug: true },
    });
    if (!menu) {
      return { ok: false, error: "Menu introuvable", code: "NOT_FOUND" };
    }
    await assertMembershipActive(menu.workspaceId, session.user.id);

    const section = await prisma.menuSection.create({
      data: {
        menuId: data.menuId,
        name: data.name,
        description: data.description ?? null,
        displayOrder: data.displayOrder ?? 0,
        isActive: data.isActive,
      },
      select: { id: true },
    });

    revalidatePath(`/store/[workspaceSlug]/menus/${menu.menuSlug}`, "page");
    return { ok: true, data: section };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* deleteMenuSection                                                   */
/* ------------------------------------------------------------------ */

export async function deleteMenuSection(input: unknown): Promise<ActionResult> {
  try {
    const data = z.object({ sectionId: z.string().cuid() }).parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const section = await prisma.menuSection.findUnique({
      where: { id: data.sectionId },
      select: {
        menu: { select: { workspaceId: true, menuSlug: true } },
      },
    });
    if (!section) {
      return { ok: false, error: "Section introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(section.menu.workspaceId, session.user.id);

    await prisma.menuSection.delete({ where: { id: data.sectionId } });

    revalidatePath(
      `/store/[workspaceSlug]/menus/${section.menu.menuSlug}`,
      "page",
    );
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* reorderMenuSections                                                 */
/* ------------------------------------------------------------------ */

export async function reorderMenuSections(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = menuReorderSchema.parse(input);
    if (data.type !== "sections") {
      return {
        ok: false,
        error: "Type doit être 'sections'",
        code: "VALIDATION",
      };
    }
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const menu = await prisma.menu.findUnique({
      where: { id: data.menuId },
      select: { workspaceId: true, menuSlug: true },
    });
    if (!menu) {
      return { ok: false, error: "Menu introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(menu.workspaceId, session.user.id);

    const owned = await prisma.menuSection.findMany({
      where: { id: { in: data.orderedIds }, menuId: data.menuId },
      select: { id: true },
    });
    if (owned.length !== data.orderedIds.length) {
      return {
        ok: false,
        error: "Sections invalides pour ce menu",
        code: "VALIDATION",
      };
    }

    await prisma.$transaction(
      data.orderedIds.map((id, index) =>
        prisma.menuSection.update({
          where: { id },
          data: { displayOrder: index },
        }),
      ),
    );

    revalidatePath(`/store/[workspaceSlug]/menus/${menu.menuSlug}`, "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* upsertMenuItem — create (sans id) ou update (avec id)               */
/* ------------------------------------------------------------------ */

export async function upsertMenuItem(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    const isUpdate =
      typeof input === "object" && input !== null && "id" in input;

    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    if (isUpdate) {
      const data = menuItemUpdateSchema.parse(input);

      const section = await prisma.menuSection.findUnique({
        where: { id: data.sectionId },
        select: {
          menu: { select: { workspaceId: true, menuSlug: true } },
        },
      });
      if (!section) {
        return { ok: false, error: "Section introuvable", code: "NOT_FOUND" };
      }
      await assertMembershipActive(section.menu.workspaceId, session.user.id);

      if (data.recipeId) {
        const recipe = await prisma.recipe.findUnique({
          where: { id: data.recipeId },
          select: { workspaceId: true, status: true },
        });
        if (
          !recipe ||
          recipe.workspaceId !== section.menu.workspaceId ||
          recipe.status !== "PUBLISHED"
        ) {
          return {
            ok: false,
            error: "Recette invalide (même workspace, publiée requise)",
            code: "RECIPE_NOT_FOUND",
          };
        }
      }

      const item = await prisma.menuItem.update({
        where: { id: data.id },
        data: {
          ...(data.recipeId !== undefined ? { recipeId: data.recipeId } : {}),
          ...(data.name !== undefined ? { name: data.name } : {}),
          ...(data.description !== undefined
            ? { description: data.description }
            : {}),
          ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
          ...(data.sellingPrice !== undefined
            ? { sellingPrice: data.sellingPrice }
            : {}),
          ...(data.taxRate !== undefined ? { taxRate: data.taxRate } : {}),
          ...(data.recipeMultiplier !== undefined
            ? { recipeMultiplier: data.recipeMultiplier }
            : {}),
          ...(data.displayOrder !== undefined
            ? { displayOrder: data.displayOrder }
            : {}),
          ...(data.status !== undefined ? { status: data.status } : {}),
          ...(data.isVegetarian !== undefined
            ? { isVegetarian: data.isVegetarian }
            : {}),
          ...(data.isVegan !== undefined ? { isVegan: data.isVegan } : {}),
          ...(data.isSpicy !== undefined ? { isSpicy: data.isSpicy } : {}),
          ...(data.isGlutenFree !== undefined
            ? { isGlutenFree: data.isGlutenFree }
            : {}),
          ...(data.isAlcoholic !== undefined
            ? { isAlcoholic: data.isAlcoholic }
            : {}),
        },
        select: { id: true },
      });

      revalidatePath(
        `/store/[workspaceSlug]/menus/${section.menu.menuSlug}`,
        "page",
      );
      return { ok: true, data: item };
    }

    const data = menuItemCreateSchema.parse(input);

    const section = await prisma.menuSection.findUnique({
      where: { id: data.sectionId },
      select: {
        menu: { select: { workspaceId: true, menuSlug: true } },
      },
    });
    if (!section) {
      return { ok: false, error: "Section introuvable", code: "NOT_FOUND" };
    }
    await assertMembershipActive(section.menu.workspaceId, session.user.id);

    if (data.recipeId) {
      const recipe = await prisma.recipe.findUnique({
        where: { id: data.recipeId },
        select: { workspaceId: true, status: true },
      });
      if (
        !recipe ||
        recipe.workspaceId !== section.menu.workspaceId ||
        recipe.status !== "PUBLISHED"
      ) {
        return {
          ok: false,
          error: "Recette invalide (même workspace, publiée requise)",
          code: "RECIPE_NOT_FOUND",
        };
      }
    }

    const item = await prisma.menuItem.create({
      data: {
        sectionId: data.sectionId,
        recipeId: data.recipeId ?? null,
        name: data.name,
        description: data.description ?? null,
        imageUrl: data.imageUrl ?? null,
        sellingPrice: data.sellingPrice,
        taxRate: data.taxRate,
        recipeMultiplier: data.recipeMultiplier,
        displayOrder: data.displayOrder ?? 0,
        status: data.status,
        isVegetarian: data.isVegetarian,
        isVegan: data.isVegan,
        isSpicy: data.isSpicy,
        isGlutenFree: data.isGlutenFree,
        isAlcoholic: data.isAlcoholic,
      },
      select: { id: true },
    });

    revalidatePath(
      `/store/[workspaceSlug]/menus/${section.menu.menuSlug}`,
      "page",
    );
    return { ok: true, data: item };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* archiveMenuItem                                                     */
/* ------------------------------------------------------------------ */

export async function archiveMenuItem(input: unknown): Promise<ActionResult> {
  try {
    const data = z.object({ menuItemId: z.string().cuid() }).parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const item = await prisma.menuItem.findUnique({
      where: { id: data.menuItemId },
      select: {
        section: {
          select: { menu: { select: { workspaceId: true, menuSlug: true } } },
        },
      },
    });
    if (!item) {
      return { ok: false, error: "Article introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(
      item.section.menu.workspaceId,
      session.user.id,
    );

    await prisma.menuItem.update({
      where: { id: data.menuItemId },
      data: { status: "ARCHIVED", deletedAt: new Date() },
    });

    revalidatePath(
      `/store/[workspaceSlug]/menus/${item.section.menu.menuSlug}`,
      "page",
    );
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* restoreMenuItem                                                     */
/* ------------------------------------------------------------------ */

export async function restoreMenuItem(input: unknown): Promise<ActionResult> {
  try {
    const data = z.object({ menuItemId: z.string().cuid() }).parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const item = await prisma.menuItem.findUnique({
      where: { id: data.menuItemId },
      select: {
        deletedAt: true,
        section: {
          select: { menu: { select: { workspaceId: true, menuSlug: true } } },
        },
      },
    });
    if (!item) {
      return { ok: false, error: "Article introuvable", code: "NOT_FOUND" };
    }
    if (item.deletedAt === null) {
      return {
        ok: false,
        error: "Cet article n'est pas archivé",
        code: "NOT_ARCHIVED",
      };
    }

    await assertMembershipActive(
      item.section.menu.workspaceId,
      session.user.id,
    );

    await prisma.menuItem.update({
      where: { id: data.menuItemId },
      data: { status: "UNAVAILABLE", deletedAt: null },
    });

    revalidatePath(
      `/store/[workspaceSlug]/menus/${item.section.menu.menuSlug}`,
      "page",
    );
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* reorderMenuItems — par section (sectionId requis)                   */
/* ------------------------------------------------------------------ */

export async function reorderMenuItems(input: unknown): Promise<ActionResult> {
  try {
    const data = menuReorderSchema.parse(input);
    if (data.type !== "items" || !data.sectionId) {
      return {
        ok: false,
        error: "Type 'items' et sectionId requis",
        code: "VALIDATION",
      };
    }
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const menu = await prisma.menu.findUnique({
      where: { id: data.menuId },
      select: { workspaceId: true, menuSlug: true },
    });
    if (!menu) {
      return { ok: false, error: "Menu introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(menu.workspaceId, session.user.id);

    const section = await prisma.menuSection.findUnique({
      where: { id: data.sectionId },
      select: { menuId: true },
    });
    if (!section || section.menuId !== data.menuId) {
      return { ok: false, error: "Section invalide", code: "VALIDATION" };
    }

    const owned = await prisma.menuItem.findMany({
      where: { id: { in: data.orderedIds }, sectionId: data.sectionId },
      select: { id: true },
    });
    if (owned.length !== data.orderedIds.length) {
      return {
        ok: false,
        error: "Articles invalides pour cette section",
        code: "VALIDATION",
      };
    }

    await prisma.$transaction(
      data.orderedIds.map((id, index) =>
        prisma.menuItem.update({
          where: { id },
          data: { displayOrder: index },
        }),
      ),
    );

    revalidatePath(`/store/[workspaceSlug]/menus/${menu.menuSlug}`, "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* upsertSiteMenuItem                                                  */
/* ------------------------------------------------------------------ */

export async function upsertSiteMenuItem(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = siteMenuItemUpsertSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const [site, menuItem] = await Promise.all([
      prisma.site.findUnique({
        where: { id: data.siteId },
        select: { workspaceId: true },
      }),
      prisma.menuItem.findUnique({
        where: { id: data.menuItemId },
        select: {
          section: {
            select: {
              menu: { select: { workspaceId: true, menuSlug: true } },
            },
          },
        },
      }),
    ]);

    if (!site) {
      return { ok: false, error: "Site introuvable", code: "NOT_FOUND" };
    }
    if (!menuItem) {
      return { ok: false, error: "Article introuvable", code: "NOT_FOUND" };
    }
    if (site.workspaceId !== menuItem.section.menu.workspaceId) {
      return {
        ok: false,
        error: "Site et article dans des workspaces différents",
        code: "VALIDATION",
      };
    }

    await assertMembershipActive(site.workspaceId, session.user.id);

    await prisma.siteMenuItem.upsert({
      where: {
        siteId_menuItemId: {
          siteId: data.siteId,
          menuItemId: data.menuItemId,
        },
      },
      create: {
        siteId: data.siteId,
        menuItemId: data.menuItemId,
        isAvailable: data.isAvailable,
        priceOverride: data.priceOverride ?? null,
        unavailableUntil: data.unavailableUntil ?? null,
      },
      update: {
        isAvailable: data.isAvailable,
        priceOverride: data.priceOverride ?? null,
        unavailableUntil: data.unavailableUntil ?? null,
      },
    });

    revalidatePath(
      `/store/[workspaceSlug]/menus/${menuItem.section.menu.menuSlug}`,
      "page",
    );
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* deleteSiteMenuItem — supprime l'override (retour valeurs MenuItem)  */
/* ------------------------------------------------------------------ */

export async function deleteSiteMenuItem(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = siteMenuItemDeleteSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const override = await prisma.siteMenuItem.findUnique({
      where: {
        siteId_menuItemId: {
          siteId: data.siteId,
          menuItemId: data.menuItemId,
        },
      },
      select: {
        site: { select: { workspaceId: true } },
        menuItem: {
          select: {
            section: {
              select: {
                menu: { select: { workspaceId: true, menuSlug: true } },
              },
            },
          },
        },
      },
    });
    if (!override) {
      return {
        ok: false,
        error: "Override introuvable",
        code: "NOT_FOUND",
      };
    }

    if (
      override.site.workspaceId !==
      override.menuItem.section.menu.workspaceId
    ) {
      return {
        ok: false,
        error: "Site et article dans des workspaces différents",
        code: "VALIDATION",
      };
    }

    await assertMembershipActive(
      override.site.workspaceId,
      session.user.id,
    );

    await prisma.siteMenuItem.delete({
      where: {
        siteId_menuItemId: {
          siteId: data.siteId,
          menuItemId: data.menuItemId,
        },
      },
    });

    revalidatePath(
      `/store/[workspaceSlug]/menus/${override.menuItem.section.menu.menuSlug}`,
      "page",
    );
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}