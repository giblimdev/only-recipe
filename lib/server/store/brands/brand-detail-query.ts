/*
path :           lib/server/store/brands/brand-detail-query.ts
tag :            ["store", "brand", "detail", "query", "prisma", "server-only"]
projectId :      <MiamMiamListo>
type :           action
generic :        false

role :           Charge les données détaillées d'une marque et ses relations
                 dans le Workspace courant.

flow :           workspaceId + brandSlug
                   → Prisma Brand.findFirst
                   → filtres Workspace et suppression
                   → chargement des relations
                   → résultat Prisma typé ou null.

relatedFiles :   [
                   "@/lib/prisma",
                   "@/app/store/[workspaceSlug]/brands/[brandSlug]/page"
                 ]

exports :        ["getBrandDetailForWorkspace"]

constraints :    [
                   "Serveur uniquement",
                   "Aucun any",
                   "Isolation par Workspace",
                   "Menu.MenuSlug respecte le schéma Prisma",
                   "Les équipes sont filtrées pour les membres simples"
                 ]

status :         ready-for-integration
pathChecked :    true
metaDataChecked : true
scriptChecked :  false
*/

import "server-only";

import { prisma } from "@/lib/prisma";

type GetBrandDetailForWorkspaceInput = {
  readonly workspaceId: string;
  readonly brandSlug: string;
  readonly userId: string;
  readonly restrictTeamsToUser: boolean;
};

export async function getBrandDetailForWorkspace({
  workspaceId,
  brandSlug,
  userId,
  restrictTeamsToUser,
}: GetBrandDetailForWorkspaceInput) {
  return prisma.brand.findFirst({
    where: {
      workspaceId,
      slug: brandSlug,
      deletedAt: null,
      status: {
        not: "ARCHIVED",
      },
    },

    select: {
      id: true,
      workspaceId: true,
      name: true,
      slug: true,
      description: true,
      logoUrl: true,
      coverImageUrl: true,
      website: true,
      phone: true,
      email: true,
      status: true,
      displayOrder: true,
      createdAt: true,
      updatedAt: true,
      deletedAt: true,

      recipes: {
        where: {
          workspaceId,
          deletedAt: null,
          status: {
            not: "ARCHIVED",
          },
        },
        select: {
          id: true,
          title: true,
          recipeSlug: true,
          status: true,
          costStale: true,
          updatedAt: true,
        },
        orderBy: [{ displayOrder: "asc" }, { title: "asc" }],
      },

      menus: {
        where: {
          workspaceId,
          deletedAt: null,
          status: {
            not: "ARCHIVED",
          },
        },
        select: {
          id: true,
          name: true,
          menuSlug: true,
          status: true,
          validFrom: true,
          validUntil: true,
          sections: {
            select: {
              id: true,
              name: true,
              isActive: true,
              _count: {
                select: {
                  items: true,
                },
              },
            },
            orderBy: {
              displayOrder: "asc",
            },
          },
        },
        orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      },

      sites: {
        where: {
          site: {
            is: {
              workspaceId,
              deletedAt: null,
            },
          },
        },
        select: {
          isPrimary: true,
          site: {
            select: {
              id: true,
              name: true,
              slug: true,
              city: true,
              country: true,
              status: true,
              acceptingOrders: true,
            },
          },
        },
        orderBy: {
          isPrimary: "desc",
        },
      },

      teams: {
        where: {
          team: {
            is: {
              workspaceId,
              status: {
                not: "ARCHIVED",
              },
              ...(restrictTeamsToUser
                ? {
                    members: {
                      some: {
                        userId,
                      },
                    },
                  }
                : {}),
            },
          },
        },
        select: {
          team: {
            select: {
              id: true,
              name: true,
              slug: true,
              status: true,
              _count: {
                select: {
                  members: true,
                },
              },
            },
          },
        },
      },

      cuisineTags: {
        select: {
          cuisineTag: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      },

      galleries: {
        where: {
          deletedAt: null,
        },
        select: {
          id: true,
          name: true,
          description: true,
          galleryItems: {
            select: {
              id: true,
              url: true,
              altText: true,
            },
            orderBy: {
              order: "asc",
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });
}
