/*
path :           components/store/recipes/RecipeIngredientPicker.tsx
tag :            ["store", "recipe", "ingredient", "picker", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Combobox de sélection d'ingrédient du workspace. Chargé
                 à l'ouverture via une inline server action (import
                 dynamique de listIngredientsForWorkspace) qui évite
                 d'ajouter un fichier action dédié.

                 Utilisé par RecipeIngredientsEditor pour l'ajout et le
                 relink (G12). Filtre côté client par nom et par slug.

flow :           open → useEffect → fetchIngredientsAction(workspaceId)
                 → setIngredients → input recherche → liste filtrée →
                 onSelect(ingredient) → onOpenChange(false).

ecosystem :      Recipe = [ ... identique à recipes/page.tsx ... ]

relatedFiles :   [
                   "@/lib/server/store/ingredients/queries.ts",
                   "@/components/store/recipes/RecipeIngredientsEditor.tsx",
                 ]

imports :        [
                   "react",
                   "@/lib/server/store/ingredients/queries",
                   "@/components/ui/dialog",
                 ]

exports :        [
                   "RecipeIngredientPicker",
                   "RecipeIngredientPickerProps",
                   "PickableIngredient",
                 ]

useBy :          ["@/components/store/recipes/RecipeIngredientsEditor.tsx"]

userStories :    ["*en tant que professionnel je veux choisir un ingrédient du référentiel"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useEffect, useMemo, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export type PickableIngredient = {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly defaultUnit: string;
};

export type RecipeIngredientPickerProps = {
  readonly workspaceId: string;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly onSelect: (ingredient: PickableIngredient) => void;
  readonly title?: string;
};

async function fetchIngredientsAction(
  workspaceId: string,
): Promise<PickableIngredient[]> {
  "use server";
  const { listIngredientsForWorkspace } = await import(
    "@/lib/server/store/ingredients/queries"
  );
  const rows = await listIngredientsForWorkspace(workspaceId);
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    slug: r.slug,
    defaultUnit: r.defaultUnit,
  }));
}

export function RecipeIngredientPicker({
  workspaceId,
  open,
  onOpenChange,
  onSelect,
  title = "Choisir un ingrédient",
}: RecipeIngredientPickerProps) {
  const [ingredients, setIngredients] = useState<PickableIngredient[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    fetchIngredientsAction(workspaceId)
      .then((rows) => {
        if (!cancelled) setIngredients(rows);
      })
      .catch(() => {
        if (!cancelled) setIngredients([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, workspaceId]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ingredients;
    return ingredients.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.slug.toLowerCase().includes(q),
    );
  }, [ingredients, query]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Sélectionnez un ingrédient du référentiel du workspace.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher…"
            autoFocus
            aria-label="Rechercher un ingrédient"
            className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />

          <div
            role="listbox"
            aria-label="Ingrédients disponibles"
            className="max-h-64 overflow-y-auto rounded-lg border border-border/60 bg-card"
          >
            {loading ? (
              <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                Chargement…
              </p>
            ) : filtered.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                Aucun ingrédient trouvé.
              </p>
            ) : (
              <ul className="divide-y divide-border/40">
                {filtered.map((ing) => (
                  <li key={ing.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={false}
                      onClick={() => {
                        onSelect(ing);
                        onOpenChange(false);
                      }}
                      className="flex w-full items-center justify-between px-3 py-2 text-left text-sm transition hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
                    >
                      <span className="truncate text-foreground">
                        {ing.name}
                      </span>
                      <span className="ml-2 shrink-0 text-xs text-muted-foreground">
                        {ing.defaultUnit}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default RecipeIngredientPicker;