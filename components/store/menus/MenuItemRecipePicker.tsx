/*
path :           components/store/menus/MenuItemRecipePicker.tsx
tag :            ["store", "menu", "item", "recipe", "picker", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Picker recette publiée de la même brand. Charge via
                 listRecipesForMenu (fichier menu-picker-actions.ts).
                 Utilisé par MenuItemDialog pour lier MenuItem.recipeId.
                 [FIX] res.data ?? [].
                 [FIX] setLoading(true) retiré de l'effect (React 19).
                 loading initialisé à true dans useState.

flow :           mount → listRecipesForMenu(workspaceId, brandId) →
                 ActionResult → select → onChange(recipeId, recipe?).

ecosystem :      Menu = [
                   "@/app/store/[workspaceSlug]/menus/[menuSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/menus/page.tsx",
                   "@/app/store/actions/menu-actions.ts",
                   "@/components/store/menus/MenuArchiveDialog.tsx",
                   "@/components/store/menus/MenuCustomerPreview.tsx",
                   "@/components/store/menus/MenuDialog.tsx",
                   "@/components/store/menus/MenuDuplicateDialog.tsx",
                   "@/components/store/menus/MenuEditor.tsx",
                   "@/components/store/menus/MenuFilters.tsx",
                   "@/components/store/menus/MenuHeader.tsx",
                   "@/components/store/menus/MenuItemCard.tsx",
                   "@/components/store/menus/MenuItemDialog.tsx",
                   "@/components/store/menus/MenuItemMarginPreview.tsx",
                   "@/components/store/menus/MenuItemModifierEditor.tsx",
                   "@/components/store/menus/MenuItemPricingFields.tsx",
                   "@/components/store/menus/MenuItemRecipePicker.tsx",
                   "@/components/store/menus/MenuSectionDialog.tsx",
                   "@/components/store/menus/MenuSectionEditor.tsx",
                   "@/components/store/menus/MenuSiteAvailability.tsx",
                   "@/components/store/menus/MenuTable.tsx",
                   "@/components/store/menus/MenuTabs.tsx",
                   "@/lib/server/store/menus/queries.ts",
                   "@/lib/validations/store/menu.ts",
                 ]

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
scriptChecked :  ✘false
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

    listRecipesForMenu(workspaceId, brandId)
      .then((res) => {
        if (cancelled) return;
        if (res.ok) {
          setRecipes(res.data ?? []);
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
/*MenuItemRecipePicker.tsx — ✅ fonctionnel
Correct
Charge via listRecipesForMenu(workspaceId, brandId). ✅

res.data ?? [] (défensif). ✅

loading initialisé à true dans useState (pas de setLoading(true) dans useEffect — React 19 OK). ✅

<select> avec option vide "Aucune recette liée" + options recettes. ✅

Hint "coût à recalculer" si costStale. ✅

Hint rendement (yieldQuantity yieldUnit) si recette sélectionnée. ✅

onChange(recipeId, recipe) — passe l'objet recette complet pour MenuItemMarginPreview. ✅

cancelled flag pour éviter les setState après unmount. ✅

Mobile first, labels htmlFor. ✅

Manques
#	Manque	Impact
1	Pas de filtre "PUBLISHED" dans le picker lui-même — mais listRecipesForMenu (dans menu-picker-actions.ts) doit filtrer. Je ne l'ai pas vu (je n'ai pas menu-picker-actions.ts). À vérifier : listRecipesForMenu filtre-t-il status === "PUBLISHED" + deletedAt: null ? Si oui, OK. Si non, un article peut être lié à une recette DRAFT, ce que upsertMenuItem rejette (recipe.status !== "PUBLISHED" → RECIPE_NOT_FOUND).	À vérifier dans menu-picker-actions.ts — je ne l'ai pas.
Verdict : MenuItemRecipePicker est fonctionnel. Point à vérifier : menu-picker-actions.ts (le fichier qui expose listRecipesForMenu, listModifierGroupsForMenu, listSitesForMenu) — je ne l'ai jamais vu. Envoie-le-moi pour confirmer que les 3 actions picker filtrent bien (PUBLISHED, deletedAt: null, workspaceId, etc.). */
