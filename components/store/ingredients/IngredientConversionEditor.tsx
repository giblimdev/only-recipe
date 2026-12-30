/*
path :           components/store/ingredients/IngredientConversionEditor.tsx
tag :            ["store", "ingredient", "conversion", "editor", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Éditeur des IngredientUnit (factor). Liste les conversions
                 existantes avec delete, ajoute une nouvelle conversion via
                 createIngredientConversion. Import Unit depuis
                 @/lib/generated/prisma. Client Component justifié par les
                 handlers + appels Server Actions.

flow :           conversions[] + defaultUnit → ajout/suppression → refresh.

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
                   "@/components/store/ingredients/IngredientConversionsTab.tsx",
                 ]
imports :        [
                   "react", "next/navigation", "sonner", "lucide-react",
                   "@/lib/generated/prisma",
                   "@/app/store/actions/ingredient-actions.ts",
                   "@/components/ui/button.tsx",
                   "@/components/ui/field.ts",
                   "@/components/store/ingredients/UnitBadge.tsx",
                 ]
exports :        [
                   "IngredientConversionEditor",
                   "IngredientConversionEditorProps",
                 ]
useBy :          ["@/components/store/ingredients/IngredientConversionsTab.tsx"]

userStories :    ["*en tant que professionnel je veux définir les conversions d'unités d'un ingrédient"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import type { Unit } from "@/lib/generated/prisma/client";

import {
  createIngredientConversion,
  deleteIngredientConversion,
} from "@/app/store/actions/ingredient-actions";
import { Button } from "@/components/ui/button";
import {
  inputClass,
  labelClass,
  selectClass,
} from "@/components/ui/form-field-styles";
import { UnitBadge, unitLabel } from "@/components/store/ingredients/UnitBadge";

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

export type IngredientConversionRow = {
  readonly unit: Unit;
  readonly factor: string | number;
};

export type IngredientConversionEditorProps = {
  readonly ingredientId: string;
  readonly defaultUnit: Unit;
  readonly conversions: readonly IngredientConversionRow[];
};

export function IngredientConversionEditor({
  ingredientId,
  defaultUnit,
  conversions,
}: IngredientConversionEditorProps) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const [newUnit, setNewUnit] = useState<Unit | "">("");
  const [newFactor, setNewFactor] = useState("");

  const usedUnits = new Set<Unit>([
    defaultUnit,
    ...conversions.map((c) => c.unit),
  ]);

  const availableUnits = UNITS.filter((u) => !usedUnits.has(u));

  async function handleAdd(event: React.FormEvent) {
    event.preventDefault();
    if (!newUnit) {
      toast.error("Sélectionnez une unité");
      return;
    }
    const f = Number(newFactor);
    if (!Number.isFinite(f) || f <= 0) {
      toast.error("Le facteur doit être un nombre strictement positif");
      return;
    }

    setPending("__add__");
    try {
      const result = await createIngredientConversion({
        ingredientId,
        unit: newUnit,
        factor: f,
      });
      if (result.ok) {
        toast.success("Conversion ajoutée");
        setNewUnit("");
        setNewFactor("");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(null);
    }
  }

  async function handleDelete(unit: Unit) {
    setPending(unit);
    try {
      const result = await deleteIngredientConversion({ ingredientId, unit });
      if (result.ok) {
        toast.success("Conversion supprimée");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-border/60 bg-card p-4">
        <h2 className="text-base font-semibold text-foreground">Conversions</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Unité par défaut : <UnitBadge unit={defaultUnit} />. 1 unité = factor
          × {unitLabel(defaultUnit)}.
        </p>

        {conversions.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            Aucune conversion définie.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-border/40">
            {conversions.map((c) => (
              <li
                key={c.unit}
                className="flex items-center justify-between gap-3 py-2"
              >
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-foreground">
                    1 {unitLabel(c.unit)}
                  </span>
                  <span className="text-muted-foreground">=</span>
                  <span className="tabular-nums text-foreground">
                    {Number(c.factor).toFixed(6)}
                  </span>
                  <UnitBadge unit={defaultUnit} />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(c.unit)}
                  disabled={pending === c.unit}
                  aria-label={`Supprimer la conversion ${c.unit}`}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {availableUnits.length > 0 ? (
        <form
          onSubmit={handleAdd}
          className="space-y-3 rounded-2xl border border-border/60 bg-card p-4"
        >
          <h3 className="text-sm font-semibold text-foreground">
            Ajouter une conversion
          </h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <label htmlFor="conv-unit" className={labelClass}>
                Unité
              </label>
              <select
                id="conv-unit"
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value as Unit | "")}
                disabled={pending !== null}
                className={selectClass}
              >
                <option value="">—</option>
                {availableUnits.map((u) => (
                  <option key={u} value={u}>
                    {unitLabel(u)}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label htmlFor="conv-factor" className={labelClass}>
                Facteur (1 unité = factor × {unitLabel(defaultUnit)})
              </label>
              <input
                id="conv-factor"
                type="number"
                step="0.000001"
                min={0}
                value={newFactor}
                onChange={(e) => setNewFactor(e.target.value)}
                disabled={pending !== null}
                className={inputClass}
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={pending !== null}>
              <Plus className="size-4" aria-hidden="true" /> Ajouter
            </Button>
          </div>
        </form>
      ) : (
        <p className="text-xs text-muted-foreground">
          Toutes les unités ont déjà une conversion.
        </p>
      )}
    </div>
  );
}

export default IngredientConversionEditor;
