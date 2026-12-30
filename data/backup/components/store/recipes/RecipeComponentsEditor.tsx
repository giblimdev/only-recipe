/*
path :           components/store/recipes/RecipeComponentsEditor.tsx
tag :            ["store", "recipe", "components", "sub-recipes", "editor", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Éditeur des sous-recettes (RecipeComponent). Liste avec
                 quantité, unité, suppression. Ajout via un sélecteur
                 qui charge les recettes publiées du workspace (inline
                 server action + import dynamique de prisma).
                 Affiche les erreurs G2 (unité non convertible) et
                 G3 (cycle détecté) retournées par l'action.

flow :           Ajouter → fetchAvailableRecipesAction → select →
                 upsertRecipeComponent → résultat (ok/erreur) → refresh.
                 Supprimer → removeRecipeComponent → refresh.

ecosystem :      Recipe = [ ... identique à recipes/page.tsx ... ]

relatedFiles :   [
                   "@/app/store/actions/recipe-actions.ts",
                   "@/lib/server/store/recipes/queries.ts",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "lucide-react",
                   "@/app/store/actions/recipe-actions",
                   "@/lib/server/store/recipes/queries",
                   "@/components/ui/button",
                 ]

exports :        ["RecipeComponentsEditor", "RecipeComponentsEditorProps"]

useBy :          ["@/components/store/recipes/RecipeTabs.tsx"]

userStories :    ["*en tant que professionnel je veux composer une recette à partir de sous-recettes"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

import {
  upsertRecipeComponent,
  removeRecipeComponent,
} from "@/app/store/actions/recipe-actions";
import type { RecipeDetail } from "@/lib/server/store/recipes/queries";
import { Button } from "@/components/ui/button";

export type RecipeComponentsEditorProps = {
  readonly recipe: RecipeDetail;
  readonly workspaceSlug: string;
};

type ComponentLink = {
  readonly id: string;
  readonly childRecipeId: string;
  readonly quantity: string | number;
  readonly unit: string;
  readonly displayOrder: number;
  readonly notes: string | null;
  readonly childRecipe?: {
    readonly id: string;
    readonly title: string;
    readonly recipeSlug: string;
  } | null;
};

type AvailableRecipe = {
  readonly id: string;
  readonly title: string;
  readonly yieldUnit: string | null;
  readonly yieldQuantity: string | number | null;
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

async function fetchAvailableRecipesAction(
  workspaceId: string,
  excludeId: string,
): Promise<AvailableRecipe[]> {
  "use server";
  const { prisma } = await import("@/lib/prisma");
  const rows = await prisma.recipe.findMany({
    where: {
      workspaceId,
      status: "PUBLISHED",
      id: { not: excludeId },
    },
    select: {
      id: true,
      title: true,
      yieldUnit: true,
      yieldQuantity: true,
    },
    orderBy: { title: "asc" },
    take: 200,
  });
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    yieldUnit: r.yieldUnit,
    yieldQuantity: r.yieldQuantity,
  }));
}

export function RecipeComponentsEditor({
  recipe,
  workspaceSlug: _workspaceSlug,
}: RecipeComponentsEditorProps) {
  const router = useRouter();
  const components = ((recipe as unknown as {
    parentComponents?: ComponentLink[];
  }).parentComponents ?? []).slice().sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );

  const [available, setAvailable] = useState<AvailableRecipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [pending, setPending] = useState(false);

  const workspaceId = (recipe as unknown as { workspaceId: string }).workspaceId;

  useEffect(() => {
    if (!showPicker) return;
    let cancelled = false;
    setLoading(true);
    fetchAvailableRecipesAction(workspaceId, recipe.id)
      .then((rows) => {
        if (!cancelled) setAvailable(rows);
      })
      .catch(() => {
        if (!cancelled) setAvailable([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [showPicker, workspaceId, recipe.id]);

  async function handleAdd() {
    if (!selectedId) {
      toast.error("Sélectionnez une recette");
      return;
    }
    const target = available.find((r) => r.id === selectedId);
    if (!target) return;

    const nextOrder =
      components.length === 0
        ? 0
        : Math.max(...components.map((c) => c.displayOrder)) + 1;

    setPending(true);
    try {
      const result = await upsertRecipeComponent({
        parentRecipeId: recipe.id,
        childRecipeId: selectedId,
        quantity: 1,
        unit: target.yieldUnit ?? "G",
        displayOrder: nextOrder,
      });

      if (result.ok) {
        toast.success("Sous-recette ajoutée");
        setShowPicker(false);
        setSelectedId("");
        router.refresh();
      } else {
        // G2/G3 : l'erreur est déjà explicite côté action
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  async function handleSave(link: ComponentLink) {
    setPending(true);
    try {
      const result = await upsertRecipeComponent({
        id: link.id,
        parentRecipeId: recipe.id,
        childRecipeId: link.childRecipeId,
        quantity: Number(link.quantity),
        unit: link.unit,
        displayOrder: link.displayOrder,
      });
      if (result.ok) {
        toast.success("Sous-recette enregistrée");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  async function handleDelete(link: ComponentLink) {
    setPending(true);
    try {
      const result = await removeRecipeComponent({ id: link.id });
      if (result.ok) {
        toast.success("Sous-recette retirée");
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
          Sous-recettes
        </h2>
        <Button
          type="button"
          size="sm"
          onClick={() => setShowPicker((v) => !v)}
          disabled={pending}
        >
          <Plus className="size-4" aria-hidden="true" />
          Ajouter une sous-recette
        </Button>
      </header>

      {showPicker ? (
        <div className="rounded-xl border border-border/60 bg-card p-4">
          <div className="space-y-2">
            <label
              htmlFor="component-picker"
              className="text-sm font-medium text-foreground"
            >
              Recette à ajouter
            </label>
            <select
              id="component-picker"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              disabled={pending || loading}
              className={FIELD_CLASS}
            >
              <option value="">
                {loading ? "Chargement…" : "Sélectionner…"}
              </option>
              {available.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title}
                </option>
              ))}
            </select>
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setShowPicker(false);
                setSelectedId("");
              }}
              disabled={pending}
            >
              Annuler
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleAdd}
              disabled={pending || !selectedId}
            >
              Ajouter
            </Button>
          </div>
        </div>
      ) : null}

      {components.length === 0 ? (
        <div className="rounded-2xl border border-border/60 bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">
            Aucune sous-recette. Ajoutez-en une pour composer cette recette.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {components.map((link, index) => (
            <ComponentRow
              key={link.id}
              link={link}
              index={index}
              pending={pending}
              onSave={() => handleSave(link)}
              onDelete={() => handleDelete(link)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function ComponentRow({
  link,
  index,
  pending,
  onSave,
  onDelete,
}: {
  readonly link: ComponentLink;
  readonly index: number;
  readonly pending: boolean;
  readonly onSave: () => void;
  readonly onDelete: () => void;
}) {
  const [quantity, setQuantity] = useState(String(link.quantity));
  const [unit, setUnit] = useState(link.unit);

  return (
    <li className="rounded-xl border border-border/60 bg-card p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
            #{index + 1}
          </span>
          <span className="truncate text-sm font-medium text-foreground">
            {link.childRecipe?.title ?? "(recette inconnue)"}
          </span>
        </div>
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

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <div className="space-y-1">
          <label
            htmlFor={`cqty-${link.id}`}
            className="text-xs font-medium text-muted-foreground"
          >
            Quantité
          </label>
          <input
            id={`cqty-${link.id}`}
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
            htmlFor={`cunit-${link.id}`}
            className="text-xs font-medium text-muted-foreground"
          >
            Unité
          </label>
          <select
            id={`cunit-${link.id}`}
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

export default RecipeComponentsEditor;