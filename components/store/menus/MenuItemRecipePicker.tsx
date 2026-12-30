/*
path :           components/store/menus/MenuItemRecipePicker.tsx
tag :            ["store", "menu", "item", "recipe", "picker", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Picker recette publiée de la même brand. Charge via
                 listRecipesForMenu (fichier menu-picker-actions.ts).
                 Utilisé par MenuItemDialog pour lier MenuItem.recipeId.

flow :           mount → listRecipesForMenu(workspaceId, brandId) →
                 ActionResult → select → onChange(recipeId, recipe?).

ecosystem :      Menu = [ ... identique à menus/page.tsx ... ]

relatedFiles :   [
                   "@/app/store/actions/menu-picker-actions.ts",
                   "@/components/store/menus/MenuItemDialog.tsx",
                 ]

imports :        [
                   "react",
                   "sonner",
                   "@/app/store/actions/menu-picker-actions",
                 ]

exports :        [
                   "MenuItemRecipePicker",
                   "MenuItemRecipePickerProps",
                 ]

useBy :          ["@/components/store/menus/MenuItemDialog.tsx"]

userStories :    ["*en tant que professionnel je veux lier un article à une recette"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  listRecipesForMenu,
  type PickerRecipeForMenu,
} from "@/app/store/actions/menu-picker-actions";

export type MenuItemRecipePickerProps = {
  readonly workspaceId: string;
  readonly brandId: string;
  readonly value: string | null;
  readonly onChange: (
    recipeId: string | null,
    recipe: PickerRecipeForMenu | null,
  ) => void;
  readonly disabled?: boolean;
};

const FIELD_CLASS =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function MenuItemRecipePicker({
  workspaceId,
  brandId,
  value,
  onChange,
  disabled = false,
}: MenuItemRecipePickerProps) {
  const [recipes, setRecipes] = useState<PickerRecipeForMenu[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    listRecipesForMenu(workspaceId, brandId)
      .then((res) => {
        if (cancelled) return;
        if (res.ok) {
          setRecipes(res.data);
        } else {
          setRecipes([]);
          toast.error(res.error);
        }
      })
      .catch(() => {
        if (!cancelled) setRecipes([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [workspaceId, brandId]);

  const selected = recipes.find((r) => r.id === value) ?? null;

  function handleChange(nextId: string) {
    if (!nextId) {
      onChange(null, null);
      return;
    }
    const found = recipes.find((r) => r.id === nextId) ?? null;
    onChange(nextId, found);
  }

  return (
    <div className="space-y-1">
      <label
        htmlFor="menu-item-recipe"
        className="text-sm font-medium text-foreground"
      >
        Recette liée
      </label>
      <select
        id="menu-item-recipe"
        value={value ?? ""}
        onChange={(e) => handleChange(e.target.value)}
        disabled={disabled || loading}
        className={FIELD_CLASS}
      >
        <option value="">
          {loading ? "Chargement…" : "Aucune recette liée"}
        </option>
        {recipes.map((r) => (
          <option key={r.id} value={r.id}>
            {r.title}
            {r.costStale ? " · coût à recalculer" : ""}
          </option>
        ))}
      </select>
      {selected ? (
        <p className="text-xs text-muted-foreground">
          {selected.yieldUnit
            ? `Rendement : ${selected.yieldQuantity ?? "?"} ${selected.yieldUnit}`
            : "Rendement non défini"}
        </p>
      ) : null}
    </div>
  );
}

export default MenuItemRecipePicker;