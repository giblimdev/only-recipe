/*
path :           components/store/recipes/RecipeProductionLink.tsx
tag :            ["store", "recipe", "ingredient", "production-link", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           G9 — Pont entre la fiche ingrédient et la fiche recette :
                 affiche la recette source (Ingredient.sourceRecipeId)
                 si présente, ou un sélecteur pour en lier une.
                 Boutons Relier / Délier. Utilise linkRecipeOutput et
                 unlinkRecipeOutput (définies dans ingredient-actions).

                 Client Component justifié par l'état local et les
                 Server Actions.

flow :           linked → affiche titre + bouton Délier.
                 non lié → sélecteur (recettes publiées du workspace) →
                 Relier → linkRecipeOutput → refresh.

ecosystem :      Recipe = [ ... identique à recipes/page.tsx ... ]

relatedFiles :   [
                   "@/app/store/actions/ingredient-actions.ts",
                   "@/components/store/ingredients/IngredientSourceRecipeTab.tsx",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "@/app/store/actions/ingredient-actions",
                   "@/components/ui/button",
                 ]

exports :        ["RecipeProductionLink", "RecipeProductionLinkProps"]

useBy :          [
                   "@/components/store/ingredients/IngredientSourceRecipeTab.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux relier un ingrédient à sa recette de production"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Link2, Unlink } from "lucide-react";

import {
  linkRecipeOutput,
  unlinkRecipeOutput,
} from "@/app/store/actions/ingredient-actions";
import { Button } from "@/components/ui/button";

export type RecipeProductionLinkProps = {
  readonly ingredientId: string;
  readonly workspaceId: string;
  readonly currentRecipe: {
    readonly id: string;
    readonly title: string;
    readonly recipeSlug: string;
  } | null;
};

type RecipeOption = {
  readonly id: string;
  readonly title: string;
  readonly recipeSlug: string;
  readonly yieldUnit: string | null;
};

const FIELD_CLASS =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

async function fetchPublishedRecipesAction(
  workspaceId: string,
): Promise<RecipeOption[]> {
  "use server";
  const { prisma } = await import("@/lib/prisma");
  const rows = await prisma.recipe.findMany({
    where: { workspaceId, status: "PUBLISHED" },
    select: {
      id: true,
      title: true,
      recipeSlug: true,
      yieldUnit: true,
    },
    orderBy: { title: "asc" },
    take: 200,
  });
  return rows;
}

export function RecipeProductionLink({
  ingredientId,
  workspaceId,
  currentRecipe,
}: RecipeProductionLinkProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const [options, setOptions] = useState<RecipeOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [selectedId, setSelectedId] = useState("");

  useEffect(() => {
    if (!showPicker || currentRecipe) return;
    let cancelled = false;
    setLoading(true);
    fetchPublishedRecipesAction(workspaceId)
      .then((rows) => {
        if (!cancelled) setOptions(rows);
      })
      .catch(() => {
        if (!cancelled) setOptions([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [showPicker, workspaceId, currentRecipe]);

  async function handleLink() {
    if (!selectedId) {
      toast.error("Sélectionnez une recette");
      return;
    }
    setPending(true);
    try {
      const result = await linkRecipeOutput({
        ingredientId,
        recipeId: selectedId,
      });
      if (result.ok) {
        toast.success("Recette source liée");
        setShowPicker(false);
        setSelectedId("");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  async function handleUnlink() {
    setPending(true);
    try {
      const result = await unlinkRecipeOutput({ ingredientId });
      if (result.ok) {
        toast.success("Recette source déliée");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  if (currentRecipe) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-card p-4">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Recette source
          </p>
          <p className="mt-1 truncate text-sm font-semibold text-foreground">
            {currentRecipe.title}
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handleUnlink}
          disabled={pending}
        >
          <Unlink className="size-4" aria-hidden="true" />
          {pending ? "Déliaison…" : "Délier"}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {!showPicker ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setShowPicker(true)}
        >
          <Link2 className="size-4" aria-hidden="true" />
          Relier une recette source
        </Button>
      ) : (
        <div className="rounded-xl border border-border/60 bg-card p-4">
          <div className="space-y-2">
            <label
              htmlFor="source-recipe"
              className="text-sm font-medium text-foreground"
            >
              Recette publiée
            </label>
            <select
              id="source-recipe"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              disabled={pending || loading}
              className={FIELD_CLASS}
            >
              <option value="">
                {loading ? "Chargement…" : "Sélectionner…"}
              </option>
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.title}
                  {o.yieldUnit ? ` · ${o.yieldUnit}` : ""}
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
              onClick={handleLink}
              disabled={pending || !selectedId}
            >
              Relier
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default RecipeProductionLink;