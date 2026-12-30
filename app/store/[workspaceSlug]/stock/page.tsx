/*
path :           app/store/[workspaceSlug]/stock/page.tsx
tag :            ["store", "stock", "list", "page", "server-component"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Vue consolidée des stocks par site et ingrédient.
                 Server Component. Résout workspace + session + membership,
                 charge listStock (filtrable par site via ?site=), calcule
                 les alertes (quantity - reserved < minimum), affiche un
                 tableau avec quantités et seuil.

flow :           GET /store/[ws]/stock?site=<slug> → page sync →
                 Content async → getWorkspaceBySlug → getSession →
                 assertMembershipActive → (optionnel) getSiteBySlug →
                 listStock → rendu + alertes.

ecosystem :      Stock = [
                   "@/app/store/[workspaceSlug]/stock/movements/page.tsx",
                   "@/app/store/[workspaceSlug]/stock/page.tsx",
                   "@/app/store/actions/stock-actions.ts",
                   "@/components/store/stock/StockAdjustmentDialog.tsx",
                   "@/components/store/stock/StockAlerts.tsx",
                   "@/components/store/stock/StockMovementDialog.tsx",
                   "@/components/store/stock/StockMovementFilters.tsx",
                   "@/components/store/stock/StockMovementTable.tsx",
                   "@/components/store/stock/StockOverview.tsx",
                   "@/components/store/stock/StockSiteFilter.tsx",
                   "@/components/store/stock/StockTable.tsx",
                   "@/lib/server/store/stock/movements.ts",
                   "@/lib/server/store/stock/queries.ts",
                   "@/lib/validations/store/stock.ts",
                 ]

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

userStories :    [
                   "*en tant que professionnel je veux voir les stocks consolidés",
                   "*en tant que professionnel je veux être alerté des seuils bas",
                 ]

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
import { listStock } from "@/lib/server/store/stock/queries";
import { listSites } from "@/lib/server/store/sites/queries";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type PageProps = {
  params: Promise<{ workspaceSlug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function getParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function StockPage({ params, searchParams }: PageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Suspense fallback={<StockSkeleton />}>
        <StockContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function StockContent({ params, searchParams }: PageProps) {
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

  // Sites pour le filtre + résolution du siteId
  const sites = await listSites(workspace.id);
  const selectedSite = siteSlug
    ? sites.find((s) => s.slug === siteSlug)
    : undefined;

  const stock = await listStock({
    workspaceId: workspace.id,
    siteId: selectedSite?.id,
  });

  const alerts = stock.filter((row) => {
    if (row.minimumQuantity === null) return false;
    const available =
      Number(row.quantity) - Number(row.reservedQuantity);
    return available < Number(row.minimumQuantity);
  });

  return (
    <>
      <header className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Stocks
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {stock.length} ligne{stock.length > 1 ? "s" : ""} ·{" "}
            {alerts.length} alerte{alerts.length > 1 ? "s" : ""}
          </p>
        </div>

        <Link
          href={`/store/${workspaceSlug}/stock/movements`}
          className="inline-flex h-9 items-center rounded-lg border border-border bg-card px-3 text-sm font-medium transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Historique des mouvements
        </Link>
      </header>

      <StockSiteFilterInline
        workspaceSlug={workspaceSlug}
        sites={sites}
        currentSiteSlug={siteSlug ?? ""}
      />

      {alerts.length > 0 ? (
        <section
          aria-label="Alertes de stock"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
        >
          <p className="font-semibold">
            {alerts.length} ingrédient{alerts.length > 1 ? "s" : ""} sous le
            seuil minimum.
          </p>
          <p className="mt-1 text-xs">
            Vérifiez les quantités disponibles et réapprovisionnez.
          </p>
        </section>
      ) : null}

      {stock.length === 0 ? (
        <section className="rounded-2xl border border-border/60 bg-card p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Aucun stock enregistré pour le moment.
          </p>
        </section>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/60 bg-card">
          <table className="w-full text-sm">
            <thead className="border-b border-border/60 bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3">Site</th>
                <th scope="col" className="px-4 py-3">Ingrédient</th>
                <th scope="col" className="px-4 py-3 text-right">Quantité</th>
                <th scope="col" className="px-4 py-3 text-right">Réservé</th>
                <th scope="col" className="px-4 py-3 text-right">Minimum</th>
                <th scope="col" className="px-4 py-3 text-right">Disponible</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {stock.map((row) => {
                const available =
                  Number(row.quantity) - Number(row.reservedQuantity);
                const isAlert =
                  row.minimumQuantity !== null &&
                  available < Number(row.minimumQuantity);

                return (
                  <tr
                    key={row.id}
                    className={`transition hover:bg-muted/30 ${isAlert ? "bg-amber-50/40" : ""}`}
                  >
                    <td className="px-4 py-3 text-muted-foreground">
                      {row.site.name}
                    </td>
                    <td className="px-4 py-3 font-medium text-foreground">
                      {row.ingredient.name}
                      <span className="ml-1 text-xs text-muted-foreground">
                        ({row.ingredient.defaultUnit})
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {Number(row.quantity).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
                      {Number(row.reservedQuantity).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
                      {row.minimumQuantity !== null
                        ? Number(row.minimumQuantity).toFixed(2)
                        : "—"}
                    </td>
                    <td
                      className={`px-4 py-3 text-right tabular-nums font-medium ${isAlert ? "text-amber-700" : "text-foreground"}`}
                    >
                      {available.toFixed(2)}
                      {isAlert ? (
                        <span
                          className="ml-1 text-xs text-amber-700"
                          title="Sous le seuil"
                        >
                          ⚠
                        </span>
                      ) : null}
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

function StockSiteFilterInline({
  workspaceSlug,
  sites,
  currentSiteSlug,
}: {
  workspaceSlug: string;
  sites: readonly { readonly id: string; readonly slug: string; readonly name: string }[];
  currentSiteSlug: string;
}) {
  return (
    <form
      method="get"
      action={`/store/${workspaceSlug}/stock`}
      className="flex flex-wrap items-center gap-2"
    >
      <label htmlFor="stock-site-filter" className="sr-only">
        Filtrer par site
      </label>
      <select
        id="stock-site-filter"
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

function StockSkeleton() {
  return (
    <div aria-busy="true" className="space-y-6">
      <div className="space-y-2">
        <div className="h-9 w-32 animate-pulse rounded-lg bg-muted" />
        <div className="h-4 w-40 animate-pulse rounded bg-muted" />
      </div>

      <div className="h-10 w-48 animate-pulse rounded-lg bg-muted" />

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