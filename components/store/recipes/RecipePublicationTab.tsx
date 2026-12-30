/*
path :           components/store/recipes/RecipePublicationTab.tsx
tag :            ["store", "recipe", "publication", "tab"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Onglet Publication : affiche le statut courant
                 (DRAFT / PUBLISHED / ARCHIVED), la checklist de
                 publication (RecipePublicationChecklist), et le bouton
                 Publier/Dépublier (sous-composant client).

flow :           recipe → RecipePublicationChecklist + statut →
                 PublishToggleButton (client) → publishRecipe /
                 unpublishRecipe → toast + router.refresh().

ecosystem :      Recipe = [ ... identique à recipes/page.tsx ... ]

relatedFiles :   [
                   "@/app/store/actions/recipe-actions.ts",
                   "@/lib/server/store/recipes/queries.ts",
                   "@/components/store/recipes/RecipePublicationChecklist.tsx",
                   "@/components/store/recipes/RecipeStatusBadge.tsx",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "@/app/store/actions/recipe-actions",
                   "@/lib/server/store/recipes/queries",
                   "@/components/ui/button",
                   "@/components/store/recipes/RecipePublicationChecklist",
                   "@/components/store/recipes/RecipeStatusBadge",
                 ]

exports :        ["RecipePublicationTab", "RecipePublicationTabProps"]

useBy :          ["@/components/store/recipes/RecipeTabs.tsx"]

userStories :    ["*en tant que professionnel je veux publier ou dépublier une recette"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Send, Undo2 } from "lucide-react";

import {
  publishRecipe,
  unpublishRecipe,
} from "@/app/store/actions/recipe-actions";
import type { RecipeDetail } from "@/lib/server/store/recipes/queries";
import { Button } from "@/components/ui/button";
import { RecipePublicationChecklist } from "@/components/store/recipes/RecipePublicationChecklist";
import { RecipeStatusBadge } from "@/components/store/recipes/RecipeStatusBadge";

export type RecipePublicationTabProps = {
  readonly recipe: RecipeDetail;
  readonly workspaceSlug: string;
};

export function RecipePublicationTab({
  recipe,
  workspaceSlug: _workspaceSlug,
}: RecipePublicationTabProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const isDraft = recipe.status === "DRAFT";
  const isPublished = recipe.status === "PUBLISHED";
  const isArchived = recipe.status === "ARCHIVED";

  async function handleToggle() {
    setPending(true);
    try {
      const result = isPublished
        ? await unpublishRecipe({ recipeId: recipe.id })
        : await publishRecipe({ recipeId: recipe.id });

      if (result.ok) {
        toast.success(
          isPublished ? "Recette dépubliée" : "Recette publiée",
        );
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border/60 bg-card p-5">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-foreground">
            Statut de publication
          </h2>
          <RecipeStatusBadge status={recipe.status} />
        </header>
        <p className="mt-2 text-sm text-muted-foreground">
          {isDraft
            ? "La recette est en brouillon. Elle n'est pas visible côté client."
            : isPublished
              ? "La recette est publiée. Elle peut être liée à un article de menu."
              : "La recette est archivée. Restaurez-la en brouillon pour la modifier."}
        </p>

        {!isArchived ? (
          <div className="mt-4">
            <Button
              type="button"
              onClick={handleToggle}
              disabled={pending}
              variant={isPublished ? "outline" : "default"}
            >
              {isPublished ? (
                <>
                  <Undo2 className="size-4" aria-hidden="true" />
                  {pending ? "Dépublication…" : "Dépublier"}
                </>
              ) : (
                <>
                  <Send className="size-4" aria-hidden="true" />
                  {pending ? "Publication…" : "Publier"}
                </>
              )}
            </Button>
          </div>
        ) : null}
      </section>

      <section className="rounded-2xl border border-border/60 bg-card p-5">
        <h2 className="text-base font-semibold text-foreground">
          Checklist de publication
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Tous les contrôles doivent être au vert pour publier.
        </p>
        <div className="mt-4">
          <RecipePublicationChecklist recipe={recipe} />
        </div>
      </section>
    </div>
  );
}

export default RecipePublicationTab;