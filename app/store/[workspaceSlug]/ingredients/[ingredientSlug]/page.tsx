/*
path :           app/store/[workspaceSlug]/ingredients/[ingredientSlug]/page.tsx
tag :            ["store", "ingredient", "detail", "tabs", "page"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Fiche ingrédient. Server Component. Résout workspace +
                 session + membership, charge l'ingrédient par slug
                 (workspaceId_slug, @@unique([workspaceId, slug])).
                 Rend header + tabs (Général / Achat-coût / Conversions /
                 Catégories / Allergènes / Recettes utilisatrices / Stock /
                 Préparation produite). Style Rappi/UberEats.

flow :           GET /store/[ws]/ingredients/[slug]?tab=purchase → page
                 sync → Content async → getWorkspaceBySlug → getSession →
                 assertMembershipActive → getIngredientBySlug →
                 getIngredientDetail → rendu.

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
    <main className="mx-auto w-full max-w-[1500px] space-y-6 px-3 py-4 sm:px-5 sm:py-6 lg:px-7">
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
    <div className="space-y-6">
      <header className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-sm">
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#FFF0EC] text-xl font-extrabold text-[#FF5A36] ring-1 ring-inset ring-[#FFE0D7]">
              {detail.name.trim().charAt(0).toUpperCase() || "I"}
            </div>
            <div className="min-w-0 space-y-1">
              <h1 className="min-w-0 truncate text-2xl font-extrabold tracking-tight text-[#20242D] sm:text-3xl">
                {detail.name}
              </h1>
              <p className="truncate text-xs font-medium text-[#9299A5]">
                /{detail.slug ?? detail.id}
              </p>
              {detail.description ? (
                <p className="max-w-2xl text-sm leading-6 text-[#747B87]">
                  {detail.description}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <nav
        aria-label="Onglets de la fiche ingrédient"
        className="overflow-x-auto rounded-xl border border-[#EAECF0] bg-white p-2 shadow-sm"
      >
        <div className="flex min-w-max items-center gap-1">
          {tabs.map((t) => {
            const active = t.id === tab;
            return (
              <a
                key={t.id}
                href={`/store/${workspaceSlug}/ingredients/${detail.slug ?? detail.id}?tab=${t.id}`}
                aria-current={active ? "page" : undefined}
                className={[
                  "inline-flex h-10 items-center rounded-lg px-3 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36]",
                  active
                    ? "bg-[#FFF0EC] text-[#FF5A36]"
                    : "text-[#747B87] hover:bg-[#FFF0EC] hover:text-[#FF5A36]",
                ].join(" ")}
              >
                {t.label}
              </a>
            );
          })}
        </div>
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
    </div>
  );
}

function OverviewTab({
  detail,
}: {
  detail: NonNullable<Awaited<ReturnType<typeof getIngredientDetail>>>;
}) {
  return (
    <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div className="rounded-2xl border border-[#EAECF0] bg-white p-5 shadow-sm">
        <dt className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#9299A5]">
          Unité par défaut
        </dt>
        <dd className="mt-2 text-lg font-extrabold text-[#20242D]">
          {detail.defaultUnit}
        </dd>
      </div>
      <div className="rounded-2xl border border-[#EAECF0] bg-white p-5 shadow-sm">
        <dt className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#9299A5]">
          Prix unitaire
        </dt>
        <dd className="mt-2 text-lg font-extrabold text-[#20242D]">
          {Number(detail.unitPrice).toFixed(2)} €
        </dd>
      </div>
      <div className="rounded-2xl border border-[#EAECF0] bg-white p-5 shadow-sm">
        <dt className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#9299A5]">
          Statut
        </dt>
        <dd className="mt-2">
          <span
            className={`inline-flex rounded-full px-3 py-1 text-[10px] font-bold ring-1 ring-inset ${
              detail.isActive
                ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                : "bg-slate-100 text-slate-700 ring-slate-200"
            }`}
          >
            {detail.isActive ? "Actif" : "Inactif"}
          </span>
        </dd>
      </div>
    </dl>
  );
}

function PlaceholderTab({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-2xl border border-[#EAECF0] bg-white p-6 shadow-sm">
      <h2 className="text-base font-extrabold text-[#20242D]">{title}</h2>
      <p className="mt-1 text-sm text-[#747B87]">{detail}</p>
    </div>
  );
}

function IngredientDetailSkeleton() {
  return (
    <div aria-busy="true" className="animate-pulse space-y-6">
      <div className="h-28 rounded-2xl bg-[#E9EBEF]" />

      <div className="flex gap-2">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-10 w-28 rounded-lg bg-[#E9EBEF]" />
        ))}
      </div>

      <div className="h-64 rounded-2xl bg-[#E9EBEF]" />
    </div>
  );
}