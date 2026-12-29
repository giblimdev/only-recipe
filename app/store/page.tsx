/*
path :           app/store/page.tsx
tag :            ["store", "workspace", "selector", "pro", "entree"]
projectId:       <UltimateBaseApp>
type :           page
generic:         false

role:            Entrée de l'espace professionnel. Affiche les workspaces
                 accessibles à l'utilisateur connecté, au choix en grille de
                 cartes ou en liste (toggle dans l'URL via ?view=grid|list,
                 défaut grid). Bouton « Créer un workspace » en haut. Si
                 aucun workspace : état vide qui invite à en créer un. Page
                 en lecture seule : la promotion platformRole = STORE_OWNER
                 se fait à la création du premier workspace (Server Action
                 createWorkspace).

flow:            StoreEntryPage (Server Component) →
                 1. getSession() → si pas de session, redirect /auth/login.
                 2. Lit searchParams.view ("grid" | "list", défaut "grid").
                 3. Récupère les Memberships ACTIVE de l'utilisateur
                    (avec workspace + logo) via Prisma.
                 4. Si aucune : affiche l'état vide avec CTA « Créer mon
                    premier workspace ».
                 5. Sinon : bouton « Créer un workspace » + toggle Grid/List
                    (liens ?view=grid / ?view=list) + rendu correspondant.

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
imports:         ["next/navigation", "next/link", "next/image",
                  "@/lib/auth/session",
                  "@/lib/db",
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
import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

type WorkspaceWithMembership = {
  id: string;
  slug: string;
  name: string;
  status: string;
  logoUrl: string | null;
  membershipRole: string;
};

type StoreSearchParams = {
  view?: string;
};

const ROLE_STYLES: Record<string, { label: string; className: string }> = {
  OWNER: { label: "Propriétaire", className: "bg-emerald-100 text-emerald-800 ring-emerald-200" },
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

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

async function loadWorkspaces(userId: string): Promise<WorkspaceWithMembership[]> {
  const memberships = await prisma.jointTableMembership.findMany({
    where: {
      userId,
      status: "ACTIVE",
      deletedAt: null,
      workspace: { deletedAt: null },
    },
    include: {
      workspace: {
        select: { id: true, slug: true, name: true, status: true, logoUrl: true },
      },
    },
    orderBy: { workspace: { name: "asc" } },
  });

  return memberships.map((m) => ({
    id: m.workspace.id,
    slug: m.workspace.slug,
    name: m.workspace.name,
    status: m.workspace.status,
    logoUrl: m.workspace.logoUrl,
    membershipRole: m.role,
  }));
}

export default async function StoreEntryPage({
  searchParams,
}: {
  searchParams: Promise<StoreSearchParams>;
}) {
  const session = await getSession();
  if (!session) redirect("/auth/login");

  const params = await searchParams;
  const view: "grid" | "list" = params.view === "list" ? "list" : "grid";

  const workspaces = await loadWorkspaces(session.user.id);
  const hasWorkspaces = workspaces.length > 0;
  const firstName = session.user.name ? session.user.name.split(" ")[0] : "";
  const greeting = firstName ? `Bonjour, ${firstName}` : "Bonjour";

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:py-16">
        <header className="mb-8 sm:mb-10">
          <div className="mb-3 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Espace professionnel
            </span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {greeting} 👋
          </h1>
          <p className="mt-2 max-w-2xl text-base text-slate-600 sm:text-lg">
            {hasWorkspaces
              ? "Choisissez un workspace pour continuer, ou créez-en un nouveau."
              : "Vous n\u2019avez pas encore de workspace. Créez-en un pour commencer à collaborer avec votre équipe."}
          </p>
        </header>

        {hasWorkspaces ? (
          <section aria-labelledby="workspaces-heading">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2
                id="workspaces-heading"
                className="text-lg font-semibold text-slate-900 sm:text-xl"
              >
                Vos workspaces
                <span className="ml-2 inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                  {workspaces.length}
                </span>
              </h2>

              <div className="flex items-center gap-2">
                {/* Toggle Grid / List */}
                <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-sm">
                  <Link
                    href="/store?view=grid"
                    aria-label="Vue grille"
                    aria-current={view === "grid" ? "page" : undefined}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      view === "grid"
                        ? "bg-emerald-600 text-white"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <svg
                      className="size-3.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
                      />
                    </svg>
                    Grille
                  </Link>
                  <Link
                    href="/store?view=list"
                    aria-label="Vue liste"
                    aria-current={view === "list" ? "page" : undefined}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      view === "list"
                        ? "bg-emerald-600 text-white"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <svg
                      className="size-3.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                      />
                    </svg>
                    Liste
                  </Link>
                </div>

                <Link href="/store/onboarding">
                  <Button
                    type="button"
                    variant="default"
                    className="bg-emerald-600 hover:bg-emerald-700"
                  >
                    + Créer un workspace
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

                  return (
                    <li key={workspace.id}>
                      <Link
                        href={`/store/${workspace.slug}/dashboard`}
                        className="group block h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                      >
                        <div className="flex items-start gap-4">
                          <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100 ring-1 ring-slate-200">
                            {workspace.logoUrl ? (
                              <Image
                                src={workspace.logoUrl}
                                alt={`Logo de ${workspace.name}`}
                                fill
                                sizes="56px"
                                className="object-cover"
                              />
                            ) : (
                              <span className="flex size-full items-center justify-center text-sm font-bold text-emerald-700">
                                {initials}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="truncate text-base font-semibold text-slate-900 group-hover:text-emerald-700">
                              {workspace.name}
                            </h3>
                            <p className="mt-0.5 truncate text-xs text-slate-500">
                              /{workspace.slug}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${role.className}`}
                          >
                            {role.label}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${status.className}`}
                          >
                            <span className={`size-1.5 rounded-full ${status.dot}`} aria-hidden="true" />
                            {status.label}
                          </span>
                        </div>

                        <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                          <span>Ouvrir le dashboard</span>
                          <svg
                            className="size-4 text-emerald-600 transition-transform group-hover:translate-x-0.5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth="2"
                            aria-hidden="true"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <ul className="flex flex-col gap-2">
                {workspaces.map((workspace) => {
                  const role = ROLE_STYLES[workspace.membershipRole] ?? ROLE_STYLES.MEMBER;
                  const status = STATUS_STYLES[workspace.status] ?? STATUS_STYLES.ARCHIVED;
                  const initials = getInitials(workspace.name) || "WS";

                  return (
                    <li key={workspace.id}>
                      <Link
                        href={`/store/${workspace.slug}/dashboard`}
                        className="group flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-all hover:border-emerald-300 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 sm:p-4"
                      >
                        <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-emerald-100 to-teal-100 ring-1 ring-slate-200 sm:size-12">
                          {workspace.logoUrl ? (
                            <Image
                              src={workspace.logoUrl}
                              alt={`Logo de ${workspace.name}`}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          ) : (
                            <span className="flex size-full items-center justify-center text-xs font-bold text-emerald-700">
                              {initials}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-sm font-semibold text-slate-900 group-hover:text-emerald-700 sm:text-base">
                            {workspace.name}
                          </h3>
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            /{workspace.slug}
                          </p>
                        </div>

                        <div className="hidden shrink-0 items-center gap-2 sm:flex">
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${role.className}`}
                          >
                            {role.label}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${status.className}`}
                          >
                            <span className={`size-1.5 rounded-full ${status.dot}`} aria-hidden="true" />
                            {status.label}
                          </span>
                        </div>

                        <svg
                          className="size-4 shrink-0 text-emerald-600 transition-transform group-hover:translate-x-0.5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="2"
                          aria-hidden="true"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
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
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="bg-gradient-to-br from-emerald-50 via-teal-50 to-emerald-50 px-6 py-12 text-center sm:px-10 sm:py-16">
              <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-emerald-100 ring-8 ring-emerald-50">
                <svg
                  className="size-10 text-emerald-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
                  />
                </svg>
              </div>
              <h2
                id="empty-heading"
                className="text-xl font-bold text-slate-900 sm:text-2xl"
              >
                Vous n&apos;avez pas encore de workspace
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm text-slate-600 sm:text-base">
                Vous n&apos;avez pas encore de workspace. Créez-en un pour
                commencer à collaborer avec votre équipe.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link href="/store/onboarding" className="w-full sm:w-auto">
                  <Button
                    type="button"
                    variant="default"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 sm:w-auto"
                  >
                    Créer mon premier workspace
                  </Button>
                </Link>
                <Link href="/" className="w-full sm:w-auto">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full sm:w-auto"
                  >
                    Retour à l&apos;accueil
                  </Button>
                </Link>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}