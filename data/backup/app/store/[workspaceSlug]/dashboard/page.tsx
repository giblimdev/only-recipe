/*
path :           app/store/[workspaceSlug]/dashboard/page.tsx
tag :            ["store", "dashboard", "workspace", "pro", "page"]
projectId:       <MiamMiamListo>
type :           page
generic:         false

role:            Dashboard d'un workspace. Affiche les indicateurs clés
                 (statut du workspace, nombre de marques, sites, recettes,
                 commandes du jour) et des raccourcis vers les sections
                 principales (marques, sites, menus, recettes, commandes,
                 équipe). Si le workspace n'a pas encore de marque, affiche
                 une checklist d'onboarding avec un CTA vers l'étape
                 suivante. Shell statique + contenu sous <Suspense>.

flow:            DashboardPage (sync) → <Suspense> → DashboardContent
                 (async) → params(workspaceSlug) → getSession() →
                 prisma.workspace (par slug, non supprimé) → membership
                 (workspaceId_userId) OWNER/ADMIN/MEMBER/GUEST → charge
                 compteurs via Promise.all → rendu selon état (checklist
                 si 0 marque, sinon KPI + raccourcis).

ecosystem:       Store = [
                   "@/app/store/layout.tsx",
                   "@/app/store/page.tsx",
                   "@/app/store/onboarding/page.tsx",
                   "@/app/store/[workspaceSlug]/layout.tsx",
                   "@/app/store/[workspaceSlug]/dashboard/page.tsx",
                   "@/app/store/[workspaceSlug]/onboarding/layout.tsx",
                   "@/app/store/[workspaceSlug]/onboarding/brand/page.tsx",
                   "@/lib/auth/session.ts",
                   "@/lib/validations/workspace.ts",
                 ]
relatedFiles:    ["@/app/store/[workspaceSlug]/layout.tsx",
                  "@/app/store/[workspaceSlug]/onboarding/brand/page.tsx",
                  "@/lib/auth/session.ts"]
imports:         ["react", "next/navigation", "next/link",
                  "@/lib/auth/session", "@/lib/prisma",
                  "@/components/ui/button"]
exports:         ["default"]
useBy:           ["@/app/store/page.tsx"]

userStories:     ["*en tant que professionnel je veux voir l'état de mon workspace en un coup d'œil",
                  "*en tant que professionnel je veux être guidé pour créer ma première marque",
                  "*en tant que professionnel je veux accéder rapidement aux sections principales"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";

type WorkspaceContext = {
  workspace: {
    id: string;
    name: string;
    slug: string;
    status: string;
  };
  membershipRole: string;
};

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-10 w-64 animate-pulse rounded-lg bg-slate-200" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-100" />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-2xl bg-slate-100" />
        ))}
      </div>
    </div>
  );
}

async function loadContext(
  workspaceSlug: string,
  userId: string,
): Promise<WorkspaceContext | null> {
  const workspace = await prisma.workspace.findUnique({
    where: { slug: workspaceSlug },
    select: { id: true, name: true, slug: true, status: true, deletedAt: true },
  });
  if (!workspace || workspace.deletedAt) return null;

  const membership = await prisma.jointTableMembership.findUnique({
    where: {
      workspaceId_userId: { workspaceId: workspace.id, userId },
    },
    select: { role: true, status: true },
  });
  if (!membership || membership.status !== "ACTIVE") return null;

  return {
    workspace: {
      id: workspace.id,
      name: workspace.name,
      slug: workspace.slug,
      status: workspace.status,
    },
    membershipRole: membership.role,
  };
}

async function loadCounters(workspaceId: string) {
  const [brands, sites, recipes, menus] = await Promise.all([
    prisma.brand.count({
      where: { workspaceId, deletedAt: null },
    }),
    prisma.site.count({
      where: { workspaceId, deletedAt: null },
    }),
    prisma.recipe.count({
      where: { workspaceId, deletedAt: null },
    }),
    prisma.menu.count({
      where: { workspaceId, deletedAt: null },
    }),
  ]);
  return { brands, sites, recipes, menus };
}

const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  PENDING_REVIEW: {
    label: "En attente de validation",
    className: "bg-amber-100 text-amber-800 ring-amber-200",
  },
  ACTIVE: {
    label: "Actif",
    className: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  },
  SUSPENDED: {
    label: "Suspendu",
    className: "bg-red-100 text-red-800 ring-red-200",
  },
  ARCHIVED: {
    label: "Archivé",
    className: "bg-slate-100 text-slate-600 ring-slate-200",
  },
};

const ROLE_LABELS: Record<string, string> = {
  OWNER: "Propriétaire",
  ADMIN: "Admin",
  MEMBER: "Membre",
  GUEST: "Invité",
};

async function DashboardContent({
  workspaceSlug,
}: {
  workspaceSlug: string;
}) {
  const session = await getSession();
  if (!session) redirect("/auth/login");

  const context = await loadContext(workspaceSlug, session.user.id);
  if (!context) notFound();

  const { workspace, membershipRole } = context;
  const counters = await loadCounters(workspace.id);

  const status = STATUS_STYLES[workspace.status] ?? STATUS_STYLES.ARCHIVED;
  const roleLabel = ROLE_LABELS[membershipRole] ?? membershipRole;
  const firstName = session.user.name ? session.user.name.split(" ")[0] : "";

  const needsOnboarding = counters.brands === 0;
  const canEdit =
    membershipRole === "OWNER" || membershipRole === "ADMIN";

  return (
    <>
      <header className="mb-8 sm:mb-10">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-red-700 ring-1 ring-red-200">
            <svg
              className="size-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.5"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349M3.75 21V9.349m0 0a3.001 3.001 0 001.818-5.456A2.25 2.25 0 013.75 3.75m0 5.599a3.001 3.001 0 01-1.818-5.456A2.25 2.25 0 013.75 3.75m0 0h16.5m0 0a2.25 2.25 0 01-1.818 1.843 3.001 3.001 0 001.818 5.456m0 0v3.5"
              />
            </svg>
            {workspace.name}
          </span>
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${status.className}`}
          >
            {status.label}
          </span>
          <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
            {roleLabel}
          </span>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          {firstName ? `Bonjour, ${firstName}` : "Bonjour"} 👋
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-600 sm:text-lg">
          {needsOnboarding
            ? "Finalisez la configuration de votre workspace pour commencer à vendre."
            : "Voici l'activité de votre workspace en un coup d'œil."}
        </p>
      </header>

      {/* Bandeau d'alerte si le workspace est en attente */}
      {workspace.status === "PENDING_REVIEW" && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <svg
              className="mt-0.5 size-5 shrink-0 text-amber-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
              />
            </svg>
            <div className="flex-1">
              <p className="text-sm font-semibold text-amber-900">
                Votre workspace est en attente de validation
              </p>
              <p className="mt-1 text-sm text-amber-800">
                Complétez les informations légales et les étapes d&apos;onboarding
                pour activer votre espace.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Checklist d'onboarding si pas de marque */}
      {needsOnboarding ? (
        <section
          aria-labelledby="setup-heading"
          className="overflow-hidden rounded-3xl border border-orange-200 bg-white shadow-lg"
        >
          <div className="relative overflow-hidden bg-gradient-to-br from-red-50 via-orange-50 to-amber-50 px-6 py-10 text-center sm:px-12 sm:py-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-16 -top-16 size-48 rounded-full bg-red-200/40 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -right-16 size-56 rounded-full bg-orange-200/40 blur-3xl"
            />
            <div className="relative">
              <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-red-500 to-orange-500 shadow-xl ring-8 ring-white/60">
                <svg
                  className="size-10 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 4.5v15m7.5-7.5h-15"
                  />
                </svg>
              </div>
              <h2
                id="setup-heading"
                className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
              >
                Créez votre première marque
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm text-slate-600 sm:text-base">
                Une marque regroupe vos menus et recettes. C&apos;est la première
                étape pour vendre sur MiamMiamListo.
              </p>
              {canEdit ? (
                <div className="mt-8">
                  <Link
                    href={`/store/${workspace.slug}/onboarding/brand`}
                  >
                    <Button
                      type="button"
                      className="h-12 bg-gradient-to-r from-red-600 to-orange-500 px-6 text-base font-bold text-white shadow-lg hover:from-red-700 hover:to-orange-600 hover:shadow-xl"
                    >
                      Créer ma première marque
                      <svg
                        className="ml-2 size-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                        />
                      </svg>
                    </Button>
                  </Link>
                </div>
              ) : (
                <p className="mt-6 text-sm text-slate-500">
                  Seuls les administrateurs peuvent créer une marque.
                </p>
              )}
            </div>
          </div>
        </section>
      ) : (
        <>
          {/* KPI */}
          <section
            aria-labelledby="kpi-heading"
            className="mb-8"
          >
            <h2 id="kpi-heading" className="sr-only">
              Indicateurs
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <li className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Marques
                  </span>
                  <span className="inline-flex size-9 items-center justify-center rounded-lg bg-red-100 text-red-600">
                    <svg
                      className="size-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349M3.75 21V9.349"
                      />
                    </svg>
                  </span>
                </div>
                <div className="mt-3 text-3xl font-extrabold text-slate-900">
                  {counters.brands}
                </div>
              </li>
              <li className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Sites
                  </span>
                  <span className="inline-flex size-9 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
                    <svg
                      className="size-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                      />
                    </svg>
                  </span>
                </div>
                <div className="mt-3 text-3xl font-extrabold text-slate-900">
                  {counters.sites}
                </div>
              </li>
              <li className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Recettes
                  </span>
                  <span className="inline-flex size-9 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                    <svg
                      className="size-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
                      />
                    </svg>
                  </span>
                </div>
                <div className="mt-3 text-3xl font-extrabold text-slate-900">
                  {counters.recipes}
                </div>
              </li>
              <li className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Menus
                  </span>
                  <span className="inline-flex size-9 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                    <svg
                      className="size-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM3.75 12h.007v.008H3.75V12zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm-.375 5.25h.007v.008H3.75v-.008zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
                      />
                    </svg>
                  </span>
                </div>
                <div className="mt-3 text-3xl font-extrabold text-slate-900">
                  {counters.menus}
                </div>
              </li>
            </ul>
          </section>

          {/* Raccourcis */}
          <section aria-labelledby="shortcuts-heading">
            <h2
              id="shortcuts-heading"
              className="mb-4 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl"
            >
              Raccourcis
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  href: `/store/${workspace.slug}/brands`,
                  title: "Marques",
                  description: "Gérez vos enseignes.",
                  color: "red",
                },
                {
                  href: `/store/${workspace.slug}/sites`,
                  title: "Sites",
                  description: "Vos cuisines physiques.",
                  color: "orange",
                },
                {
                  href: `/store/${workspace.slug}/menus`,
                  title: "Menus",
                  description: "Cartes et articles.",
                  color: "amber",
                },
                {
                  href: `/store/${workspace.slug}/recipes`,
                  title: "Recettes",
                  description: "Fiches techniques.",
                  color: "blue",
                },
                {
                  href: `/store/${workspace.slug}/orders`,
                  title: "Commandes",
                  description: "Suivi des commandes.",
                  color: "emerald",
                },
                {
                  href: `/store/${workspace.slug}/members`,
                  title: "Équipe",
                  description: "Membres et invitations.",
                  color: "slate",
                },
              ].map((shortcut) => (
                <li key={shortcut.href}>
                  <Link
                    href={shortcut.href}
                    className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-orange-300 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
                  >
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-extrabold tracking-tight text-slate-900 group-hover:text-orange-600">
                        {shortcut.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {shortcut.description}
                      </p>
                    </div>
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-600 transition-all group-hover:bg-orange-500 group-hover:text-white">
                      <svg
                        className="size-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </>
  );
}

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ workspaceSlug: string }>;
}) {
  const { workspaceSlug } = await params;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:py-16">
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent workspaceSlug={workspaceSlug} />
      </Suspense>
    </div>
  );
}