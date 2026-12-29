/*
path :           app/store/page.tsx
tag :            ["store", "workspace", "selector", "pro", "entree"]
projectId:       <MiamMiamListo>
type :           page
generic:         false

role:            Entrée de l'espace professionnel. Shell statique + zone
                 dynamique streamée dans <Suspense> qui lit la session, les
                 searchParams (?view=grid|list) et les workspaces. Toggle
                 Grid/List dans l'URL. État vide si aucun workspace. Page en
                 lecture seule. Palette MiamMiamListo : rouge corail
                 (#e63946), orange (#ff8c42), bleu (#1d3557). Style
                 app de livraison type Rappi / Uber Eats / Deliveroo :
                 badges flottants, cartes colorées, header expressif,
                 animations hover, mobile first.

flow:            StoreEntryPage (sync) → rend le shell + <Suspense> →
                 StoreContent (async) → await searchParams → getSession() →
                 loadWorkspaces() → rendu grille/liste ou état vide.

ecosystem:       Store = [
                   "@/app/store/page.tsx",
                   "@/app/store/layout.tsx",
                   "@/app/store/onboarding/page.tsx",
                   "@/app/store/[workspaceSlug]/layout.tsx",
                   "@/lib/auth/session.ts",
                   "@/lib/validations/workspace.ts",
                 ]
relatedFiles:    ["@/lib/auth/session.ts",
                  "@/app/store/onboarding/page.tsx"]
imports:         ["react", "next/navigation", "next/link",
                  "@/lib/auth/session",
                  "@/lib/prisma",
                  "@/components/ui/button"]
exports:         ["default"]
useBy:           ["@/app/auth/login/page.tsx"]

userStories:     ["*en tant que professionnel je veux choisir mon workspace",
                  "*en tant que professionnel je veux créer un nouveau workspace",
                  "*en tant que professionnel je veux basculer entre vue grille et vue liste"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";

type WorkspaceWithMembership = {
  id: string;
  slug: string;
  name: string;
  status: string;
  membershipRole: string;
};

type StoreSearchParams = {
  view?: string;
};

const ROLE_STYLES: Record<string, { label: string; className: string }> = {
  OWNER: { label: "Propriétaire", className: "bg-red-100 text-red-800 ring-red-200" },
  ADMIN: { label: "Admin", className: "bg-blue-100 text-blue-800 ring-blue-200" },
  MEMBER: { label: "Membre", className: "bg-slate-100 text-slate-700 ring-slate-200" },
  GUEST: { label: "Invité", className: "bg-amber-100 text-amber-800 ring-amber-200" },
};

const STATUS_STYLES: Record<string, { label: string; className: string; dot: string }> = {
  ACTIVE: { label: "Actif", className: "bg-emerald-50 text-emerald-700 ring-emerald-200", dot: "bg-emerald-500" },
  PENDING_REVIEW: { label: "En attente", className: "bg-amber-50 text-amber-700 ring-amber-200", dot: "bg-amber-500" },
  SUSPENDED: { label: "Suspendu", className: "bg-red-50 text-red-700 ring-red-200", dot: "bg-red-500" },
  ARCHIVED: { label: "Archivé", className: "bg-slate-100 text-slate-600 ring-slate-200", dot: "bg-slate-400" },
};

const GRADIENT_PALETTE = [
  "from-red-500 to-orange-500",
  "from-orange-500 to-amber-500",
  "from-rose-500 to-red-500",
  "from-amber-500 to-orange-500",
  "from-red-600 to-rose-500",
  "from-orange-600 to-red-500",
];

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function getGradientForName(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return GRADIENT_PALETTE[hash % GRADIENT_PALETTE.length];
}

async function loadWorkspaces(userId: string): Promise<WorkspaceWithMembership[]> {
  const memberships = await prisma.jointTableMembership.findMany({
    where: {
      userId,
      status: "ACTIVE",
      workspace: { deletedAt: null },
    },
    include: {
      workspace: {
        select: { id: true, slug: true, name: true, status: true },
      },
    },
    orderBy: { workspace: { name: "asc" } },
  });

  return memberships.map((m) => ({
    id: m.workspace.id,
    slug: m.workspace.slug,
    name: m.workspace.name,
    status: m.workspace.status,
    membershipRole: m.role,
  }));
}

function StoreSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="h-6 w-36 animate-pulse rounded-full bg-red-100" />
        <div className="h-10 w-64 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-5 w-full max-w-xl animate-pulse rounded bg-slate-100" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-44 animate-pulse rounded-2xl bg-slate-100" />
        ))}
      </div>
    </div>
  );
}

async function StoreContent({
  searchParams,
}: {
  searchParams: Promise<StoreSearchParams>;
}) {
  const params = await searchParams;
  const view: "grid" | "list" = params.view === "list" ? "list" : "grid";

  const session = await getSession();
  if (!session) redirect("/auth/login");

  const workspaces = await loadWorkspaces(session.user.id);
  const hasWorkspaces = workspaces.length > 0;
  const firstName = session.user.name ? session.user.name.split(" ")[0] : "";
  const greeting = firstName ? `Bonjour, ${firstName}` : "Bonjour";

  return (
    <>
      <header className="mb-10 sm:mb-12">
        <div className="mb-4 flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-red-700 ring-1 ring-red-200">
            <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349M3.75 21V9.349m0 0a3.001 3.001 0 001.818-5.456A2.25 2.25 0 013.75 3.75m0 5.599a3.001 3.001 0 01-1.818-5.456A2.25 2.25 0 013.75 3.75m0 0h16.5m0 0a2.25 2.25 0 01-1.818 1.843 3.001 3.001 0 001.818 5.456m0 0v3.5" />
            </svg>
            Espace professionnel
          </span>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          {greeting} <span className="inline-block">👋</span>
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-600 sm:text-lg">
          {hasWorkspaces
            ? "Choisissez un workspace pour continuer, ou créez-en un nouveau."
            : "Vous n\u2019avez pas encore de workspace. Créez-en un pour commencer à collaborer avec votre équipe."}
        </p>
      </header>

      {hasWorkspaces ? (
        <section aria-labelledby="workspaces-heading">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2
              id="workspaces-heading"
              className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl"
            >
              Vos workspaces
              <span className="ml-2 inline-flex items-center rounded-full bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
                {workspaces.length}
              </span>
            </h2>

            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
                <Link
                  href="/store?view=grid"
                  aria-label="Vue grille"
                  aria-current={view === "grid" ? "page" : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-all ${
                    view === "grid"
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-md"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
                  </svg>
                  Grille
                </Link>
                <Link
                  href="/store?view=list"
                  aria-label="Vue liste"
                  aria-current={view === "list" ? "page" : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-all ${
                    view === "list"
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-md"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                  </svg>
                  Liste
                </Link>
              </div>

              <Link href="/store/onboarding">
                <Button
                  type="button"
                  variant="default"
                  className="h-10 bg-gradient-to-r from-red-600 to-orange-500 font-semibold text-white shadow-md hover:from-red-700 hover:to-orange-600 hover:shadow-lg"
                >
                  <svg className="mr-1.5 size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                  Créer un workspace
                </Button>
              </Link>
            </div>
          </div>

          {view === "grid" ? (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {workspaces.map((workspace) => {
                const role = ROLE_STYLES[workspace.membershipRole] ?? ROLE_STYLES.MEMBER;
                const status = STATUS_STYLES[workspace.status] ?? STATUS_STYLES.ARCHIVED;
                const initials = getInitials(workspace.name) || "WS";
                const gradient = getGradientForName(workspace.name);

                return (
                  <li key={workspace.id}>
                    <Link
                      href={`/store/${workspace.slug}/dashboard`}
                      className="group relative block h-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-orange-300 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
                    >
                      {/* Badge statut flottant */}
                      <span
                        className={`absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${status.className}`}
                      >
                        <span className={`size-1.5 rounded-full ${status.dot}`} aria-hidden="true" />
                        {status.label}
                      </span>

                      <div className="flex items-start gap-4">
                        <div
                          className={`flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} shadow-lg ring-2 ring-white`}
                        >
                          <span className="text-lg font-extrabold text-white drop-shadow">{initials}</span>
                        </div>
                        <div className="min-w-0 flex-1 pr-16">
                          <h3 className="truncate text-lg font-extrabold tracking-tight text-slate-900 group-hover:text-orange-600">
                            {workspace.name}
                          </h3>
                          <p className="mt-0.5 truncate text-xs font-medium text-slate-500">/{workspace.slug}</p>
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-2">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${role.className}`}>
                          {role.label}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 transition-transform group-hover:translate-x-1">
                          Ouvrir
                          <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                          </svg>
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <ul className="flex flex-col gap-3">
              {workspaces.map((workspace) => {
                const role = ROLE_STYLES[workspace.membershipRole] ?? ROLE_STYLES.MEMBER;
                const status = STATUS_STYLES[workspace.status] ?? STATUS_STYLES.ARCHIVED;
                const initials = getInitials(workspace.name) || "WS";
                const gradient = getGradientForName(workspace.name);

                return (
                  <li key={workspace.id}>
                    <Link
                      href={`/store/${workspace.slug}/dashboard`}
                      className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
                    >
                      <div
                        className={`flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${gradient} shadow-md ring-2 ring-white`}
                      >
                        <span className="text-base font-extrabold text-white drop-shadow">{initials}</span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-base font-extrabold tracking-tight text-slate-900 group-hover:text-orange-600 sm:text-lg">
                          {workspace.name}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${role.className}`}>
                            {role.label}
                          </span>
                          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${status.className}`}>
                            <span className={`size-1.5 rounded-full ${status.dot}`} aria-hidden="true" />
                            {status.label}
                          </span>
                        </div>
                      </div>

                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-600 transition-all group-hover:bg-orange-500 group-hover:text-white">
                        <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ) : (
        <section
          aria-labelledby="empty-heading"
          className="overflow-hidden rounded-3xl border border-orange-200 bg-white shadow-lg"
        >
          <div className="relative overflow-hidden bg-gradient-to-br from-red-50 via-orange-50 to-amber-50 px-6 py-14 text-center sm:px-12 sm:py-20">
            {/* Décor bulles */}
            <div aria-hidden="true" className="pointer-events-none absolute -left-16 -top-16 size-48 rounded-full bg-red-200/40 blur-3xl" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -right-16 size-56 rounded-full bg-orange-200/40 blur-3xl" />

            <div className="relative">
              <div className="mx-auto mb-6 flex size-24 items-center justify-center rounded-full bg-gradient-to-br from-red-500 to-orange-500 shadow-xl ring-8 ring-white/60">
                <svg className="size-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349M3.75 21V9.349m0 0a3.001 3.001 0 001.818-5.456A2.25 2.25 0 013.75 3.75m0 5.599a3.001 3.001 0 01-1.818-5.456A2.25 2.25 0 013.75 3.75m0 0h16.5m0 0a2.25 2.25 0 01-1.818 1.843 3.001 3.001 0 001.818 5.456m0 0v3.5" />
                </svg>
              </div>

              <h2
                id="empty-heading"
                className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
              >
                Vous n&apos;avez pas encore de workspace
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm text-slate-600 sm:text-base">
                Créez votre premier espace professionnel pour commencer à
                collaborer avec votre équipe.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link href="/store/onboarding" className="w-full sm:w-auto">
                  <Button
                    type="button"
                    variant="default"
                    className="h-12 w-full bg-gradient-to-r from-red-600 to-orange-500 px-6 text-base font-bold text-white shadow-lg hover:from-red-700 hover:to-orange-600 hover:shadow-xl sm:w-auto"
                  >
                    <svg className="mr-2 size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    Créer mon premier workspace
                  </Button>
                </Link>
              </div>

              <Link
                href="/"
                className="mt-5 inline-block text-sm font-medium text-slate-500 underline-offset-4 hover:text-orange-600 hover:underline"
              >
                Retour à l&apos;accueil
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}

export default function StoreEntryPage({
  searchParams,
}: {
  searchParams: Promise<StoreSearchParams>;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/40 via-white to-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:py-16">
        <Suspense fallback={<StoreSkeleton />}>
          <StoreContent searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}