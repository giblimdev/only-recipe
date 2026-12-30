/*
path :           components/store/ingredients/IngredientAllergenPicker.tsx
tag :            ["store", "ingredient", "allergen", "picker", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Picker multi-sélection des allergènes d'un ingrédient.
                 Save → updateIngredientAllergens.
                 Client Component justifié par les handlers.

flow :           ingredientId + allergens + selectedIds → toggle local →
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
                   "@/components/store/ingredients/IngredientAllergensTab.tsx",
                 ]
imports :        [
                   "react", "next/navigation", "sonner",
                   "@/app/store/actions/ingredient-actions.ts",
                   "@/components/ui/button.tsx",
                 ]
exports :        [
                   "IngredientAllergenPicker",
                   "IngredientAllergenPickerProps",
                   "AllergenOption",
                 ]
useBy :          ["@/components/store/ingredients/IngredientAllergensTab.tsx"]

userStories :    ["*en tant que professionnel je veux déclarer les allergènes d'un ingrédient"]
status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { updateIngredientAllergens } from "@/app/store/actions/ingredient-actions";
import { Button } from "@/components/ui/button";

export type AllergenOption = {
  readonly id: string;
  readonly name: string;
};

export type IngredientAllergenPickerProps = {
  readonly ingredientId: string;
  readonly allergens: readonly AllergenOption[];
  readonly selectedIds: readonly string[];
};

export function IngredientAllergenPicker({
  ingredientId,
  allergens,
  selectedIds,
}: IngredientAllergenPickerProps) {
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
      const result = await updateIngredientAllergens({
        ingredientId,
        allergenIds: Array.from(selected),
      });
      if (result.ok) {
        toast.success("Allergènes mis à jour");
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
      {allergens.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Aucun allergène disponible.
        </p>
      ) : (
        <ul className="space-y-2 rounded-2xl border border-border/60 bg-card p-4">
          {allergens.map((a) => (
            <li key={a.id}>
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={selected.has(a.id)}
                  onChange={() => toggle(a.id)}
                  disabled={pending}
                  className="size-4 rounded border-border"
                />
                <span className="text-foreground">{a.name}</span>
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

export default IngredientAllergenPicker;