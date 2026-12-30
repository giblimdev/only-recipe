/*
path :           components/store/recipes/RecipeGrid.tsx
tag :            ["store", "recipe", "grid", "server-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Vue grille des recettes. Server Component. Cartes avec
                 image (ou placeholder gradient), titre, enseigne,
                 statut et coût estimé. Lien vers la fiche recette.

flow :           Reçoit items → rend ul>li>Link.

ecosystem :      Recipe = [ ... identique à RecipeToolbar.tsx ... ]

relatedFiles :   ["@/lib/server/store/recipes/queries.ts"]

imports :        ["next/link"]

exports :        ["RecipeGrid"]

useBy :          ["@/app/store/[workspaceSlug]/recipes/page.tsx"]

userStories :    ["*en tant que professionnel je veux lister mes recettes en grille"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import Link from "next/link";

import type { RecipeListItem } from "@/lib/server/store/recipes/queries";

const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Brouillon",
  PUBLISHED: "Publié",
  ARCHIVED: "Archivé",
};

export type RecipeGridProps = {
  readonly items: readonly RecipeListItem[];
  readonly workspaceSlug: string;
};

export function RecipeGrid({ items, workspaceSlug }: RecipeGridProps) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <li key={item.id}>
          <Link
            href={`/store/${workspaceSlug}/recipes/${item.recipeSlug}`}
            className="group block h-full overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm transition hover:-translate-y-0.5 hover:border-border hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {item.imageUrl ? (
              <img
                src={item.imageUrl}
                alt={item.title}
                className="h-40 w-full object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="h-40 w-full bg-gradient-to-br from-muted to-muted/50"
              />
            )}

            <div className="p-4">
              <h3 className="truncate text-base font-semibold text-foreground group-hover:text-primary">
                {item.title}
              </h3>
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {item.brand.name}
              </p>

              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {STATUS_LABELS[item.status] ?? item.status}
                </span>
                <span className="font-medium tabular-nums text-foreground">
                  {item.estimatedCost !== null
                    ? `${item.estimatedCost.toFixed(2)} €`
                    : "—"}
                  {item.costStale ? (
                    <span
                      className="ml-1 text-xs text-amber-600"
                      title="Coût à recalculer"
                    >
                      ⚠
                    </span>
                  ) : null}
                </span>
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default RecipeGrid;