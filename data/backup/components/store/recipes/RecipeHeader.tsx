/*
path :           components/store/recipes/RecipeHeader.tsx
tag :            ["store", "recipe", "header", "client-component", "actions"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Header de la fiche recette. Affiche titre, enseigne,
                 description et actions contextuelles (Publier /
                 Dépublier / Archiver) selon recipe.status. Client
                 Component justifié par les onClick qui appellent des
                 Server Actions + toasts.

flow :           handlePublish/Unpublish/Archive → appel action →
                 toast → router.refresh() ou router.push.

ecosystem :      Recipe = [ ... identique à RecipeToolbar.tsx ... ]

relatedFiles :   [
                   "@/app/store/[workspaceSlug]/recipes/[recipeSlug]/page.tsx",
                   "@/app/store/actions/recipe-actions.ts",
                 ]

imports :        ["next/navigation", "sonner", "@/app/store/actions/recipe-actions"]

exports :        ["RecipeHeader"]

useBy :          ["@/app/store/[workspaceSlug]/recipes/[recipeSlug]/page.tsx"]

userStories :    [
                   "*en tant que professionnel je veux publier une recette",
                   "*en tant que professionnel je veux archiver une recette",
                 ]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  archiveRecipe,
  publishRecipe,
  unpublishRecipe,
} from "@/app/store/actions/recipe-actions";
import type { RecipeDetail } from "@/lib/server/store/recipes/queries";

const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Brouillon",
  PUBLISHED: "Publié",
  ARCHIVED: "Archivé",
};

export type RecipeHeaderProps = {
  readonly recipe: RecipeDetail;
  readonly workspaceSlug: string;
};

export function RecipeHeader({ recipe, workspaceSlug }: RecipeHeaderProps) {
  const router = useRouter();

  async function handlePublish() {
    const result = await publishRecipe({ recipeId: recipe.id });
    if (result.ok) {
      toast.success("Recette publiée");
      router.refresh();
    } else {
      toast.error(result.error);
    }
  }

  async function handleUnpublish() {
    const result = await unpublishRecipe({ recipeId: recipe.id });
    if (result.ok) {
      toast.success("Recette dépubliée");
      router.refresh();
    } else {
      toast.error(result.error);
    }
  }

  async function handleArchive() {
    const result = await archiveRecipe({ recipeId: recipe.id });
    if (result.ok) {
      toast.success("Recette archivée");
      router.push(`/store/${workspaceSlug}/recipes`);
    } else {
      toast.error(result.error);
    }
  }

  return (
    <header className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {recipe.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {recipe.brand.name} · {STATUS_LABELS[recipe.status] ?? recipe.status}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {recipe.status === "DRAFT" ? (
            <button
              type="button"
              onClick={handlePublish}
              className="inline-flex h-9 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Publier
            </button>
          ) : null}

          {recipe.status === "PUBLISHED" ? (
            <button
              type="button"
              onClick={handleUnpublish}
              className="inline-flex h-9 items-center rounded-lg border border-border bg-card px-3 text-sm font-medium transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Dépublier
            </button>
          ) : null}

          {recipe.status !== "ARCHIVED" ? (
            <button
              type="button"
              onClick={handleArchive}
              className="inline-flex h-9 items-center rounded-lg border border-destructive/40 bg-card px-3 text-sm font-medium text-destructive transition hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Archiver
            </button>
          ) : null}
        </div>
      </div>

      {recipe.description ? (
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          {recipe.description}
        </p>
      ) : null}
    </header>
  );
}

export default RecipeHeader;