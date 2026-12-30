/*
path :           components/store/recipes/RecipeTable.tsx
tag :            ["store", "recipe", "table", "server-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Vue tableau des recettes. Server Component. Affiche
                 titre, enseigne, statut (RecipeStatusBadge), coût
                 estimé (avec indicateur "à recalculer" si costStale),
                 et 3 actions par ligne : Ouvrir (link), Dupliquer
                 (RecipeDuplicateDialog variant=ghost), Archiver
                 (RecipeArchiveDialog variant=ghost).

flow :           Reçoit items (RecipeListItem[]) → rend table avec
                 actions.

ecosystem :      Recipe = [ ... identique à recipes/page.tsx ... ]

relatedFiles :   [
                   "@/lib/server/store/recipes/queries.ts",
                 ]

imports :        [
                   "next/link",
                   "@/components/store/recipes/RecipeStatusBadge",
                   "@/components/store/recipes/RecipeDuplicateDialog",
                   "@/components/store/recipes/RecipeArchiveDialog",
                 ]

exports :        ["RecipeTable"]

useBy :          ["@/app/store/[workspaceSlug]/recipes/page.tsx"]

userStories :    [
                   "*en tant que professionnel je veux lister mes recettes en tableau",
                   "*en tant que professionnel je veux dupliquer ou archiver depuis la liste",
                 ]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import Link from "next/link";

import type { RecipeListItem } from "@/lib/server/store/recipes/queries";
import { RecipeStatusBadge } from "@/components/store/recipes/RecipeStatusBadge";
import { RecipeDuplicateDialog } from "@/components/store/recipes/RecipeDuplicateDialog";
import { RecipeArchiveDialog } from "@/components/store/recipes/RecipeArchiveDialog";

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
              <td className="px-4 py-3">
                <RecipeStatusBadge status={item.status} />
              </td>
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
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1">
                  <Link
                    href={`/store/${workspaceSlug}/recipes/${item.recipeSlug}`}
                    className="inline-flex h-8 items-center rounded-md border border-border bg-card px-2.5 text-xs font-medium transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    Ouvrir
                  </Link>

                  <RecipeDuplicateDialog
                    recipeId={item.id}
                    recipeTitle={item.title}
                    workspaceSlug={workspaceSlug}
                    variant="ghost"
                  />

                  {item.status !== "ARCHIVED" ? (
                    <RecipeArchiveDialog
                      recipeId={item.id}
                      recipeTitle={item.title}
                      variant="ghost"
                    />
                  ) : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default RecipeTable;