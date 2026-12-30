/*
path :           components/store/recipes/RecipeToolbar.tsx
tag :            ["store", "recipe", "toolbar", "client-component", "search"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Barre d'outils de la liste des recettes. Recherche
                 (form GET), toggle grille/liste (URL ?view=), bouton
                 Nouvelle recette (toast placeholder en attendant
                 RecipeDialog). Client Component justifié par le
                 toggle view et le handler du bouton Créer.

flow :           useSearchParams → init recherche → submit form GET
                 → toggle view → toast placeholder → RecipeDialog à
                 brancher dans un prochain lot.

ecosystem :      Recipe = [
                   "@/app/store/[workspaceSlug]/recipes/[recipeSlug]/loading.tsx",
                   "@/app/store/[workspaceSlug]/recipes/[recipeSlug]/not-found.tsx",
                   "@/app/store/[workspaceSlug]/recipes/[recipeSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/recipes/loading.tsx",
                   "@/app/store/[workspaceSlug]/recipes/page.tsx",
                   "@/app/store/actions/recipe-actions.ts",
                   "@/app/store/actions/stock-actions.ts",
                   "@/components/store/recipes/CostStaleBadge.tsx",
                   "@/components/store/recipes/RecipeAllergens.tsx",
                   "@/components/store/recipes/RecipeArchiveDialog.tsx",
                   "@/components/store/recipes/RecipeComponentsEditor.tsx",
                   "@/components/store/recipes/RecipeCostBreakdown.tsx",
                   "@/components/store/recipes/RecipeCostTab.tsx",
                   "@/components/store/recipes/RecipeDetailsForm.tsx",
                   "@/components/store/recipes/RecipeDialog.tsx",
                   "@/components/store/recipes/RecipeDuplicateDialog.tsx",
                   "@/components/store/recipes/RecipeFilters.tsx",
                   "@/components/store/recipes/RecipeGalleryTab.tsx",
                   "@/components/store/recipes/RecipeGrid.tsx",
                   "@/components/store/recipes/RecipeHeader.tsx",
                   "@/components/store/recipes/RecipeIngredientPicker.tsx",
                   "@/components/store/recipes/RecipeIngredientsEditor.tsx",
                   "@/components/store/recipes/RecipeOverviewTab.tsx",
                   "@/components/store/recipes/RecipePrintView.tsx",
                   "@/components/store/recipes/RecipeProductionTab.tsx",
                   "@/components/store/recipes/RecipePublicationChecklist.tsx",
                   "@/components/store/recipes/RecipePublicationTab.tsx",
                   "@/components/store/recipes/RecipeStatusBadge.tsx",
                   "@/components/store/recipes/RecipeStepsEditor.tsx",
                   "@/components/store/recipes/RecipeTable.tsx",
                   "@/components/store/recipes/RecipeTabs.tsx",
                   "@/components/store/recipes/RecipeToolbar.tsx",
                   "@/components/store/recipes/RecipeYieldFields.tsx",
                   "@/lib/server/store/recipes/allergens.ts",
                   "@/lib/server/store/recipes/conversion.ts",
                   "@/lib/server/store/recipes/cost.ts",
                   "@/lib/server/store/recipes/cycles.ts",
                   "@/lib/server/store/recipes/guards.ts",
                   "@/lib/server/store/recipes/index.ts",
                   "@/lib/server/store/recipes/production.ts",
                   "@/lib/server/store/recipes/queries.ts",
                   "@/lib/server/store/recipes/slug.ts",
                   "@/lib/validations/store/recipe.ts",
                 ]

relatedFiles :   [
                   "@/app/store/[workspaceSlug]/recipes/page.tsx",
                 ]

imports :        [
                   "next/navigation",
                   "lucide-react",
                   "sonner",
                 ]

exports :        ["RecipeToolbar"]

useBy :          [
                   "@/app/store/[workspaceSlug]/recipes/page.tsx",
                 ]

userStories :    [
                   "*en tant que professionnel je veux rechercher une recette",
                   "*en tant que professionnel je veux basculer entre grille et liste",
                   "*en tant que professionnel je veux créer une nouvelle recette",
                 ]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Plus, LayoutGrid, List, Search } from "lucide-react";
import { toast } from "sonner";

export type RecipeToolbarProps = {
  readonly workspaceSlug: string;
  readonly view: "list" | "grid";
  readonly totalCount: number;
};

export function RecipeToolbar({
  workspaceSlug,
  view,
  totalCount,
}: RecipeToolbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const q = searchParams.get("q") ?? "";

  function toggleView(newView: "list" | "grid") {
    const params = new URLSearchParams(searchParams.toString());
    params.set("view", newView);
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  }

  function handleCreate() {
    toast.info("Dialog de création à venir");
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <form
        method="get"
        action={`/store/${workspaceSlug}/recipes`}
        className="relative"
      >
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Rechercher une recette…"
          aria-label="Rechercher une recette"
          className="h-10 w-64 rounded-lg border border-border bg-card pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        />
      </form>

      <div className="flex items-center gap-2">
        <div
          role="group"
          aria-label="Basculer l'affichage"
          className="inline-flex rounded-lg border border-border bg-card p-0.5"
        >
          <button
            type="button"
            onClick={() => toggleView("grid")}
            aria-pressed={view === "grid"}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-sm font-medium transition ${
              view === "grid"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
          >
            <LayoutGrid className="size-4" aria-hidden="true" />
            Grille
          </button>
          <button
            type="button"
            onClick={() => toggleView("list")}
            aria-pressed={view === "list"}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-sm font-medium transition ${
              view === "list"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
          >
            <List className="size-4" aria-hidden="true" />
            Liste
          </button>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Plus className="size-4" aria-hidden="true" />
          Nouvelle recette
          <span className="sr-only">({totalCount} au total)</span>
        </button>
      </div>
    </div>
  );
}

export default RecipeToolbar;