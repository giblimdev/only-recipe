/*
path :           components/store/brands/BrandTable.tsx
tag :            [
                   "store", "brands", "table", "list",
                   "navigation", "presentation"
                 ]
projectId:       <MiamMiamListo>
type:            component
generic:         false

role:            Tableau de présentation des marques accessibles.
                 Affiche le nom, le slug, les compteurs d'établissements,
                 de menus et de recettes, ainsi que le statut.
                 Le nom et le lien Ouvrir permettent d'accéder à la
                 fiche détaillée. Les actions de modification et
                 d'archivage sont conditionnées par canManage.

flow:            BrandTable
                   → état vide si aucune marque
                   → tableau des marques
                   → clic sur le nom ou Ouvrir
                   → /store/[workspaceSlug]/brands/[brandSlug]
                   → actions d'administration si canManage.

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
                   "@/components/store/brands/BrandModuleView.tsx"
                 ]

imports:         [
                   "next/link (Link)",
                   "@/components/store/brands/BrandArchiveDialog",
                   "@/components/store/brands/BrandDialog"
                 ]

exports:         ["BrandTable"]

useBy:           [
                   "@/components/store/brands/BrandModuleView.tsx"
                 ]

userStories:     [
                   "*en tant que membre je veux voir les marques accessibles",
                   "*en tant que membre je veux ouvrir la fiche détaillée depuis le tableau",
                   "*en tant qu'administrateur je veux modifier ou archiver une marque"
                 ]

constraints:     [
                   "Ne jamais rendre le nom de marque comme simple texte non cliquable",
                   "La destination utilise workspaceSlug et brand.slug",
                   "Les dialogues Modifier et Archiver restent indépendants des liens",
                   "L'accès détaillé est contrôlé côté serveur"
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

type BrandRow = {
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

type BrandTableProps = {
  readonly items: readonly BrandRow[];
  readonly workspaceId: string;
  readonly workspaceSlug: string;
  readonly canManage: boolean;
};

/* ------------------------------------------------------------------ */
/* Component                                                          */
/* ------------------------------------------------------------------ */

export function BrandTable({
  items,
  workspaceId,
  workspaceSlug,
  canManage,
}: BrandTableProps) {

  /* ------------------------------ */
  /* Empty state                    */
  /* ------------------------------ */

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">

        <p className="text-sm font-semibold">
          Aucune marque accessible
        </p>

        <p className="mt-1 text-xs text-muted-foreground">
          Les marques associées à vos équipes apparaîtront ici.
        </p>

      </div>
    );
  }

  /* ------------------------------ */
  /* Table                          */
  /* ------------------------------ */

  return (
    <div className="overflow-x-auto rounded-2xl border border-border/70 bg-card">

      <table className="w-full text-sm">

        {/* ========================================================
            HEADER
        ======================================================== */}

        <thead className="border-b bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">

          <tr>
            <th scope="col" className="px-4 py-3">
              Marque
            </th>

            <th scope="col" className="px-4 py-3">
              Établissements
            </th>

            <th scope="col" className="px-4 py-3">
              Menus
            </th>

            <th scope="col" className="px-4 py-3">
              Recettes
            </th>

            <th scope="col" className="px-4 py-3">
              Statut
            </th>

            <th scope="col" className="px-4 py-3 text-center">
              Fiche
            </th>

            {canManage ? (
              <th scope="col" className="px-4 py-3 text-right">
                Actions
              </th>
            ) : null}
          </tr>

        </thead>

        {/* ========================================================
            BODY
        ======================================================== */}

        <tbody className="divide-y divide-border/50">

          {items.map((brand) => {

            const detailHref =
              `/store/${workspaceSlug}/brands/${brand.slug}`;

            const isActive = brand.status === "ACTIVE";

            return (
              <tr
                key={brand.id}
                className="transition-colors hover:bg-muted/20"
              >

                {/* BRAND */}

                <td className="px-4 py-3">

                  <Link
                    href={detailHref}
                    aria-label={`Ouvrir la fiche de la marque ${brand.name}`}
                    className="font-semibold text-foreground underline-offset-4 transition-colors hover:text-[#FF5A36] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36] focus-visible:ring-offset-2"
                  >
                    {brand.name}
                  </Link>

                  <p className="mt-0.5 text-xs text-muted-foreground">
                    /{brand.slug}
                  </p>

                </td>

                {/* SITES */}

                <td className="px-4 py-3 tabular-nums">
                  {brand._count.sites}
                </td>

                {/* MENUS */}

                <td className="px-4 py-3 tabular-nums">
                  {brand._count.menus}
                </td>

                {/* RECIPES */}

                <td className="px-4 py-3 tabular-nums">
                  {brand._count.recipes}
                </td>

                {/* STATUS */}

                <td className="px-4 py-3">

                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                      isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {isActive ? "Active" : "Inactive"}
                  </span>

                </td>

                {/* DETAIL LINK */}

                <td className="px-4 py-3 text-center">

                  <Link
                    href={detailHref}
                    aria-label={`Consulter la fiche de ${brand.name}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFF1EC] px-3 py-2 text-xs font-semibold text-[#D94B2B] transition-colors hover:bg-[#FFE2D9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36] focus-visible:ring-offset-2"
                  >
                    Ouvrir
                    <ArrowUpRight
                      size={13}
                      aria-hidden="true"
                    />
                  </Link>

                </td>

                {/* ADMIN ACTIONS */}

                {canManage ? (
                  <td className="px-4 py-3">

                    <div className="flex justify-end gap-2">

                      <BrandDialog
                        workspaceId={workspaceId}
                        brand={brand}
                      />

                      <BrandArchiveDialog
                        brandId={brand.id}
                        brandName={brand.name}
                      />

                    </div>

                  </td>
                ) : null}

              </tr>
            );
          })}

        </tbody>

      </table>
    </div>
  );
}