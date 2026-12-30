/*
path :           app/store/[workspaceSlug]/stock/movements/page.tsx
tag :            ["store", "stock", "movements", "page", "server-component"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Historique des mouvements de stock. Server Component.
                 Filtres URL (type, site) + limite. Charge
                 listStockMovements, affiche un tableau avec date, type,
                 ingrédient, quantité signée, site, référence.

flow :           GET /store/[ws]/stock/movements?type=IN&site=x → page
                 sync → Content async → getWorkspaceBySlug →
                 getSession → assertMembershipActive → listStockMovements
                 → rendu.

ecosystem :      Stock = [ ... identique à stock/page.tsx ... ]

relatedFiles :   [
                   "@/lib/server/store/stock/queries.ts",
                   "@/lib/server/store/sites/queries.ts",
                 ]

imports :        [
                   "react",
                   "next/link",
                   "next/navigation",
                   "@/lib/auth/session",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/stock/queries",
                   "@/lib/server/store/sites/queries",
                 ]

exports :        ["default"]

useBy :          []

userStories :    ["*en tant que professionnel je veux consulter l'historique des mouvements de stock"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { getSession } from "@/lib/auth/session";
import {
  assertMembershipActive,
  getWorkspaceBySlug,
  WorkspaceGuardError,
} from "@/lib/server/store/workspaces/guards";
import { listStockMovements } from "@/lib/server/store/stock/queries";
import { listSites } from "@/lib/server/store/sites/queries";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type PageProps = {
  params: Promise<{ workspaceSlug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const VALID_TYPES = new Set([
  "IN",
  "OUT",
  "ADJUSTMENT",
  "WASTE",
  "PRODUCTION",
]);

function getParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function StockMovementsPage({
  params,
  searchParams,
}: PageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Suspense fallback={<MovementsSkeleton />}>
        <MovementsContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function MovementsContent({ params, searchParams }: PageProps) {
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

  const siteSlug = getParam(sp.site);
  const typeRaw = getParam(sp.type);
  const type =
    typeRaw && VALID_TYPES.has(typeRaw)
      ? (typeRaw as "IN" | "OUT" | "ADJUSTMENT" | "WASTE" | "PRODUCTION")
      : undefined;

  const sites = await listSites(workspace.id);
  const selectedSite = siteSlug
    ? sites.find((s) => s.slug === siteSlug)
    : undefined;

  const movements = await listStockMovements({
    workspaceId: workspace.id,
    siteId: selectedSite?.id,
    type,
    take: 200,
  });

  return (
    <>
      <header className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Mouvements de stock
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {movements.length} mouvement{movements.length > 1 ? "s" : ""}
          </p>
        </div>

        <Link
          href={`/store/${workspaceSlug}/stock`}
          className="inline-flex h-9 items-center rounded-lg border border-border bg-card px-3 text-sm font-medium transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Retour aux stocks
        </Link>
      </header>

      <MovementsFilterInline
        workspaceSlug={workspaceSlug}
        sites={sites}
        currentSiteSlug={siteSlug ?? ""}
        currentType={typeRaw ?? ""}
      />

      {movements.length === 0 ? (
        <section className="rounded-2xl border border-border/60 bg-card p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Aucun mouvement enregistré pour ces critères.
          </p>
        </section>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/60 bg-card">
          <table className="w-full text-sm">
            <thead className="border-b border-border/60 bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3">Date</th>
                <th scope="col" className="px-4 py-3">Type</th>
                <th scope="col" className="px-4 py-3">Ingrédient</th>
                <th scope="col" className="px-4 py-3 text-right">Quantité</th>
                <th scope="col" className="px-4 py-3">Site</th>
                <th scope="col" className="px-4 py-3">Référence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {movements.map((m) => {
                const qty = Number(m.quantity);
                const sign = qty >= 0 ? "+" : "";
                return (
                  <tr key={m.id} className="transition hover:bg-muted/30">
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                      {new Date(m.createdAt).toLocaleString("fr-FR")}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
                        {m.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-foreground">
                      {m.ingredient.name}
                      <span className="ml-1 text-xs text-muted-foreground">
                        ({m.ingredient.defaultUnit})
                      </span>
                    </td>
                    <td
                      className={`px-4 py-3 text-right tabular-nums font-medium ${qty >= 0 ? "text-emerald-700" : "text-rose-700"}`}
                    >
                      {sign}
                      {qty.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {m.site.name}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {m.reference ?? "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Filtre inline (server, form GET)                                    */
/* ------------------------------------------------------------------ */

function MovementsFilterInline({
  workspaceSlug,
  sites,
  currentSiteSlug,
  currentType,
}: {
  workspaceSlug: string;
  sites: readonly { readonly id: string; readonly slug: string; readonly name: string }[];
  currentSiteSlug: string;
  currentType: string;
}) {
  return (
    <form
      method="get"
      action={`/store/${workspaceSlug}/stock/movements`}
      className="flex flex-wrap items-center gap-2"
    >
      <label htmlFor="mov-type" className="sr-only">
        Filtrer par type
      </label>
      <select
        id="mov-type"
        name="type"
        defaultValue={currentType}
        className="h-9 rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <option value="">Tous les types</option>
        <option value="IN">Entrée</option>
        <option value="OUT">Sortie</option>
        <option value="ADJUSTMENT">Ajustement</option>
        <option value="WASTE">Perte</option>
        <option value="PRODUCTION">Production</option>
      </select>

      <label htmlFor="mov-site" className="sr-only">
        Filtrer par site
      </label>
      <select
        id="mov-site"
        name="site"
        defaultValue={currentSiteSlug}
        className="h-9 rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <option value="">Tous les sites</option>
        {sites.map((s) => (
          <option key={s.id} value={s.slug}>
            {s.name}
          </option>
        ))}
      </select>

      <button
        type="submit"
        className="inline-flex h-9 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        Filtrer
      </button>
    </form>
  );
}

function MovementsSkeleton() {
  return (
    <div aria-busy="true" className="space-y-6">
      <div className="space-y-2">
        <div className="h-9 w-64 animate-pulse rounded-lg bg-muted" />
        <div className="h-4 w-32 animate-pulse rounded bg-muted" />
      </div>

      <div className="flex gap-2">
        <div className="h-9 w-40 animate-pulse rounded-lg bg-muted" />
        <div className="h-9 w-40 animate-pulse rounded-lg bg-muted" />
      </div>

      <div className="space-y-2">
        {Array.from({ length: 10 }, (_, i) => (
          <div
            key={i}
            className="h-12 animate-pulse rounded-xl border border-border/60 bg-muted/40"
          />
        ))}
      </div>
    </div>
  );
}