/*
path :           components/store/ingredients/IngredientCategoryPicker.tsx
tag :            ["store", "ingredient", "category", "picker", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Picker multi-sélection des catégories d'un ingrédient.
                 Liste toutes les catégories (workspace + globales) avec
                 checkboxes ; Save → updateIngredientCategories.
                 Client Component justifié par les handlers.

flow :           ingredientId + categories + selectedIds → toggle local →
                 save → action → refresh.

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
                   "@/app/store/actions/ingredient-actions.ts",
                   "@/components/store/ingredients/IngredientCategoriesTab.tsx",
                 ]
imports :        [
                   "react", "next/navigation", "sonner",
                   "@/app/store/actions/ingredient-actions.ts",
                   "@/components/ui/button.tsx",
                 ]
exports :        [
                   "IngredientCategoryPicker",
                   "IngredientCategoryPickerProps",
                   "CategoryOption",
                 ]
useBy :          ["@/components/store/ingredients/IngredientCategoriesTab.tsx"]

userStories :    ["*en tant que professionnel je veux classer mes ingrédients par catégorie"]
status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { updateIngredientCategories } from "@/app/store/actions/ingredient-actions";
import { Button } from "@/components/ui/button";

export type CategoryOption = {
  readonly id: string;
  readonly name: string;
  readonly workspaceId: string | null;
};

export type IngredientCategoryPickerProps = {
  readonly ingredientId: string;
  readonly categories: readonly CategoryOption[];
  readonly selectedIds: readonly string[];
};

export function IngredientCategoryPicker({
  ingredientId,
  categories,
  selectedIds,
}: IngredientCategoryPickerProps) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(selectedIds),
  );
  const [pending, setPending] = useState(false);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleSave() {
    setPending(true);
    try {
      const result = await updateIngredientCategories({
        ingredientId,
        categoryIds: Array.from(selected),
      });
      if (result.ok) {
        toast.success("Catégories mises à jour");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  const dirty =
    selected.size !== selectedIds.length ||
    selectedIds.some((id) => !selected.has(id));

  return (
    <div className="space-y-4">
      {categories.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Aucune catégorie disponible. Créez-en dans{" "}
          <span className="font-mono">Catégories d&apos;ingrédients</span>.
        </p>
      ) : (
        <ul className="space-y-2 rounded-2xl border border-border/60 bg-card p-4">
          {categories.map((cat) => (
            <li key={cat.id}>
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={selected.has(cat.id)}
                  onChange={() => toggle(cat.id)}
                  disabled={pending}
                  className="size-4 rounded border-border"
                />
                <span className="text-foreground">{cat.name}</span>
                {cat.workspaceId === null ? (
                  <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                    global
                  </span>
                ) : null}
              </label>
            </li>
          ))}
        </ul>
      )}

      <div className="flex justify-end">
        <Button type="button" onClick={handleSave} disabled={pending || !dirty}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </div>
  );
}

export default IngredientCategoryPicker;