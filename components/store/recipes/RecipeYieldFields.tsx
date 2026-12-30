/*
path :           components/store/recipes/RecipeYieldFields.tsx
tag :            ["store", "recipe", "yield", "form-fields", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        true

role :           Champs rendement (yieldQuantity + yieldUnit) réutilisables
                 dans tout formulaire recette. Contrôlé : value + onChange
                 passés par le parent. Validation locale légère : les
                 deux champs doivent être fournis ensemble (G2).

                 Client Component justifié par les handlers onChange.

flow :           value → inputs → onChange(next) → parent.

ecosystem :      Recipe = [ ... identique à recipes/page.tsx ... ]

relatedFiles :   [
                   "@/lib/validations/store/recipe.ts",
                 ]

imports :        []

exports :        [
                   "RecipeYieldFields",
                   "RecipeYieldFieldsProps",
                   "RecipeYieldValue",
                   "RecipeYieldUnit",
                 ]

useBy :          [
                   "@/components/store/recipes/RecipeDetailsForm.tsx",
                   "@/components/store/recipes/RecipeDialog.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux saisir le rendement d'une recette"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

export type RecipeYieldUnit =
  | "G"
  | "KG"
  | "MG"
  | "ML"
  | "CL"
  | "L"
  | "PIECE"
  | "CUILLERE_A_CAFE"
  | "CUILLERE_A_SOUPE"
  | "PINCEE"
  | "PORTION"
  | "BOTTLE"
  | "PACK";

export type RecipeYieldValue = {
  readonly quantity: string;
  readonly unit: RecipeYieldUnit | "";
};

export type RecipeYieldFieldsProps = {
  readonly value: RecipeYieldValue;
  readonly onChange: (next: RecipeYieldValue) => void;
  readonly disabled?: boolean;
  readonly idPrefix?: string;
};

const UNITS: readonly RecipeYieldUnit[] = [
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

const FIELD_CLASS =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function RecipeYieldFields({
  value,
  onChange,
  disabled = false,
  idPrefix = "yield",
}: RecipeYieldFieldsProps) {
  const hasQty = value.quantity.trim() !== "";
  const hasUnit = value.unit !== "";
  const mismatch = hasQty !== hasUnit;

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="space-y-1">
        <label
          htmlFor={`${idPrefix}-qty`}
          className="text-sm font-medium text-foreground"
        >
          Rendement (quantité)
        </label>
        <input
          id={`${idPrefix}-qty`}
          type="number"
          step="0.001"
          min={0}
          value={value.quantity}
          onChange={(e) =>
            onChange({ quantity: e.target.value, unit: value.unit })
          }
          disabled={disabled}
          aria-invalid={mismatch}
          className={FIELD_CLASS}
        />
      </div>

      <div className="space-y-1">
        <label
          htmlFor={`${idPrefix}-unit`}
          className="text-sm font-medium text-foreground"
        >
          Rendement (unité)
        </label>
        <select
          id={`${idPrefix}-unit`}
          value={value.unit}
          onChange={(e) =>
            onChange({
              quantity: value.quantity,
              unit: e.target.value as RecipeYieldUnit | "",
            })
          }
          disabled={disabled}
          aria-invalid={mismatch}
          className={FIELD_CLASS}
        >
          <option value="">—</option>
          {UNITS.map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </select>
      </div>

      {mismatch ? (
        <p
          role="alert"
          className="sm:col-span-2 text-xs text-rose-700"
        >
          La quantité et l&apos;unité de rendement doivent être fournies
          ensemble (ou laissées vides toutes les deux).
        </p>
      ) : null}
    </div>
  );
}

export default RecipeYieldFields;