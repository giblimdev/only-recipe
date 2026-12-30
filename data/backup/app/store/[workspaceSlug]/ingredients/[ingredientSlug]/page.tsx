/*
path :           app/store/[workspaceSlug]/ingredients/[ingredientSlug]/page.tsx
tag :            ["store", "ingredient", "detail", "tabs", "page"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Fiche ingrédient. Server Component. Résout workspace +
                 session + membership, charge l'ingrédient par slug.
                 Rend IngredientHeader + tabs (Général / Achat-coût /
                 Conversions / Catégories / Allergènes / Recettes
                 utilisatrices / Stock / Préparation produite). 

                 ⚠️ Le schéma actuel déclare `Ingredient.slug String @unique`
                 (global). L'URL [ingredientSlug] est donc résolvable
                 directement ; le workspace sert à l'autorisation.

flow :           GET /store/[ws]/ingredients/[slug]?tab=purchase → page
                 sync → Content async → getWorkspaceBySlug → getSession →
                 assertMembershipActive → getIngredientBySlug (findFirst
                 workspaceId+slug) → if null notFound → rendu.

ecosystem :      Ingredient = [ ... tableau identique à ingredients/page.tsx ... ]

relatedFiles :   [
                   "@/lib/server/store/ingredients/queries.ts",
                   "@/components/store/ingredients/IngredientHeader.tsx",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "@/lib/auth/session",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/ingredients/queries",
                 ]

exports :        ["default"]

useBy :          []

userStories :    [
                   "*en tant que professionnel je veux consulter une fiche ingrédient",
                   "*en tant que professionnel je veux naviguer entre les onglets",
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
  getIngredientBySlug,
  getIngredientDetail,
} from "@/lib/server/store/ingredients/queries";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type PageProps = {
  params: Promise<{
    workspaceSlug: string;
    ingredientSlug: string;
  }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const VALID_TABS = new Set([
  "overview",
  "purchase",
  "conversions",
  "categories",
  "allergens",
  "usage",
  "stock",
  "source",
]);

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function getParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function IngredientDetailPage({
  params,
  searchParams,
}: PageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Suspense fallback={<IngredientDetailSkeleton />}>
        <IngredientDetailContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function IngredientDetailContent({ params, searchParams }: PageProps) {
  const { workspaceSlug, ingredientSlug } = await params;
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

  const ingredient = await getIngredientBySlug(workspace.id, ingredientSlug);
  if (!ingredient) notFound();
  if (ingredient.deletedAt) notFound();

  const detail = await getIngredientDetail(ingredient.id);
  if (!detail) notFound();

  return (
    <IngredientTabsView
      detail={detail}
      tab={tab}
      workspaceSlug={workspaceSlug}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Vue tabulée (Server Component)                                      */
/* ------------------------------------------------------------------ */

function IngredientTabsView({
  detail,
  tab,
  workspaceSlug,
}: {
  detail: NonNullable<Awaited<ReturnType<typeof getIngredientDetail>>>;
  tab: string;
  workspaceSlug: string;
}) {
  const tabs: { id: string; label: string }[] = [
    { id: "overview", label: "Général" },
    { id: "purchase", label: "Achat & coût" },
    { id: "conversions", label: "Conversions" },
    { id: "categories", label: "Catégories" },
    { id: "allergens", label: "Allergènes" },
    { id: "usage", label: "Recettes utilisatrices" },
    { id: "stock", label: "Stock" },
    { id: "source", label: "Préparation produite" },
  ];

  return (
    <>
      <header className="space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {detail.name}
          </h1>
        </div>
        {detail.description ? (
          <p className="max-w-2xl text-sm text-muted-foreground">
            {detail.description}
          </p>
        ) : null}
      </header>

      <nav
        aria-label="Onglets de la fiche ingrédient"
        className="flex flex-wrap gap-2 border-b border-border/60 pb-2"
      >
        {tabs.map((t) => {
          const active = t.id === tab;
          return (
            <a
              key={t.id}
              href={`/store/${workspaceSlug}/ingredients/${detail.slug ?? detail.id}?tab=${t.id}`}
              aria-current={active ? "page" : undefined}
              className={[
                "inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium transition",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              ].join(" ")}
            >
              {t.label}
            </a>
          );
        })}
      </nav>

      <section className="min-w-0">
        {tab === "overview" ? <OverviewTab detail={detail} /> : null}
        {tab === "purchase" ? (
          <PlaceholderTab
            title="Achat & coût"
            detail={`defaultUnit=${detail.defaultUnit}, unitPrice=${detail.unitPrice}`}
          />
        ) : null}
        {tab === "conversions" ? (
          <PlaceholderTab
            title="Conversions"
            detail={`${detail.conversions.length} conversion(s)`}
          />
        ) : null}
        {tab === "categories" ? (
          <PlaceholderTab
            title="Catégories"
            detail={`${detail.categories.length} catégorie(s)`}
          />
        ) : null}
        {tab === "allergens" ? (
          <PlaceholderTab
            title="Allergènes"
            detail={`${detail.allergens.length} allergène(s)`}
          />
        ) : null}
        {tab === "usage" ? (
          <PlaceholderTab
            title="Recettes utilisatrices"
            detail={`${detail.recipeIngredients.length} utilisation(s)`}
          />
        ) : null}
        {tab === "stock" ? (
          <PlaceholderTab
            title="Stock"
            detail={`${detail.stocks.length} site(s) avec stock`}
          />
        ) : null}
        {tab === "source" ? (
          <PlaceholderTab
            title="Préparation produite"
            detail={
              detail.sourceRecipe
                ? `Recette source : ${detail.sourceRecipe.title}`
                : "Aucune recette source"
            }
          />
        ) : null}
      </section>
    </>
  );
}

function OverviewTab({
  detail,
}: {
  detail: NonNullable<Awaited<ReturnType<typeof getIngredientDetail>>>;
}) {
  return (
    <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div className="rounded-xl border border-border/60 bg-card p-4">
        <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Unité par défaut
        </dt>
        <dd className="mt-1 text-base font-semibold text-foreground">
          {detail.defaultUnit}
        </dd>
      </div>
      <div className="rounded-xl border border-border/60 bg-card p-4">
        <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Prix unitaire
        </dt>
        <dd className="mt-1 text-base font-semibold text-foreground">
          {Number(detail.unitPrice).toFixed(2)} €
        </dd>
      </div>
      <div className="rounded-xl border border-border/60 bg-card p-4">
        <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Statut
        </dt>
        <dd className="mt-1 text-base font-semibold text-foreground">
          {detail.isActive ? "Actif" : "Inactif"}
        </dd>
      </div>
    </dl>
  );
}

function PlaceholderTab({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card p-6">
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{detail}</p>
    </div>
  );
}

function IngredientDetailSkeleton() {
  return (
    <div aria-busy="true" className="space-y-6">
      <div className="space-y-2">
        <div className="h-9 w-64 animate-pulse rounded-lg bg-muted" />
        <div className="h-4 w-full max-w-md animate-pulse rounded bg-muted" />
      </div>

      <div className="flex gap-2 border-b border-border/60 pb-2">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-8 w-28 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>

      <div className="h-64 animate-pulse rounded-2xl border border-border/60 bg-muted/40" />
    </div>
  );
}
