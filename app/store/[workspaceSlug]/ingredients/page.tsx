/*
path :           app/store/[workspaceSlug]/ingredients/page.tsx
tag :            ["store", "ingredient", "list", "page", "server-component"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Référentiel ingrédients. Server Component. Liste paginée
                 + filtres URL (q, category, allergen, active). Rend
                 IngredientTable + IngredientFilters + toolbar (création +
                 import/export JSON/CSV). Style Rappi/UberEats.

flow :           GET /store/[ws]/ingredients?q=x&page=2 → page sync →
                 Content async → getWorkspaceBySlug → getSession →
                 assertMembershipActive → listIngredientsForWorkspace →
                 rendu (toolbar reçoit workspaceId + workspaceSlug).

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
                   "@/components/store/ingredients/IngredientImportExportJson.tsx",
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
                   "@/components/store/ingredients/IngredientToolbar.tsx",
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
    <main className="mx-auto w-full max-w-[1500px] space-y-6 px-3 py-4 sm:px-5 sm:py-6 lg:px-7">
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

  const q = getParam(sp.q)?.trim() ?? "";

  const all = await listIngredientsForWorkspace(workspace.id);
  const filtered = q
    ? all.filter((i) => i.name.toLowerCase().includes(q.toLowerCase()))
    : all;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#FF5A36]">
            Référentiel
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#20242D] sm:text-3xl">
            Ingrédients
          </h1>
          <p className="mt-1 text-xs text-[#9299A5]">
            {filtered.length} ingrédient{filtered.length > 1 ? "s" : ""}
          </p>
        </div>
      </header>

      <IngredientToolbar
        workspaceId={workspace.id}
        workspaceSlug={workspaceSlug}
      />

      <IngredientFilters workspaceSlug={workspaceSlug} />

      {filtered.length === 0 ? (
        <section
          aria-label="Aucun ingrédient"
          className="rounded-2xl border border-dashed border-[#DDE1E7] bg-white px-6 py-12 text-center"
        >
          <p className="text-sm font-semibold text-[#454B56]">
            {q
              ? `Aucun ingrédient ne correspond à « ${q} ».`
              : "Aucun ingrédient pour le moment."}
          </p>
          <p className="mt-1 text-xs text-[#9299A5]">
            Créez-en un ou importez un fichier JSON.
          </p>
        </section>
      ) : (
        <IngredientTable items={filtered} workspaceSlug={workspaceSlug} />
      )}
    </div>
  );
}

function IngredientsListSkeleton() {
  return (
    <div aria-busy="true" className="animate-pulse space-y-6">
      <div className="space-y-2">
        <div className="h-3 w-24 rounded bg-[#E9EBEF]" />
        <div className="h-8 w-48 rounded-lg bg-[#E9EBEF]" />
        <div className="h-4 w-28 rounded bg-[#E9EBEF]" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="h-10 w-64 rounded-lg bg-[#E9EBEF]" />
        <div className="h-10 w-40 rounded-lg bg-[#E9EBEF]" />
      </div>

      <div className="space-y-2">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="h-12 rounded-xl bg-[#E9EBEF]" />
        ))}
      </div>
    </div>
  );
}