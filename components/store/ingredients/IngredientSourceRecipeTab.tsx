/*
path :           components/store/ingredients/IngredientSourceRecipeTab.tsx
tag :            ["store", "ingredient", "source-recipe", "tab", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Onglet "Préparation produite". Si l'ingrédient a déjà un
                 sourceRecipeId, affiche la recette + bouton Délier. Sinon
                 affiche un select des recettes éligibles + bouton Lier.
                 Utilise linkRecipeOutput / unlinkRecipeOutput.
                 Client Component justifié par les handlers + appels actions.

flow :           ingredient (avec sourceRecipe) + availableRecipes →
                 link | unlink → action → toast → refresh.

ecosystem :      Ingredient = [
                   "@/app/store/[workspaceSlug]/ingredient-categories/page.tsx",
                   "@/app/store/[workspaceSlug]/ingredients/[ingredientSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/ingredients/page.tsx",
                   "@/app/store/actions/ingredient-actions.ts",
                   "@/components/store/ingredients/AllergenBadges.tsx",
                   "@/components/store/ingredients/CostCell.tsx",
                   "@/components/store/ingredients/IngredientAllergenPicker.tsx",
                   "@/components/store/ingredients/IngredientAllergensTab.tsx",
                   "@/components/store/ingredients/IngredientCategoriesTab.tsx",
                   "@/components/store/ingredients/IngredientCategoryPicker.tsx",
                   "@/components/store/ingredients/IngredientConversionEditor.tsx",
                   "@/components/store/ingredients/IngredientConversionsTab.tsx",
                   "@/components/store/ingredients/IngredientDialog.tsx",
                   "@/components/store/ingredients/IngredientFilters.tsx",
                   "@/components/store/ingredients/IngredientHeader.tsx",
                   "@/components/store/ingredients/IngredientImportWizard.tsx",
                   "@/components/store/ingredients/IngredientOverviewTab.tsx",
                   "@/components/store/ingredients/IngredientPurchaseTab.tsx",
                   "@/components/store/ingredients/IngredientRecipeUsageTab.tsx",
                   "@/components/store/ingredients/IngredientSourceRecipeTab.tsx",
                   "@/components/store/ingredients/IngredientStockTab.tsx",
                   "@/components/store/ingredients/IngredientTable.tsx",
                   "@/components/store/ingredients/IngredientToolbar.tsx",
                   "@/components/store/ingredients/PurchasePricingFields.tsx",
                   "@/components/store/ingredients/UnitBadge.tsx",
                   "@/components/store/recipes/RecipeProductionLink.tsx",
                   "@/lib/server/store/ingredients/queries.ts",
                   "@/lib/validations/store/ingredient.ts",
                 ]

relatedFiles :   [
                   "@/app/store/actions/recipe-actions.ts",
                   "@/app/store/[workspaceSlug]/ingredients/[ingredientSlug]/page.tsx",
                 ]
imports :        [
                   "react", "next/navigation", "next/link", "sonner",
                   "@/app/store/actions/recipe-actions.ts",
                   "@/components/ui/button.tsx", "@/components/ui/field.ts",
                 ]
exports :        [
                   "IngredientSourceRecipeTab",
                   "IngredientSourceRecipeTabProps",
                   "RecipeOption",
                 ]
useBy :          ["@/app/store/[workspaceSlug]/ingredients/[ingredientSlug]/page.tsx"]

userStories :    [
                   "*en tant que professionnel je veux lier une préparation maison à sa recette source",
                   "*en tant que professionnel je veux délier une préparation maison de sa recette source",
                 ]
status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Link2, Unlink } from "lucide-react";

import {
  linkRecipeOutput,
  unlinkRecipeOutput,
} from "@/app/store/actions/recipe-actions";
import { Button } from "@/components/ui/button";
import { labelClass, selectClass } from "@/components/ui/form-field-styles";

export type RecipeOption = {
  readonly id: string;
  readonly title: string;
  readonly recipeSlug: string;
  readonly yieldUnit: string | null;
  readonly yieldQuantity: string | number | null;
};

export type IngredientSourceRecipeTabProps = {
  readonly ingredientId: string;
  readonly workspaceId: string;
  readonly workspaceSlug: string;
  readonly sourceRecipe: {
    readonly id: string;
    readonly title: string;
    readonly recipeSlug: string;
  } | null;
  readonly availableRecipes: readonly RecipeOption[];
};

export function IngredientSourceRecipeTab({
  ingredientId,
  workspaceId,
  workspaceSlug,
  sourceRecipe,
  availableRecipes,
}: IngredientSourceRecipeTabProps) {
  const router = useRouter();
  const [selectedRecipeId, setSelectedRecipeId] = useState("");
  const [pending, setPending] = useState(false);

  async function handleLink() {
    if (!selectedRecipeId) {
      toast.error("Sélectionnez une recette");
      return;
    }
    setPending(true);
    try {
      const result = await linkRecipeOutput({
        workspaceId,
        recipeId: selectedRecipeId,
        ingredientId,
      });
      if (result.ok) {
        toast.success("Recette liée");
        setSelectedRecipeId("");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  async function handleUnlink() {
    setPending(true);
    try {
      const result = await unlinkRecipeOutput({ ingredientId });
      if (result.ok) {
        toast.success("Lien supprimé");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  if (sourceRecipe) {
    return (
      <div className="space-y-4 rounded-2xl border border-border/60 bg-card p-6">
        <header>
          <h2 className="text-base font-semibold text-foreground">
            Préparation produite
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Cet ingrédient est produit par la recette ci-dessous.
          </p>
        </header>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/30 p-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Recette source
            </p>
            <p className="mt-1 text-base font-semibold text-foreground">
              {sourceRecipe.title}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/store/${workspaceSlug}/recipes/${sourceRecipe.recipeSlug}`}
              className="inline-flex h-9 items-center rounded-lg border border-border bg-card px-3 text-sm font-medium transition hover:bg-accent"
            >
              Voir la recette
            </Link>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={handleUnlink}
              disabled={pending}
            >
              <Unlink className="size-4" aria-hidden="true" />
              {pending ? "Suppression…" : "Délier"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-2xl border border-border/60 bg-card p-6">
      <header>
        <h2 className="text-base font-semibold text-foreground">
          Préparation produite
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Cet ingrédient n&apos;est lié à aucune recette source. Sélectionnez
          une recette avec rendement pour le lier.
        </p>
      </header>

      {availableRecipes.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Aucune recette éligible (avec yieldQuantity + yieldUnit) dans ce
          workspace.
        </p>
      ) : (
        <div className="space-y-3">
          <div className="space-y-1">
            <label htmlFor="source-recipe" className={labelClass}>
              Recette source
            </label>
            <select
              id="source-recipe"
              value={selectedRecipeId}
              onChange={(e) => setSelectedRecipeId(e.target.value)}
              disabled={pending}
              className={selectClass}
            >
              <option value="">—</option>
              {availableRecipes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title} ({Number(r.yieldQuantity).toFixed(2)} {r.yieldUnit})
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end">
            <Button
              type="button"
              onClick={handleLink}
              disabled={pending || !selectedRecipeId}
            >
              <Link2 className="size-4" aria-hidden="true" />
              {pending ? "Liaison…" : "Lier"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default IngredientSourceRecipeTab;
