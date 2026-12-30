/*
path :           app/store/[workspaceSlug]/page.tsx
tag :            ["store", "workspace", "dashboard", "hub", "kpi", "help"]
projectId:       <MiamMiamListo>
type:            page
generic:         false

role:            Dashboard consolidé d'un Workspace. Agrège les indicateurs
                 scopés selon le Membership (rôle) et les marques accessibles :
                 organisation (marques, sites, équipes), catalogue (menus,
                 ingrédients, recettes, groupes d'options), stocks, commandes,
                 réputation et promotions. Expose des alertes opérationnelles,
                 des accès rapides, un bouton Help vers la page d'aide des
                 parcours utilisateur, et des cartes légales/équipe.

flow:            WorkspaceHubPage (Suspense) → WorkspaceHubContent →
                 getStoreSession (redirect login) → getStoreWorkspaceBySlug
                 (notFound) → getStoreMembership (rôle) →
                 getWorkspaceDashboardData({ workspaceId, userId, role,
                 timezone }) → construction des KPIs scopés (isMemberScoped =
                 role === "MEMBER" masque catalogue/stock) → rendu des sections
                 (overview, alertes, commandes, réputation, raccourcis,
                 légal, équipe). WorkspaceHeader expose un lien Help vers
                 /store/[workspaceSlug]/help.

ecosystem:       Workspace = [
                   "@/app/store/[workspaceSlug]/brands/page.tsx",
                   "@/app/store/[workspaceSlug]/help/page.tsx",
                   "@/app/store/[workspaceSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/sites/page.tsx",
                   "@/app/store/[workspaceSlug]/teams/page.tsx",
                   "@/lib/server/store/workspaces/dashboard.ts",
                   "@/lib/server/store/workspaces/organization.ts",
                   "@/lib/server/store/workspaces/queries.ts",
                   "@/lib/server/store/workspaces/runtime.ts",
                 ]
relatedFiles:    ["@/lib/server/store/workspaces/runtime.ts",
                  "@/lib/server/store/workspaces/queries.ts",
                  "@/lib/server/store/workspaces/dashboard.ts",
                  "@/app/store/[workspaceSlug]/help/page.tsx"]
imports:         ["react (Suspense)",
                  "next/link (Link)",
                  "next/navigation (notFound, redirect)",
                  "lucide-react (AlertTriangle, ArrowRight, ArrowUpRight, BookOpen, Boxes, Building2, CheckCircle2, ChefHat, ClipboardList, HelpCircle, MapPin, Package, ShieldCheck, ShoppingBag, Tags, Users, Warehouse, LucideIcon)",
                  "@/lib/server/store/workspaces/runtime (getStoreSession, getStoreMembership, getStoreWorkspaceBySlug)",
                  "@/lib/server/store/workspaces/queries (type getWorkspaceBySlug)",
                  "@/lib/server/store/workspaces/dashboard (getWorkspaceDashboardData, type WorkspaceDashboardData)"]
exports:         ["default (WorkspaceHubPage)"]

useBy:           []

userStories:     ["*en tant que membre je veux un tableau de bord consolidé de mon workspace",
                  "*en tant que membre je veux voir mes indicateurs scopés à mes marques accessibles",
                  "*en tant que professionnel je veux accéder à l'aide des parcours utilisateur"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Boxes,
  Building2,
  CheckCircle2,
  ChefHat,
  ClipboardList,
  HelpCircle,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Tags,
  Users,
  Warehouse,
  type LucideIcon,
} from "lucide-react";

import {
  getStoreSession,
  getStoreMembership,
  getStoreWorkspaceBySlug,
} from "@/lib/server/store/workspaces/runtime";
import type { getWorkspaceBySlug } from "@/lib/server/store/workspaces/queries";
import { getWorkspaceDashboardData } from "@/lib/server/store/workspaces/dashboard";

import type { WorkspaceDashboardData } from "@/lib/server/store/workspaces/dashboard";

type PageProps = {
  readonly params: Promise<{ workspaceSlug: string }>;
};

type WorkspaceRecord = NonNullable<
  Awaited<ReturnType<typeof getWorkspaceBySlug>>
>;

type KpiProps = {
  readonly icon: LucideIcon;
  readonly label: string;
  readonly value: number | null;
  readonly href?: string;
  readonly detail?: string;
};

const STATUS_MAP: Record<string, { label: string; className: string }> = {
  ACTIVE: {
    label: "Actif",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  PENDING_REVIEW: {
    label: "En validation",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
  },
  SUSPENDED: {
    label: "Suspendu",
    className: "bg-rose-50 text-rose-700 ring-rose-200",
  },
  ARCHIVED: {
    label: "Archivé",
    className: "bg-slate-100 text-slate-700 ring-slate-200",
  },
};

export default function WorkspaceHubPage({ params }: PageProps) {
  return (
    <div className="mx-auto w-full max-w-[1500px]">
      <Suspense fallback={<HubSkeleton />}>
        <WorkspaceHubContent params={params} />
      </Suspense>
    </div>
  );
}

async function WorkspaceHubContent({ params }: PageProps) {
  const { workspaceSlug } = await params;
  const session = await getStoreSession();
  if (!session?.user?.id) redirect("/auth/login");

  const workspace = await getStoreWorkspaceBySlug(workspaceSlug);
  if (!workspace || workspace.deletedAt) notFound();

  // Le layout parent contrôle déjà l'accès. Cette vérification récupère ici
  // le rôle afin de calculer les indicateurs selon le périmètre autorisé.
  const membership = await getStoreMembership(workspace.id, session.user.id);
  const dashboard = await getWorkspaceDashboardData({
    workspaceId: workspace.id,
    userId: session.user.id,
    role: membership.role,
    timezone: workspace.settings?.timezone,
  });

  const isMemberScoped = membership.role === "MEMBER";

  const kpis: KpiProps[] = [
    {
      icon: Tags,
      label: "Marques",
      value: dashboard.organization.brands,
      href: `/store/${workspace.slug}/brands`,
      detail: `${dashboard.organization.activeBrands} actives`,
    },
    {
      icon: MapPin,
      label: "Établissements",
      value: dashboard.organization.sites,
      href: `/store/${workspace.slug}/sites`,
      detail: `${dashboard.organization.acceptingOrdersSites} configurés pour accepter les commandes`,
    },
    {
      icon: Users,
      label: "Équipes",
      value: dashboard.organization.teams,
      href: `/store/${workspace.slug}/teams`,
    },
    {
      icon: ClipboardList,
      label: "Menus",
      value: dashboard.catalog.menus,
      href: isMemberScoped ? undefined : `/store/${workspace.slug}/menus`,
    },
    {
      icon: Package,
      label: "Ingrédients",
      value: dashboard.catalog.ingredients,
      href: isMemberScoped ? undefined : `/store/${workspace.slug}/ingredients`,
    },
    {
      icon: ChefHat,
      label: "Recettes",
      value: dashboard.catalog.recipes,
      href: isMemberScoped ? undefined : `/store/${workspace.slug}/recipes`,
      detail: dashboard.catalog.staleRecipes
        ? `${dashboard.catalog.staleRecipes} coût(s) à recalculer`
        : undefined,
    },
    {
      icon: Boxes,
      label: "Groupes d'options",
      value: dashboard.catalog.modifierGroups,
      href: isMemberScoped
        ? undefined
        : `/store/${workspace.slug}/modifier-groups`,
    },
    {
      icon: Warehouse,
      label: "Lignes de stock",
      value: dashboard.inventory.stockLines,
      href: isMemberScoped ? undefined : `/store/${workspace.slug}/stock`,
      detail: dashboard.inventory.lowStockLines
        ? `${dashboard.inventory.lowStockLines} sous le seuil`
        : undefined,
    },
  ];

  return (
    <div className="space-y-8">
      <WorkspaceHeader workspace={workspace} />

      <section aria-labelledby="dashboard-overview-title" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#FF5A36]">
              Activité et ressources
            </p>
            <h2
              id="dashboard-overview-title"
              className="mt-1 text-lg font-extrabold tracking-tight text-[#20242D]"
            >
              Vue d'ensemble
            </h2>
          </div>
          <p className="text-xs text-[#9299A5]">
            Données du Workspace · Fuseau : {dashboard.scope.timezone}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {kpis.map((item) => (
            <KpiCard key={item.label} {...item} />
          ))}
        </div>
        {isMemberScoped ? (
          <p className="text-xs text-muted-foreground">
            Les indicateurs liés à l'organisation sont limités aux marques
            accessibles par vos équipes. Les modules catalogue et stock restent
            masqués ici tant que leur filtrage fin n'a pas été vérifié.
          </p>
        ) : null}
      </section>

      <section aria-labelledby="dashboard-alerts-title" className="space-y-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#FF5A36]">
            Points de vigilance
          </p>
          <h2
            id="dashboard-alerts-title"
            className="mt-1 text-lg font-extrabold tracking-tight text-[#20242D]"
          >
            Alertes opérationnelles
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <AlertTile
            label="Stocks sous le seuil"
            value={dashboard.inventory.lowStockLines}
            description={
              isMemberScoped
                ? "Donnée non ventilable par marque au niveau des stocks du site."
                : "Quantité disponible inférieure ou égale au minimum configuré."
            }
            href={isMemberScoped ? undefined : `/store/${workspace.slug}/stock`}
          />
          <AlertTile
            label="Ruptures de stock"
            value={dashboard.inventory.outOfStockLines}
            description={
              isMemberScoped
                ? "Donnée non ventilable par marque au niveau des stocks du site."
                : "Quantité disponible nulle ou négative après réservations."
            }
            href={isMemberScoped ? undefined : `/store/${workspace.slug}/stock`}
          />
          <AlertTile
            label="Coûts à recalculer"
            value={dashboard.catalog.staleRecipes}
            description="Recettes marquées costStale dans le référentiel."
            href={
              isMemberScoped ? undefined : `/store/${workspace.slug}/recipes`
            }
          />
          <AlertTile
            label="Articles indisponibles"
            value={dashboard.catalog.unavailableMenuItems}
            description="Articles de menu dont le statut est UNAVAILABLE."
            href={isMemberScoped ? undefined : `/store/${workspace.slug}/menus`}
          />
        </div>
      </section>

      <section aria-labelledby="dashboard-commerce-title" className="space-y-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#FF5A36]">
            Exploitation
          </p>
          <h2
            id="dashboard-commerce-title"
            className="mt-1 text-lg font-extrabold tracking-tight text-[#20242D]"
          >
            Commandes
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <OrderMetric
            label="Aujourd'hui"
            value={dashboard.commerce.ordersToday}
          />
          <OrderMetric
            label="À traiter"
            value={dashboard.commerce.pendingOrders}
          />
          <OrderMetric
            label="En préparation"
            value={dashboard.commerce.preparingOrders}
          />
          <OrderMetric label="Prêtes" value={dashboard.commerce.readyOrders} />
        </div>
        <p className="text-xs text-muted-foreground">
          Les commandes sont comptées par statut du cycle restaurant. Le suivi
          du livreur demeure distinct via DeliveryStatus. La route de gestion
          des commandes n'est pas encore présente dans l'inventaire fourni.
        </p>
      </section>

      <section
        aria-label="Réputation et promotions"
        className="grid gap-3 sm:grid-cols-3"
      >
        <SummaryMetric
          label="Avis visibles"
          value={dashboard.customerExperience.visibleReviews.toLocaleString(
            "fr-FR",
          )}
          icon={CheckCircle2}
        />
        <SummaryMetric
          label="Note moyenne des sites"
          value={
            dashboard.customerExperience.averageSiteRating === null
              ? "Aucune note"
              : `${dashboard.customerExperience.averageSiteRating.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 2 })} / 5`
          }
          icon={MapPin}
        />
        <SummaryMetric
          label="Promotions actives"
          value={
            dashboard.promotions.active === null
              ? "—"
              : dashboard.promotions.active.toLocaleString("fr-FR")
          }
          icon={Tags}
        />
      </section>

      <section
        aria-labelledby="dashboard-shortcuts-title"
        className="space-y-4"
      >
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#FF5A36]">
            Navigation
          </p>
          <h2
            id="dashboard-shortcuts-title"
            className="mt-1 text-lg font-extrabold tracking-tight text-[#20242D]"
          >
            Accès rapides
          </h2>
          <p className="mt-1 text-xs text-[#89909B]">
            Modules disponibles dans ce Workspace.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <ShortcutTile
            icon={Tags}
            label="Marques"
            description="Enseignes commerciales"
            href={`/store/${workspace.slug}/brands`}
          />
          <ShortcutTile
            icon={MapPin}
            label="Établissements"
            description="Sites physiques et disponibilité"
            href={`/store/${workspace.slug}/sites`}
          />
          <ShortcutTile
            icon={Users}
            label="Équipes"
            description="Collaborateurs et rattachements"
            href={`/store/${workspace.slug}/teams`}
          />
          {!isMemberScoped ? (
            <ShortcutTile
              icon={ClipboardList}
              label="Menus"
              description="Cartes, sections et articles"
              href={`/store/${workspace.slug}/menus`}
            />
          ) : null}
          {!isMemberScoped ? (
            <ShortcutTile
              icon={Package}
              label="Ingrédients"
              description="Référentiel, unités et coûts"
              href={`/store/${workspace.slug}/ingredients`}
            />
          ) : null}
          {!isMemberScoped ? (
            <ShortcutTile
              icon={BookOpen}
              label="Recettes"
              description="Fiches techniques et production"
              href={`/store/${workspace.slug}/recipes`}
            />
          ) : null}
          {!isMemberScoped ? (
            <ShortcutTile
              icon={Boxes}
              label="Groupes d'options"
              description="Suppléments et modificateurs"
              href={`/store/${workspace.slug}/modifier-groups`}
            />
          ) : null}
          {!isMemberScoped ? (
            <ShortcutTile
              icon={Warehouse}
              label="Stocks"
              description="Disponibilités par établissement"
              href={`/store/${workspace.slug}/stock`}
            />
          ) : null}
          {!isMemberScoped ? (
            <ShortcutTile
              icon={ArrowUpRight}
              label="Mouvements de stock"
              description="Entrées, sorties et ajustements"
              href={`/store/${workspace.slug}/stock/movements`}
            />
          ) : null}
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <LegalInfoCard workspace={workspace} />
        <TeamCard data={dashboard} workspaceSlug={workspace.slug} />
      </div>

      <footer className="flex flex-col gap-2 border-t border-[#E8EAF0] pt-5 text-[11px] text-[#9299A5] sm:flex-row sm:items-center sm:justify-between">
        <p>MiaMiamListo Merchant Center</p>
        <p>Workspace : {workspace.name}</p>
      </footer>
    </div>
  );
}

function WorkspaceHeader({
  workspace,
}: {
  readonly workspace: WorkspaceRecord;
}) {
  const status = STATUS_MAP[workspace.status] ?? {
    label: workspace.status,
    className: "bg-slate-100 text-slate-700 ring-slate-200",
  };
  const commission = new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(workspace.commissionRate));
  return (
    <header className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-sm">
      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
        <div className="flex min-w-0 items-start gap-4">
          {workspace.logoUrl ? (
            <img
              src={workspace.logoUrl}
              alt=""
              className="size-14 shrink-0 rounded-2xl border border-[#EAECF0] object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#FFF0EC] text-xl font-extrabold text-[#FF5A36] ring-1 ring-inset ring-[#FFE0D7]"
            >
              {workspace.name.trim().charAt(0).toUpperCase() || "W"}
            </div>
          )}
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="min-w-0 text-2xl font-extrabold tracking-tight text-[#20242D] sm:text-3xl">
                {workspace.name}
              </h1>
              <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-[10px] font-bold ring-1 ring-inset ${status.className}`}
              >
                {status.label}
              </span>
            </div>
            <p className="truncate text-xs font-medium text-[#9299A5]">
              /{workspace.slug}
            </p>
            {workspace.description ? (
              <p className="max-w-2xl text-sm leading-6 text-[#747B87]">
                {workspace.description}
              </p>
            ) : null}
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:min-w-[220px] sm:max-w-[280px]">
          <Link
            href={`/store/${workspace.slug}/help`}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#EAECF0] bg-white px-3 py-2 text-xs font-bold text-[#FF5A36] transition hover:border-[#FFD1C5] hover:bg-[#FFF0EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36]"
          >
            <HelpCircle size={15} aria-hidden="true" />
            Aide &amp; parcours
          </Link>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#F8F9FB] p-3">
              <div className="flex items-center gap-1.5 text-[#9299A5]">
                <Building2 size={14} />
                <span className="text-[10px] font-semibold">Commission</span>
              </div>
              <p className="mt-2 text-lg font-extrabold text-[#20242D] tabular-nums">
                {commission} %
              </p>
            </div>
            <div className="rounded-xl bg-[#F8F9FB] p-3">
              <div className="flex items-center gap-1.5 text-[#9299A5]">
                <ShieldCheck size={14} />
                <span className="text-[10px] font-semibold">Reversement</span>
              </div>
              <p
                className={`mt-2 text-xs font-bold ${workspace.payoutAccountId ? "text-emerald-700" : "text-amber-700"}`}
              >
                {workspace.payoutAccountId ? "Configuré" : "À configurer"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function KpiCard({ icon: Icon, label, value, href, detail }: KpiProps) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 text-xs font-semibold leading-5 text-[#747B87]">
          {label}
        </p>
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#FFF0EC] text-[#FF5A36]">
          <Icon size={18} />
        </div>
      </div>
      <div className="flex items-end justify-between gap-2">
        <div>
          <p className="text-2xl font-extrabold tracking-tight text-[#20242D] tabular-nums">
            {value === null ? "—" : value.toLocaleString("fr-FR")}
          </p>
          {detail ? (
            <p className="mt-1 text-[10px] font-medium text-[#89909B]">
              {detail}
            </p>
          ) : null}
        </div>
        {href ? (
          <ArrowUpRight size={16} className="mb-1 shrink-0 text-[#B5BAC3]" />
        ) : null}
      </div>
    </>
  );
  const className =
    "flex min-h-[116px] flex-col justify-between gap-4 rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-sm transition hover:border-[#FFD1C5]";
  return href && value !== null ? (
    <Link
      href={href}
      aria-label={`${label} : ${value}`}
      className={`${className} hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36]`}
    >
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}

function AlertTile({
  label,
  value,
  description,
  href,
}: {
  readonly label: string;
  readonly value: number | null;
  readonly description: string;
  readonly href?: string;
}) {
  const alertTone =
    value === null
      ? "text-slate-400"
      : value > 0
        ? "text-amber-600"
        : "text-emerald-600";
  const body = (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#747B87]">{label}</span>
        <AlertTriangle size={16} className={alertTone} />
      </div>
      <p className="mt-3 text-2xl font-extrabold tabular-nums text-[#20242D]">
        {value === null ? "—" : value.toLocaleString("fr-FR")}
      </p>
      <p className="mt-1 text-[11px] leading-5 text-[#89909B]">{description}</p>
    </>
  );
  const className =
    "rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-sm";
  return href && value !== null ? (
    <Link
      href={href}
      className={`${className} block transition hover:border-[#FFD1C5] hover:shadow-md`}
    >
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}

function OrderMetric({
  label,
  value,
}: {
  readonly label: string;
  readonly value: number;
}) {
  return (
    <div className="rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2 text-[#9299A5]">
        <ShoppingBag size={14} />
        <span className="text-xs font-semibold">{label}</span>
      </div>
      <p className="mt-3 text-2xl font-extrabold tabular-nums text-[#20242D]">
        {value.toLocaleString("fr-FR")}
      </p>
    </div>
  );
}

function SummaryMetric({
  label,
  value,
  icon: Icon,
}: {
  readonly label: string;
  readonly value: string;
  readonly icon: LucideIcon;
}) {
  return (
    <div className="rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2 text-[#9299A5]">
        <Icon size={15} />
        <span className="text-xs font-semibold">{label}</span>
      </div>
      <p className="mt-3 text-xl font-extrabold text-[#20242D]">{value}</p>
    </div>
  );
}

function ShortcutTile({
  icon: Icon,
  label,
  description,
  href,
}: {
  readonly icon: LucideIcon;
  readonly label: string;
  readonly description: string;
  readonly href: string;
}) {
  return (
    <Link
      href={href}
      className="group flex min-w-0 items-start gap-3 rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-[#FFD1C5] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36]"
    >
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0EC] text-[#FF5A36]">
        <Icon size={19} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-[#20242D] group-hover:text-[#FF5A36]">
          {label}
        </p>
        <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#9299A5]">
          {description}
        </p>
      </div>
      <ArrowRight size={15} className="mt-1 shrink-0 text-[#C0C5CC]" />
    </Link>
  );
}

function LegalInfoCard({ workspace }: { readonly workspace: WorkspaceRecord }) {
  const rows = [
    { label: "Raison sociale", value: workspace.legalName },
    { label: "Identifiant fiscal", value: workspace.taxId },
    { label: "Numéro de TVA", value: workspace.vatNumber },
    {
      label: "Compte de reversement",
      value: workspace.payoutAccountId ? "Configuré" : null,
    },
  ] as const;
  const incomplete =
    !workspace.legalName || !workspace.taxId || !workspace.payoutAccountId;
  return (
    <section
      aria-labelledby="legal-info-title"
      className="rounded-2xl border border-[#EAECF0] bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-[#F1F4F9] text-[#546176]">
          <BookOpen size={19} />
        </div>
        <div>
          <h2
            id="legal-info-title"
            className="text-base font-extrabold text-[#20242D]"
          >
            Informations légales
          </h2>
          <p className="mt-1 text-xs text-[#9299A5]">
            Identité juridique et reversements.
          </p>
        </div>
      </div>
      <dl className="mt-5 divide-y divide-[#EEF0F3]">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-4 py-3">
            <dt className="text-xs text-[#89909B]">{row.label}</dt>
            <dd
              className={`max-w-[60%] text-right text-xs font-semibold ${row.value ? "text-[#454B56]" : "text-amber-700"}`}
            >
              {row.value ?? "À renseigner"}
            </dd>
          </div>
        ))}
      </dl>
      {incomplete ? (
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
          <AlertTriangle size={15} className="mt-0.5 shrink-0" />
          <p>
            Des informations légales ou de reversement restent à compléter. Le
            lien vers les paramètres n'est pas affiché tant que la route
            correspondante n'a pas été confirmée.
          </p>
        </div>
      ) : null}
    </section>
  );
}

function TeamCard({
  data,
  workspaceSlug,
}: {
  readonly data: WorkspaceDashboardData;
  readonly workspaceSlug: string;
}) {
  return (
    <section
      aria-labelledby="team-summary-title"
      className="rounded-2xl border border-[#EAECF0] bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#EEF6FF] text-sky-600">
            <Users size={19} />
          </div>
          <div>
            <h2
              id="team-summary-title"
              className="text-base font-extrabold text-[#20242D]"
            >
              Équipe et accès
            </h2>
            <p className="mt-1 text-xs text-[#9299A5]">
              Membres et invitations.
            </p>
          </div>
        </div>
        <Link
          href={`/store/${workspaceSlug}/teams`}
          className="text-xs font-bold text-[#FF5A36] hover:underline"
        >
          Gérer les équipes
        </Link>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-[#F8F9FB] p-4">
          <div className="flex items-center gap-2 text-[#9299A5]">
            <Users size={14} />
            <span className="text-[10px] font-semibold">Membres actifs</span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-[#20242D] tabular-nums">
            {data.organization.activeMembers.toLocaleString("fr-FR")}
          </p>
        </div>
        <div className="rounded-xl bg-[#F8F9FB] p-4">
          <div className="flex items-center gap-2 text-[#9299A5]">
            <CheckCircle2 size={14} />
            <span className="text-[10px] font-semibold">
              Invitations en attente
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-[#20242D] tabular-nums">
            {data.organization.pendingInvitations === null
              ? "—"
              : data.organization.pendingInvitations.toLocaleString("fr-FR")}
          </p>
        </div>
      </div>
      {data.scope.role === "MEMBER" ? (
        <p className="mt-3 text-xs text-muted-foreground">
          Le nombre de membres correspond aux équipes de votre périmètre. Les
          invitations sont réservées aux administrateurs.
        </p>
      ) : data.scope.role === "GUEST" ? (
        <p className="mt-3 text-xs text-muted-foreground">
          Les invitations ne sont pas visibles avec le rôle invité.
        </p>
      ) : null}
      <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#F1F8FF] p-3 text-xs text-[#496784]">
        <CheckCircle2 size={15} className="shrink-0" />
        <span>
          Les appartenances au Workspace doivent être actives pour accéder à cet
          espace.
        </span>
      </div>
    </section>
  );
}

function HubSkeleton() {
  return (
    <div className="animate-pulse space-y-8">
      <div className="h-36 rounded-2xl bg-muted" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="h-28 rounded-2xl bg-muted" />
        ))}
      </div>
      <div className="h-44 rounded-2xl bg-muted" />
      <div className="h-32 rounded-2xl bg-muted" />
    </div>
  );
}