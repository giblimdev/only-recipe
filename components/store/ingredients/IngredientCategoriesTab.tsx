/*
path :           components/store/ingredients/IngredientCategoriesTab.tsx
tag :            ["store", "ingredient", "category", "tab", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Onglet "Catégories" de la page détail ingrédient.
                 Charge les catégories disponibles (workspace + globales)
                 et rend IngredientCategoryPicker.

flow :           props ingredientId + categories + selectedIds → picker.

ecosystem :      Ingredient = [ ... identique à IngredientCategoryPicker.tsx ... ]

relatedFiles :   [
                   "@/app/store/[workspaceSlug]/ingredients/[ingredientSlug]/page.tsx",
                   "@/components/store/ingredients/IngredientCategoryPicker.tsx",
                 ]

imports :        [
                   "react",
                   "@/components/store/ingredients/IngredientCategoryPicker.tsx",
                 ]

exports :        ["IngredientCategoriesTab", "IngredientCategoriesTabProps"]

useBy :          ["@/app/store/[workspaceSlug]/ingredients/[ingredientSlug]/page.tsx"]

userStories :    ["*en tant que professionnel je veux classer mes ingrédients par catégorie"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import {
  IngredientCategoryPicker,
  type CategoryOption,
} from "@/components/store/ingredients/IngredientCategoryPicker";

export type IngredientCategoriesTabProps = {
  readonly ingredientId: string;
  readonly categories: readonly CategoryOption[];
  readonly selectedIds: readonly string[];
};

export function IngredientCategoriesTab({
  ingredientId,
  categories,
  selectedIds,
}: IngredientCategoriesTabProps) {
  return (
    <section aria-label="Catégories de l'ingrédient" className="space-y-4">
      <header>
        <h2 className="text-sm font-semibold text-foreground">Catégories</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Classez cet ingrédient dans une ou plusieurs catégories.
        </p>
      </header>

      <IngredientCategoryPicker
        ingredientId={ingredientId}
        categories={categories}
        selectedIds={selectedIds}
      />
    </section>
  );
}

export default IngredientCategoriesTab;