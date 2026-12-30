/*
path :           app/store/page.tsx
tag :            ["store", "entry", "workspace", "list", "page"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Point d'entrée /store. Liste les établissements de
                 l'utilisateur avec vue cartes/liste, recherche,
                 filtres status/role. Chaque carte ouvre /store/[slug].

flow :           GET /store?q=&status=&role=&view= → getSession →
                 listWorkspacesForUser → redirect si 1 seul workspace
                 actif vers /store/[slug] → filtre en mémoire → rendu.

ecosystem :      Store = [
                   "@/app/store/[workspaceSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/menus/page.tsx",
                   "@/app/store/[workspaceSlug]/ingredients/page.tsx",
                   "@/lib/auth/session",
                   "@/lib/server/store/workspaces/queries",
                 ]

relatedFiles :   [
                   "@/lib/server/store/workspaces/queries.ts",
                   "@/components/store/workspaces/StoreToolbar.tsx",
                   "@/components/store/workspaces/WorkspaceCard.tsx",
                   "@/components/store/workspaces/WorkspaceTable.tsx",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "next/link",
                   "@/lib/auth/session",
                   "@/lib/server/store/workspaces/queries",
                   "@/components/store/workspaces/StoreToolbar",
                   "@/components/store/workspaces/WorkspaceCard",
                   "@/components/store/workspaces/WorkspaceTable",
                 ]

exports :        ["default"]
useBy :          []
userStories :    [
                   "*en tant que professionnel je veux choisir mon établissement",
                   "*en tant que professionnel je veux filtrer et rechercher mes établissements",
                   "*en tant que professionnel je veux créer un nouvel établissement",
                 ]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";

import { getSession } from "@/lib/auth/session";
import {
  listWorkspacesForUser,
  type WorkspaceForUser,
} from "@/lib/server/store/workspaces/queries";
import { StoreToolbar } from "@/components/store/workspaces/StoreToolbar";
import { WorkspaceCard } from "@/components/store/workspaces/WorkspaceCard";
import { WorkspaceTable } from "@/components/store/workspaces/WorkspaceTable";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

type ViewMode = "cards" | "list";

function getParam(v: string | string[] | undefined): string {
  return Array.isArray(v) ? v[0] ?? "" : v ?? "";
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function StoreEntryPage({ searchParams }: PageProps) {
  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <Suspense fallback={<StoreEntrySkeleton />}>
        <StoreEntryContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function StoreEntryContent({ searchParams }: PageProps) {
  const session = await getSession();
  if (!session?.user) {
    redirect("/auth/login");
  }

  const sp = await searchParams;
  const q = getParam(sp.q).trim();
  const status = getParam(sp.status);
  const role = getParam(sp.role);
  const view: ViewMode = sp.view === "list" ? "list" : "cards";

  const all = await listWorkspacesForUser(session.user.id);

  if (all.length === 0) {
    return <EmptyState />;
  }

  // Un seul workspace total et actif → on saute l'écran de choix
  // et on ouvre directement l'établissement (/store/[slug]).
  const activeAll = all.filter((w) => w.status === "ACTIVE");
  if (activeAll.length === 1 && all.length === 1) {
    redirect(`/store/${activeAll[0].slug}`);
  }

  const qLower = q.toLowerCase();
  const filtered = all.filter((w) => {
    if (qLower) {
      const inName = w.name.toLowerCase().includes(qLower);
      const inSlug = w.slug.toLowerCase().includes(qLower);
      if (!inName && !inSlug) return false;
    }
    if (status && w.status !== status) return false;
    if (role && w.role !== role) return false;
    return true;
  });

  const hasFilters = Boolean(q || status || role);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Mes établissements
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Choisissez l&apos;établissement à gérer. Chaque espace
          regroupe ses propres marques, menus, recettes, ingrédients et
          stocks.
        </p>
      </header>

      <StoreToolbar
        view={view}
        q={q}
        status={status}
        role={role}
        totalCount={all.length}
        filteredCount={filtered.length}
        canCreate
      />

      {filtered.length === 0 ? (
        <NoResults q={q} hasFilters={hasFilters} />
      ) : view === "list" ? (
        <WorkspaceTable workspaces={filtered} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((workspace) => (
            <li key={workspace.id}>
              <WorkspaceCard workspace={workspace} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sous-composants                                                     */
/* ------------------------------------------------------------------ */

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        Aucun établissement
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        Vous n&apos;êtes membre d&apos;aucun établissement pour le moment.
        Contactez votre administrateur pour recevoir une invitation, ou
        créez votre propre espace professionnel.
      </p>
      <Link
        href="/auth/register"
        className="mt-6 inline-flex h-10 items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        Créer un établissement
      </Link>
    </div>
  );
}

function NoResults({ q, hasFilters }: { q: string; hasFilters: boolean }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
      <p className="text-sm font-medium text-foreground">
        Aucun résultat
      </p>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
        {q
          ? `Aucun établissement ne correspond à « ${q} ».`
          : "Aucun établissement ne correspond aux filtres sélectionnés."}
      </p>
      {hasFilters ? (
        <Link
          href="/store"
          className="mt-4 inline-flex h-9 items-center rounded-lg border border-border bg-card px-3 text-sm font-medium transition hover:bg-accent"
        >
          Réinitialiser les filtres
        </Link>
      ) : null}
    </div>
  );
}

function StoreEntrySkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-10 w-64 animate-pulse rounded-lg bg-muted" />
      <div className="h-12 w-full animate-pulse rounded-lg bg-muted" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-52 animate-pulse rounded-2xl bg-muted" />
        <div className="h-52 animate-pulse rounded-2xl bg-muted" />
        <div className="h-52 animate-pulse rounded-2xl bg-muted" />
      </div>
    </div>
  );
}