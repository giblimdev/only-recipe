/*
path :           app/store/actions/menu-actions.ts
tag :            ["store", "menu", "action", "server-action"]
projectId :      <MiamMiamListo>
type :           action
generic :        false

role :           Actions menu : createMenu, updateMenu, duplicateMenu,
                 archiveMenu, upsertMenuSection, deleteMenuSection,
                 reorderMenuSections, upsertMenuItem, archiveMenuItem,
                 reorderMenuItems, upsertSiteMenuItem.
                 Champ Prisma `MenuSlug` (PascalCase, @unique global).

flow :           parse → session → garde workspace → service → revalidate.

ecosystem :      Menu = [ ... tableau identique à celui de menu.ts ... ]

relatedFiles :   ["@/lib/server/store/menus/queries.ts"]

imports :        [
                   "next/cache",
                   "zod",
                   "@/lib/auth/session",
                   "@/lib/prisma",
                   "@/lib/validations/store/menu",
                   "@/lib/server/store/workspaces/guards",
                 ]

exports :        [
                   "createMenu",
                   "updateMenu",
                   "duplicateMenu",
                   "archiveMenu",
                   "upsertMenuSection",
                   "deleteMenuSection",
                   "reorderMenuSections",
                   "upsertMenuItem",
                   "archiveMenuItem",
                   "reorderMenuItems",
                   "upsertSiteMenuItem",
                 ]

useBy :          [
                   "@/components/store/menus/MenuDialog.tsx",
                   "@/components/store/menus/MenuEditor.tsx",
                   "@/components/store/menus/MenuItemDialog.tsx",
                   "@/components/store/menus/MenuDuplicateDialog.tsx",
                   "@/components/store/menus/MenuArchiveDialog.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux gérer mes menus"]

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
  menuCreateSchema,
  menuUpdateSchema,
  menuSectionUpsertSchema,
  menuItemUpsertSchema,
  siteMenuItemUpsertSchema,
  menuReorderSchema,
  menuDuplicateSchema,
} from "@/lib/validations/store/menu";

import {
  assertMembershipActive,
  WorkspaceGuardError,
} from "@/lib/server/store/workspaces/guards";
import { UnauthorizedError } from "@/lib/server/store/recipes";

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
  console.error("[menu-action]", error);
  return { ok: false, error: "Erreur interne", code: "INTERNAL" };
}

/* ------------------------------------------------------------------ */
/* createMenu                                                          */
/* ------------------------------------------------------------------ */

export async function createMenu(
  input: unknown,
): Promise<ActionResult<{ id: string; MenuSlug: string }>> {
  try {
    const data = menuCreateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    await assertMembershipActive(data.workspaceId, session.user.id);

    const menu = await prisma.menu.create({
      data: {
        workspaceId: data.workspaceId,
        brandId: data.brandId,
        name: data.name,
        MenuSlug: data.MenuSlug,
        description: data.description,
        status: data.status,
        validFrom: data.validFrom ?? null,
        validUntil: data.validUntil ?? null,
        displayOrder: data.displayOrder ?? 0,
      },
      select: { id: true, MenuSlug: true },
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

export async function updateMenu(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = menuUpdateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.menu.findUnique({
      where: { id: data.menuId },
      select: { workspaceId: true, MenuSlug: true },
    });
    if (!existing) {
      return { ok: false, error: "Menu introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(existing.workspaceId, session.user.id);

    const updated = await prisma.menu.update({
      where: { id: data.menuId },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.MenuSlug !== undefined ? { MenuSlug: data.MenuSlug } : {}),
        ...(data.description !== undefined
          ? { description: data.description }
          : {}),
        ...(data.status !== undefined ? { status: data.status } : {}),
        ...(data.validFrom !== undefined
          ? { validFrom: data.validFrom }
          : {}),
        ...(data.validUntil !== undefined
          ? { validUntil: data.validUntil }
          : {}),
        ...(data.displayOrder !== undefined
          ? { displayOrder: data.displayOrder }
          : {}),
      },
      select: { id: true, MenuSlug: true },
    });

    revalidatePath("/store/[workspaceSlug]/menus", "page");
    revalidatePath(`/store/[workspaceSlug]/menus/${updated.MenuSlug}`, "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* duplicateMenu                                                       */
/* ------------------------------------------------------------------ */

export async function duplicateMenu(
  input: unknown,
): Promise<ActionResult<{ id: string; MenuSlug: string }>> {
  try {
    const data = menuDuplicateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const original = await prisma.menu.findUnique({
      where: { id: data.menuId },
      include: {
        sections: {
          include: { items: true },
        },
      },
    });
    if (!original) {
      return { ok: false, error: "Menu introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(original.workspaceId, session.user.id);

    const newName = data.newName ?? `${original.name} (copie)`;
    const newMenuSlug =
      data.newMenuSlug ?? `${original.MenuSlug}-${Date.now().toString(36)}`;

    const created = await prisma.$transaction(async (tx) => {
      const menu = await tx.menu.create({
        data: {
          workspaceId: original.workspaceId,
          brandId: original.brandId,
          name: newName,
          MenuSlug: newMenuSlug,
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
          await tx.menuItem.create({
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
        }
      }

      return menu;
    });

    revalidatePath("/store/[workspaceSlug]/menus", "page");
    return { ok: true, data: { id: created.id, MenuSlug: created.MenuSlug } };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* archiveMenu                                                         */
/* ------------------------------------------------------------------ */

export async function archiveMenu(
  input: unknown,
): Promise<ActionResult> {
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
/* upsertMenuSection                                                   */
/* ------------------------------------------------------------------ */

export async function upsertMenuSection(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    const data = menuSectionUpsertSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const menu = await prisma.menu.findUnique({
      where: { id: data.menuId },
      select: { workspaceId: true, MenuSlug: true },
    });
    if (!menu) {
      return { ok: false, error: "Menu introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(menu.workspaceId, session.user.id);

    const section = data.id
      ? await prisma.menuSection.update({
          where: { id: data.id },
          data: {
            name: data.name,
            description: data.description,
            displayOrder: data.displayOrder,
            isActive: data.isActive,
          },
          select: { id: true },
        })
      : await prisma.menuSection.create({
          data: {
            menuId: data.menuId,
            name: data.name,
            description: data.description,
            displayOrder: data.displayOrder ?? 0,
            isActive: data.isActive,
          },
          select: { id: true },
        });

    revalidatePath(`/store/[workspaceSlug]/menus/${menu.MenuSlug}`, "page");
    return { ok: true, data: section };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* deleteMenuSection                                                   */
/* ------------------------------------------------------------------ */

export async function deleteMenuSection(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = z
      .object({ sectionId: z.string().cuid() })
      .parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const section = await prisma.menuSection.findUnique({
      where: { id: data.sectionId },
      select: {
        menu: { select: { workspaceId: true, MenuSlug: true } },
      },
    });
    if (!section) {
      return { ok: false, error: "Section introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(
      section.menu.workspaceId,
      session.user.id,
    );

    await prisma.menuSection.delete({ where: { id: data.sectionId } });

    revalidatePath(
      `/store/[workspaceSlug]/menus/${section.menu.MenuSlug}`,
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
      select: { workspaceId: true, MenuSlug: true },
    });
    if (!menu) {
      return { ok: false, error: "Menu introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(menu.workspaceId, session.user.id);

    await prisma.$transaction(
      data.orderedIds.map((id, index) =>
        prisma.menuSection.update({
          where: { id },
          data: { displayOrder: index },
        }),
      ),
    );

    revalidatePath(`/store/[workspaceSlug]/menus/${menu.MenuSlug}`, "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* upsertMenuItem                                                      */
/* ------------------------------------------------------------------ */

export async function upsertMenuItem(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    const data = menuItemUpsertSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const section = await prisma.menuSection.findUnique({
      where: { id: data.sectionId },
      select: {
        menu: { select: { workspaceId: true, MenuSlug: true } },
      },
    });
    if (!section) {
      return { ok: false, error: "Section introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(
      section.menu.workspaceId,
      session.user.id,
    );

    const item = data.id
      ? await prisma.menuItem.update({
          where: { id: data.id },
          data: {
            recipeId: data.recipeId,
            name: data.name,
            description: data.description,
            imageUrl: data.imageUrl,
            sellingPrice: data.sellingPrice,
            taxRate: data.taxRate,
            recipeMultiplier: data.recipeMultiplier,
            displayOrder: data.displayOrder,
            status: data.status,
            isVegetarian: data.isVegetarian,
            isVegan: data.isVegan,
            isSpicy: data.isSpicy,
            isGlutenFree: data.isGlutenFree,
            isAlcoholic: data.isAlcoholic,
          },
          select: { id: true },
        })
      : await prisma.menuItem.create({
          data: {
            sectionId: data.sectionId,
            recipeId: data.recipeId,
            name: data.name,
            description: data.description,
            imageUrl: data.imageUrl,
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
      `/store/[workspaceSlug]/menus/${section.menu.MenuSlug}`,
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

export async function archiveMenuItem(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = z
      .object({ menuItemId: z.string().cuid() })
      .parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const item = await prisma.menuItem.findUnique({
      where: { id: data.menuItemId },
      select: {
        section: {
          select: { menu: { select: { workspaceId: true, MenuSlug: true } } },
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
      `/store/[workspaceSlug]/menus/${item.section.menu.MenuSlug}`,
      "page",
    );
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* reorderMenuItems                                                    */
/* ------------------------------------------------------------------ */

export async function reorderMenuItems(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = menuReorderSchema.parse(input);
    if (data.type !== "items") {
      return {
        ok: false,
        error: "Type doit être 'items'",
        code: "VALIDATION",
      };
    }
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const menu = await prisma.menu.findUnique({
      where: { id: data.menuId },
      select: { workspaceId: true, MenuSlug: true },
    });
    if (!menu) {
      return { ok: false, error: "Menu introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(menu.workspaceId, session.user.id);

    await prisma.$transaction(
      data.orderedIds.map((id, index) =>
        prisma.menuItem.update({
          where: { id },
          data: { displayOrder: index },
        }),
      ),
    );

    revalidatePath(`/store/[workspaceSlug]/menus/${menu.MenuSlug}`, "page");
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
              menu: { select: { workspaceId: true, MenuSlug: true } },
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
        priceOverride: data.priceOverride,
        unavailableUntil: data.unavailableUntil,
      },
      update: {
        isAvailable: data.isAvailable,
        priceOverride: data.priceOverride,
        unavailableUntil: data.unavailableUntil,
      },
    });

    revalidatePath(
      `/store/[workspaceSlug]/menus/${menuItem.section.menu.MenuSlug}`,
      "page",
    );
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}