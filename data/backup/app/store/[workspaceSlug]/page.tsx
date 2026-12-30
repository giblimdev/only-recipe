/*
path :           app/store/[workspaceSlug]/page.tsx
tag :            ["store", "workspace", "hub", "admin", "page"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Hub d'administration d'un Workspace (= tenant, entité
                 juridique du professionnel). Affiche : header (nom,
                 slug, statut, commission), bandeau onboarding si
                 profil incomplet, 6 KPI, 8 tuiles d'accès aux
                 sous-domaines, infos légales, résumé équipe.

flow :           GET /store/[slug] → getSession → getWorkspaceBySlug →
                 assertMembershipActive → getWorkspaceDashboard +
                 getWorkspaceTeamSummary → rendu.

ecosystem :      Store = [
                   "@/app/store/page.tsx",
                   "@/app/store/[workspaceSlug]/menus/page.tsx",
                   "@/app/store/[workspaceSlug]/ingredients/page.tsx",
                   "@/app/store/[workspaceSlug]/brands/page.tsx",
                   "@/app/store/[workspaceSlug]/sites/page.tsx",
                   "@/app/store/[workspaceSlug]/recipes/page.tsx",
                   "@/app/store/[workspaceSlug]/stock/page.tsx",
                   "@/app/store/[workspaceSlug]/orders/page.tsx",
                   "@/app/store/[workspaceSlug]/settings/page.tsx",
                   "@/lib/server/store/workspaces/queries",
                 ]

relatedFiles :   [
                   "@/lib/auth/session",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/workspaces/queries",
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
useBy :          []
userStories :    ["*en tant que professionnel je veux accéder aux outils de mon établissement"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  ChefHat,
  ClipboardList,
  Factory,
  Layers,
  MapPin,
  Settings,
  Store,
  Tag,
  Users,
  type LucideIcon,
} from "lucide-react";

import { getSession } from "@/lib/auth/session";
import {
  assertMembershipActive,
  WorkspaceGuardError,
} from "@/lib/server/store/workspaces/guards";
import {
  getWorkspaceBySlug,
  getWorkspaceDashboard,
  getWorkspaceTeamSummary,
} from "@/lib/server/store/workspaces/queries";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type PageProps = {
  params: Promise<{ workspaceSlug: string }>;
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function WorkspaceHubPage({ params }: PageProps) {
  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense fallback={<HubSkeleton />}>
        <WorkspaceHubContent params={params} />
      </Suspense>
    </main>
  );
}

async function WorkspaceHubContent({ params }: PageProps) {
  const { workspaceSlug } = await params;

  const session = await getSession();
  if (!session?.user) {
    redirect("/auth/login");
  }

  const workspace = await getWorkspaceBySlug(workspaceSlug);
  if (!workspace || workspace.deletedAt) {
    notFound();
  }

  try {
    await assertMembershipActive(workspace.id, session.user.id);
  } catch (error) {
    if (error instanceof WorkspaceGuardError) {
      notFound();
    }
    throw error;
  }

  const [dashboard, teamSummary] = await Promise.all([
    getWorkspaceDashboard(workspace.id),
    getWorkspaceTeamSummary(workspace.id),
  ]);

  return (
    <div className="space-y-8">
      <HubHeader workspace={workspace} />
      <OnboardingBanner workspace={workspace} />

      <section aria-label="Indicateurs" className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          Vue d&apos;ensemble
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <KpiCard
            icon={Tag}
            label="Marques"
            value={dashboard.brands}
            href={`/store/${workspace.slug}/brands`}
          />
          <KpiCard
            icon={MapPin}
            label="Sites"
            value={dashboard.sites}
            href={`/store/${workspace.slug}/sites`}
          />
          <KpiCard
            icon={Users}
            label="Équipes"
            value={dashboard.teams}
            href={`/store/${workspace.slug}/teams`}
          />
          <KpiCard
            icon={Layers}
            label="Ingrédients"
            value={dashboard.ingredients}
            href={`/store/${workspace.slug}/ingredients`}
          />
          <KpiCard
            icon={ChefHat}
            label="Recettes"
            value={dashboard.recipes}
            href={`/store/${workspace.slug}/recipes`}
          />
          <KpiCard
            icon={ClipboardList}
            label="Menus"
            value={dashboard.menus}
            href={`/store/${workspace.slug}/menus`}
          />
        </div>
      </section>

      <section aria-label="Accès rapides" className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          Accès rapides
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <ShortcutTile
            icon={Tag}
            label="Marques"
            description="Enseignes commerciales"
            href={`/store/${workspace.slug}/brands`}
          />
          <ShortcutTile
            icon={MapPin}
            label="Sites"
            description="Restaurants physiques"
            href={`/store/${workspace.slug}/sites`}
          />
          <ShortcutTile
            icon={ClipboardList}
            label="Menus"
            description="Cartes et articles"
            href={`/store/${workspace.slug}/menus`}
          />
          <ShortcutTile
            icon={Layers}
            label="Ingrédients"
            description="Référentiel et coûts"
            href={`/store/${workspace.slug}/ingredients`}
          />
          <ShortcutTile
            icon={ChefHat}
            label="Recettes"
            description="Fiches techniques"
            href={`/store/${workspace.slug}/recipes`}
          />
          <ShortcutTile
            icon={Factory}
            label="Stocks"
            description="Mouvements et seuils"
            href={`/store/${workspace.slug}/stock`}
          />
          <ShortcutTile
            icon={Store}
            label="Commandes"
            description="Suivi et historique"
            href={`/store/${workspace.slug}/orders`}
          />
          <ShortcutTile
            icon={Settings}
            label="Paramètres"
            description="Infos légales, équipe"
            href={`/store/${workspace.slug}/settings`}
          />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <LegalInfoCard workspace={workspace} />
        <TeamCard
          members={teamSummary.members}
          pendingInvitations={teamSummary.pendingInvitations}
          slug={workspace.slug}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Header                                                              */
/* ------------------------------------------------------------------ */

function HubHeader({
  workspace,
}: {
  workspace: NonNullable<Awaited<ReturnType<typeof getWorkspaceBySlug>>>;
}) {
  const commission = Number(workspace.commissionRate);
  const statusDef = STATUS_MAP[workspace.status] ?? {
    label: workspace.status,
    className: "bg-slate-100 text-slate-700 ring-slate-200",
  };

  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex min-w-0 items-start gap-4">
        {workspace.logoUrl ? (
          <img
            src={workspace.logoUrl}
            alt=""
            className="size-14 shrink-0 rounded-xl object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-xl font-semibold text-primary"
          >
            {workspace.name.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {workspace.name}
            </h1>
            <span
              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${statusDef.className}`}
            >
              {statusDef.label}
            </span>
          </div>
          <p className="truncate text-sm text-muted-foreground">
            /{workspace.slug}
          </p>
          {workspace.description ? (
            <p className="max-w-2xl text-sm text-muted-foreground">
              {workspace.description}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col items-end gap-1 text-right">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground ring-1 ring-inset ring-border">
          <Building2 className="size-3.5" aria-hidden="true" />
          Commission {commission.toFixed(2)} %
        </span>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Onboarding banner                                                   */
/* ------------------------------------------------------------------ */

function OnboardingBanner({
  workspace,
}: {
  workspace: NonNullable<Awaited<ReturnType<typeof getWorkspaceBySlug>>>;
}) {
  const missingLegal =
    !workspace.legalName || !workspace.taxId || !workspace.vatNumber;
  const needsReview = workspace.status === "PENDING_REVIEW";

  if (!missingLegal && !needsReview) {
    return null;
  }

  const title = needsReview
    ? "Votre établissement est en cours de validation"
    : "Complétez vos informations légales";

  const message = needsReview
    ? "Notre équipe vérifie vos informations légales. Vous recevrez une notification dès l'activation de l'établissement."
    : "Renseignez votre raison sociale, votre numéro fiscal et votre numéro de TVA pour activer votre établissement.";

  return (
    <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
      <div className="min-w-0">
        <p className="text-sm font-medium text-amber-900">{title}</p>
        <p className="mt-0.5 max-w-2xl text-sm text-amber-800">
          {message}
        </p>
      </div>
      <Link
        href={`/store/${workspace.slug}/settings`}
        className="inline-flex h-9 shrink-0 items-center rounded-lg bg-amber-900 px-3 text-sm font-medium text-white transition hover:bg-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        Ouvrir les paramètres
      </Link>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* KPI card                                                            */
/* ------------------------------------------------------------------ */

function KpiCard({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col gap-2 rounded-xl border border-border/60 bg-card p-4 transition hover:-translate-y-0.5 hover:border-border hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon className="size-4" aria-hidden="true" />
        <span className="text-xs font-medium">{label}</span>
      </div>
      <p className="text-2xl font-semibold tabular-nums text-foreground group-hover:text-primary">
        {value}
      </p>
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Shortcut tile                                                       */
/* ------------------------------------------------------------------ */

function ShortcutTile({
  icon: Icon,
  label,
  description,
  href,
}: {
  icon: LucideIcon;
  label: string;
  description: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-start gap-3 rounded-xl border border-border/60 bg-card p-4 transition hover:-translate-y-0.5 hover:border-border hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-foreground group-hover:text-primary">
          {label}
        </span>
        <span className="block text-xs text-muted-foreground">
          {description}
        </span>
      </span>
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Legal info                                                          */
/* ------------------------------------------------------------------ */

function LegalInfoCard({
  workspace,
}: {
  workspace: NonNullable<Awaited<ReturnType<typeof getWorkspaceBySlug>>>;
}) {
  const rows: readonly { label: string; value: string }[] = [
    {
      label: "Raison sociale",
      value: workspace.legalName ?? "Non renseignée",
    },
    { label: "N° fiscal", value: workspace.taxId ?? "Non renseigné" },
    {
      label: "N° TVA",
      value: workspace.vatNumber ?? "Non renseigné",
    },
    {
      label: "Compte de reversement",
      value: workspace.payoutAccountId ? "Configuré" : "Non configuré",
    },
  ];

  return (
    <section
      aria-label="Informations légales"
      className="rounded-xl border border-border/60 bg-card p-5"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Informations légales
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Requises avant l&apos;activation de l&apos;établissement.
          </p>
        </div>
        <Link
          href={`/store/${workspace.slug}/settings`}
          className="text-sm font-medium text-primary hover:underline"
        >
          Modifier
        </Link>
      </div>

      <dl className="mt-4 space-y-3">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-start justify-between gap-4 text-sm"
          >
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="text-right font-medium text-foreground">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Team                                                                */
/* ------------------------------------------------------------------ */

function TeamCard({
  members,
  pendingInvitations,
  slug,
}: {
  members: number;
  pendingInvitations: number;
  slug: string;
}) {
  return (
    <section
      aria-label="Équipe"
      className="rounded-xl border border-border/60 bg-card p-5"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Équipe
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Membres actifs et invitations en attente.
          </p>
        </div>
        <Link
          href={`/store/${slug}/settings`}
          className="text-sm font-medium text-primary hover:underline"
        >
          Gérer
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-muted/50 p-3">
          <p className="text-xs text-muted-foreground">Membres actifs</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">
            {members}
          </p>
        </div>
        <div className="rounded-lg bg-muted/50 p-3">
          <p className="text-xs text-muted-foreground">
            Invitations en attente
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">
            {pendingInvitations}
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Skeleton                                                            */
/* ------------------------------------------------------------------ */

function HubSkeleton() {
  return (
    <div className="space-y-8">
      <div className="flex items-start gap-4">
        <div className="size-14 animate-pulse rounded-xl bg-muted" />
        <div className="space-y-2">
          <div className="h-8 w-56 animate-pulse rounded-lg bg-muted" />
          <div className="h-4 w-32 animate-pulse rounded bg-muted" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-xl bg-muted"
          />
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="h-20 animate-pulse rounded-xl bg-muted"
          />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Constants                                                           */
/* ------------------------------------------------------------------ */

const STATUS_MAP: Record<
  string,
  { label: string; className: string }
> = {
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