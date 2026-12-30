/*
path :           lib/server/store/workspaces/dashboard.ts
tag :            ["store", "workspace", "dashboard", "query", "kpi", "scoped"]
projectId:       <MiamMiamListo>
type:            server-query
generic:         false

role:            Synthèse opérationnelle scopée d'un Workspace. Calcule les
                 indicateurs organisation / catalogue / stock / commandes /
                 réputation / promotions selon le Membership (MEMBER =
                 périmètre marques, OWNER|ADMIN = accès complet) et le fuseau
                 horaire du Workspace. Retourne un WorkspaceDashboardData
                 consommé par app/store/[workspaceSlug]/page.tsx.

flow:            getWorkspaceDashboardData({ workspaceId, userId, role,
                 timezone, now }) → listBrandsForMember → visibleBrandIds /
                 brandFilter / siteBrandFilter → getStartOfDayInTimeZone →
                 Promise.all(counts Prisma) → agrégation stock (low/out) →
                 calcul activeMembers (MEMBER : via teams) → retour
                 WorkspaceDashboardData.

ecosystem:       Workspace = [
                   "@/app/store/[workspaceSlug]/brands/page.tsx",
                   "@/app/store/[workspaceSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/sites/page.tsx",
                   "@/app/store/[workspaceSlug]/teams/page.tsx",
                   "@/lib/server/store/workspaces/dashboard.ts",
                   "@/lib/server/store/workspaces/organization.ts",
                   "@/lib/server/store/workspaces/queries.ts",
                   "@/lib/server/store/workspaces/runtime.ts",
                 ]
relatedFiles:    ["@/lib/server/store/workspaces/organization.ts",
                  "@/lib/server/store/workspaces/runtime.ts",
                  "@/app/store/[workspaceSlug]/page.tsx"]
imports:         ["@/lib/generated/prisma/client (MembershipRole)",
                  "@/lib/prisma (prisma)",
                  "@/lib/server/store/brands/queries (listBrandsForMember)"]
exports:         ["getWorkspaceDashboardData", "WorkspaceDashboardData"]

useBy:           ["@/app/store/[workspaceSlug]/page.tsx"]

userStories:     ["*en tant que membre je veux un tableau de bord scopé à mes marques accessibles",
                  "*en tant que manager je veux des indicateurs consolidés du workspace"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import type { MembershipRole } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { listBrandsForMember } from "@/lib/server/store/brands/queries";

export type WorkspaceDashboardData = {
  readonly scope: {
    readonly role: MembershipRole;
    readonly visibleBrandIds: readonly string[] | null;
    readonly timezone: string;
  };
  readonly organization: {
    readonly brands: number;
    readonly activeBrands: number;
    readonly sites: number;
    readonly acceptingOrdersSites: number;
    readonly teams: number;
    readonly activeMembers: number;
    readonly pendingInvitations: number | null;
  };
  readonly catalog: {
    readonly menus: number;
    readonly unavailableMenuItems: number;
    readonly ingredients: number;
    readonly recipes: number;
    readonly staleRecipes: number;
    readonly modifierGroups: number;
  };
  readonly inventory: {
    readonly stockLines: number | null;
    readonly lowStockLines: number | null;
    readonly outOfStockLines: number | null;
  };
  readonly commerce: {
    readonly ordersToday: number;
    readonly pendingOrders: number;
    readonly preparingOrders: number;
    readonly readyOrders: number;
  };
  readonly customerExperience: {
    readonly visibleReviews: number;
    readonly averageSiteRating: number | null;
  };
  readonly promotions: {
    readonly active: number | null;
  };
};

type ZonedDateParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

function getZonedDateParts(date: Date, timeZone: string): ZonedDateParts {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const values = new Map(parts.map((part) => [part.type, part.value]));
  return {
    year: Number(values.get("year")),
    month: Number(values.get("month")),
    day: Number(values.get("day")),
    hour: Number(values.get("hour")),
    minute: Number(values.get("minute")),
    second: Number(values.get("second")),
  };
}

/** Retourne l'instant UTC correspondant au minuit du jour local du Workspace. */
function getStartOfDayInTimeZone(now: Date, timeZone: string): Date {
  const local = getZonedDateParts(now, timeZone);
  const targetLocalAsUtc = Date.UTC(local.year, local.month - 1, local.day);
  let candidate = targetLocalAsUtc;

  // Corrige l'écart UTC/local, y compris les changements d'heure saisonniers.
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const atCandidate = getZonedDateParts(new Date(candidate), timeZone);
    const representedLocalAsUtc = Date.UTC(
      atCandidate.year,
      atCandidate.month - 1,
      atCandidate.day,
      atCandidate.hour,
      atCandidate.minute,
      atCandidate.second,
    );
    const correction = targetLocalAsUtc - representedLocalAsUtc;
    if (correction === 0) break;
    candidate += correction;
  }

  return new Date(candidate);
}

export async function getWorkspaceDashboardData(params: {
  readonly workspaceId: string;
  readonly userId: string;
  readonly role: MembershipRole;
  readonly timezone?: string | null;
  readonly now?: Date;
}): Promise<WorkspaceDashboardData> {
  const {
    workspaceId,
    userId,
    role,
    timezone: requestedTimezone,
    now = new Date(),
  } = params;

  const timezone = requestedTimezone || "Europe/Paris";
  const isBrandScoped = role === "MEMBER";
  const isWorkspaceManager = role === "OWNER" || role === "ADMIN";

  const visibleBrands = await listBrandsForMember({ workspaceId, userId });
  const visibleBrandIds = isBrandScoped
    ? visibleBrands.map((brand) => brand.id)
    : null;
  const brandIds = visibleBrands.map((brand) => brand.id);
  const brandFilter = isBrandScoped ? { brandId: { in: brandIds } } : {};
  const siteBrandFilter = isBrandScoped
    ? { brands: { some: { brandId: { in: brandIds } } } }
    : {};

  const startOfLocalDay = getStartOfDayInTimeZone(now, timezone);
  const stockWhere = {
    site: {
      is: {
        workspaceId,
        deletedAt: null,
        ...siteBrandFilter,
      },
    },
    ingredient: {
      is: { workspaceId, deletedAt: null },
    },
  };

  const teamWhere = {
    workspaceId,
    status: isBrandScoped ? ("ACTIVE" as const) : { not: "ARCHIVED" as const },
    ...(isBrandScoped ? { members: { some: { userId } } } : {}),
  };

  const [
    brands,
    activeBrands,
    sites,
    acceptingOrdersSites,
    teams,
    globalMembers,
    memberTeamIds,
    pendingInvitations,
    menus,
    unavailableMenuItems,
    ingredients,
    recipes,
    staleRecipes,
    modifierGroups,
    stockRows,
    ordersToday,
    pendingOrders,
    preparingOrders,
    readyOrders,
    reviewAggregate,
    activePromotions,
  ] = await Promise.all([
    prisma.brand.count({
      where: {
        workspaceId,
        deletedAt: null,
        status: { not: "ARCHIVED" },
        ...(isBrandScoped ? { id: { in: brandIds } } : {}),
      },
    }),
    prisma.brand.count({
      where: {
        workspaceId,
        deletedAt: null,
        status: "ACTIVE",
        ...(isBrandScoped ? { id: { in: brandIds } } : {}),
      },
    }),
    prisma.site.count({
      where: {
        workspaceId,
        deletedAt: null,
        ...siteBrandFilter,
      },
    }),
    prisma.site.count({
      where: {
        workspaceId,
        deletedAt: null,
        status: "ACTIVE",
        acceptingOrders: true,
        ...siteBrandFilter,
      },
    }),
    prisma.team.count({ where: teamWhere }),
    isBrandScoped
      ? Promise.resolve(0)
      : prisma.jointTableMembership.count({
          where: { workspaceId, status: "ACTIVE" },
        }),
    isBrandScoped
      ? prisma.jointTableMemberTeam.findMany({
          where: {
            userId,
            team: { workspaceId, status: "ACTIVE" },
          },
          select: { teamId: true },
        })
      : Promise.resolve([] as Array<{ teamId: string }>),
    isWorkspaceManager
      ? prisma.invitation.count({
          where: {
            workspaceId,
            acceptedAt: null,
            revokedAt: null,
            expiresAt: { gt: now },
          },
        })
      : Promise.resolve(null as number | null),
    prisma.menu.count({
      where: {
        workspaceId,
        deletedAt: null,
        status: { not: "ARCHIVED" },
        ...brandFilter,
      },
    }),
    prisma.menuItem.count({
      where: {
        deletedAt: null,
        status: "UNAVAILABLE",
        section: {
          menu: {
            workspaceId,
            deletedAt: null,
            ...brandFilter,
          },
        },
      },
    }),
    prisma.ingredient.count({
      where: {
        workspaceId,
        deletedAt: null,
        ...(isBrandScoped
          ? {
              recipeIngredients: {
                some: {
                  recipe: {
                    workspaceId,
                    deletedAt: null,
                    brandId: { in: brandIds },
                  },
                },
              },
            }
          : {}),
      },
    }),
    prisma.recipe.count({
      where: {
        workspaceId,
        deletedAt: null,
        status: { not: "ARCHIVED" },
        ...brandFilter,
      },
    }),
    prisma.recipe.count({
      where: {
        workspaceId,
        deletedAt: null,
        costStale: true,
        status: { not: "ARCHIVED" },
        ...brandFilter,
      },
    }),
    prisma.modifierGroup.count({
      where: {
        workspaceId,
        ...(isBrandScoped
          ? {
              menuItems: {
                some: {
                  menuItem: {
                    section: {
                      menu: {
                        workspaceId,
                        brandId: { in: brandIds },
                        deletedAt: null,
                      },
                    },
                  },
                },
              },
            }
          : {}),
      },
    }),
    isBrandScoped
      ? Promise.resolve(
          [] as Array<{
            quantity: unknown;
            reservedQuantity: unknown;
            minimumQuantity: unknown;
          }>,
        )
      : prisma.stock.findMany({
          where: stockWhere,
          select: {
            quantity: true,
            reservedQuantity: true,
            minimumQuantity: true,
          },
        }),
    prisma.order.count({
      where: {
        workspaceId,
        createdAt: { gte: startOfLocalDay },
        ...brandFilter,
      },
    }),
    prisma.order.count({
      where: {
        workspaceId,
        status: { in: ["PENDING", "CONFIRMED"] },
        ...brandFilter,
      },
    }),
    prisma.order.count({
      where: { workspaceId, status: "PREPARING", ...brandFilter },
    }),
    prisma.order.count({
      where: { workspaceId, status: "READY", ...brandFilter },
    }),
    prisma.review.aggregate({
      where: {
        isHidden: false,
        ...(isBrandScoped
          ? { order: { is: { workspaceId, brandId: { in: brandIds } } } }
          : {}),
        site: {
          is: {
            workspaceId,
            deletedAt: null,
            ...siteBrandFilter,
          },
        },
      },
      _count: { _all: true },
      _avg: { siteRating: true },
    }),
    isWorkspaceManager
      ? prisma.promotion.count({
          where: {
            workspaceId,
            isActive: true,
            startsAt: { lte: now },
            endsAt: { gte: now },
          },
        })
      : Promise.resolve(null as number | null),
  ]);

  let activeMembers = globalMembers;
  if (isBrandScoped && memberTeamIds.length > 0) {
    const distinctMembers = await prisma.jointTableMemberTeam.findMany({
      where: {
        teamId: { in: memberTeamIds.map((item) => item.teamId) },
        user: {
          is: { memberships: { some: { workspaceId, status: "ACTIVE" } } },
        },
      },
      distinct: ["userId"],
      select: { userId: true },
    });
    activeMembers = distinctMembers.length;
  }

  let lowStockLines = 0;
  let outOfStockLines = 0;
  for (const stock of stockRows) {
    const available = Number(stock.quantity) - Number(stock.reservedQuantity);
    if (available <= 0) outOfStockLines += 1;
    if (
      stock.minimumQuantity !== null &&
      available <= Number(stock.minimumQuantity)
    ) {
      lowStockLines += 1;
    }
  }

  return {
    scope: { role, visibleBrandIds, timezone },
    organization: {
      brands,
      activeBrands,
      sites,
      acceptingOrdersSites,
      teams,
      activeMembers,
      pendingInvitations,
    },
    catalog: {
      menus,
      unavailableMenuItems,
      ingredients,
      recipes,
      staleRecipes,
      modifierGroups,
    },
    inventory: {
      // Le stock est attaché au Site, pas à une Brand. Un site partagé par
      // plusieurs marques ne permet pas de déduire un stock par marque.
      stockLines: isBrandScoped ? null : stockRows.length,
      lowStockLines: isBrandScoped ? null : lowStockLines,
      outOfStockLines: isBrandScoped ? null : outOfStockLines,
    },
    commerce: {
      ordersToday,
      pendingOrders,
      preparingOrders,
      readyOrders,
    },
    customerExperience: {
      visibleReviews: reviewAggregate._count._all,
      averageSiteRating:
        reviewAggregate._avg.siteRating === null
          ? null
          : Number(reviewAggregate._avg.siteRating),
    },
    promotions: { active: activePromotions },
  };
}
