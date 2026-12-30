/*
path :           app/store/[workspaceSlug]/brands/[brandSlug]/page.tsx
tag :            [
                   "store", "workspace", "brand", "detail",
                   "recipes", "menus", "sites", "teams",
                   "gallery", "server-component", "rbac"
                 ]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Fiche détaillée d'une marque commerciale du Workspace.
                 Présente l'identité de la marque et les ressources qui
                 lui sont rattachées : recettes, menus, établissements,
                 équipes, tags culinaires et galeries.

                 La recette et le menu dépendent du Workspace et de la
                 Brand. Le Site n'est pas le propriétaire de la recette.

                 Le périmètre d'accès est vérifié par
                 listBrandRowsForUser avant toute lecture détaillée.
                 MEMBER ne peut consulter que les marques autorisées par
                 ses équipes.

                 OWNER / ADMIN peuvent modifier et archiver la marque.

flow :           GET /store/[workspaceSlug]/brands/[brandSlug]
                   → Suspense
                   → getStoreSession
                   → getStoreWorkspaceBySlug
                   → getStoreMembership
                   → listBrandRowsForUser
                   → vérification marque accessible
                   → prisma.brand.findFirst (workspaceId + slug)
                   → lecture des relations Brand
                   → rendu des six sections.

ecosystem :      Brand = [
                   "@/app/store/[workspaceSlug]/brands/page.tsx",
                   "@/app/store/[workspaceSlug]/brands/[brandSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/recipes/page.tsx",
                   "@/app/store/[workspaceSlug]/recipes/[recipeSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/menus/page.tsx",
                   "@/app/store/[workspaceSlug]/menus/[menuSlug]/page.tsx",
                   "@/components/store/brands/BrandDialog.tsx",
                   "@/components/store/brands/BrandArchiveDialog.tsx",
                   "@/lib/server/store/workspaces/runtime.ts",
                   "@/lib/server/store/workspaces/organization.ts"
                 ]

relatedFiles :   [
                   "@/lib/prisma.ts",
                   "@/lib/server/store/workspaces/runtime.ts",
                   "@/lib/server/store/workspaces/organization.ts",
                   "@/components/store/brands/BrandDialog.tsx",
                   "@/components/store/brands/BrandArchiveDialog.tsx"
                 ]

imports :        [
                   "react",
                   "next/link",
                   "next/navigation",
                   "lucide-react",
                   "@/lib/prisma",
                   "@/lib/server/store/workspaces/runtime",
                   "@/lib/server/store/workspaces/organization",
                   "@/components/store/brands/BrandDialog",
                   "@/components/store/brands/BrandArchiveDialog"
                 ]

exports :        ["default (BrandDetailPage)"]

useBy :          [
                   "@/components/store/brands/BrandTable.tsx",
                   "@/components/store/brands/BrandCard.tsx",
                   "@/components/store/brands/BrandModuleView.tsx"
                 ]

userStories :    [
                   "*en tant que professionnel je veux consulter une marque",
                   "*en tant que professionnel je veux voir les recettes de cette marque",
                   "*en tant que professionnel je veux voir les menus de cette marque",
                   "*en tant que professionnel je veux consulter ses établissements",
                   "*en tant que professionnel je veux consulter ses équipes",
                   "*en tant qu'administrateur je veux modifier ou archiver une marque"
                 ]

constraints :    [
                   "Toutes les lectures métier sont scopées au workspaceId",
                   "Vérifier l'accessibilité de la marque avant les requêtes détaillées",
                   "Ne pas afficher les recettes d'autres marques",
                   "Ne pas confondre Workspace, Brand et Site",
                   "Ne pas créer de route fictive pour les détails Site ou Team",
                   "Les recettes et menus sont rattachés à Brand",
                   "Les stocks ne sont pas répartis par marque",
                   "Respecter les permissions OWNER / ADMIN / MEMBER / GUEST"
                 ]

status :         wip
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock3,
  ExternalLink,
  FileText,
  Images,
  Layers3,
  Mail,
  MapPin,
  NotebookTabs,
  Phone,
  Tag,
  Users,
} from "lucide-react";

import type {
  BrandStatus,
  MenuStatus,
  RecipeStatus,
  SiteStatus,
  TeamStatus,
} from "@/lib/generated/prisma/client";

import { prisma } from "@/lib/prisma";

import {
  getStoreMembership,
  getStoreSession,
  getStoreWorkspaceBySlug,
} from "@/lib/server/store/workspaces/runtime";

import { listBrandRowsForUser } from "@/lib/server/store/workspaces/organization";

import { BrandDialog } from "@/components/store/brands/BrandDialog";
import { BrandArchiveDialog } from "@/components/store/brands/BrandArchiveDialog";

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

type PageProps = {
  readonly params: Promise<{
    workspaceSlug: string;
    brandSlug: string;
  }>;
};

/* ------------------------------------------------------------------ */
/* Status labels                                                      */
/* ------------------------------------------------------------------ */

const BRAND_STATUS: Record<
  BrandStatus,
  { label: string; className: string }
> = {
  ACTIVE: {
    label: "Active",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  INACTIVE: {
    label: "Inactive",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
  },
  ARCHIVED: {
    label: "Archivée",
    className: "bg-slate-100 text-slate-700 ring-slate-200",
  },
};

const RECIPE_STATUS: Record<RecipeStatus, string> = {
  DRAFT: "Brouillon",
  PUBLISHED: "Publiée",
  ARCHIVED: "Archivée",
};

const MENU_STATUS: Record<MenuStatus, string> = {
  ACTIVE: "Actif",
  INACTIVE: "Inactif",
  ARCHIVED: "Archivé",
};

const SITE_STATUS: Record<SiteStatus, string> = {
  ACTIVE: "Actif",
  INACTIVE: "Inactif",
  CLOSED: "Fermé",
};

const TEAM_STATUS: Record<TeamStatus, string> = {
  ACTIVE: "Active",
  INACTIVE: "Inactive",
  ARCHIVED: "Archivée",
};

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */

export default function BrandDetailPage({ params }: PageProps) {
  return (
    <Suspense fallback={<BrandDetailSkeleton />}>
      <BrandDetailContent params={params} />
    </Suspense>
  );
}

/* ------------------------------------------------------------------ */
/* Server content                                                     */
/* ------------------------------------------------------------------ */

async function BrandDetailContent({ params }: PageProps) {
  const { workspaceSlug, brandSlug } = await params;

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

  const membership = await getStoreMembership(
    workspace.id,
    session.user.id,
  );

  const canManage =
    membership.role === "OWNER" ||
    membership.role === "ADMIN";

  /* ------------------------------ */
  /* Accessible brands              */
  /* ------------------------------ */

  // Important : un MEMBER ne peut pas accéder à une marque
  // simplement en connaissant son slug.

  const accessibleBrands = await listBrandRowsForUser({
    workspaceId: workspace.id,
    userId: session.user.id,
  });

  const accessibleBrand = accessibleBrands.find(
    (brand) => brand.slug === brandSlug,
  );

  if (!accessibleBrand) {
    notFound();
  }

  /* ------------------------------ */
  /* Brand detail                   */
  /* ------------------------------ */

  const brand = await prisma.brand.findFirst({
    where: {
      id: accessibleBrand.id,
      workspaceId: workspace.id,
      slug: brandSlug,
      deletedAt: null,
      status: { not: "ARCHIVED" },
    },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      logoUrl: true,
      coverImageUrl: true,
      website: true,
      phone: true,
      email: true,
      status: true,
      createdAt: true,
      updatedAt: true,

      recipes: {
        where: {
          workspaceId: workspace.id,
          deletedAt: null,
          status: { not: "ARCHIVED" },
        },
        select: {
          id: true,
          title: true,
          recipeSlug: true,
          status: true,
          costStale: true,
          updatedAt: true,
        },
        orderBy: [
          { displayOrder: "asc" },
          { title: "asc" },
        ],
      },

      menus: {
        where: {
          workspaceId: workspace.id,
          deletedAt: null,
          status: { not: "ARCHIVED" },
        },
        select: {
          id: true,
          name: true,
          MenuSlug: true,
          status: true,
          validFrom: true,
          validUntil: true,
          sections: {
            select: {
              id: true,
              name: true,
              isActive: true,
              _count: {
                select: { items: true },
              },
            },
            orderBy: { displayOrder: "asc" },
          },
        },
        orderBy: [
          { displayOrder: "asc" },
          { name: "asc" },
        ],
      },

      sites: {
        where: {
          site: {
            is: {
              workspaceId: workspace.id,
              deletedAt: null,
            },
          },
        },
        select: {
          isPrimary: true,
          site: {
            select: {
              id: true,
              name: true,
              slug: true,
              city: true,
              country: true,
              status: true,
              acceptingOrders: true,
            },
          },
        },
        orderBy: { isPrimary: "desc" },
      },

      teams: {
        where: {
          team: {
            is: {
              workspaceId: workspace.id,
              status: {
                not: "ARCHIVED",
              },
              ...(membership.role === "MEMBER"
                ? {
                    members: {
                      some: { userId: session.user.id },
                    },
                  }
                : {}),
            },
          },
        },
        select: {
          team: {
            select: {
              id: true,
              name: true,
              slug: true,
              status: true,
              _count: {
                select: { members: true },
              },
            },
          },
        },
      },

      cuisineTags: {
        select: {
          cuisineTag: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      },

      galleries: {
        where: { deletedAt: null },
        select: {
          id: true,
          name: true,
          description: true,
          galleryItems: {
            orderBy: { order: "asc" },
            select: {
              id: true,
              url: true,
              altText: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!brand) {
    notFound();
  }

  return (
    <div className="space-y-7">
      {/* ============================================================ */}
      {/* BREADCRUMB                                                   */}
      {/* ============================================================ */}

      <nav
        aria-label="Fil d'Ariane"
        className="flex flex-wrap items-center gap-2 text-xs text-[#9299A5]"
      >
        <Link
          href={`/store/${workspaceSlug}`}
          className="hover:text-[#FF5A36]"
        >
          Workspace
        </Link>

        <span aria-hidden="true">/</span>

        <Link
          href={`/store/${workspaceSlug}/brands`}
          className="hover:text-[#FF5A36]"
        >
          Marques
        </Link>

        <span aria-hidden="true">/</span>

        <span
          aria-current="page"
          className="font-semibold text-[#454B56]"
        >
          {brand.name}
        </span>
      </nav>

      {/* ============================================================ */}
      {/* BRAND HEADER                                                 */}
      {/* ============================================================ */}

      <header className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-sm">
        {brand.coverImageUrl ? (
          <div className="relative h-36 overflow-hidden bg-[#F6F7F9] sm:h-48">
            <img
              src={brand.coverImageUrl}
              alt=""
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
          </div>
        ) : null}

        <div className="flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-start sm:p-6">
          <div className="flex min-w-0 items-start gap-4">
            {brand.logoUrl ? (
              <img
                src={brand.logoUrl}
                alt=""
                className="size-16 shrink-0 rounded-2xl border border-[#EAECF0] bg-white object-cover"
              />
            ) : (
              <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-[#FFF0EC] text-2xl font-extrabold text-[#FF5A36]">
                {brand.name.trim().charAt(0).toUpperCase() || "B"}
              </div>
            )}

            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold tracking-tight text-[#20242D] sm:text-3xl">
                  {brand.name}
                </h1>

                <span
                  className={`rounded-full px-3 py-1 text-[10px] font-bold ring-1 ring-inset ${BRAND_STATUS[brand.status].className}`}
                >
                  {BRAND_STATUS[brand.status].label}
                </span>
              </div>

              <p className="text-xs text-[#9299A5]">
                /{brand.slug} · Workspace : {workspace.name}
              </p>

              {brand.description ? (
                <p className="max-w-2xl text-sm leading-6 text-[#747B87]">
                  {brand.description}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
                {brand.website ? (
                  <a
                    href={brand.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF5A36] hover:underline"
                  >
                    <ExternalLink size={13} />
                    Site web
                  </a>
                ) : null}

                {brand.email ? (
                  <a
                    href={`mailto:${brand.email}`}
                    className="inline-flex items-center gap-1.5 text-xs text-[#747B87] hover:text-[#FF5A36]"
                  >
                    <Mail size={13} />
                    {brand.email}
                  </a>
                ) : null}

                {brand.phone ? (
                  <a
                    href={`tel:${brand.phone}`}
                    className="inline-flex items-center gap-1.5 text-xs text-[#747B87] hover:text-[#FF5A36]"
                  >
                    <Phone size={13} />
                    {brand.phone}
                  </a>
                ) : null}
              </div>
            </div>
          </div>

          {canManage ? (
            <div className="flex shrink-0 flex-wrap gap-2">
              <BrandDialog
                workspaceId={workspace.id}
                brand={{
                  id: brand.id,
                  name: brand.name,
                  slug: brand.slug,
                  description: brand.description,
                  website: brand.website,
                  phone: brand.phone,
                  email: brand.email,
                }}
              />

              <BrandArchiveDialog
                brandId={brand.id}
                brandName={brand.name}
              />
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF0F3] bg-[#FCFCFD] px-5 py-3 sm:px-6">
          <p className="text-[11px] text-[#9299A5]">
            Créée le{" "}
            {new Intl.DateTimeFormat("fr-FR").format(brand.createdAt)}
          </p>

          <p className="text-[11px] text-[#9299A5]">
            Mise à jour le{" "}
            {new Intl.DateTimeFormat("fr-FR").format(brand.updatedAt)}
          </p>
        </div>
      </header>

      {/* ============================================================ */}
      {/* KPI                                                          */}
      {/* ============================================================ */}

      <section
        aria-label="Synthèse de la marque"
        className="grid grid-cols-2 gap-3 xl:grid-cols-4"
      >
        <StatCard
          icon={BookOpen}
          label="Recettes"
          value={brand.recipes.length}
          accent="violet"
        />

        <StatCard
          icon={NotebookTabs}
          label="Menus"
          value={brand.menus.length}
          accent="orange"
        />

        <StatCard
          icon={MapPin}
          label="Établissements"
          value={brand.sites.length}
          accent="blue"
        />

        <StatCard
          icon={Users}
          label="Équipes"
          value={brand.teams.length}
          accent="green"
        />
      </section>

      {/* ============================================================ */}
      {/* SECTION NAVIGATION                                           */}
      {/* ============================================================ */}

      <nav
        aria-label="Sections de la marque"
        className="overflow-x-auto rounded-xl border border-[#EAECF0] bg-white p-2 shadow-sm"
      >
        <div className="flex min-w-max items-center gap-1">
          {[
            { href: "#overview", label: "Vue générale", icon: Layers3 },
            { href: "#recipes", label: "Recettes", icon: BookOpen },
            { href: "#menus", label: "Menus", icon: NotebookTabs },
            { href: "#sites", label: "Établissements", icon: MapPin },
            { href: "#teams", label: "Équipes", icon: Users },
            { href: "#gallery", label: "Galerie", icon: Images },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex h-10 items-center gap-2 rounded-lg px-3 text-xs font-semibold text-[#747B87] transition hover:bg-[#FFF0EC] hover:text-[#FF5A36] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36]"
              >
                <Icon size={15} />
                {item.label}
              </a>
            );
          })}
        </div>
      </nav>

      {/* ============================================================ */}
      {/* OVERVIEW                                                     */}
      {/* ============================================================ */}

      <section
        id="overview"
        aria-labelledby="brand-overview-title"
        className="scroll-mt-6 space-y-4"
      >
        <SectionHeading
          icon={Layers3}
          title="Vue générale"
          description="Identité commerciale et classification."
        />

        <div className="grid gap-5 xl:grid-cols-2">
          <div className="rounded-2xl border border-[#EAECF0] bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold text-[#20242D]">
              Informations de la marque
            </h3>

            <dl className="mt-4 divide-y divide-[#EEF0F3]">
              <InfoRow label="Nom" value={brand.name} />
              <InfoRow label="Slug" value={brand.slug} />
              <InfoRow label="Statut" value={BRAND_STATUS[brand.status].label} />
              <InfoRow label="Site web" value={brand.website} />
              <InfoRow label="Téléphone" value={brand.phone} />
              <InfoRow label="Courriel" value={brand.email} />
            </dl>
          </div>

          <div className="rounded-2xl border border-[#EAECF0] bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold text-[#20242D]">
              Tags culinaires
            </h3>

            {brand.cuisineTags.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {brand.cuisineTags.map(({ cuisineTag }) => (
                  <span
                    key={cuisineTag.id}
                    className="inline-flex items-center gap-2 rounded-full bg-[#FFF0EC] px-3 py-1.5 text-xs font-semibold text-[#C94B31]"
                  >
                    <Tag size={12} />
                    {cuisineTag.name}
                  </span>
                ))}
              </div>
            ) : (
              <EmptyInline message="Aucun tag culinaire associé à cette marque." />
            )}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* RECIPES                                                      */}
      {/* ============================================================ */}

      <section
        id="recipes"
        aria-labelledby="brand-recipes-title"
        className="scroll-mt-6 space-y-4"
      >
        <SectionHeading
          icon={BookOpen}
          title="Recettes"
          description="Fiches techniques rattachées à cette marque."
          href={`/store/${workspaceSlug}/recipes`}
          linkLabel="Catalogue des recettes"
        />

        {brand.recipes.length === 0 ? (
          <EmptySection message="Cette marque ne possède pas encore de recette." />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#EAECF0] bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead className="border-b border-[#EEF0F3] bg-[#FAFAFB] text-left text-[10px] uppercase tracking-wide text-[#9299A5]">
                <tr>
                  <th scope="col" className="px-4 py-3">Recette</th>
                  <th scope="col" className="px-4 py-3">Statut</th>
                  <th scope="col" className="px-4 py-3">Coût</th>
                  <th scope="col" className="px-4 py-3 text-right">Fiche</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF0F3]">
                {brand.recipes.map((recipe) => (
                  <tr key={recipe.id} className="hover:bg-[#FAFAFB]">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#303743]">
                        {recipe.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#9299A5]">
                        {recipe.recipeSlug}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-[#596273]">
                        {RECIPE_STATUS[recipe.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {recipe.costStale ? (
                        <span className="text-xs font-semibold text-amber-700">
                          À recalculer
                        </span>
                      ) : (
                        <span className="text-xs text-emerald-700">
                          À jour
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/store/${workspaceSlug}/recipes/${recipe.recipeSlug}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF5A36] hover:underline"
                      >
                        Ouvrir <ArrowUpRight size={13} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ============================================================ */}
      {/* MENUS                                                        */}
      {/* ============================================================ */}

      <section
        id="menus"
        aria-labelledby="brand-menus-title"
        className="scroll-mt-6 space-y-4"
      >
        <SectionHeading
          icon={NotebookTabs}
          title="Menus"
          description="Cartes commerciales appartenant à cette marque."
          href={`/store/${workspaceSlug}/menus`}
          linkLabel="Catalogue des menus"
        />

        {brand.menus.length === 0 ? (
          <EmptySection message="Aucun menu n'est encore associé à cette marque." />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {brand.menus.map((menu) => (
              <Link
                key={menu.id}
                href={`/store/${workspaceSlug}/menus/${menu.MenuSlug}`}
                className="group rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-[#FFD1C5] hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#20242D] group-hover:text-[#FF5A36]">
                      {menu.name}
                    </p>
                    <p className="mt-1 text-[11px] text-[#9299A5]">
                      {menu.sections.length} section
                      {menu.sections.length > 1 ? "s" : ""}
                    </p>
                  </div>

                  <ArrowUpRight
                    size={16}
                    className="shrink-0 text-[#9299A5] group-hover:text-[#FF5A36]"
                  />
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="text-xs text-[#747B87]">
                    {menu.sections.reduce(
                      (total, section) => total + section._count.items,
                      0,
                    )}{" "}
                    article(s)
                  </span>
                  <span className="rounded-full bg-[#F6F7F9] px-2.5 py-1 text-[10px] font-semibold text-[#596273]">
                    {MENU_STATUS[menu.status]}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* ============================================================ */}
      {/* SITES                                                        */}
      {/* ============================================================ */}

      <section
        id="sites"
        aria-labelledby="brand-sites-title"
        className="scroll-mt-6 space-y-4"
      >
        <SectionHeading
          icon={MapPin}
          title="Établissements"
          description="Sites physiques associés à cette marque."
          href={`/store/${workspaceSlug}/sites`}
          linkLabel="Voir les établissements"
        />

        {brand.sites.length === 0 ? (
          <EmptySection message="Aucun établissement n'est associé à cette marque." />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {brand.sites.map(({ site, isPrimary }) => (
              <div
                key={site.id}
                className="rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF6FF] text-sky-600">
                      <Building2 size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#20242D]">
                        {site.name}
                      </p>
                      <p className="text-[11px] text-[#9299A5]">
                        {site.city ?? "Ville non renseignée"}
                      </p>
                    </div>
                  </div>

                  {isPrimary ? (
                    <span className="shrink-0 rounded-full bg-[#FFF0EC] px-2 py-1 text-[10px] font-bold text-[#C94B31]">
                      Principal
                    </span>
                  ) : null}
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="text-xs text-[#747B87]">
                    {SITE_STATUS[site.status]}
                  </span>

                  <span className={`text-xs font-semibold ${site.acceptingOrders ? "text-emerald-700" : "text-amber-700"}`}>
                    {site.acceptingOrders ? "Commandes activées" : "Commandes en pause"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ============================================================ */}
      {/* TEAMS                                                        */}
      {/* ============================================================ */}

      <section
        id="teams"
        aria-labelledby="brand-teams-title"
        className="scroll-mt-6 space-y-4"
      >
        <SectionHeading
          icon={Users}
          title="Équipes"
          description="Équipes associées à cette marque."
          href={`/store/${workspaceSlug}/teams`}
          linkLabel="Voir les équipes"
        />

        {brand.teams.length === 0 ? (
          <EmptySection message="Aucune équipe n'est associée à cette marque." />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {brand.teams.map(({ team }) => (
              <div
                key={team.id}
                className="rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[#20242D]">
                    {team.name}
                  </p>
                  <span className="rounded-full bg-[#F6F7F9] px-2 py-1 text-[10px] font-semibold text-[#596273]">
                    {TEAM_STATUS[team.status]}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#9299A5]">
                  {team._count.members} membre
                  {team._count.members > 1 ? "s" : ""}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ============================================================ */}
      {/* GALLERY                                                      */}
      {/* ============================================================ */}

      <section
        id="gallery"
        aria-labelledby="brand-gallery-title"
        className="scroll-mt-6 space-y-4"
      >
        <SectionHeading
          icon={Images}
          title="Galerie"
          description="Médias associés à la marque."
        />

        {brand.galleries.length === 0 ? (
          <EmptySection message="Aucune galerie n'est associée à cette marque." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {brand.galleries.map((gallery) => (
              <div
                key={gallery.id}
                className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-sm"
              >
                <div className="grid grid-cols-2 gap-1 bg-[#F6F7F9] p-1">
                  {gallery.galleryItems.slice(0, 4).map((item) => (
                    <img
                      key={item.id}
                      src={item.url}
                      alt={item.altText ?? ""}
                      loading="lazy"
                      className="aspect-[4/3] w-full rounded-lg object-cover"
                    />
                  ))}
                </div>
                <div className="p-4">
                  <p className="text-sm font-bold text-[#20242D]">
                    {gallery.name ?? "Galerie sans nom"}
                  </p>
                  {gallery.description ? (
                    <p className="mt-1 line-clamp-2 text-xs text-[#9299A5]">
                      {gallery.description}
                    </p>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ============================================================ */}
      {/* FOOTER                                                       */}
      {/* ============================================================ */}

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E8EAF0] pt-5">
        <Link
          href={`/store/${workspaceSlug}/brands`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#747B87] hover:text-[#FF5A36]"
        >
          <ArrowLeft size={14} />
          Retour aux marques
        </Link>

        <span className="text-[10px] text-[#9299A5]">
          MiaMiamListo Merchant Center
        </span>
      </footer>

      {!canManage ? (
        <p className="text-xs text-[#9299A5]">
          Consultation de la marque selon les permissions de vos équipes.
        </p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Small reusable components                                          */
/* ------------------------------------------------------------------ */

import type { LucideIcon } from "lucide-react";

function StatCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  readonly icon: LucideIcon;
  readonly label: string;
  readonly value: number;
  readonly accent: "violet" | "orange" | "blue" | "green";
}) {
  const accents = {
    violet: "bg-violet-50 text-violet-600",
    orange: "bg-[#FFF0EC] text-[#FF5A36]",
    blue: "bg-sky-50 text-sky-600",
    green: "bg-emerald-50 text-emerald-600",
  };

  return (
    <div className="rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-[#747B87]">{label}</p>
        <span className={`flex size-9 items-center justify-center rounded-xl ${accents[accent]}`}>
          <Icon size={18} />
        </span>
      </div>
      <p className="mt-3 text-2xl font-extrabold tabular-nums text-[#20242D]">
        {value.toLocaleString("fr-FR")}
      </p>
    </div>
  );
}

function SectionHeading({
  icon: Icon,
  title,
  description,
  href,
  linkLabel,
}: {
  readonly icon: LucideIcon;
  readonly title: string;
  readonly description: string;
  readonly href?: string;
  readonly linkLabel?: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0EC] text-[#FF5A36]">
          <Icon size={19} />
        </div>
        <div>
          <h2 className="text-base font-extrabold text-[#20242D]">
            {title}
          </h2>
          <p className="mt-1 text-xs text-[#9299A5]">
            {description}
          </p>
        </div>
      </div>

      {href && linkLabel ? (
        <Link
          href={href}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#FF5A36] hover:underline"
        >
          {linkLabel}
          <ArrowRight size={14} />
        </Link>
      ) : null}
    </div>
  );
}

function InfoRow({
  label,
  value,
}: {
  readonly label: string;
  readonly value: string | null;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <dt className="text-xs text-[#9299A5]">{label}</dt>
      <dd className="max-w-[65%] break-words text-right text-xs font-semibold text-[#454B56]">
        {value || "Non renseigné"}
      </dd>
    </div>
  );
}

function EmptyInline({ message }: { readonly message: string }) {
  return (
    <p className="mt-4 rounded-xl bg-[#F8F9FB] p-4 text-xs text-[#9299A5]">
      {message}
    </p>
  );
}

function EmptySection({ message }: { readonly message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#DDE1E7] bg-white px-6 py-10 text-center">
      <p className="text-sm font-semibold text-[#454B56]">{message}</p>
    </div>
  );
}

function BrandDetailSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-4 w-48 rounded bg-[#E9EBEF]" />
      <div className="h-48 rounded-2xl bg-[#E9EBEF]" />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-24 rounded-2xl bg-[#E9EBEF]" />
        ))}
      </div>
      <div className="h-16 rounded-xl bg-[#E9EBEF]" />
      <div className="h-64 rounded-2xl bg-[#E9EBEF]" />
    </div>
  );
}