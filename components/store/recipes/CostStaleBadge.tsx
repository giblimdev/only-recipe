/*
path :           components/store/recipes/CostStaleBadge.tsx
tag :            ["store", "recipe", "cost", "badge", "stale"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           G13 — Badge « coût à recalculer ». Affiché quand
                 Recipe.costStale est true (une source de coût a changé).
                 Utilisé par RecipeCostTab et MenuItemMarginPreview.

flow :           stale=false → ne rend rien ; stale=true → pill amber
                 avec icône alert.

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
                   "@/components/store/recipes/RecipeCostTab.tsx",
                   "@/components/store/menus/MenuItemMarginPreview.tsx",
                 ]

imports :        ["lucide-react"]

exports :        ["CostStaleBadge", "CostStaleBadgeProps"]

useBy :          [
                   "@/components/store/recipes/RecipeCostTab.tsx",
                   "@/components/store/menus/MenuItemMarginPreview.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux savoir qu'un coût doit être recalculé"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { AlertTriangle } from "lucide-react";

export type CostStaleBadgeProps = {
  readonly stale: boolean;
  readonly className?: string;
};

export function CostStaleBadge({
  stale,
  className,
}: CostStaleBadgeProps) {
  if (!stale) return null;

  return (
    <span
      role="status"
      aria-label="Coût à recalculer"
      className={[
        "inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <AlertTriangle className="size-3" aria-hidden="true" />
      Coût à recalculer
    </span>
  );
}

export default CostStaleBadge;