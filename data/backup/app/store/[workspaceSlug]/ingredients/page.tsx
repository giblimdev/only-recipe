/*
path :           app/store/[workspaceSlug]/ingredients/page.tsx
tag :            ["store", "ingredient", "list", "page", "server-component"]
projectId :      <MiamMiamListo>
type :           page
generic :        false
 
role :           Référentiel ingrédients. Server Component. Liste paginée
                 + filtres URL (q, category, allergen, active). Rend
                 IngredientTable + IngredientFilters + toolbar (création +
                 import CSV).

flow :           GET /store/[ws]/ingredients?q=x&page=2 → page sync → 
                 Content async → getWorkspaceBySlug → getSession →
                 assertMembershipActive → listIngredientsForWorkspace
                 (ou query dédiée si filtres) → rendu.

ecosystem :      Ingredient = [
                   "@/app/store/[workspaceSlug]/ingredient-categories/page.tsx",
                   "@/app/store/[workspaceSlug]/ingredients/[ingredientSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/ingredients/page.tsx",
                   "@/app/store/actions/ingredient-actions.ts",
                   "@/components/store/ingredients/AllergenBadges.tsx",
                   "@/components/store/ingredients/CostCell.tsx",
                   "@/components/store/ingredients/IngredientAllergenPicker.tsx",
                   "@/components/store/ingredients/IngredientAllergensTab.tsx",
                   "@/components/store/ingredients/IngredientCategoriesTab.tsx",
                   "@/components/store/ingredients/IngredientCategoryPicker.tsx",
                   "@/components/store/ingredients/IngredientConversionEditor.tsx",
                   "@/components/store/ingredients/IngredientConversionsTab.tsx",
                   "@/components/store/ingredients/IngredientDialog.tsx",
                   "@/components/store/ingredients/IngredientFilters.tsx",
                   "@/components/store/ingredients/IngredientHeader.tsx",
                   "@/components/store/ingredients/IngredientImportWizard.tsx",
                   "@/components/store/ingredients/IngredientOverviewTab.tsx",
                   "@/components/store/ingredients/IngredientPurchaseTab.tsx",
                   "@/components/store/ingredients/IngredientRecipeUsageTab.tsx",
                   "@/components/store/ingredients/IngredientSourceRecipeTab.tsx",
                   "@/components/store/ingredients/IngredientStockTab.tsx",
                   "@/components/store/ingredients/IngredientTable.tsx",
                   "@/components/store/ingredients/IngredientToolbar.tsx",
                   "@/components/store/ingredients/PurchasePricingFields.tsx",
                   "@/components/store/ingredients/UnitBadge.tsx",
                   "@/components/store/recipes/RecipeProductionLink.tsx",
                   "@/lib/server/store/ingredients/queries.ts",
                   "@/lib/validations/store/ingredient.ts",
                 ]

relatedFiles :   [
                   "@/lib/server/store/ingredients/queries.ts",
                   "@/components/store/ingredients/IngredientTable.tsx",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "@/lib/auth/session",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/ingredients/queries",
                   "@/components/store/ingredients/IngredientTable",
                   "@/components/store/ingredients/IngredientFilters",
                   "@/components/store/ingredients/IngredientToolbar",
                 ]

exports :        ["default"]

useBy :          []

userStories :    ["*en tant que professionnel je veux parcourir mon référentiel ingrédients"]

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
import { listIngredientsForWorkspace } from "@/lib/server/store/ingredients/queries";

import { IngredientTable } from "@/components/store/ingredients/IngredientTable";
import { IngredientFilters } from "@/components/store/ingredients/IngredientFilters";
import { IngredientToolbar } from "@/components/store/ingredients/IngredientToolbar";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type PageProps = {
  params: Promise<{ workspaceSlug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function getParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function IngredientsPage({ params, searchParams }: PageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Suspense fallback={<IngredientsListSkeleton />}>
        <IngredientsContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function IngredientsContent({ params, searchParams }: PageProps) {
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

  // Filtre simple côté serveur (les filtres avancés sont gérés par
  // IngredientFilters → URL et requête Prisma dédiée à venir).
  const q = getParam(sp.q)?.trim() ?? "";

  const all = await listIngredientsForWorkspace(workspace.id);
  const filtered = q
    ? all.filter((i) => i.name.toLowerCase().includes(q.toLowerCase()))
    : all;

  return (
    <>
      <header className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Ingrédients
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {filtered.length} ingrédient
            {filtered.length > 1 ? "s" : ""}
          </p>
        </div>
      </header>

      <IngredientToolbar workspaceSlug={workspaceSlug} />

      <IngredientFilters workspaceSlug={workspaceSlug} />

      {filtered.length === 0 ? (
        <section className="rounded-2xl border border-border/60 bg-card p-10 text-center">
          <p className="text-sm text-muted-foreground">
            {q
              ? `Aucun ingrédient ne correspond à « ${q} ».`
              : "Aucun ingrédient pour le moment. Créez-en un ou importez un CSV."}
          </p>
        </section>
      ) : (
        <IngredientTable items={filtered} workspaceSlug={workspaceSlug} />
      )}
    </>
  );
}

function IngredientsListSkeleton() {
  return (
    <div aria-busy="true" className="space-y-6">
      <div className="space-y-2">
        <div className="h-9 w-44 animate-pulse rounded-lg bg-muted" />
        <div className="h-4 w-28 animate-pulse rounded bg-muted" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="h-10 w-64 animate-pulse rounded-lg bg-muted" />
        <div className="h-10 w-40 animate-pulse rounded-lg bg-muted" />
      </div>

      <div className="space-y-2">
        {Array.from({ length: 8 }, (_, i) => (
          <div
            key={i}
            className="h-12 animate-pulse rounded-xl border border-border/60 bg-muted/40"
          />
        ))}
      </div>
    </div>
  );
}
