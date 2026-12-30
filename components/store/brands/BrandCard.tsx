/*
path :           components/store/brands/BrandCard.tsx
tag :            [
                   "store", "brands", "card", "presentation",
                   "grid", "navigation"
                 ]
projectId:       <MiamMiamListo>
type:            component
generic:         false

role:            Carte de présentation d'une marque. Affiche le nom,
                 le slug, la description, les compteurs d'établissements,
                 de menus, de recettes et d'équipes, ainsi que le statut.
                 Le nom et le lien Ouvrir la fiche permettent d'accéder
                 à la fiche détaillée de la marque.
                 Les actions de gestion sont conditionnées par canManage.

flow:            BrandCard
                   → en-tête avec nom cliquable
                   → description
                   → compteurs
                   → lien Ouvrir la fiche
                   → BrandDialog et BrandArchiveDialog si canManage.

ecosystem:       Brand = [
                   "@/app/store/[workspaceSlug]/brands/page.tsx",
                   "@/app/store/[workspaceSlug]/brands/[brandSlug]/page.tsx",
                   "@/components/store/brands/BrandArchiveDialog.tsx",
                   "@/components/store/brands/BrandCard.tsx",
                   "@/components/store/brands/BrandDialog.tsx",
                   "@/components/store/brands/BrandModuleView.tsx",
                   "@/components/store/brands/BrandTable.tsx",
                   "@/components/store/brands/BrandViewToggle.tsx"
                 ]

relatedFiles:    [
                   "@/components/store/brands/BrandDialog.tsx",
                   "@/components/store/brands/BrandArchiveDialog.tsx",
                   "@/components/store/brands/BrandModuleView.tsx",
                   "@/components/store/brands/BrandTable.tsx"
                 ]

imports:         [
                   "next/link (Link)",
                   "lucide-react (ArrowUpRight)",
                   "@/components/store/brands/BrandArchiveDialog",
                   "@/components/store/brands/BrandDialog"
                 ]

exports:         ["BrandCard", "BrandCardRow"]

useBy:           [
                   "@/components/store/brands/BrandModuleView.tsx"
                 ]

userStories:     [
                   "*en tant que membre je veux consulter les marques sous forme de cartes",
                   "*en tant que membre je veux ouvrir la fiche détaillée d'une marque depuis sa carte",
                   "*en tant qu'administrateur je veux modifier ou archiver une marque depuis sa carte"
                 ]

constraints:     [
                   "Le nom de la marque doit être cliquable",
                   "Le lien Ouvrir la fiche doit être visible",
                   "workspaceSlug et brand.slug déterminent la destination",
                   "Ne pas rendre toute la carte cliquable",
                   "Les actions administratives restent indépendantes des liens"
                 ]

status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import Link from "next/link";

import { ArrowUpRight } from "lucide-react";

import { BrandArchiveDialog } from "@/components/store/brands/BrandArchiveDialog";

import { BrandDialog } from "@/components/store/brands/BrandDialog";

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

export type BrandCardRow = {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly description: string | null;
  readonly website: string | null;
  readonly phone: string | null;
  readonly email: string | null;
  readonly status: "ACTIVE" | "INACTIVE" | "ARCHIVED";

  readonly _count: {
    readonly sites: number;
    readonly menus: number;
    readonly recipes: number;
    readonly teams: number;
  };
};

type BrandCardProps = {
  readonly brand: BrandCardRow;
  readonly workspaceId: string;
  readonly workspaceSlug: string;
  readonly canManage: boolean;
};

/* ------------------------------------------------------------------ */
/* Component                                                          */
/* ------------------------------------------------------------------ */

export function BrandCard({
  brand,
  workspaceId,
  workspaceSlug,
  canManage,
}: BrandCardProps) {

  const isActive = brand.status === "ACTIVE";

  const detailHref =
    `/store/${workspaceSlug}/brands/${brand.slug}`;

  return (
    <article
      className="
        flex min-w-0 flex-col gap-4
        rounded-2xl border border-border/70
        bg-card p-4 shadow-sm
        transition-all duration-200
        hover:border-[#FFD1C5] hover:shadow-md
      "
    >

      {/* ============================================================
          HEADER : BRAND NAME AND STATUS
      ============================================================ */}

      <header className="flex items-start justify-between gap-2">

        <div className="min-w-0">

          <Link
            href={detailHref}
            aria-label={`Ouvrir la fiche de la marque ${brand.name}`}
            className="
              block truncate text-sm font-bold text-[#20242D]
              underline-offset-4
              transition-colors
              hover:text-[#FF5A36] hover:underline
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-[#FF5A36]
              focus-visible:ring-offset-2
            "
          >
            {brand.name}
          </Link>

          <p className="truncate text-xs text-muted-foreground">
            /{brand.slug}
          </p>

        </div>

        <span
          className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${
            isActive
              ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
              : "bg-amber-50 text-amber-700 ring-amber-200"
          }`}
        >
          {isActive ? "Active" : "Inactive"}
        </span>

      </header>

      {/* ============================================================
          DESCRIPTION
      ============================================================ */}

      {brand.description ? (
        <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
          {brand.description}
        </p>
      ) : (
        <p className="text-xs italic text-muted-foreground">
          Aucune description.
        </p>
      )}

      {/* ============================================================
          COUNTERS
      ============================================================ */}

      <dl className="grid grid-cols-2 gap-2">

        <div className="rounded-xl bg-muted/40 p-2.5">
          <dt className="text-[10px] font-semibold text-muted-foreground">
            Établissements
          </dt>
          <dd className="mt-1 text-lg font-extrabold tabular-nums text-[#20242D]">
            {brand._count.sites}
          </dd>
        </div>

        <div className="rounded-xl bg-muted/40 p-2.5">
          <dt className="text-[10px] font-semibold text-muted-foreground">
            Menus
          </dt>
          <dd className="mt-1 text-lg font-extrabold tabular-nums text-[#20242D]">
            {brand._count.menus}
          </dd>
        </div>

        <div className="rounded-xl bg-muted/40 p-2.5">
          <dt className="text-[10px] font-semibold text-muted-foreground">
            Recettes
          </dt>
          <dd className="mt-1 text-lg font-extrabold tabular-nums text-[#20242D]">
            {brand._count.recipes}
          </dd>
        </div>

        <div className="rounded-xl bg-muted/40 p-2.5">
          <dt className="text-[10px] font-semibold text-muted-foreground">
            Équipes
          </dt>
          <dd className="mt-1 text-lg font-extrabold tabular-nums text-[#20242D]">
            {brand._count.teams}
          </dd>
        </div>

      </dl>

      {/* ============================================================
          FOOTER : DETAIL LINK AND ADMIN ACTIONS
      ============================================================ */}

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border/50 pt-3">

        {/* Lien accessible à tous les membres autorisés */}

        <Link
          href={detailHref}
          aria-label={`Consulter la fiche de ${brand.name}`}
          className="
            inline-flex items-center gap-1.5
            rounded-lg bg-[#FFF1EC]
            px-3 py-2
            text-xs font-bold text-[#D94B2B]
            transition-colors
            hover:bg-[#FFE2D9]
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-[#FF5A36]
            focus-visible:ring-offset-2
          "
        >
          Ouvrir la fiche

          <ArrowUpRight
            size={14}
            aria-hidden="true"
          />
        </Link>

        {/* Actions réservées à OWNER / ADMIN */}

        {canManage ? (
          <div className="flex flex-wrap justify-end gap-2">

            <BrandDialog
              workspaceId={workspaceId}
              brand={brand}
            />

            <BrandArchiveDialog
              brandId={brand.id}
              brandName={brand.name}
            />

          </div>
        ) : null}

      </footer>

    </article>
  );
}