/*
path :           components/store/recipes/RecipeIngredientsEditor.tsx
tag :            ["store", "recipe", "ingredients", "editor", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           G12 — Éditeur des lignes d'ingrédients d'une recette.
                 Liste éditable : quantité, unité, perte %, réordonnancement
                 (up/down), suppression. Badge « ingrédient supprimé »
                 quand ingredientId === null avec bouton « Relier »
                 (ouvre RecipeIngredientPicker). Bouton « Ajouter un
                 ingrédient » qui ouvre le même picker.
                 [FIX] removeRecipeIngredient({ id, recipeId }) — le
                 recipeId était manquant.
                 [FIX] reorderRecipeIngredients({ recipeId, type:
                 "ingredients", orderedIds }) — payload aligné sur
                 recipeReorderSchema.

flow :           Ajouter → Picker → upsertRecipeIngredient (name copié
                 depuis ingrédient). Éditer → upsertRecipeIngredient.
                 Supprimer → removeRecipeIngredient({ id, recipeId }).
                 Réordonner → reorderRecipeIngredients({ recipeId, type,
                 orderedIds }). Relink → picker → upsert avec
                 ingredientId.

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
                   "@/app/store/actions/recipe-actions.ts",
                   "@/lib/server/store/recipes/queries.ts",
                   "@/components/store/recipes/RecipeIngredientPicker.tsx",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "lucide-react",
                   "@/app/store/actions/recipe-actions",
                   "@/lib/server/store/recipes/queries",
                   "@/components/ui/button",
                   "@/components/store/recipes/RecipeIngredientPicker",
                 ]

exports :        ["RecipeIngredientsEditor", "RecipeIngredientsEditorProps"]

useBy :          ["@/components/store/recipes/RecipeTabs.tsx"]

userStories :    ["*en tant que professionnel je veux gérer les ingrédients d'une recette"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  Link2,
  Plus,
  Trash2,
} from "lucide-react";

import {
  upsertRecipeIngredient,
  removeRecipeIngredient,
  reorderRecipeIngredients,
} from "@/app/store/actions/recipe-actions";
import type { RecipeDetail } from "@/lib/server/store/recipes/queries";
import { Button } from "@/components/ui/button";
import {
  RecipeIngredientPicker,
  type PickableIngredient,
} from "@/components/store/recipes/RecipeIngredientPicker";

export type RecipeIngredientsEditorProps = {
  readonly recipe: RecipeDetail;
  readonly workspaceSlug: string;
};

type IngredientLink = {
  readonly id: string;
  readonly ingredientId: string | null;
  readonly name: string;
  readonly description: string | null;
  readonly quantity: string | number;
  readonly unit: string;
  readonly wastePercent: string | number;
  readonly displayOrder: number;
  readonly ingredient?: {
    readonly id: string;
    readonly name: string;
    readonly defaultUnit: string;
  } | null;
};

const UNITS = [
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
] as const;

const FIELD_CLASS =
  "h-9 w-full rounded-lg border border-border bg-card px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function RecipeIngredientsEditor({
  recipe,
  workspaceSlug: _workspaceSlug,
}: RecipeIngredientsEditorProps) {
  const router = useRouter();
  const ingredients = ((recipe as unknown as {
    ingredients?: IngredientLink[];
  }).ingredients ?? []).slice().sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );

  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerMode, setPickerMode] = useState<
    { kind: "add" } | { kind: "relink"; linkId: string }
  >({ kind: "add" });
  const [pending, setPending] = useState(false);

  async function handlePick(ing: PickableIngredient) {
    setPending(true);
    try {
      if (pickerMode.kind === "add") {
        const nextOrder =
          ingredients.length === 0
            ? 0
            : Math.max(...ingredients.map((i) => i.displayOrder)) + 1;
        const result = await upsertRecipeIngredient({
          recipeId: recipe.id,
          ingredientId: ing.id,
          name: ing.name,
          quantity: 1,
          unit: ing.defaultUnit,
          wastePercent: 0,
          displayOrder: nextOrder,
        });
        if (result.ok) {
          toast.success("Ingrédient ajouté");
          router.refresh();
        } else {
          toast.error(result.error);
        }
      } else {
        const existing = ingredients.find(
          (i) => i.id === pickerMode.linkId,
        );
        if (!existing) return;
        const result = await upsertRecipeIngredient({
          id: existing.id,
          recipeId: recipe.id,
          ingredientId: ing.id,
          name: ing.name,
          quantity: Number(existing.quantity),
          unit: existing.unit,
          wastePercent: Number(existing.wastePercent),
          displayOrder: existing.displayOrder,
        });
        if (result.ok) {
          toast.success("Ingrédient relié");
          router.refresh();
        } else {
          toast.error(result.error);
        }
      }
    } finally {
      setPending(false);
    }
  }

  async function handleSaveLine(link: IngredientLink) {
    setPending(true);
    try {
      const result = await upsertRecipeIngredient({
        id: link.id,
        recipeId: recipe.id,
        ingredientId: link.ingredientId,
        name: link.name,
        quantity: Number(link.quantity),
        unit: link.unit,
        wastePercent: Number(link.wastePercent),
        displayOrder: link.displayOrder,
      });
      if (result.ok) {
        toast.success("Ligne enregistrée");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  async function handleDelete(link: IngredientLink) {
    setPending(true);
    try {
      const result = await removeRecipeIngredient({
        id: link.id,
        recipeId: recipe.id,
      });
      if (result.ok) {
        toast.success("Ingrédient retiré");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= ingredients.length) return;

    const reordered = ingredients.slice();
    [reordered[index], reordered[target]] = [
      reordered[target],
      reordered[index],
    ];

    setPending(true);
    try {
      const result = await reorderRecipeIngredients({
        recipeId: recipe.id,
        type: "ingredients",
        orderedIds: reordered.map((l) => l.id),
      });
      if (result.ok) {
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-foreground">
          Ingrédients
        </h2>
        <Button
          type="button"
          size="sm"
          onClick={() => {
            setPickerMode({ kind: "add" });
            setPickerOpen(true);
          }}
          disabled={pending}
        >
          <Plus className="size-4" aria-hidden="true" />
          Ajouter
        </Button>
      </header>

      {ingredients.length === 0 ? (
        <div className="rounded-2xl border border-border/60 bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">
            Aucun ingrédient. Cliquez sur « Ajouter » pour commencer.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {ingredients.map((link, index) => (
            <IngredientRow
              key={link.id}
              link={link}
              index={index}
              total={ingredients.length}
              pending={pending}
              onSave={() => handleSaveLine(link)}
              onDelete={() => handleDelete(link)}
              onMoveUp={() => handleMove(index, -1)}
              onMoveDown={() => handleMove(index, 1)}
              onRelink={() => {
                setPickerMode({ kind: "relink", linkId: link.id });
                setPickerOpen(true);
              }}
            />
          ))}
        </ul>
      )}

      <RecipeIngredientPicker
        workspaceId={(recipe as unknown as { workspaceId: string }).workspaceId}
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onSelect={handlePick}
        title={
          pickerMode.kind === "add"
            ? "Ajouter un ingrédient"
            : "Relier l'ingrédient"
        }
      />
    </div>
  );
}

function IngredientRow({
  link,
  index,
  total,
  pending,
  onSave,
  onDelete,
  onMoveUp,
  onMoveDown,
  onRelink,
}: {
  readonly link: IngredientLink;
  readonly index: number;
  readonly total: number;
  readonly pending: boolean;
  readonly onSave: () => void;
  readonly onDelete: () => void;
  readonly onMoveUp: () => void;
  readonly onMoveDown: () => void;
  readonly onRelink: () => void;
}) {
  const [quantity, setQuantity] = useState(String(link.quantity));
  const [unit, setUnit] = useState(link.unit);
  const [wastePercent, setWastePercent] = useState(
    String(link.wastePercent),
  );

  const deleted = link.ingredientId === null;

  return (
    <li className="rounded-xl border border-border/60 bg-card p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
            #{index + 1}
          </span>
          <span className="truncate text-sm font-medium text-foreground">
            {link.name}
          </span>
          {deleted ? (
            <span className="rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700">
              Ingrédient supprimé
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-1">
          {deleted ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onRelink}
              disabled={pending}
            >
              <Link2 className="size-4" aria-hidden="true" />
              Relier
            </Button>
          ) : null}
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Monter"
            onClick={onMoveUp}
            disabled={pending || index === 0}
          >
            <ArrowUp className="size-4" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Descendre"
            onClick={onMoveDown}
            disabled={pending || index === total - 1}
          >
            <ArrowDown className="size-4" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Supprimer"
            onClick={onDelete}
            disabled={pending}
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-4">
        <div className="space-y-1">
          <label
            htmlFor={`qty-${link.id}`}
            className="text-xs font-medium text-muted-foreground"
          >
            Quantité
          </label>
          <input
            id={`qty-${link.id}`}
            type="number"
            step="0.001"
            min={0}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            disabled={pending}
            className={FIELD_CLASS}
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor={`unit-${link.id}`}
            className="text-xs font-medium text-muted-foreground"
          >
            Unité
          </label>
          <select
            id={`unit-${link.id}`}
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            disabled={pending}
            className={FIELD_CLASS}
          >
            {UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label
            htmlFor={`waste-${link.id}`}
            className="text-xs font-medium text-muted-foreground"
          >
            Perte %
          </label>
          <input
            id={`waste-${link.id}`}
            type="number"
            step="0.1"
            min={0}
            max={100}
            value={wastePercent}
            onChange={(e) => setWastePercent(e.target.value)}
            disabled={pending}
            className={FIELD_CLASS}
          />
        </div>

        <div className="flex items-end">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onSave}
            disabled={pending}
            className="w-full"
          >
            Enregistrer
          </Button>
        </div>
      </div>
    </li>
  );
}

export default RecipeIngredientsEditor;