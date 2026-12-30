/*
path :           app/store/[workspaceSlug]/recipes/page.tsx
tag :            ["store", "recipe", "list", "page", "server-component"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Liste des recettes. Server Component. Lit params
                 (workspaceSlug) et searchParams (brand, status, q, sort,
                 order, page, view). Résout le workspace par slug, vérifie
                 la session et la membership ACTIVE, charge listRecipes
                 (scope MEMBER appliqué côté helper). Rend header + toolbar
                 + filtres + table/grid + pagination + dialogs. 

flow :           GET /store/[ws]/recipes?brand=x&status=y&q=z&sort=a&order=b&page=c
                 → page sync (Suspense fallback) → RecipesContent async →
                 getWorkspaceBySlug → getSession → assertMembershipActive
                 → parse filters → listRecipes → rendu.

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
                   "@/lib/server/store/recipes/queries.ts",
                   "@/lib/server/store/workspaces/guards.ts",
                   "@/lib/auth/session.ts",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "@/lib/auth/session",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/recipes/queries",
                   "@/components/store/recipes/RecipeToolbar",
                   "@/components/store/recipes/RecipeFilters",
                   "@/components/store/recipes/RecipeTable",
                   "@/components/store/recipes/RecipeGrid",
                 ]

exports :        ["default"]

useBy :          []

userStories :    [
                   "*en tant que professionnel je veux parcourir mes recettes",
                   "*en tant que professionnel je veux filtrer et trier mes recettes",
                 ]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";

import { getSession } from "@/lib/auth/session";
import {
  assertMembershipActive,
  getWorkspaceBySlug,
  WorkspaceGuardError,
} from "@/lib/server/store/workspaces/guards";
import {
  listRecipes,
  type ListRecipesParams,
  type RecipeSort,
  type RecipeSortOrder,
} from "@/lib/server/store/recipes/queries";

import { RecipeToolbar } from "@/components/store/recipes/RecipeToolbar";
import { RecipeFilters } from "@/components/store/recipes/RecipeFilters";
import { RecipeTable } from "@/components/store/recipes/RecipeTable";
import { RecipeGrid } from "@/components/store/recipes/RecipeGrid";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type PageProps = {
  params: Promise<{ workspaceSlug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const VALID_STATUSES = new Set(["DRAFT", "PUBLISHED", "ARCHIVED"]);
const VALID_SORTS = new Set(["title", "cost", "createdAt", "updatedAt"]);
const VALID_ORDERS = new Set(["asc", "desc"]);

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function getParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseFilters(sp: Record<string, string | string[] | undefined>): {
  filters: NonNullable<ListRecipesParams["filters"]>;
  view: "list" | "grid";
} {
  const brand = getParam(sp.brand);
  const statusRaw = getParam(sp.status);
  const q = getParam(sp.q);
  const sortRaw = getParam(sp.sort);
  const orderRaw = getParam(sp.order);
  const pageRaw = getParam(sp.page);
  const viewRaw = getParam(sp.view);

  const page = pageRaw ? Math.max(1, Number(pageRaw) || 1) : 1;

  return {
    filters: {
      brand,
      status:
        statusRaw && VALID_STATUSES.has(statusRaw)
          ? (statusRaw as "DRAFT" | "PUBLISHED" | "ARCHIVED")
          : undefined,
      q,
      sort:
        sortRaw && VALID_SORTS.has(sortRaw)
          ? (sortRaw as RecipeSort)
          : undefined,
      order:
        orderRaw && VALID_ORDERS.has(orderRaw)
          ? (orderRaw as RecipeSortOrder)
          : undefined,
      page,
    },
    view: viewRaw === "list" ? "list" : "grid",
  };
}

/* ------------------------------------------------------------------ */
/* Page — shell sync prérendable                                       */
/* ------------------------------------------------------------------ */

export default function RecipesPage({ params, searchParams }: PageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Suspense fallback={<RecipesListSkeleton />}>
        <RecipesContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Contenu async                                                       */
/* ------------------------------------------------------------------ */

async function RecipesContent({ params, searchParams }: PageProps) {
  const { workspaceSlug } = await params;
  const sp = await searchParams;

  const workspace = await getWorkspaceBySlug(workspaceSlug);
  if (!workspace) notFound();

  const session = await getSession();
  if (!session?.user) redirect("/auth/login");

  try {
    await assertMembershipActive(workspace.id, session.user.id);
  } catch (error) {
    if (error instanceof WorkspaceGuardError) notFound();
    throw error;
  }

  const { filters, view } = parseFilters(sp);

  const data = await listRecipes({
    workspaceId: workspace.id,
    session: {
      user: {
        id: session.user.id,
        email: session.user.email ?? undefined,
        name: session.user.name ?? null,
      },
    },
    filters: { ...filters, sort: filters.sort },
  });

  return (
    <>
      <header className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Recettes
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {data.total} recette{data.total > 1 ? "s" : ""}
          </p>
        </div>
      </header>

      <RecipeToolbar
        workspaceSlug={workspaceSlug}
        view={view}
        totalCount={data.total}
      />

      <RecipeFilters workspaceSlug={workspaceSlug} />

      {data.items.length === 0 ? (
        <section
          aria-label="Aucune recette"
          className="rounded-2xl border border-border/60 bg-card p-10 text-center"
        >
          <p className="text-sm text-muted-foreground">
            Aucune recette ne correspond à votre recherche.
          </p>
        </section>
      ) : view === "list" ? (
        <RecipeTable items={data.items} workspaceSlug={workspaceSlug} />
      ) : (
        <RecipeGrid items={data.items} workspaceSlug={workspaceSlug} />
      )}

      {data.totalPages > 1 ? (
        <Pagination
          workspaceSlug={workspaceSlug}
          page={data.page}
          totalPages={data.totalPages}
        />
      ) : null}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Pagination inline (Server Component)                                */
/* ------------------------------------------------------------------ */

function Pagination({
  workspaceSlug,
  page,
  totalPages,
}: {
  workspaceSlug: string;
  page: number;
  totalPages: number;
}) {
  const prevPage = Math.max(1, page - 1);
  const nextPage = Math.min(totalPages, page + 1);

  const linkClass =
    "inline-flex h-9 items-center justify-center rounded-lg border border-border bg-card px-3 text-sm font-medium transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-between gap-2 pt-2"
    >
      <a
        href={`/store/${workspaceSlug}/recipes?page=${prevPage}`}
        aria-disabled={page === 1}
        className={`${linkClass} ${page === 1 ? "pointer-events-none opacity-50" : ""}`}
      >
        Précédent
      </a>

      <span className="text-sm text-muted-foreground">
        Page {page} / {totalPages}
      </span>

      <a
        href={`/store/${workspaceSlug}/recipes?page=${nextPage}`}
        aria-disabled={page === totalPages}
        className={`${linkClass} ${page === totalPages ? "pointer-events-none opacity-50" : ""}`}
      >
        Suivant
      </a>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Skeleton                                                            */
/* ------------------------------------------------------------------ */

function RecipesListSkeleton() {
  return (
    <div aria-busy="true" className="space-y-6">
      <div className="space-y-2">
        <div className="h-9 w-40 animate-pulse rounded-lg bg-muted" />
        <div className="h-4 w-24 animate-pulse rounded bg-muted" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="h-10 w-64 animate-pulse rounded-lg bg-muted" />
        <div className="h-10 w-40 animate-pulse rounded-lg bg-muted" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className="h-48 animate-pulse rounded-2xl border border-border/60 bg-muted/40"
          />
        ))}
      </div>
    </div>
  );
}
