/*
path :           lib/server/store/menus/queries.ts
tag :            ["store", "menu", "query"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           listMenus, getMenuBySlug, getMenuDetail, getPublicMenu,
                 computeMenuEffectiveStatus.
                 [FIX] listMenus : _count.items retiré (Menu n'a pas de
                 relation items directe — les items sont sous
                 MenuSection). _count.sections conservé.
                 [FIX] listMenus accepte { brandId?, status?, q? }.

flow :           getMenuBySlug → findUnique where workspaceId_menuSlug.
                 getPublicMenu(workspaceSlug, siteSlug, siteId).
                 computeMenuEffectiveStatus → lecture pure.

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
                   "@/lib/validations/store/menu.ts",
                   "@/app/store/actions/menu-actions.ts",
                 ]

imports :        ["@/lib/prisma"]

exports :        [
                   "listMenus",
                   "getMenuBySlug",
                   "getMenuDetail",
                   "getPublicMenu",
                   "computeMenuEffectiveStatus",
                   "MenuEffectiveStatus",
                 ]

useBy :          [
                   "@/app/store/[workspaceSlug]/menus/page.tsx",
                   "@/app/store/[workspaceSlug]/menus/[menuSlug]/page.tsx",
                   "@/components/store/menus/MenuCustomerPreview.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux parcourir mes menus"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

import { prisma } from "@/lib/prisma";

/* ------------------------------------------------------------------ */
/* listMenus                                                           */
/* ------------------------------------------------------------------ */

export type ListMenusOptions = {
  readonly brandId?: string;
  readonly status?: "ACTIVE" | "INACTIVE" | "ARCHIVED";
  readonly q?: string;
};

export async function listMenus(
  workspaceId: string,
  options: ListMenusOptions = {},
) {
  const { brandId, status, q } = options;
  const search = q?.trim();

  return prisma.menu.findMany({
    where: {
      workspaceId,
      deletedAt: null,
      ...(brandId ? { brandId } : {}),
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { description: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      brand: { select: { id: true, name: true, slug: true } },
      _count: { select: { sections: true } },
    },
    orderBy: { displayOrder: "asc" },
  });
}

/* ------------------------------------------------------------------ */
/* getMenuBySlug                                                       */
/* ------------------------------------------------------------------ */

export async function getMenuBySlug(workspaceId: string, menuSlug: string) {
  return prisma.menu.findUnique({
    where: { workspaceId_menuSlug: { workspaceId, menuSlug } },
    include: {
      brand: { select: { id: true, name: true, slug: true } },
      sections: {
        orderBy: { displayOrder: "asc" },
        include: {
          items: {
            orderBy: { displayOrder: "asc" },
            include: {
              modifierGroups: {
                orderBy: { displayOrder: "asc" },
                include: {
                  group: {
                    include: {
                      modifiers: { orderBy: { displayOrder: "asc" } },
                    },
                  },
                },
              },
              recipe: {
                select: {
                  id: true,
                  title: true,
                  estimatedCost: true,
                  costStale: true,
                  yieldQuantity: true,
                  yieldUnit: true,
                },
              },
              siteOverrides: {
                include: { site: { select: { id: true, name: true } } },
              },
            },
          },
        },
      },
    },
  });
}

/* ------------------------------------------------------------------ */
/* getMenuDetail                                                       */
/* ------------------------------------------------------------------ */

export async function getMenuDetail(menuId: string) {
  return prisma.menu.findUnique({
    where: { id: menuId },
    include: {
      brand: { select: { id: true, name: true, slug: true } },
      sections: {
        orderBy: { displayOrder: "asc" },
        include: {
          items: {
            orderBy: { displayOrder: "asc" },
            include: { modifierGroups: true, siteOverrides: true },
          },
        },
      },
    },
  });
}

/* ------------------------------------------------------------------ */
/* getPublicMenu — lecture marketplace (site donné)                    */
/* ------------------------------------------------------------------ */

export async function getPublicMenu(
  workspaceSlug: string,
  siteSlug: string,
  siteId: string,
) {
  return prisma.site.findFirst({
    where: {
      id: siteId,
      slug: siteSlug,
      deletedAt: null,
      status: "ACTIVE",
      workspace: { slug: workspaceSlug, deletedAt: null },
    },
    select: {
      id: true,
      name: true,
      slug: true,
      acceptingOrders: true,
      avgPrepMinutes: true,
      workspaceId: true,
      workspace: { select: { id: true, slug: true, name: true } },
      openingHours: {
        select: { weekday: true, opensAt: true, closesAt: true },
      },
      closures: {
        select: { startsAt: true, endsAt: true, reason: true },
      },
      brands: {
        select: {
          brand: {
            select: {
              id: true,
              name: true,
              slug: true,
              menus: {
                where: {
                  deletedAt: null,
                  status: "ACTIVE",
                },
                orderBy: { displayOrder: "asc" },
                select: {
                  id: true,
                  name: true,
                  menuSlug: true,
                  description: true,
                  validFrom: true,
                  validUntil: true,
                  sections: {
                    where: { isActive: true },
                    orderBy: { displayOrder: "asc" },
                    select: {
                      id: true,
                      name: true,
                      description: true,
                      items: {
                        where: { status: "AVAILABLE", deletedAt: null },
                        orderBy: { displayOrder: "asc" },
                        select: {
                          id: true,
                          name: true,
                          description: true,
                          imageUrl: true,
                          sellingPrice: true,
                          taxRate: true,
                          isVegetarian: true,
                          isVegan: true,
                          isSpicy: true,
                          isGlutenFree: true,
                          isAlcoholic: true,
                          siteOverrides: {
                            where: { siteId },
                            select: {
                              isAvailable: true,
                              priceOverride: true,
                              unavailableUntil: true,
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });
}

/* ------------------------------------------------------------------ */
/* computeMenuEffectiveStatus — « commandable maintenant ? »           */
/* ------------------------------------------------------------------ */

export type MenuEffectiveStatus = {
  readonly isCommandable: boolean;
  readonly reasons: readonly string[];
};

type OpeningHour = {
  readonly weekday: number;
  readonly opensAt: number;
  readonly closesAt: number;
};

type Closure = {
  readonly startsAt: Date;
  readonly endsAt: Date;
};

export function computeMenuEffectiveStatus(input: {
  readonly menu: {
    readonly status: "ACTIVE" | "INACTIVE" | "ARCHIVED";
    readonly validFrom: Date | null;
    readonly validUntil: Date | null;
    readonly sections: readonly {
      readonly isActive: boolean;
      readonly items: readonly {
        readonly status: "AVAILABLE" | "UNAVAILABLE" | "ARCHIVED";
        readonly deletedAt: Date | null;
      }[];
    }[];
  };
  readonly site: {
    readonly acceptingOrders: boolean;
    readonly openingHours: readonly OpeningHour[];
    readonly closures: readonly Closure[];
  };
  readonly now: Date;
}): MenuEffectiveStatus {
  const reasons: string[] = [];

  if (input.menu.status !== "ACTIVE") {
    reasons.push("MENU_NOT_ACTIVE");
  }
  if (input.menu.validFrom && input.now < input.menu.validFrom) {
    reasons.push("MENU_NOT_YET_VALID");
  }
  if (input.menu.validUntil && input.now > input.menu.validUntil) {
    reasons.push("MENU_EXPIRED");
  }
  if (!input.site.acceptingOrders) {
    reasons.push("SITE_NOT_ACCEPTING_ORDERS");
  }

  const inClosure = input.site.closures.some(
    (c) => input.now >= c.startsAt && input.now <= c.endsAt,
  );
  if (inClosure) {
    reasons.push("SITE_CLOSED_EXCEPTIONALLY");
  }

  const jsWeekday = input.now.getDay();
  const weekday = jsWeekday === 0 ? 7 : jsWeekday;
  const minutes = input.now.getHours() * 60 + input.now.getMinutes();

  const openNow = input.site.openingHours.some((h) => {
    if (h.weekday !== weekday) return false;
    if (h.closesAt <= 1440) {
      return minutes >= h.opensAt && minutes < h.closesAt;
    }
    return minutes >= h.opensAt || minutes < h.closesAt - 1440;
  });
  if (!openNow) {
    reasons.push("OUTSIDE_OPENING_HOURS");
  }

  const hasAvailableItem = input.menu.sections
    .filter((s) => s.isActive)
    .some((s) =>
      s.items.some(
        (it) => it.status === "AVAILABLE" && it.deletedAt == null,
      ),
    );
  if (!hasAvailableItem) {
    reasons.push("NO_AVAILABLE_ITEM");
  }

  return {
    isCommandable: reasons.length === 0,
    reasons,
  };
}