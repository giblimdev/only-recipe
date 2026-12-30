/*
path :           components/store/brands/BrandCard.tsx
tag :            ["store", "brands", "card", "presentation", "grid"]
projectId:       <MiamMiamListo>
type:            component
generic:         false

role:            Carte de présentation d'une marque. Affiche nom, slug,
                 description, compteurs sites / menus / recettes / équipes,
                 statut et, si canManage, les actions BrandDialog (édition) et
                 BrandArchiveDialog (archivage). Composant de présentation sans
                 logique métier, destiné à la vue « cartes » de la page brands.

flow:            BrandCard → rendu en-tête (nom + statut) → description
                 optionnelle → grille de compteurs → actions conditionnelles
                 selon canManage.

ecosystem:       Brand = [
                   "@/app/store/[workspaceSlug]/brands/page.tsx",
                   "@/app/store/actions/brand-actions.ts",
                   "@/components/store/brands/BrandArchiveDialog.tsx",
                   "@/components/store/brands/BrandCard.tsx",
                   "@/components/store/brands/BrandDialog.tsx",
                   "@/components/store/brands/BrandTable.tsx",
                   "@/components/store/brands/BrandViewToggle.tsx",
                   "@/lib/server/store/workspaces/organization.ts",
                 ]
relatedFiles:    ["@/components/store/brands/BrandDialog.tsx",
                  "@/components/store/brands/BrandArchiveDialog.tsx",
                  "@/components/store/brands/BrandTable.tsx"]
imports:         ["@/components/store/brands/BrandArchiveDialog (BrandArchiveDialog)",
                  "@/components/store/brands/BrandDialog (BrandDialog)"]
exports:         ["BrandCard", "BrandCardRow"]

useBy:           ["@/app/store/[workspaceSlug]/brands/page.tsx"]

userStories:     ["*en tant que membre je veux voir les marques sous forme de cartes"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { BrandArchiveDialog } from "@/components/store/brands/BrandArchiveDialog";
import { BrandDialog } from "@/components/store/brands/BrandDialog";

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

export function BrandCard({
  brand,
  workspaceId,
  canManage,
}: {
  readonly brand: BrandCardRow;
  readonly workspaceId: string;
  readonly canManage: boolean;
}) {
  const isActive = brand.status === "ACTIVE";
  return (
    <article className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border/70 bg-card p-4 shadow-sm transition hover:border-[#FFD1C5] hover:shadow-md">
      <header className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-[#20242D]">
            {brand.name}
          </p>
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

      {brand.description ? (
        <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
          {brand.description}
        </p>
      ) : (
        <p className="text-xs italic text-muted-foreground">
          Aucune description.
        </p>
      )}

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

      {canManage ? (
        <footer className="flex flex-wrap justify-end gap-2 border-t border-border/50 pt-3">
          <BrandDialog workspaceId={workspaceId} brand={brand} />
          <BrandArchiveDialog brandId={brand.id} brandName={brand.name} />
        </footer>
      ) : null}
    </article>
  );
}