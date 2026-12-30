/*
path :           app/store/[workspaceSlug]/brands/page.tsx
tag :            [
                   "store", "workspace", "brands",
                   "organisation", "list", "view-toggle",
                   "detail-navigation", "rbac", "server-component"
                 ]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Page de listing des marques d'un Workspace.

                 Vérifie la session, récupère le Workspace et son
                 Membership actif, puis liste uniquement les marques
                 accessibles à l'utilisateur via listBrandRowsForUser.

                 Permet :
                 - de consulter les marques accessibles ;
                 - de créer une marque si OWNER ou ADMIN ;
                 - de basculer entre tableau et cartes via BrandModuleView ;
                 - d'accéder à la fiche détaillée de chaque marque ;
                 - de visualiser les volumes de ressources associés.

                 La fiche détaillée est disponible sur :
                 /store/[workspaceSlug]/brands/[brandSlug].

flow :           BrandsPage (Suspense)
                   → BrandsContent
                     → getStoreSession
                     → getStoreWorkspaceBySlug
                     → getStoreMembership
                     → listBrandRowsForUser
                     → calcul des indicateurs
                     → BrandDialog si canManage
                     → BrandModuleView
                       → BrandViewToggle
                       → BrandTable ou BrandCard
                       → navigation vers /brands/[brandSlug].

ecosystem :      Brand = [
                   "@/app/store/[workspaceSlug]/brands/page.tsx",
                   "@/app/store/[workspaceSlug]/brands/[brandSlug]/page.tsx",
                   "@/components/store/brands/BrandDialog.tsx",
                   "@/components/store/brands/BrandModuleView.tsx",
                   "@/components/store/brands/BrandTable.tsx",
                   "@/components/store/brands/BrandCard.tsx",
                   "@/lib/server/store/workspaces/runtime.ts",
                   "@/lib/server/store/workspaces/organization.ts"
                 ]

relatedFiles :   [
                   "@/lib/server/store/workspaces/runtime.ts",
                   "@/lib/server/store/workspaces/organization.ts",
                   "@/components/store/brands/BrandDialog.tsx",
                   "@/components/store/brands/BrandModuleView.tsx",
                   "@/components/store/brands/BrandTable.tsx",
                   "@/components/store/brands/BrandCard.tsx"
                 ]

imports :        [
                   "react (Suspense)",
                   "next/navigation (notFound, redirect)",
                   "lucide-react (CheckCircle2, Layers3, Tag, LucideIcon)",
                   "@/lib/server/store/workspaces/runtime",
                   "@/lib/server/store/workspaces/organization",
                   "@/components/store/brands/BrandDialog",
                   "@/components/store/brands/BrandModuleView"
                 ]

exports :        ["default (BrandsPage)"]

useBy :          [
                   "@/components/store/workspaces/WorkspaceNavigation.tsx",
                   "@/components/store/workspaces/WorkspaceSidebar.tsx",
                   "Next.js App Router"
                 ]

userStories :    [
                   "*en tant que membre je veux consulter les marques accessibles de mon workspace",
                   "*en tant qu'administrateur je veux créer une marque depuis la liste",
                   "*en tant que membre je veux basculer entre vue tableau et vue cartes",
                   "*en tant que professionnel je veux accéder à la fiche d'une marque",
                   "*en tant que professionnel je veux connaître le nombre de recettes et menus par marque"
                 ]

constraints :    [
                   "Les marques affichées doivent être limitées au périmètre défini par listBrandRowsForUser",
                   "OWNER et ADMIN peuvent créer une marque",
                   "MEMBER et GUEST sont en lecture seule dans cette interface",
                   "Ne pas charger les recettes globales du Workspace dans cette page",
                   "Ne pas confondre Workspace, Brand et Site",
                   "Transmettre workspaceSlug à BrandModuleView",
                   "Transmettre workspaceSlug à BrandTable et BrandCard via BrandModuleView",
                   "Ne pas afficher de données fictives",
                   "Ne pas dupliquer les liens de navigation des marques"
                 ]

design :         [
                   "Identité MiaMiamListo",
                   "Orange corail #FF5A36",
                   "Fond #F6F7F9",
                   "Cartes blanches",
                   "Bordures discrètes",
                   "Responsive",
                   "Navigation visible vers chaque fiche détaillée"
                 ]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

/* ------------------------------------------------------------------ */
/* Imports                                                            */
/* ------------------------------------------------------------------ */

import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";

import { CheckCircle2, Layers3, Tag, type LucideIcon } from "lucide-react";

import {
  getStoreSession,
  getStoreMembership,
  getStoreWorkspaceBySlug,
} from "@/lib/server/store/workspaces/runtime";

import { listBrandRowsForUser } from "@/lib/server/store/workspaces/organization";

import { BrandDialog } from "@/components/store/brands/BrandDialog";

import { BrandModuleView } from "@/components/store/brands/BrandModuleView";

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

type PageProps = {
  readonly params: Promise<{
    workspaceSlug: string;
  }>;
};

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */

export default function BrandsPage({ params }: PageProps) {
  return (
    <Suspense fallback={<ModuleSkeleton />}>
      <BrandsContent params={params} />
    </Suspense>
  );
}

/* ------------------------------------------------------------------ */
/* Server content                                                     */
/* ------------------------------------------------------------------ */

async function BrandsContent({ params }: PageProps) {
  const { workspaceSlug } = await params;

  /* ------------------------------ */
  /* Session                        */
  /* ------------------------------ */

  const session = await getStoreSession();

  if (!session?.user?.id) {
    redirect("/auth/login");
  }

  /* ------------------------------ */
  /* Workspace                      */
  /* ------------------------------ */

  const workspace = await getStoreWorkspaceBySlug(workspaceSlug);

  if (!workspace || workspace.deletedAt) {
    notFound();
  }

  /* ------------------------------ */
  /* Membership                     */
  /* ------------------------------ */

  const membership = await getStoreMembership(workspace.id, session.user.id);

  const canManage = membership.role === "OWNER" || membership.role === "ADMIN";

  /* ------------------------------ */
  /* Accessible brands              */
  /* ------------------------------ */

  const items = await listBrandRowsForUser({
    workspaceId: workspace.id,
    userId: session.user.id,
  });

  /* ------------------------------ */
  /* Indicators                     */
  /* ------------------------------ */

  const activeCount = items.filter((brand) => brand.status === "ACTIVE").length;

  const inactiveCount = items.filter(
    (brand) => brand.status === "INACTIVE",
  ).length;

  const recipeCount = items.reduce(
    (total, brand) => total + brand._count.recipes,
    0,
  );

  const menuCount = items.reduce(
    (total, brand) => total + brand._count.menus,
    0,
  );

  /* ---------------------------------------------------------------- */
  /* Rendering                                                        */
  /* ---------------------------------------------------------------- */

  return (
    <div className="space-y-7">
      {/* ============================================================ */}
      {/* HEADER                                                       */}
      {/* ============================================================ */}

      <header className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FFE0D7] bg-[#FFF1EC] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#E94F2D]">
            <Tag size={13} aria-hidden="true" />
            Organisation
          </div>

          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#20242D] sm:text-3xl">
              Marques
            </h1>

            <p className="mt-1 max-w-2xl text-sm leading-6 text-[#747B87]">
              Gérez les enseignes commerciales de votre Workspace, leurs
              recettes, leurs menus et leurs rattachements aux établissements.
            </p>
          </div>

          <p className="text-xs text-[#9299A5]">
            Workspace :{" "}
            <span className="font-semibold text-[#596273]">
              {workspace.name}
            </span>
          </p>
        </div>

        {/* Création de marque : OWNER / ADMIN */}

        {canManage ? (
          <div className="shrink-0">
            <BrandDialog workspaceId={workspace.id} />
          </div>
        ) : null}
      </header>

      {/* ============================================================ */}
      {/* SUMMARY                                                      */}
      {/* ============================================================ */}

      <section
        aria-label="Synthèse des marques accessibles"
        className="grid grid-cols-2 gap-3 xl:grid-cols-4"
      >
        <SummaryCard
          icon={Layers3}
          label="Marques accessibles"
          value={items.length}
          accent="orange"
        />

        <SummaryCard
          icon={CheckCircle2}
          label="Marques actives"
          value={activeCount}
          accent="green"
        />

        <SummaryCard
          icon={Tag}
          label="Recettes associées"
          value={recipeCount}
          accent="violet"
        />

        <SummaryCard
          icon={Layers3}
          label="Menus associés"
          value={menuCount}
          accent="blue"
        />
      </section>

      {/* ============================================================ */}
      {/* MAIN MODULE VIEW                                             */}
      {/* ============================================================ */}

      <section aria-labelledby="brand-list-title" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-xl bg-[#20242D] text-white">
              <Layers3 size={17} aria-hidden="true" />
            </div>

            <div>
              <h2
                id="brand-list-title"
                className="text-base font-extrabold text-[#20242D]"
              >
                Toutes les marques
              </h2>

              <p className="text-xs text-[#9299A5]">
                {items.length} résultat
                {items.length > 1 ? "s" : ""} accessible
                {items.length > 1 ? "s" : ""}
              </p>
            </div>
          </div>

          {canManage ? (
            <div className="hidden items-center gap-2 text-xs font-semibold text-[#169B56] sm:flex">
              <CheckCircle2 size={14} aria-hidden="true" />
              Administration autorisée
            </div>
          ) : null}
        </div>

        {/* 
          workspaceSlug est transmis à BrandModuleView.

          BrandModuleView le transmet ensuite à :
          - BrandTable pour rendre le nom cliquable ;
          - BrandCard pour rendre le nom et le lien
            « Ouvrir la fiche » cliquables.
        */}

        <BrandModuleView
          items={items}
          workspaceId={workspace.id}
          workspaceSlug={workspaceSlug}
          canManage={canManage}
        />
      </section>

      {/* ============================================================ */}
      {/* ACCESS INFORMATION                                           */}
      {/* ============================================================ */}

      {!canManage ? (
        <div className="flex items-start gap-3 rounded-xl border border-[#E6EBF2] bg-white p-4">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF6FF] text-sky-600">
            <CheckCircle2 size={17} aria-hidden="true" />
          </div>

          <div>
            <p className="text-xs font-bold text-[#454B56]">
              Consultation des marques
            </p>

            <p className="mt-1 text-xs leading-5 text-[#9299A5]">
              Les marques affichées correspondent à votre périmètre d'accès. Les
              modifications restent réservées aux administrateurs du Workspace.
            </p>
          </div>
        </div>
      ) : null}

      {/* ============================================================ */}
      {/* FOOTER                                                       */}
      {/* ============================================================ */}

      <footer className="flex flex-col gap-2 border-t border-[#E8EAF0] pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] text-[#9299A5]">
          MiaMiamListo Merchant Center
        </p>

        <p className="text-[11px] text-[#9299A5]">
          {activeCount} active{activeCount > 1 ? "s" : ""} · {inactiveCount}{" "}
          inactive{inactiveCount > 1 ? "s" : ""}
        </p>
      </footer>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Summary card                                                       */
/* ------------------------------------------------------------------ */

function SummaryCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  readonly icon: LucideIcon;
  readonly label: string;
  readonly value: number;
  readonly accent: "orange" | "green" | "violet" | "blue";
}) {
  const styles = {
    orange: "bg-[#FFF0EC] text-[#FF5A36]",
    green: "bg-emerald-50 text-emerald-600",
    violet: "bg-violet-50 text-violet-600",
    blue: "bg-sky-50 text-sky-600",
  };

  return (
    <div className="rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold text-[#747B87]">{label}</p>

        <div
          className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${styles[accent]}`}
        >
          <Icon size={18} aria-hidden="true" />
        </div>
      </div>

      <p className="mt-3 text-2xl font-extrabold tabular-nums text-[#20242D]">
        {value.toLocaleString("fr-FR")}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Loading skeleton                                                   */
/* ------------------------------------------------------------------ */

function ModuleSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="space-y-3">
        <div className="h-6 w-32 rounded-full bg-[#E9EBEF]" />
        <div className="h-9 w-56 rounded-lg bg-[#E9EBEF]" />
        <div className="h-4 w-96 max-w-full rounded bg-[#E9EBEF]" />
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-24 rounded-2xl bg-[#E9EBEF]" />
        ))}
      </div>

      <div className="h-8 w-52 rounded-lg bg-[#E9EBEF]" />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="h-64 rounded-2xl bg-[#E9EBEF]" />
        ))}
      </div>
    </div>
  );
}
