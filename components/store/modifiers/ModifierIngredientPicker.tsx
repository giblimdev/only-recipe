/*
path :           components/store/modifiers/ModifierIngredientPicker.tsx
tag :            ["store", "modifier", "ingredient", "picker", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Sélecteur d'ingrédient consommé par un modifier (optionnel).
                 Affiche un select des ingrédients du workspace + un champ
                 "quantité en defaultUnit" si un ingrédient est sélectionné.
                 Client Component justifié par les handlers.

flow :           props (ingredients, value, quantity, onChange, onChangeQuantity)
                 → select → (si sélection) champ quantité → onChange.

ecosystem :      ModifierGroup = [
                   "@/app/store/[workspaceSlug]/modifier-groups/page.tsx",
                   "@/app/store/actions/modifier-actions.ts",
                   "@/components/store/modifiers/ModifierDialog.tsx",
                   "@/components/store/modifiers/ModifierGroupDialog.tsx",
                   "@/components/store/modifiers/ModifierGroupTable.tsx",
                   "@/components/store/modifiers/ModifierIngredientPicker.tsx",
                   "@/components/store/modifiers/ModifierRulesEditor.tsx",
                   "@/lib/server/store/modifiers/queries.ts",
                   "@/lib/validations/store/modifier.ts",
                 ]

relatedFiles :   ["@/components/store/modifiers/ModifierDialog.tsx"]
imports :        ["react", "@prisma/client", "@/components/ui/field.ts"]
exports :        ["ModifierIngredientPicker", "ModifierIngredientPickerProps"]
useBy :          ["@/components/store/modifiers/ModifierDialog.tsx"]

userStories :    ["*en tant que professionnel je veux associer un ingrédient à une option"]
status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import {
  inputClass,
  labelClass,
  selectClass,
} from "@/components/ui/form-field-styles";

export type IngredientOption = {
  readonly id: string;
  readonly name: string;
  readonly defaultUnit: string;
};

export type ModifierIngredientPickerProps = {
  readonly ingredients: readonly IngredientOption[];
  readonly ingredientId: string | null;
  readonly quantity: string;
  readonly onChangeIngredient: (id: string | null) => void;
  readonly onChangeQuantity: (q: string) => void;
  readonly disabled?: boolean;
};

export function ModifierIngredientPicker({
  ingredients,
  ingredientId,
  quantity,
  onChangeIngredient,
  onChangeQuantity,
  disabled = false,
}: ModifierIngredientPickerProps) {
  const selected = ingredients.find((i) => i.id === ingredientId);

  return (
    <div className="space-y-3 rounded-xl border border-border/60 bg-muted/20 p-4">
      <div className="space-y-1">
        <label htmlFor="modifier-ingredient" className={labelClass}>
          Ingrédient consommé (optionnel)
        </label>
        <select
          id="modifier-ingredient"
          value={ingredientId ?? ""}
          onChange={(e) =>
            onChangeIngredient(e.target.value === "" ? null : e.target.value)
          }
          disabled={disabled}
          className={selectClass}
        >
          <option value="">Aucun</option>
          {ingredients.map((ing) => (
            <option key={ing.id} value={ing.id}>
              {ing.name} ({ing.defaultUnit})
            </option>
          ))}
        </select>
      </div>

      {selected ? (
        <div className="space-y-1">
          <label htmlFor="modifier-qty" className={labelClass}>
            Quantité consommée ({selected.defaultUnit})
          </label>
          <input
            id="modifier-qty"
            type="number"
            step="0.001"
            min={0}
            value={quantity}
            onChange={(e) => onChangeQuantity(e.target.value)}
            disabled={disabled}
            className={inputClass}
          />
        </div>
      ) : null}
    </div>
  );
}

export default ModifierIngredientPicker;
