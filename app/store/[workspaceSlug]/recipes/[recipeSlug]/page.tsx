/*
path :           app/store/[workspaceSlug]/recipes/[recipeSlug]/page.tsx
tag :            ["store", "recipe", "detail", "tabs", "page"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Fiche recette. Server Component. Résout le workspace par
                 slug, la session, la membership ACTIVE, charge le détail
                 via getRecipeBySlug (recipeSlug @unique global, workspace
                 sert à l'autorisation). Rend RecipeHeader + RecipeTabs
                 (onglets via ?tab=) + le composant de l'onglet actif.
                 notFound() si la recette n'existe pas ou hors tenant.

flow :           GET /store/[ws]/recipes/[slug]?tab=cost → page sync →
                 RecipeDetailContent async → getWorkspaceBySlug →
                 getSession → assertMembershipActive → getRecipeBySlug → 
                 if null notFound → getRecipeCostBreakdown (si tab cost
                 ou overview) → rendu.

ecosystem :      Recipe = [ ... tableau identique à recipes/page.tsx ... ]

relatedFiles :   [
                   "@/lib/server/store/recipes/queries.ts",
                   "@/lib/server/store/recipes/cost.ts",
                   "@/components/store/recipes/RecipeHeader.tsx",
                   "@/components/store/recipes/RecipeTabs.tsx",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "@/lib/auth/session",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/recipes/queries",
                   "@/lib/server/store/recipes/cost",
                   "@/components/store/recipes/RecipeHeader",
                   "@/components/store/recipes/RecipeTabs",
                 ]

exports :        ["default"]

useBy :          []

userStories :    [
                   "*en tant que professionnel je veux consulter une recette",
                   "*en tant que professionnel je veux naviguer entre les onglets d'une recette",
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
import { getRecipeBySlug } from "@/lib/server/store/recipes/queries";
import { getRecipeCostBreakdown } from "@/lib/server/store/recipes/cost";

import { RecipeHeader } from "@/components/store/recipes/RecipeHeader";
import { RecipeTabs } from "@/components/store/recipes/RecipeTabs";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type PageProps = {
  params: Promise<{ workspaceSlug: string; recipeSlug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const VALID_TABS = new Set([
  "overview",
  "details",
  "ingredients",
  "components",
  "steps",
  "cost",
  "production",
  "gallery",
  "publication",
]);

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function getParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/* ------------------------------------------------------------------ */
/* Page — shell sync                                                   */
/* ------------------------------------------------------------------ */

export default function RecipeDetailPage({ params, searchParams }: PageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Suspense fallback={<RecipeDetailSkeleton />}>
        <RecipeDetailContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Contenu async                                                       */
/* ------------------------------------------------------------------ */

async function RecipeDetailContent({ params, searchParams }: PageProps) {
  const { workspaceSlug, recipeSlug } = await params;
  const sp = await searchParams;
  const tabRaw = getParam(sp.tab);
  const tab = tabRaw && VALID_TABS.has(tabRaw) ? tabRaw : "overview";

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

  const recipe = await getRecipeBySlug(workspace.id, recipeSlug, {
    user: {
      id: session.user.id,
      email: session.user.email ?? undefined,
      name: session.user.name ?? null,
    },
  });

  if (!recipe) notFound();

  // Cost breakdown chargé uniquement pour les onglets qui l'affichent
  const costBreakdown =
    tab === "cost" || tab === "overview"
      ? await getRecipeCostBreakdown(recipe.id)
      : null;

  return (
    <>
      <RecipeHeader recipe={recipe} workspaceSlug={workspaceSlug} />

      <RecipeTabs
        recipe={recipe}
        workspaceSlug={workspaceSlug}
        activeTab={tab}
        costBreakdown={costBreakdown}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Skeleton                                                            */
/* ------------------------------------------------------------------ */

function RecipeDetailSkeleton() {
  return (
    <div aria-busy="true" className="space-y-6">
      <div className="space-y-3">
        <div className="h-5 w-24 animate-pulse rounded-full bg-muted" />
        <div className="h-10 w-96 animate-pulse rounded-lg bg-muted" />
        <div className="h-4 w-full max-w-xl animate-pulse rounded bg-muted" />
      </div>

      <div className="flex gap-2 border-b border-border/60 pb-2">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-8 w-24 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>

      <div className="h-96 animate-pulse rounded-2xl border border-border/60 bg-muted/40" />
    </div>
  );
}
