/*
path :           components/store/recipes/RecipeHeader.tsx
tag :            ["store", "recipe", "header", "actions", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Header de la fiche recette. Affiche titre, enseigne,
                 badge de statut, et les actions contextuelles :
                 modifier (RecipeDialog edit), publier/dépublier
                 (publishRecipe / unpublishRecipe), dupliquer
                 (RecipeDuplicateDialog), archiver (RecipeArchiveDialog),
                 imprimer (window.print).

                 Client Component justifié par les handlers publish /
                 unpublish et les dialogues interactifs.

flow :           clic Modifier → RecipeDialog (edit) → updateRecipe.
                 clic Publier/Dépublier → action + toast + refresh.
                 clic Dupliquer/Archiver → dialog dédié.

ecosystem :      Recipe = [ ... identique à recipes/page.tsx ... ]

relatedFiles :   [
                   "@/app/store/actions/recipe-actions.ts",
                   "@/lib/server/store/recipes/queries.ts",
                   "@/components/store/recipes/RecipeDialog.tsx",
                   "@/components/store/recipes/RecipeDuplicateDialog.tsx",
                   "@/components/store/recipes/RecipeArchiveDialog.tsx",
                   "@/components/store/recipes/RecipeStatusBadge.tsx",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "lucide-react",
                   "@/app/store/actions/recipe-actions",
                   "@/lib/server/store/recipes/queries",
                   "@/components/ui/button",
                   "@/components/store/recipes/RecipeDialog",
                   "@/components/store/recipes/RecipeDuplicateDialog",
                   "@/components/store/recipes/RecipeArchiveDialog",
                   "@/components/store/recipes/RecipeStatusBadge",
                 ]

exports :        ["RecipeHeader", "RecipeHeaderProps"]

useBy :          ["@/app/store/[workspaceSlug]/recipes/[recipeSlug]/page.tsx"]

userStories :    [
                   "*en tant que professionnel je veux gérer une recette depuis son en-tête",
                 ]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Printer, Send, Undo2 } from "lucide-react";

import {
  publishRecipe,
  unpublishRecipe,
} from "@/app/store/actions/recipe-actions";
import type { RecipeDetail } from "@/lib/server/store/recipes/queries";
import { Button } from "@/components/ui/button";
import { RecipeDialog } from "@/components/store/recipes/RecipeDialog";
import { RecipeDuplicateDialog } from "@/components/store/recipes/RecipeDuplicateDialog";
import { RecipeArchiveDialog } from "@/components/store/recipes/RecipeArchiveDialog";
import { RecipeStatusBadge } from "@/components/store/recipes/RecipeStatusBadge";

export type RecipeHeaderProps = {
  readonly recipe: RecipeDetail;
  readonly workspaceSlug: string;
};

export function RecipeHeader({ recipe, workspaceSlug }: RecipeHeaderProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const isDraft = recipe.status === "DRAFT";
  const isPublished = recipe.status === "PUBLISHED";
  const isArchived = recipe.status === "ARCHIVED";

  async function handleToggleStatus() {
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

  function handlePrint() {
    if (typeof window !== "undefined") {
      window.print();
    }
  }

  const brandName =
    (recipe as unknown as { brand?: { name?: string } }).brand?.name ?? null;

  return (
    <header className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <RecipeStatusBadge status={recipe.status} />
            {brandName ? (
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                {brandName}
              </span>
            ) : null}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {recipe.title}
          </h1>
          {recipe.description ? (
            <p className="max-w-2xl text-sm text-muted-foreground">
              {recipe.description}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <RecipeDialog
          mode="edit"
          workspaceSlug={workspaceSlug}
          recipe={recipe}
          variant="default"
        />

        {isDraft ? (
          <Button
            type="button"
            size="sm"
            onClick={handleToggleStatus}
            disabled={pending}
          >
            <Send className="size-4" aria-hidden="true" />
            {pending ? "Publication…" : "Publier"}
          </Button>
        ) : null}

        {isPublished ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleToggleStatus}
            disabled={pending}
          >
            <Undo2 className="size-4" aria-hidden="true" />
            {pending ? "Dépublication…" : "Dépublier"}
          </Button>
        ) : null}

        <RecipeDuplicateDialog
          recipeId={recipe.id}
          recipeTitle={recipe.title}
          workspaceSlug={workspaceSlug}
          variant="default"
        />

        {!isArchived ? (
          <RecipeArchiveDialog
            recipeId={recipe.id}
            recipeTitle={recipe.title}
            variant="default"
          />
        ) : null}

        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={handlePrint}
          aria-label="Imprimer la recette"
        >
          <Printer className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Imprimer</span>
        </Button>
      </div>
    </header>
  );
}

export default RecipeHeader;