/*
path :           app/store/[workspaceSlug]/layout.tsx
tag :            ["store", "workspace", "layout", "shell", "navigation", "server-component", "suspense"]
projectId :      <MiamMiamListo>
type :           layout
generic :        false

role :           Layout de gestion d'un Workspace.

                 Frontière d'authentification, d'autorisation
                 et de navigation de toutes les routes :
                 /store/[workspaceSlug]/*

                 Responsabilités :
                 - afficher un fallback statique pendant le chargement ;
                 - vérifier la session Better Auth ;
                 - récupérer le Workspace par son slug ;
                 - refuser les Workspaces absents ou supprimés ;
                 - vérifier le Membership ACTIVE ;
                 - afficher le shell commerçant ;
                 - fournir la navigation responsive.

                 IMPORTANT Next.js 16 :
                 le layout exporté est synchrone.
                 Les accès à params, headers() via getSession(),
                 Prisma et les données non mises en cache sont
                 réalisés dans WorkspaceLayoutContent, sous
                 une frontière React Suspense.

                 Le fallback ne contient aucune donnée dynamique
                 et ne transmet pas children.

flow :           GET /store/[workspaceSlug]/*
                   → WorkspaceLayout (synchrone)
                   → Suspense
                     ├── WorkspaceLayoutFallback
                     └── WorkspaceLayoutContent
                           → await params
                           → getSession
                           → getWorkspaceBySlug
                           → vérification deletedAt
                           → assertMembershipActive
                           → StoreWorkspaceShell
                           → children

ecosystem :      Workspace = [
                   "@/app/layout.tsx",
                   "@/app/store/layout.tsx",
                   "@/app/store/[workspaceSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/menus/page.tsx",
                   "@/app/store/[workspaceSlug]/ingredients/page.tsx",
                   "@/app/store/[workspaceSlug]/recipes/page.tsx",
                   "@/app/store/[workspaceSlug]/modifier-groups/page.tsx",
                   "@/app/store/[workspaceSlug]/stock/page.tsx",
                   "@/app/store/[workspaceSlug]/stock/movements/page.tsx",
                   "@/app/store/[workspaceSlug]/settings/page.tsx",
                 ]

relatedFiles :   [
                   "@/lib/auth/session.ts",
                   "@/lib/server/store/workspaces/guards.ts",
                   "@/lib/server/store/workspaces/queries.ts",
                   "@/app/layout.tsx",
                   "@/app/store/[workspaceSlug]/page.tsx",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "next/link",
                   "lucide-react",
                   "@/lib/auth/session",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/workspaces/queries",
                 ]

exports :        ["default"]

useBy :          [
                   "Toutes les pages de app/store/[workspaceSlug]/"
                 ]

userStories :    [
                   "*en tant que professionnel je veux retrouver une navigation cohérente dans mon Workspace",
                   "*en tant que professionnel je veux accéder uniquement aux Workspaces dont je suis membre actif",
                   "*en tant que professionnel je veux retrouver les modules de gestion depuis toutes les pages",
                   "*en tant que professionnel je veux identifier clairement le Workspace courant"
                 ]

constraints :    [
                   "Le Header global est fourni par app/layout.tsx",
                   "Ne pas dupliquer le Header global",
                   "Contrôle d'accès côté serveur",
                   "Accès Prisma limité au workspaceId autorisé",
                   "Les accès dynamiques sont sous Suspense",
                   "Le fallback ne contient pas children",
                   "Ne pas ajouter de routes non confirmées"
                 ]

design :         [
                   "Identité MiaMiamListo inspirée de Rappi",
                   "Orange corail #FF5A36",
                   "Sidebar anthracite #20242D",
                   "Arrière-plan #F6F7F9",
                   "Navigation responsive"
                 ]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { Suspense, type ReactNode } from "react";

import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import {
  ArrowLeftRight,
  ArrowUpRight,
  BookOpen,
  Boxes,
  ChevronRight,
  ClipboardList,
  CookingPot,
  LayoutDashboard,
  Package,
  Settings2,
  Store,
  Warehouse,
  type LucideIcon,
} from "lucide-react";

import { getSession } from "@/lib/auth/session";

import {
  assertMembershipActive,
  WorkspaceGuardError,
} from "@/lib/server/store/workspaces/guards";

import { getWorkspaceBySlug } from "@/lib/server/store/workspaces/queries";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type WorkspaceLayoutProps = {
  readonly children: ReactNode;
  readonly params: Promise<{
    workspaceSlug: string;
  }>;
};

type WorkspaceRecord = NonNullable<
  Awaited<ReturnType<typeof getWorkspaceBySlug>>
>;

type NavigationItem = {
  readonly label: string;
  readonly href: string;
  readonly icon: LucideIcon;
};

type NavigationGroup = {
  readonly label: string;
  readonly items: readonly NavigationItem[];
};

/* ------------------------------------------------------------------ */
/* Navigation configuration                                            */
/* ------------------------------------------------------------------ */

const NAVIGATION_GROUPS: readonly NavigationGroup[] = [
  {
    label: "Général",
    items: [
      {
        label: "Tableau de bord",
        href: "",
        icon: LayoutDashboard,
      },
    ],
  },

  {
    label: "Catalogue",
    items: [
      {
        label: "Menus",
        href: "/menus",
        icon: ClipboardList,
      },
      {
        label: "Ingrédients",
        href: "/ingredients",
        icon: Package,
      },
      {
        label: "Recettes",
        href: "/recipes",
        icon: CookingPot,
      },
      {
        label: "Groupes de modificateurs",
        href: "/modifier-groups",
        icon: Boxes,
      },
    ],
  },

  {
    label: "Gestion des stocks",
    items: [
      {
        label: "Vue du stock",
        href: "/stock",
        icon: Warehouse,
      },
      {
        label: "Mouvements",
        href: "/stock/movements",
        icon: ArrowLeftRight,
      },
    ],
  },

  {
    label: "Administration",
    items: [
      {
        label: "Paramètres",
        href: "/settings",
        icon: Settings2,
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Workspace status                                                    */
/* ------------------------------------------------------------------ */

const WORKSPACE_STATUS: Record<
  string,
  {
    label: string;
    className: string;
    dotClassName: string;
  }
> = {
  ACTIVE: {
    label: "Actif",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dotClassName: "bg-emerald-500",
  },

  PENDING_REVIEW: {
    label: "En validation",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
    dotClassName: "bg-amber-500",
  },

  SUSPENDED: {
    label: "Suspendu",
    className: "bg-rose-50 text-rose-700 ring-rose-200",
    dotClassName: "bg-rose-500",
  },

  ARCHIVED: {
    label: "Archivé",
    className: "bg-slate-100 text-slate-700 ring-slate-200",
    dotClassName: "bg-slate-500",
  },
};

/* ------------------------------------------------------------------ */
/* Layout — SYNCHRONE                                                  */
/* ------------------------------------------------------------------ */

export default function WorkspaceLayout({
  children,
  params,
}: WorkspaceLayoutProps) {
  return (
    <Suspense fallback={<WorkspaceLayoutFallback />}>
      <WorkspaceLayoutContent params={params}>
        {children}
      </WorkspaceLayoutContent>
    </Suspense>
  );
}

/* ------------------------------------------------------------------ */
/* Workspace content — ASYNCHRONE                                      */
/* ------------------------------------------------------------------ */

async function WorkspaceLayoutContent({
  children,
  params,
}: WorkspaceLayoutProps) {
  /*
   * Tous les accès dynamiques sont désormais effectués
   * à l'intérieur de cette branche Suspense.
   */

  /* ------------------------------ */
  /* Route parameters               */
  /* ------------------------------ */

  const { workspaceSlug } = await params;

  /* ------------------------------ */
  /* Authentication                 */
  /* ------------------------------ */

  const session = await getSession();

  if (!session?.user?.id) {
    redirect("/auth/login");
  }

  /* ------------------------------ */
  /* Workspace lookup               */
  /* ------------------------------ */

  const workspace = await getWorkspaceBySlug(workspaceSlug);

  if (!workspace || workspace.deletedAt) {
    notFound();
  }

  /* ------------------------------ */
  /* Tenant authorization           */
  /* ------------------------------ */

  try {
    await assertMembershipActive(workspace.id, session.user.id);
  } catch (error) {
    if (error instanceof WorkspaceGuardError) {
      notFound();
    }

    throw error;
  }

  /* ------------------------------ */
  /* Authorized rendering           */
  /* ------------------------------ */

  return (
    <StoreWorkspaceShell workspace={workspace} workspaceSlug={workspaceSlug}>
      {children}
    </StoreWorkspaceShell>
  );
}

/* ------------------------------------------------------------------ */
/* Workspace shell                                                     */
/* ------------------------------------------------------------------ */

function StoreWorkspaceShell({
  workspace,
  workspaceSlug,
  children,
}: {
  readonly workspace: WorkspaceRecord;
  readonly workspaceSlug: string;
  readonly children: ReactNode;
}) {
  const status = WORKSPACE_STATUS[workspace.status] ?? {
    label: workspace.status,
    className: "bg-slate-100 text-slate-700 ring-slate-200",
    dotClassName: "bg-slate-500",
  };

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#20242D]">
      <div className="mx-auto w-full max-w-[1800px] px-3 py-4 sm:px-5 lg:px-7">
        <div className="grid min-w-0 gap-4 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-6">
          {/* ====================================================== */}
          {/* DESKTOP SIDEBAR                                          */}
          {/* ====================================================== */}

          <aside
            aria-label="Navigation du Workspace"
            className="
              hidden min-w-0 flex-col overflow-hidden
              rounded-2xl bg-[#20242D] text-white
              shadow-[0_8px_28px_rgba(32,36,45,0.12)]
              lg:sticky lg:top-4 lg:flex
              lg:h-[calc(100dvh-6rem)]
              lg:max-h-[900px]
            "
          >
            {/* Brand */}

            <div className="flex h-[76px] shrink-0 items-center gap-3 border-b border-white/10 px-5">
              <div
                className="
                flex size-10 shrink-0 items-center
                justify-center rounded-xl
                bg-[#FF5A36] text-lg font-black text-white
                shadow-lg shadow-[#FF5A36]/20
              "
              >
                M
              </div>

              <div className="min-w-0">
                <p className="truncate text-base font-extrabold tracking-tight">
                  MiaMiamListo
                </p>

                <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.18em] text-white/40">
                  Merchant Center
                </p>
              </div>
            </div>

            {/* Workspace identity */}

            <div className="shrink-0 border-b border-white/10 p-4">
              <Link
                href="/store"
                className="
                  mb-3 inline-flex items-center gap-2
                  text-xs font-medium text-white/45
                  transition hover:text-white
                "
              >
                <ArrowLeftRight size={14} aria-hidden="true" />
                Mes espaces professionnels
              </Link>

              <div
                className="
                flex min-w-0 items-center gap-3
                rounded-xl bg-white/[0.08] p-3
              "
              >
                <div
                  className="
                  flex size-9 shrink-0 items-center
                  justify-center rounded-lg
                  bg-[#FF5A36] text-sm font-bold text-white
                "
                >
                  {workspace.name.trim().charAt(0).toUpperCase() || "W"}
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className="truncate text-sm font-bold text-white"
                    title={workspace.name}
                  >
                    {workspace.name}
                  </p>

                  <p className="mt-0.5 truncate text-[10px] text-white/45">
                    {workspace.slug}
                  </p>
                </div>

                <ChevronRight
                  size={15}
                  className="shrink-0 text-white/35"
                  aria-hidden="true"
                />
              </div>

              <div className="mt-3 flex items-center gap-2 px-1">
                <span
                  className={`size-2 rounded-full ${status.dotClassName}`}
                />

                <span className="text-[11px] font-semibold text-white/55">
                  {status.label}
                </span>
              </div>
            </div>

            {/* Navigation */}

            <div className="min-h-0 flex-1 overflow-y-auto px-3 py-5">
              <NavigationGroups
                workspaceSlug={workspaceSlug}
                variant="sidebar"
              />
            </div>

            {/* Footer */}

            <div className="shrink-0 border-t border-white/10 p-4">
              <div className="flex items-center gap-2 text-[10px] text-white/35">
                <Store size={13} aria-hidden="true" />
                <span>Gestion professionnelle</span>
              </div>
            </div>
          </aside>

          {/* ====================================================== */}
          {/* MAIN CONTENT                                            */}
          {/* ====================================================== */}

          <div className="min-w-0 space-y-4">
            {/* Context header */}

            <header
              className="
              flex min-h-[72px] items-center
              justify-between gap-3 rounded-2xl
              border border-[#EAECF0] bg-white
              px-4 py-3 shadow-sm sm:px-6
            "
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className="
                  flex size-10 shrink-0 items-center
                  justify-center rounded-xl
                  bg-[#FFF0EC] text-[#FF5A36]
                  lg:hidden
                "
                >
                  <Store size={19} aria-hidden="true" />
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#9299A5]">
                    <Link
                      href="/store"
                      className="transition hover:text-[#FF5A36]"
                    >
                      Merchant Center
                    </Link>

                    <ChevronRight size={12} aria-hidden="true" />

                    <span className="truncate font-semibold text-[#747B87]">
                      {workspace.name}
                    </span>
                  </div>

                  <p className="mt-1 truncate text-sm font-bold text-[#20242D]">
                    Espace professionnel
                  </p>
                </div>
              </div>

              <div
                className={`
                inline-flex shrink-0 items-center gap-2
                rounded-full px-3 py-2
                text-[11px] font-bold ring-1 ring-inset
                ${status.className}
              `}
              >
                <span
                  className={`size-2 rounded-full ${status.dotClassName}`}
                />

                <span className="hidden sm:inline">{status.label}</span>
              </div>
            </header>

            {/* Mobile navigation */}

            <nav
              aria-label="Navigation rapide"
              className="
                overflow-x-auto rounded-xl
                border border-[#EAECF0] bg-white
                p-2 shadow-sm lg:hidden
              "
            >
              <NavigationGroups
                workspaceSlug={workspaceSlug}
                variant="mobile"
              />
            </nav>

            {/* Child page */}

            <main className="min-w-0">{children}</main>

            {/* Footer */}

            <footer
              className="
              flex flex-col gap-1 border-t
              border-[#E8EAF0] px-1 py-4
              text-[10px] text-[#9AA0AA]
              sm:flex-row sm:items-center
              sm:justify-between
            "
            >
              <span>MiaMiamListo Merchant Center</span>

              <span>Espace : {workspace.name}</span>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Navigation groups                                                   */
/* ------------------------------------------------------------------ */

function NavigationGroups({
  workspaceSlug,
  variant,
}: {
  readonly workspaceSlug: string;
  readonly variant: "sidebar" | "mobile";
}) {
  const basePath = `/store/${workspaceSlug}`;

  if (variant === "mobile") {
    return (
      <div className="flex min-w-max items-center gap-1">
        {NAVIGATION_GROUPS.flatMap((group) => group.items).map((item) => {
          const Icon = item.icon;
          const href = `${basePath}${item.href}`;

          return (
            <Link
              key={item.href}
              href={href}
              className="
                inline-flex h-10 shrink-0
                items-center gap-2 rounded-lg
                px-3 text-xs font-semibold
                text-[#747B87] transition
                hover:bg-[#FFF0EC]
                hover:text-[#FF5A36]
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#FF5A36]
              "
            >
              <Icon size={15} aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <nav aria-label="Navigation principale" className="space-y-7">
      {NAVIGATION_GROUPS.map((group) => (
        <div key={group.label}>
          <p
            className="
            mb-3 px-3 text-[9px] font-bold
            uppercase tracking-[0.17em]
            text-white/35
          "
          >
            {group.label}
          </p>

          <ul className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const href = `${basePath}${item.href}`;

              return (
                <li key={item.href}>
                  <Link
                    href={href}
                    className="
                      group flex min-w-0 items-center
                      gap-3 rounded-xl px-3 py-3
                      text-[12px] font-semibold
                      text-white/65 transition-all
                      hover:bg-white/10 hover:text-white
                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-[#FF5A36]
                    "
                  >
                    <Icon
                      size={18}
                      className="shrink-0 text-white/50 transition-colors group-hover:text-[#FF8065]"
                      aria-hidden="true"
                    />

                    <span className="min-w-0 flex-1 truncate">
                      {item.label}
                    </span>

                    <ArrowUpRight
                      size={13}
                      className="shrink-0 opacity-0 transition-opacity group-hover:opacity-70"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Suspense fallback                                                   */
/* ------------------------------------------------------------------ */

function WorkspaceLayoutFallback() {
  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#20242D]">
      <div className="mx-auto w-full max-w-[1800px] px-3 py-4 sm:px-5 lg:px-7">
        <div className="grid min-w-0 gap-4 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-6">
          {/* Static sidebar placeholder */}

          <aside
            aria-hidden="true"
            className="
              hidden overflow-hidden rounded-2xl
              bg-[#20242D] lg:block
              lg:h-[calc(100dvh-6rem)]
            "
          >
            <div className="flex h-[76px] items-center gap-3 border-b border-white/10 px-5">
              <div className="size-10 animate-pulse rounded-xl bg-[#FF5A36]/60" />

              <div className="space-y-2">
                <div className="h-4 w-32 animate-pulse rounded bg-white/15" />
                <div className="h-2 w-24 animate-pulse rounded bg-white/10" />
              </div>
            </div>

            <div className="space-y-7 p-5">
              {Array.from({ length: 4 }).map((_, groupIndex) => (
                <div key={groupIndex} className="space-y-3">
                  <div className="h-2 w-20 animate-pulse rounded bg-white/15" />

                  {Array.from({ length: groupIndex === 0 ? 1 : 3 }).map(
                    (_, itemIndex) => (
                      <div
                        key={itemIndex}
                        className="h-10 animate-pulse rounded-xl bg-white/[0.07]"
                      />
                    ),
                  )}
                </div>
              ))}
            </div>
          </aside>

          {/* Static content placeholder */}

          <div className="min-w-0 space-y-4">
            <div className="flex min-h-[72px] items-center justify-between rounded-2xl border border-[#EAECF0] bg-white px-5 shadow-sm">
              <div className="space-y-2">
                <div className="h-3 w-36 animate-pulse rounded bg-[#E9EBEF]" />
                <div className="h-4 w-48 animate-pulse rounded bg-[#E9EBEF]" />
              </div>

              <div className="h-8 w-20 animate-pulse rounded-full bg-[#E9EBEF]" />
            </div>

            <div className="space-y-5 rounded-2xl border border-[#EAECF0] bg-white p-6 shadow-sm">
              <div className="h-8 w-64 max-w-full animate-pulse rounded-lg bg-[#E9EBEF]" />

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-28 animate-pulse rounded-2xl bg-[#F0F1F4]"
                  />
                ))}
              </div>

              <div className="h-32 animate-pulse rounded-2xl bg-[#F0F1F4]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
