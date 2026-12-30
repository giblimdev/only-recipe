/*
path :           components/store/ingredients/PurchasePricingFields.tsx
tag :            ["store", "ingredient", "pricing", "form", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Bloc de champs achat (purchaseUnit, purchaseQuantity,
                 purchasePrice) + aperçu unitPrice dérivé via la conversion
                 IngredientUnit. Import Unit depuis @/lib/generated/prisma.
                 Client Component justifié par les handlers.

flow :           Reçoit value + onChange + conversions → dérive factor →
                 calcule unitPrice → affiche.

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
                   "@/components/store/ingredients/IngredientDialog.tsx",
                   "@/lib/validations/store/ingredient.ts",
                 ]
imports :        [
                   "react",
                   "@/lib/generated/prisma",
                   "@/components/ui/field.ts",
                 ]
exports :        [
                   "PurchasePricingFields",
                   "PurchasePricingFieldsProps",
                   "PurchasePricingValue",
                   "PurchaseUnitConversion",
                 ]
useBy :          [
                   "@/components/store/ingredients/IngredientDialog.tsx",
                   "@/components/store/ingredients/IngredientPurchaseTab.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux saisir un prix d'achat et voir le prix unitaire dérivé"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useMemo } from "react";
import type { Unit } from "@/lib/generated/prisma/client";

import {
  errorTextClass,
  inputClass,
  labelClass,
  selectClass,
} from "@/components/ui/form-field-styles";

export type PurchaseUnitConversion = {
  readonly unit: Unit;
  readonly factor: number;
};

export type PurchasePricingValue = {
  readonly purchaseUnit: Unit | "";
  readonly purchaseQuantity: string;
  readonly purchasePrice: string;
};

export type PurchasePricingFieldsProps = {
  readonly defaultUnit: Unit;
  readonly conversions: readonly PurchaseUnitConversion[];
  readonly value: PurchasePricingValue;
  readonly onChange: (next: PurchasePricingValue) => void;
  readonly disabled?: boolean;
};

const UNITS: readonly Unit[] = [
  "G",
  "KG",
  "MG",
  "ML",
  "CL",
  "L",
  "PIECE",
  "CUILLERE_A_CAFE",
  "CUILLERE_A_SOUPE",
  "PINCEE",
  "PORTION",
  "BOTTLE",
  "PACK",
];

function resolveFactor(
  unit: Unit,
  defaultUnit: Unit,
  conversions: readonly PurchaseUnitConversion[],
): number | null {
  if (unit === defaultUnit) return 1;
  const found = conversions.find((c) => c.unit === unit);
  return found ? found.factor : null;
}

function deriveUnitPrice(
  value: PurchasePricingValue,
  defaultUnit: Unit,
  conversions: readonly PurchaseUnitConversion[],
): { readonly unitPrice: number; readonly factor: number } | null {
  if (!value.purchaseUnit) return null;
  const qty = Number(value.purchaseQuantity);
  const price = Number(value.purchasePrice);
  if (!Number.isFinite(qty) || qty <= 0) return null;
  if (!Number.isFinite(price) || price < 0) return null;

  const factor = resolveFactor(value.purchaseUnit, defaultUnit, conversions);
  if (factor === null) return null;

  return { unitPrice: price / (qty * factor), factor };
}

export function PurchasePricingFields({
  defaultUnit,
  conversions,
  value,
  onChange,
  disabled = false,
}: PurchasePricingFieldsProps) {
  const derived = useMemo(
    () => deriveUnitPrice(value, defaultUnit, conversions),
    [value, defaultUnit, conversions],
  );

  const missingConversion =
    value.purchaseUnit !== "" &&
    value.purchaseUnit !== defaultUnit &&
    resolveFactor(value.purchaseUnit, defaultUnit, conversions) === null;

  function patch(partial: Partial<PurchasePricingValue>) {
    onChange({ ...value, ...partial });
  }

  return (
    <fieldset
      disabled={disabled}
      className="space-y-3 rounded-xl border border-border/60 bg-muted/20 p-4"
    >
      <legend className="px-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Achat (optionnel)
      </legend>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <label htmlFor="purchase-unit" className={labelClass}>
            Unité d&apos;achat
          </label>
          <select
            id="purchase-unit"
            value={value.purchaseUnit}
            onChange={(e) =>
              patch({ purchaseUnit: e.target.value as Unit | "" })
            }
            className={selectClass}
          >
            <option value="">—</option>
            {UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="purchase-qty" className={labelClass}>
            Quantité
          </label>
          <input
            id="purchase-qty"
            type="number"
            step="0.001"
            min={0}
            value={value.purchaseQuantity}
            onChange={(e) => patch({ purchaseQuantity: e.target.value })}
            className={inputClass}
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="purchase-price" className={labelClass}>
            Prix (€)
          </label>
          <input
            id="purchase-price"
            type="number"
            step="0.01"
            min={0}
            value={value.purchasePrice}
            onChange={(e) => patch({ purchasePrice: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      {missingConversion ? (
        <p className={errorTextClass} role="alert">
          Aucune conversion {value.purchaseUnit} → {defaultUnit} définie sur cet
          ingrédient. Ajoutez-la dans l&apos;onglet Conversions, sinon le prix
          unitaire ne peut pas être calculé.
        </p>
      ) : derived ? (
        <p className="text-xs text-muted-foreground" aria-live="polite">
          Prix unitaire dérivé :{" "}
          <span className="font-semibold tabular-nums text-foreground">
            {derived.unitPrice.toFixed(6)} € / {defaultUnit}
          </span>
          {derived.factor !== 1 ? (
            <>
              {" "}
              (1 {value.purchaseUnit} = {derived.factor} {defaultUnit})
            </>
          ) : null}
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">
          Renseignez unité, quantité et prix pour voir le prix unitaire dérivé.
        </p>
      )}
    </fieldset>
  );
}

export default PurchasePricingFields;
