/*
path :           components/store/brands/BrandTable.tsx
tag :            ["store", "brands", "table", "list", "navigation", "presentation"]
projectId:       <MiamMiamListo>
type:            component
generic:         false

role:            Tableau de présentation des marques accessibles dans le
                 Workspace. Le nom de chaque marque permet d'accéder à sa
                 fiche détaillée. Les actions de modification et d'archivage
                 restent indépendantes de cette navigation.

flow:            BrandTable → si items vide : état vide → sinon rendu du
                 tableau → clic sur le nom d'une marque → fiche détaillée
                 /store/[workspaceSlug]/brands/[brandSlug].
                 Les actions d'administration restent conditionnées par
                 canManage.

ecosystem:       Brand = [
                   "@/app/store/[workspaceSlug]/brands/page.tsx",
                   "@/app/store/[workspaceSlug]/brands/[brandSlug]/page.tsx",
                   "@/app/store/actions/brand-actions.ts",
                   "@/components/store/brands/BrandArchiveDialog.tsx",
                   "@/components/store/brands/BrandDialog.tsx",
                   "@/components/store/brands/BrandTable.tsx",
                   "@/components/store/brands/BrandModuleView.tsx",
                 ]
relatedFiles:    ["@/components/store/brands/BrandDialog.tsx",
                  "@/components/store/brands/BrandArchiveDialog.tsx",
                  "@/components/store/brands/BrandModuleView.tsx"]
imports:         ["next/link (Link)",
                  "@/components/store/brands/BrandArchiveDialog (BrandArchiveDialog)",
                  "@/components/store/brands/BrandDialog (BrandDialog)"]
exports:         ["BrandTable"]

useBy:           ["@/components/store/brands/BrandModuleView.tsx"]

userStories:     ["*en tant que membre je veux consulter la fiche détaillée d'une marque",
                  "*en tant qu'administrateur je veux modifier ou archiver une marque depuis la liste"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import Link from "next/link";

import { BrandArchiveDialog } from "@/components/store/brands/BrandArchiveDialog";
import { BrandDialog } from "@/components/store/brands/BrandDialog";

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

export function BrandTable({
  items,
  workspaceId,
  workspaceSlug,
  canManage,
}: BrandTableProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
        <p className="text-sm font-semibold">Aucune marque accessible</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Les marques associées à vos équipes apparaîtront ici.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-border/70 bg-card">
      <table className="w-full text-sm">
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
            {canManage ? (
              <th scope="col" className="px-4 py-3 text-right">
                Actions
              </th>
            ) : null}
          </tr>
        </thead>

        <tbody className="divide-y divide-border/50">
          {items.map((brand) => (
            <tr key={brand.id} className="transition-colors hover:bg-muted/20">
              <td className="px-4 py-3">
                <Link
                  href={`/store/${workspaceSlug}/brands/${brand.slug}`}
                  aria-label={`Ouvrir la fiche de la marque ${brand.name}`}
                  className="font-semibold text-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36] focus-visible:ring-offset-2"
                >
                  {brand.name}
                </Link>

                <p className="mt-0.5 text-xs text-muted-foreground">
                  /{brand.slug}
                </p>
              </td>

              <td className="px-4 py-3 tabular-nums">
                {brand._count.sites}
              </td>

              <td className="px-4 py-3 tabular-nums">
                {brand._count.menus}
              </td>

              <td className="px-4 py-3 tabular-nums">
                {brand._count.recipes}
              </td>

              <td className="px-4 py-3">
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                    brand.status === "ACTIVE"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {brand.status === "ACTIVE" ? "Active" : "Inactive"}
                </span>
              </td>

              {canManage ? (
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <BrandDialog workspaceId={workspaceId} brand={brand} />

                    <BrandArchiveDialog
                      brandId={brand.id}
                      brandName={brand.name}
                    />
                  </div>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}