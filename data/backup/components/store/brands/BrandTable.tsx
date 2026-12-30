/*
path :           components/store/brands/BrandTable.tsx
tag :            ["store", "brands", "table", "list", "presentation"]
projectId:       <MiamMiamListo>
type:            component
generic:         false 

role:            Table de présentation des marques. Affiche un état vide si
                 aucune marque, sinon un tableau (nom, slug, compteurs sites /
                 menus / recettes, statut) et, si canManage, les actions
                 BrandDialog (édition) et BrandArchiveDialog (archivage).
                 Composant de présentation sans logique métier.

flow:            BrandTable → si items vide : état vide → sinon rendu thead +
                 tbody (map sur items) → actions conditionnelles selon canManage.

ecosystem:       Brand = [
                   "@/app/store/[workspaceSlug]/brands/page.tsx",
                   "@/app/store/actions/brand-actions.ts",
                   "@/components/store/brands/BrandArchiveDialog.tsx",
                   "@/components/store/brands/BrandDialog.tsx",
                   "@/components/store/brands/BrandTable.tsx",
                   "@/lib/server/store/workspaces/organization.ts",
                 ]
relatedFiles:    ["@/components/store/brands/BrandDialog.tsx",
                  "@/components/store/brands/BrandArchiveDialog.tsx"]
imports:         ["@/components/store/brands/BrandArchiveDialog (BrandArchiveDialog)",
                  "@/components/store/brands/BrandDialog (BrandDialog)"]
exports:         ["BrandTable"]

useBy:           ["@/app/store/[workspaceSlug]/brands/page.tsx"]

userStories:     ["*en tant que membre je veux voir la liste des marques de mon workspace"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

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

export function BrandTable({
  items,
  workspaceId,
  canManage,
}: {
  readonly items: readonly BrandRow[];
  readonly workspaceId: string;
  readonly canManage: boolean;
}) {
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
            <th className="px-4 py-3">Marque</th>
            <th className="px-4 py-3">Établissements</th>
            <th className="px-4 py-3">Menus</th>
            <th className="px-4 py-3">Recettes</th>
            <th className="px-4 py-3">Statut</th>
            {canManage ? (
              <th className="px-4 py-3 text-right">Actions</th>
            ) : null}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {items.map((brand) => (
            <tr key={brand.id} className="hover:bg-muted/20">
              <td className="px-4 py-3">
                <p className="font-semibold">{brand.name}</p>
                <p className="text-xs text-muted-foreground">/{brand.slug}</p>
              </td>
              <td className="px-4 py-3 tabular-nums">{brand._count.sites}</td>
              <td className="px-4 py-3 tabular-nums">{brand._count.menus}</td>
              <td className="px-4 py-3 tabular-nums">{brand._count.recipes}</td>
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
