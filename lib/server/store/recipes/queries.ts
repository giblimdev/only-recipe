/*
path :           lib/server/store/recipes/queries.ts
tag :            ["store", "recipe", "query", "pagination", "rbac"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           G11 + G14 + G15 — listRecipes avec scope MEMBER, filtres
                 URL, tri, pagination limit=25. getRecipeBySlug(workspaceId,
                 recipeSlug, session) (slug scopé au workspace via
                 @@unique([workspaceId, recipeSlug])). getRecipeDetail(recipeId).

flow :           listRecipes → resolveMemberScope (brands autorisées)
                 → build where (brandId IN, status, q) → orderBy (sort)
                 → skip/take (page, 25) → return { items, total, ... }.
                 getRecipeBySlug → findUnique(workspaceId_recipeSlug) → assert
                 workspace + membership → return detail ou null.

ecosystem :      Recipe = [ ... même tableau que conversion.ts ... ]

relatedFiles :   [
                   "@/lib/server/store/recipes/guards.ts",
                   "@/lib/server/store/recipes/cost.ts",
                   "@/lib/server/store/brands/queries.ts",
                 ]

imports :        [
                   "@/lib/prisma",
                   "@/lib/server/store/recipes/guards",
                   "@/lib/server/store/recipes/cost",
                   "@/lib/server/store/brands/queries",
                 ]

exports :        [
                   "listRecipes",
                   "getRecipeBySlug",
                   "getRecipeDetail",
                   "ListRecipesParams",
                   "RecipeListItem",
                   "RecipeDetail",
                 ]

useBy :          [
                   "@/app/store/[workspaceSlug]/recipes/page.tsx",
                   "@/app/store/[workspaceSlug]/recipes/[recipeSlug]/page.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux lister et filtrer mes recettes"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { prisma } from "@/lib/prisma";

import { listBrandsForMember } from "@/lib/server/store/brands/queries";
import {
  assertMemberCanAccessRecipe,
  type AuthSession,
} from "@/lib/server/store/recipes/guards";
import { getRecipeCostBreakdown } from "@/lib/server/store/recipes/cost";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type RecipeSort = "title" | "cost" | "createdAt" | "updatedAt";

export type RecipeSortOrder = "asc" | "desc";

export type ListRecipesParams = {
  workspaceId: string;
  session: AuthSession;
  filters?: {
    brand?: string; // brand slug
    status?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
    q?: string;
    sort?: RecipeSort;
    order?: RecipeSortOrder;
    page?: number;
  };
};

export type RecipeListItem = {
  id: string;
  title: string;
  recipeSlug: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  difficulty: "EASY" | "MEDIUM" | "HARD";
  imageUrl: string | null;
  category: string | null;
  servings: number | null;
  yieldQuantity: number | null;
  yieldUnit: string | null;
  prepMinutes: number | null;
  cookMinutes: number | null;
  estimatedCost: number | null;
  costStale: boolean;
  brand: { id: string; name: string; slug: string };
  updatedAt: Date;
};

export type RecipeDetail = {
  id: string;
  workspaceId: string;
  brandId: string;
  brand: { id: string; name: string; slug: string };
  title: string;
  recipeSlug: string;
  description: string | null;
  imageUrl: string | null;
  category: string | null;
  cuisine: string | null;
  language: string | null;
  tags: string[];
  difficulty: "EASY" | "MEDIUM" | "HARD";
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  servings: number | null;
  yieldQuantity: number | null;
  yieldUnit: string | null;
  prepMinutes: number | null;
  cookMinutes: number | null;
  estimatedCost: number | null;
  costStale: boolean;
  ingredients: Array<{
    id: string;
    ingredientId: string | null;
    name: string;
    description: string | null;
    quantity: number;
    unit: string;
    wastePercent: number;
    displayOrder: number;
  }>;
  components: Array<{
    id: string;
    childRecipeId: string;
    childTitle: string;
    childRecipeSlug: string;
    quantity: number;
    unit: string;
    notes: string | null;
    displayOrder: number;
  }>;
  steps: Array<{
    id: string;
    displayOrder: number;
    title: string | null;
    instruction: string;
    durationMin: number | null;
    temperatureC: number | null;
    imageUrl: string | null;
  }>;
  galleries: Array<{
    id: string;
    name: string | null;
    description: string | null;
  }>;
  outputIngredientId: string | null;
};

/* ------------------------------------------------------------------ */
/* Constantes                                                          */
/* ------------------------------------------------------------------ */

const PAGE_SIZE = 25;

/* ------------------------------------------------------------------ */
/* listRecipes                                                         */
/* ------------------------------------------------------------------ */

export async function listRecipes(params: ListRecipesParams): Promise<{
  items: RecipeListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const { workspaceId, session } = params;
  const filters = params.filters ?? {};

  // 1. Scope member
  const membership = await prisma.jointTableMembership.findUnique({
    where: {
      workspaceId_userId: { workspaceId, userId: session.user.id },
    },
    select: { role: true, status: true },
  });
  if (!membership || membership.status !== "ACTIVE") {
    return { items: [], total: 0, page: 1, pageSize: PAGE_SIZE, totalPages: 0 };
  }

  let allowedBrandIds: string[] | null = null; // null = toutes
  if (membership.role === "MEMBER") {
    const brands = await listBrandsForMember({
      workspaceId,
      userId: session.user.id,
    });
    allowedBrandIds = brands.map((b) => b.id);
    if (allowedBrandIds.length === 0) {
      return {
        items: [],
        total: 0,
        page: 1,
        pageSize: PAGE_SIZE,
        totalPages: 0,
      };
    }
  }

  // 2. Filtre brand par slug
  let brandFilterIds: string[] | undefined;
  if (filters.brand) {
    const brand = await prisma.brand.findUnique({
      where: {
        workspaceId_slug: { workspaceId, slug: filters.brand },
      },
      select: { id: true },
    });
    if (!brand) {
      return {
        items: [],
        total: 0,
        page: 1,
        pageSize: PAGE_SIZE,
        totalPages: 0,
      };
    }
    if (allowedBrandIds && !allowedBrandIds.includes(brand.id)) {
      // G11 : hors périmètre MEMBER → liste vide, pas notFound
      return {
        items: [],
        total: 0,
        page: 1,
        pageSize: PAGE_SIZE,
        totalPages: 0,
      };
    }
    brandFilterIds = [brand.id];
  } else if (allowedBrandIds) {
    brandFilterIds = allowedBrandIds;
  }

  // 3. Where
  const where = {
    workspaceId,
    deletedAt: null,
    ...(brandFilterIds ? { brandId: { in: brandFilterIds } } : {}),
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.q
      ? {
          OR: [
            { title: { contains: filters.q, mode: "insensitive" as const } },
            {
              description: {
                contains: filters.q,
                mode: "insensitive" as const,
              },
            },
          ],
        }
      : {}),
  };

  // 4. Sort
  const sortField = filters.sort ?? "updatedAt";
  const sortOrder = filters.order ?? "desc";
  const orderBy = { [sortField]: sortOrder } as Record<string, "asc" | "desc">;

  // 5. Pagination
  const page = Math.max(1, filters.page ?? 1);
  const skip = (page - 1) * PAGE_SIZE;

  // 6. Query
  const [items, total] = await Promise.all([
    prisma.recipe.findMany({
      where,
      orderBy,
      skip,
      take: PAGE_SIZE,
      include: {
        brand: { select: { id: true, name: true, slug: true } },
      },
    }),
    prisma.recipe.count({ where }),
  ]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return {
    items: items.map((r) => ({
      id: r.id,
      title: r.title,
      recipeSlug: r.recipeSlug,
      status: r.status,
      difficulty: r.difficulty,
      imageUrl: r.imageUrl,
      category: r.category,
      servings: r.servings,
      yieldQuantity: r.yieldQuantity ? Number(r.yieldQuantity) : null,
      yieldUnit: r.yieldUnit,
      prepMinutes: r.prepMinutes,
      cookMinutes: r.cookMinutes,
      estimatedCost: r.estimatedCost ? Number(r.estimatedCost) : null,
      costStale: r.costStale,
      brand: r.brand,
      updatedAt: r.updatedAt,
    })),
    total,
    page,
    pageSize: PAGE_SIZE,
    totalPages,
  };
}

/* ------------------------------------------------------------------ */
/* getRecipeBySlug                                                     */
/* ------------------------------------------------------------------ */

export async function getRecipeBySlug(
  workspaceId: string,
  recipeSlug: string,
  session: AuthSession,
): Promise<RecipeDetail | null> {
  // recipeSlug est @unique par workspace (clé composée workspaceId_recipeSlug)
  const recipe = await prisma.recipe.findUnique({
    where: { workspaceId_recipeSlug: { workspaceId, recipeSlug } },
    include: {
      brand: { select: { id: true, name: true, slug: true } },
      ingredients: {
        orderBy: { displayOrder: "asc" },
        select: {
          id: true,
          ingredientId: true,
          name: true,
          description: true,
          quantity: true,
          unit: true,
          wastePercent: true,
          displayOrder: true,
        },
      },
      childComponents: {
        orderBy: { displayOrder: "asc" },
        include: {
          childRecipe: {
            select: { id: true, title: true, recipeSlug: true },
          },
        },
      },
      steps: {
        orderBy: { displayOrder: "asc" },
        select: {
          id: true,
          displayOrder: true,
          title: true,
          instruction: true,
          durationMin: true,
          temperatureC: true,
          imageUrl: true,
        },
      },
      galleries: {
        select: { id: true, name: true, description: true },
      },
      output: { select: { id: true } },
    },
  });

  if (!recipe) return null;
  if (recipe.workspaceId !== workspaceId) return null;
  if (recipe.deletedAt) return null;

  // Vérifie l'accès via la brand (lecture)
  try {
    await assertMemberCanAccessRecipe(session, recipe.id, "read");
  } catch {
    return null;
  }

  return {
    id: recipe.id,
    workspaceId: recipe.workspaceId,
    brandId: recipe.brandId,
    brand: recipe.brand,
    title: recipe.title,
    recipeSlug: recipe.recipeSlug,
    description: recipe.description,
    imageUrl: recipe.imageUrl,
    category: recipe.category,
    cuisine: recipe.cuisine,
    language: recipe.language,
    tags: recipe.tags,
    difficulty: recipe.difficulty,
    status: recipe.status,
    servings: recipe.servings,
    yieldQuantity: recipe.yieldQuantity ? Number(recipe.yieldQuantity) : null,
    yieldUnit: recipe.yieldUnit,
    prepMinutes: recipe.prepMinutes,
    cookMinutes: recipe.cookMinutes,
    estimatedCost: recipe.estimatedCost ? Number(recipe.estimatedCost) : null,
    costStale: recipe.costStale,
    ingredients: recipe.ingredients.map((i) => ({
      id: i.id,
      ingredientId: i.ingredientId,
      name: i.name,
      description: i.description,
      quantity: Number(i.quantity),
      unit: i.unit,
      wastePercent: Number(i.wastePercent),
      displayOrder: i.displayOrder,
    })),
    components: recipe.childComponents.map((c) => ({
      id: c.id,
      childRecipeId: c.childRecipeId,
      childTitle: c.childRecipe.title,
      childRecipeSlug: c.childRecipe.recipeSlug,
      quantity: Number(c.quantity),
      unit: c.unit,
      notes: c.notes,
      displayOrder: c.displayOrder,
    })),
    steps: recipe.steps.map((s) => ({
      id: s.id,
      displayOrder: s.displayOrder,
      title: s.title,
      instruction: s.instruction,
      durationMin: s.durationMin,
      temperatureC: s.temperatureC ? Number(s.temperatureC) : null,
      imageUrl: s.imageUrl,
    })),
    galleries: recipe.galleries,
    outputIngredientId: recipe.output?.id ?? null,
  };
}

/* ------------------------------------------------------------------ */
/* getRecipeDetail                                                     */
/* ------------------------------------------------------------------ */

export async function getRecipeDetail(
  recipeId: string,
  session: AuthSession,
): Promise<{
  recipe: RecipeDetail;
  costBreakdown: Awaited<ReturnType<typeof getRecipeCostBreakdown>>;
} | null> {
  const recipe = await prisma.recipe.findUnique({
    where: { id: recipeId },
    select: { workspaceId: true, recipeSlug: true },
  });
  if (!recipe) return null;

  try {
    await assertMemberCanAccessRecipe(session, recipeId, "read");
  } catch {
    return null;
  }

  const detail = await getRecipeBySlug(
    recipe.workspaceId,
    recipe.recipeSlug,
    session,
  );
  if (!detail) return null;

  const costBreakdown = await getRecipeCostBreakdown(recipeId);

  return { recipe: detail, costBreakdown };
}
