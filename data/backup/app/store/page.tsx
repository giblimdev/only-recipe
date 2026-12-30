/*
path :           app/store/page.tsx
tag :            ["store", "entry", "workspace", "list", "page"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Point d'entrée de l'espace professionnel (/store).
                 Liste les établissements (Workspace) dont l'utilisateur
                 connecté est membre actif. Chaque carte mène vers
                 l'espace de l'établissement. Cas limites :
                 - 0 établissement → écran vide avec CTA
                 - 1 seul ACTIVE → redirection directe
                 - N établissements → grille de cartes

flow :           GET /store → getSession → listWorkspacesForUser →
                 redirect si 1 seul actif → rendu liste ou empty state.

ecosystem :      Store = [
                   "@/app/store/[workspaceSlug]/menus/page.tsx",
                   "@/app/store/[workspaceSlug]/ingredients/page.tsx",
                   "@/lib/auth/session",
                   "@/lib/server/store/workspaces/queries",
                 ]

relatedFiles :   [
                   "@/lib/server/store/workspaces/queries.ts",
                   "@/lib/server/store/workspaces/guards.ts",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "next/link",
                   "@/lib/auth/session",
                   "@/lib/server/store/workspaces/queries",
                 ]

exports :        ["default"]

useBy :          []

userStories :    ["*en tant que professionnel je veux choisir mon établissement"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";

import { getSession } from "@/lib/auth/session";
import { listWorkspacesForUser } from "@/lib/server/store/workspaces/queries";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Forme minimale renvoyée par listWorkspacesForUser — alignée sur
 *  `model Workspace` du schéma Prisma (id, name, slug, description,
 *  status). Le helper projette ces champs pour éviter de charger les
 *  relations (brands, sites, etc.) sur une page de sélection. */
type WorkspaceCard = {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly description: string | null;
  readonly status: "PENDING_REVIEW" | "ACTIVE" | "SUSPENDED" | "ARCHIVED";
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function StoreEntryPage({ searchParams }: PageProps) {
  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <Suspense fallback={<StoreEntrySkeleton />}>
        <StoreEntryContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function StoreEntryContent({ searchParams: _searchParams }: PageProps) {
  const session = await getSession();
  if (!session?.user) {
    redirect("/auth/login");
  }

  const workspaces: readonly WorkspaceCard[] = await listWorkspacesForUser(
    session.user.id,
  );

  if (workspaces.length === 0) {
    return <EmptyState />;
  }

  // Un seul établissement actif → on saute l'écran de choix.
  // (Les établissements PENDING/SUSPENDED/ARCHIVED restent listés.)
  const active = workspaces.filter((w) => w.status === "ACTIVE");
  if (active.length === 1 && workspaces.length === 1) {
    redirect(`/store/${active[0].slug}/menus`);
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Mes établissements
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Choisissez l&apos;établissement à gérer. Chaque espace regroupe ses
          propres marques, menus, recettes, ingrédients et stocks.
        </p>
      </header>

      <ul className="grid gap-4 sm:grid-cols-2">
        {workspaces.map((workspace) => (
          <li key={workspace.id}>
            <Link
              href={`/store/${workspace.slug}/menus`}
              className="block h-full overflow-hidden rounded-2xl border border-border/60 bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-border hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-semibold text-foreground">
                    {workspace.name}
                  </h2>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    /{workspace.slug}
                  </p>
                </div>
                <StatusPill status={workspace.status} />
              </div>

              {workspace.description ? (
                <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
                  {workspace.description}
                </p>
              ) : null}

              <p className="mt-4 text-sm font-medium text-primary">Ouvrir →</p>
            </Link>
          </li>
        ))}
      </ul>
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
        Contactez votre administrateur pour recevoir une invitation, ou créez
        votre propre espace professionnel.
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

function StatusPill({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    ACTIVE: {
      label: "Actif",
      className: "bg-emerald-100 text-emerald-800 ring-emerald-200",
    },
    PENDING_REVIEW: {
      label: "En validation",
      className: "bg-amber-100 text-amber-800 ring-amber-200",
    },
    SUSPENDED: {
      label: "Suspendu",
      className: "bg-rose-100 text-rose-800 ring-rose-200",
    },
    ARCHIVED: {
      label: "Archivé",
      className: "bg-slate-100 text-slate-700 ring-slate-200",
    },
  };
  const def = map[status] ?? {
    label: status,
    className: "bg-slate-100 text-slate-700 ring-slate-200",
  };
  return (
    <span
      className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${def.className}`}
    >
      {def.label}
    </span>
  );
}

function StoreEntrySkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-10 w-64 animate-pulse rounded-lg bg-muted" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
      </div>
    </div>
  );
}
