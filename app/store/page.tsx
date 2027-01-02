/*
path :           app/store/page.tsx
tag :            ["store", "entry", "workspace", "list", "page", "dashboard-entry", "debug"]
projectId:       <MiamMiamListo>
type:            page
generic:         false

role:            Point d'entrée de l'espace commerçant.

                 Présente les Workspaces accessibles à l'utilisateur
                 authentifié et permet de sélectionner l'espace
                 professionnel à administrer.

                 Un Workspace représente le périmètre de gestion
                 principal. Il peut regrouper plusieurs marques
                 (Brand), établissements physiques (Site), menus,
                 recettes, ingrédients et stocks.

                 Cette page ne représente donc ni une marque
                 ni un établissement physique.

                 Direction artistique :
                 - design SaaS inspiré de Rappi ;
                 - orange corail #FF5A36 ;
                 - arrière-plan #F6F7F9 ;
                 - surfaces blanches ;
                 - bordures discrètes ;
                 - hiérarchie typographique affirmée ;
                 - interface responsive.

                 Instrumentation debug : bandeau DEBUG StoreEntry affiché
                 si NODE_ENV !== "production" ou STORE_ENTRY_DEBUG=1.
                 Les logs sont préfixés [store-entry].

flow :           GET /store?q=&status=&role=&view=
                   → getSession (log [session])
                   → redirect si non authentifié
                   → listWorkspacesForUser
                   → redirect si un seul Workspace actif
                     et aucun autre Workspace
                   → filtres en mémoire
                   → StoreToolbar
                   → WorkspaceCard ou WorkspaceTable

ecosystem :      Store = [
                   "@/app/store/layout.tsx",
                   "@/app/store/page.tsx",
                   "@/app/store/[workspaceSlug]/layout.tsx",
                   "@/app/store/[workspaceSlug]/page.tsx",
                   "@/lib/auth/session",
                   "@/lib/server/store/workspaces/queries",
                   "@/components/store/workspaces/StoreToolbar",
                   "@/components/store/workspaces/WorkspaceCard",
                   "@/components/store/workspaces/WorkspaceTable",
                 ]

relatedFiles :   ["@/lib/server/store/workspaces/queries.ts",
                  "@/components/store/workspaces/StoreToolbar.tsx",
                  "@/components/store/workspaces/WorkspaceCard.tsx",
                  "@/components/store/workspaces/WorkspaceTable.tsx",
                  "@/app/store/[workspaceSlug]/layout.tsx",
                  "@/lib/auth/session.ts"]

imports :        [
                   "react",
                   "next/navigation",
                   "next/link",
                   "lucide-react",
                   "@/lib/auth/session",
                   "@/lib/server/store/workspaces/queries",
                   "@/components/store/workspaces/StoreToolbar",
                   "@/components/store/workspaces/WorkspaceCard",
                   "@/components/store/workspaces/WorkspaceTable",
                 ]

exports :        ["default"]

useBy :          []

userStories :    [
                   "*en tant que professionnel je veux consulter mes espaces professionnels",
                   "*en tant que professionnel je veux sélectionner un Workspace",
                   "*en tant que professionnel je veux rechercher et filtrer mes Workspaces",
                   "*en tant que professionnel je veux visualiser mon rôle et le statut de mes espaces",
                   "*en tant que professionnel je veux accéder rapidement à la gestion d'un Workspace",
                 ]

constraints :    [
                   "Les Workspaces affichés doivent être limités aux memberships de l'utilisateur",
                   "Ne pas confondre Workspace, Brand et Site",
                   "La page ne doit pas charger directement les données des marques",
                   "Les contrôles d'accès restent assurés côté serveur",
                   "Conserver les composants existants de sélection",
                   "Ne pas afficher de données métier fictives",
                 ]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";

import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  Layers3,
  Sparkles,
} from "lucide-react";

import { getSession } from "@/lib/auth/session";

import { listWorkspacesForUser } from "@/lib/server/store/workspaces/queries";

import { StoreToolbar } from "@/components/store/workspaces/StoreToolbar";
import { WorkspaceCard } from "@/components/store/workspaces/WorkspaceCard";
import { WorkspaceTable } from "@/components/store/workspaces/WorkspaceTable";

/* ------------------------------------------------------------------ */
/* Runtime & debug                                                     */
/* ------------------------------------------------------------------ */

const DEBUG =
  process.env.NODE_ENV !== "production" ||
  process.env.STORE_ENTRY_DEBUG === "1";

function dbg(step: string, ok: boolean, detail?: unknown): void {
  if (!DEBUG) return;
  const line = `[store-entry] ${ok ? "✅" : "❌"} ${step}`;
  if (detail === undefined) {
    console.log(line);
    return;
  }
  console.log(line, detail);
}

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type SearchParamValue = string | string[] | undefined;

type PageProps = {
  searchParams: Promise<Record<string, SearchParamValue>>;
};

type ViewMode = "cards" | "list";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function getParam(value: SearchParamValue): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function StoreEntryPage({ searchParams }: PageProps) {
  return (
    <main className="relative isolate min-h-[calc(100vh-64px)] overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 -z-10 h-96 w-96 rounded-full bg-[#FF5A36]/[0.06] blur-3xl"
      />

      <div className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Suspense fallback={<StoreEntrySkeleton />}>
          <StoreEntryContent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Server content                                                      */
/* ------------------------------------------------------------------ */

async function StoreEntryContent({ searchParams }: PageProps) {
  /* ------------------------------ */
  /* Authentication                 */
  /* ------------------------------ */

  let session;
  try {
    session = await getSession();
    dbg(
      "getSession",
      Boolean(session?.user?.id),
      session?.user
        ? { id: session.user.id, role: session.user.platformRole }
        : "null → redirect /auth/login",
    );
  } catch (e) {
    dbg("getSession:throw", false, e instanceof Error ? e.message : String(e));
    return <DebugFatal message="getSession a échoué" error={e} />;
  }

  if (!session?.user?.id) {
    redirect("/auth/login");
  }

  /* ------------------------------ */
  /* URL parameters                 */
  /* ------------------------------ */

  const sp = await searchParams;

  const q = getParam(sp.q).trim();
  const status = getParam(sp.status);
  const role = getParam(sp.role);

  // searchParams.view peut être une string ou un tableau.
  const viewParam = getParam(sp.view);

  const view: ViewMode = viewParam === "list" ? "list" : "cards";

  /* ------------------------------ */
  /* Workspace query                */
  /* ------------------------------ */

  let all;
  try {
    all = await listWorkspacesForUser(session.user.id);
    dbg("listWorkspacesForUser", true, {
      count: all.length,
      slugs: all.map((w) => `${w.slug}:${w.status}:${w.role}`),
    });
  } catch (e) {
    dbg(
      "listWorkspacesForUser:throw",
      false,
      e instanceof Error ? `${e.name}: ${e.message}` : String(e),
    );
    return <DebugFatal message="listWorkspacesForUser a échoué" error={e} />;
  }

  if (all.length === 0) {
    dbg("empty", true, "aucun workspace → EmptyState");
    return (
      <>
        {DEBUG && (
          <DebugBanner
            lines={[
              `user=${session.user.id}`,
              `role=${session.user.platformRole ?? "null"}`,
              "total=0 → EmptyState",
            ]}
          />
        )}
        <EmptyState />
      </>
    );
  }

  /* ------------------------------ */
  /* Automatic redirection          */
  /* ------------------------------ */

  const activeAll = all.filter((workspace) => {
    return workspace.status === "ACTIVE";
  });

  dbg("activeCount", true, {
    total: all.length,
    active: activeAll.length,
  });

  // Un seul Workspace au total et actif :
  // accès direct à son dashboard.
  if (activeAll.length === 1 && all.length === 1) {
    dbg("autoRedirect", true, `/store/${activeAll[0].slug}`);
    redirect(`/store/${activeAll[0].slug}`);
  }

  /* ------------------------------ */
  /* Filtering                      */
  /* ------------------------------ */

  const qLower = q.toLocaleLowerCase("fr");

  const filtered = all.filter((workspace) => {
    if (qLower) {
      const inName = workspace.name.toLocaleLowerCase("fr").includes(qLower);

      const inSlug = workspace.slug.toLocaleLowerCase("fr").includes(qLower);

      if (!inName && !inSlug) {
        return false;
      }
    }

    if (status && workspace.status !== status) {
      return false;
    }

    if (role && workspace.role !== role) {
      return false;
    }

    return true;
  });

  const hasFilters = Boolean(q || status || role);

  dbg("filtered", true, {
    filtered: filtered.length,
    hasFilters,
  });

  /* ------------------------------ */
  /* Rendering                      */
  /* ------------------------------ */

  return (
    <div className="space-y-8">
      {DEBUG && (
        <DebugBanner
          lines={[
            `user=${session.user.id}`,
            `role=${session.user.platformRole ?? "null"}`,
            `total=${all.length} active=${activeAll.length} filtered=${filtered.length}`,
          ]}
        />
      )}

      {/* ============================================================ */}
      {/* HERO                                                          */}
      {/* ============================================================ */}

      <header className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FFE0D7] bg-[#FFF1EC] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#E94F2D]">
            <Sparkles size={14} />
            Merchant Center
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-[#20242D] sm:text-4xl lg:text-[42px]">
              Mes espaces professionnels
            </h1>

            <p className="max-w-2xl text-sm leading-6 text-[#747B87] sm:text-base">
              Retrouvez et gérez vos espaces de travail. Chaque Workspace
              centralise vos marques, établissements, menus, recettes,
              ingrédients et stocks.
            </p>
          </div>
        </div>

        {/* Résumé global */}

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-3 rounded-2xl border border-[#EAECF0] bg-white px-4 py-3 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF1EC] text-[#FF5A36]">
              <BriefcaseBusiness size={19} />
            </div>

            <div>
              <p className="text-2xl font-extrabold leading-none text-[#20242D] tabular-nums">
                {all.length}
              </p>

              <p className="mt-1 text-[11px] font-medium text-[#89909B]">
                Espace{all.length > 1 ? "s" : ""} au total
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-[#EAECF0] bg-white px-4 py-3 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF9F0] text-[#169B56]">
              <CheckCircle2 size={19} />
            </div>

            <div>
              <p className="text-2xl font-extrabold leading-none text-[#20242D] tabular-nums">
                {activeAll.length}
              </p>

              <p className="mt-1 text-[11px] font-medium text-[#89909B]">
                Espace{activeAll.length > 1 ? "s" : ""} actif
                {activeAll.length > 1 ? "s" : ""}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* ============================================================ */}
      {/* WORKSPACE TOOLBAR                                             */}
      {/* ============================================================ */}

      <section
        aria-label="Recherche et filtres des espaces professionnels"
        className="rounded-2xl border border-[#EAECF0] bg-white p-3 shadow-sm sm:p-4"
      >
        <StoreToolbar
          view={view}
          q={q}
          status={status}
          role={role}
          totalCount={all.length}
          filteredCount={filtered.length}
          canCreate
        />
      </section>

      {/* ============================================================ */}
      {/* RESULTS HEADER                                                */}
      {/* ============================================================ */}

      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#20242D] text-white">
              <Layers3 size={17} />
            </div>

            <div>
              <h2 className="text-base font-bold text-[#20242D]">
                Vos Workspaces
              </h2>

              <p className="text-xs text-[#89909B]">
                {filtered.length} résultat{filtered.length > 1 ? "s" : ""}
                {hasFilters ? " correspondant aux filtres" : ""}
              </p>
            </div>
          </div>

          {hasFilters && (
            <Link
              href="/store"
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#FF5A36] transition hover:bg-[#FFF1EC]"
            >
              Effacer les filtres
              <ArrowRight size={14} />
            </Link>
          )}
        </div>

        {/* ======================================================== */}
        {/* EMPTY FILTER RESULTS                                      */}
        {/* ======================================================== */}

        {filtered.length === 0 ? (
          <NoResults q={q} hasFilters={hasFilters} />
        ) : view === "list" ? (
          /* ====================================================== */
          /* LIST VIEW                                               */
          /* ====================================================== */

          <div className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-sm">
            <WorkspaceTable workspaces={filtered} />
          </div>
        ) : (
          /* ====================================================== */
          /* CARD VIEW                                               */
          /* ====================================================== */

          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((workspace) => (
              <li key={workspace.id} className="min-w-0">
                <WorkspaceCard workspace={workspace} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ============================================================ */}
      {/* FOOTER INFORMATION                                           */}
      {/* ============================================================ */}

      <footer className="flex flex-col gap-2 border-t border-[#E9EBEF] pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[#89909B]">MiaMiamListo Merchant Center</p>

        <p className="text-xs text-[#89909B]">
          Gérez plusieurs marques et établissements depuis un seul espace.
        </p>
      </footer>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Empty state                                                         */
/* ------------------------------------------------------------------ */

function EmptyState() {
  return (
    <section className="flex min-h-[65vh] items-center justify-center py-10">
      <div className="w-full max-w-xl rounded-3xl border border-[#EAECF0] bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#FFF1EC] text-[#FF5A36]">
          <BriefcaseBusiness size={36} strokeWidth={1.7} />
        </div>

        <div className="mt-6 space-y-3">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#20242D]">
            Aucun espace professionnel
          </h1>

          <p className="mx-auto max-w-md text-sm leading-6 text-[#747B87]">
            Aucun Workspace n&apos;est actuellement associé à votre compte. Pour
            accéder à la gestion d&apos;une activité, vous devez être membre
            d&apos;un espace professionnel.
          </p>
        </div>

        <div className="mt-7 rounded-2xl bg-[#F8F9FB] p-4 text-left">
          <p className="text-sm font-semibold text-[#20242D]">
            Comment accéder à un Workspace ?
          </p>

          <p className="mt-1 text-xs leading-5 text-[#747B87]">
            Demandez à un administrateur de vous inviter dans son espace ou
            utilisez le parcours de création de Workspace lorsqu&apos;il est
            disponible sur votre compte.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* No results                                                          */
/* ------------------------------------------------------------------ */

function NoResults({ q, hasFilters }: { q: string; hasFilters: boolean }) {
  return (
    <section className="rounded-2xl border border-dashed border-[#DDE1E7] bg-white px-6 py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F6F7F9] text-[#89909B]">
        <BriefcaseBusiness size={25} />
      </div>

      <h3 className="mt-5 text-lg font-bold text-[#20242D]">Aucun résultat</h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#747B87]">
        {q
          ? `Aucun Workspace ne correspond à « ${q} ».`
          : "Aucun Workspace ne correspond aux filtres sélectionnés."}
      </p>

      {hasFilters && (
        <Link
          href="/store"
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-[#FF5A36] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#E94F2D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36] focus-visible:ring-offset-2"
        >
          Réinitialiser les filtres
          <ArrowRight size={16} />
        </Link>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Debug banner                                                        */
/* ------------------------------------------------------------------ */

function DebugBanner({ lines }: { lines: string[] }) {
  return (
    <section
      role="status"
      aria-live="polite"
      className="rounded-2xl border border-[#EAECF0] bg-[#0B1220] p-3 font-mono text-xs text-white"
    >
      <p className="mb-1 font-bold text-[#FF5A36]">DEBUG StoreEntry</p>
      {lines.map((l, i) => (
        <p key={i} className="text-[#C7CDD6]">
          {l}
        </p>
      ))}
      <p className="mt-2 text-[#89909B]">
        Logs complets : Vercel → Functions → filtre [store-entry] / [session]
      </p>
    </section>
  );
}

function DebugFatal({ message, error }: { message: string; error: unknown }) {
  const detail =
    error instanceof Error ? `${error.name}: ${error.message}` : String(error);

  return (
    <section className="rounded-2xl border border-red-300 bg-red-50 p-5">
      <p className="text-sm font-bold text-red-700">❌ {message}</p>
      <pre className="mt-2 overflow-auto rounded-lg bg-white p-3 text-xs text-red-600">
        {detail}
      </pre>
      <p className="mt-2 text-xs text-red-500">
        Regarde aussi les logs Vercel → Functions → filtre{" "}
        <code>[store-entry]</code> et <code>[session]</code>.
      </p>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Loading skeleton                                                    */
/* ------------------------------------------------------------------ */

function StoreEntrySkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div className="space-y-3">
          <div className="h-6 w-36 rounded-full bg-[#E9EBEF]" />
          <div className="h-10 w-80 max-w-full rounded-xl bg-[#E9EBEF]" />
          <div className="h-4 w-[420px] max-w-full rounded-lg bg-[#E9EBEF]" />
          <div className="h-4 w-64 max-w-full rounded-lg bg-[#E9EBEF]" />
        </div>

        <div className="flex gap-3">
          <div className="h-[66px] w-32 rounded-2xl bg-[#E9EBEF]" />
          <div className="h-[66px] w-32 rounded-2xl bg-[#E9EBEF]" />
        </div>
      </div>

      <div className="h-20 rounded-2xl bg-[#E9EBEF]" />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <div className="h-56 rounded-2xl bg-[#E9EBEF]" />
        <div className="h-56 rounded-2xl bg-[#E9EBEF]" />
        <div className="h-56 rounded-2xl bg-[#E9EBEF]" />
      </div>
    </div>
  );
}
