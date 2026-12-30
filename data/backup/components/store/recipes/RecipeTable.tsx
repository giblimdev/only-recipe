/*
path :           components/store/recipes/RecipeTable.tsx
tag :            ["store", "recipe", "table", "server-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Vue tableau des recettes. Server Component. Affiche
                 titre, enseigne, statut, coût estimé (avec indicateur
                 "à recalculer" si costStale), lien vers la fiche.

flow :           Reçoit items (RecipeListItem[]) → rend table. Utilise
                 STATUS_LABELS map inline (DRAFT/PUBLISHED/ARCHIVED).

ecosystem :      Recipe = [ ... identique à RecipeToolbar.tsx ... ]

relatedFiles :   [
                   "@/lib/server/store/recipes/queries.ts",
                 ]

imports :        ["next/link"]

exports :        ["RecipeTable"]

useBy :          ["@/app/store/[workspaceSlug]/recipes/page.tsx"]

userStories :    ["*en tant que professionnel je veux lister mes recettes en tableau"]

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

export type RecipeTableProps = {
  readonly items: readonly RecipeListItem[];
  readonly workspaceSlug: string;
};

export function RecipeTable({ items, workspaceSlug }: RecipeTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border/60 bg-card">
      <table className="w-full text-sm">
        <thead className="border-b border-border/60 bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th scope="col" className="px-4 py-3">Titre</th>
            <th scope="col" className="px-4 py-3">Enseigne</th>
            <th scope="col" className="px-4 py-3">Statut</th>
            <th scope="col" className="px-4 py-3 text-right">Coût estimé</th>
            <th scope="col" className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/40">
          {items.map((item) => (
            <tr key={item.id} className="transition hover:bg-muted/30">
              <td className="px-4 py-3 font-medium text-foreground">
                {item.title}
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                {item.brand.name}
              </td>
              <td className="px-4 py-3">{STATUS_LABELS[item.status] ?? item.status}</td>
              <td className="px-4 py-3 text-right tabular-nums">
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
              </td>
              <td className="px-4 py-3 text-right">
                <Link
                  href={`/store/${workspaceSlug}/recipes/${item.recipeSlug}`}
                  className="text-primary underline-offset-4 hover:underline"
                >
                  Ouvrir
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default RecipeTable;