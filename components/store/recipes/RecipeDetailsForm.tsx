/*
path :           components/store/recipes/RecipeDetailsForm.tsx
tag :            ["store", "recipe", "form", "details", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Formulaire d'édition des métadonnées de la recette :
                 titre, description, catégorie, cuisine, difficulté,
                 portions, rendement (quantité + unité), temps de prépa
                 et de cuisson, tags.

                 Client Component justifié par le form contrôlé et
                 l'appel à updateRecipe.

flow :           submit → updateRecipe → toast → router.refresh().

ecosystem :      Recipe = [ ... identique à recipes/page.tsx ... ]

relatedFiles :   [
                   "@/app/store/actions/recipe-actions.ts",
                   "@/lib/server/store/recipes/queries.ts",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "@/app/store/actions/recipe-actions",
                   "@/lib/server/store/recipes/queries",
                   "@/components/ui/button",
                 ]

exports :        ["RecipeDetailsForm", "RecipeDetailsFormProps"]

useBy :          ["@/components/store/recipes/RecipeTabs.tsx"]

userStories :    ["*en tant que professionnel je veux modifier les métadonnées d'une recette"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { updateRecipe } from "@/app/store/actions/recipe-actions";
import type { RecipeDetail } from "@/lib/server/store/recipes/queries";
import { Button } from "@/components/ui/button";

export type RecipeDetailsFormProps = {
  readonly recipe: RecipeDetail;
  readonly workspaceSlug: string;
};

type Difficulty = "EASY" | "MEDIUM" | "HARD";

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

type UnitValue = (typeof UNITS)[number];

const DIFFICULTIES: readonly { value: Difficulty; label: string }[] = [
  { value: "EASY", label: "Facile" },
  { value: "MEDIUM", label: "Moyen" },
  { value: "HARD", label: "Difficile" },
];

const FIELD_CLASS =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function RecipeDetailsForm({
  recipe,
  workspaceSlug: _workspaceSlug,
}: RecipeDetailsFormProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const [title, setTitle] = useState(recipe.title);
  const [description, setDescription] = useState(recipe.description ?? "");
  const [category, setCategory] = useState(recipe.category ?? "");
  const [cuisine, setCuisine] = useState(recipe.cuisine ?? "");
  const [difficulty, setDifficulty] = useState<Difficulty>(
    recipe.difficulty as Difficulty,
  );
  const [servings, setServings] = useState<string>(
    recipe.servings?.toString() ?? "",
  );
  const [yieldQuantity, setYieldQuantity] = useState<string>(
    recipe.yieldQuantity?.toString() ?? "",
  );
  const [yieldUnit, setYieldUnit] = useState<UnitValue | "">(
    (recipe.yieldUnit as UnitValue | undefined) ?? "",
  );
  const [prepMinutes, setPrepMinutes] = useState<string>(
    recipe.prepMinutes?.toString() ?? "",
  );
  const [cookMinutes, setCookMinutes] = useState<string>(
    recipe.cookMinutes?.toString() ?? "",
  );
  const [tags, setTags] = useState<string>(
    (recipe.tags ?? []).join(", "),
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!title.trim()) {
      toast.error("Le titre est requis");
      return;
    }

    const hasQty = yieldQuantity.trim() !== "";
    const hasUnit = yieldUnit !== "";
    if (hasQty !== hasUnit) {
      toast.error(
        "yieldQuantity et yieldUnit doivent être fournis ensemble",
      );
      return;
    }

    const tagList = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    setPending(true);

    try {
      const result = await updateRecipe({
        recipeId: recipe.id,
        title: title.trim(),
        description: description.trim() || undefined,
        category: category.trim() || undefined,
        cuisine: cuisine.trim() || undefined,
        difficulty,
        servings: servings ? Number(servings) : null,
        yieldQuantity: yieldQuantity ? Number(yieldQuantity) : null,
        yieldUnit: yieldUnit || null,
        prepMinutes: prepMinutes ? Number(prepMinutes) : null,
        cookMinutes: cookMinutes ? Number(cookMinutes) : null,
        tags: tagList,
      });

      if (result.ok) {
        toast.success("Recette mise à jour");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-border/60 bg-card p-5"
    >
      <div className="space-y-1">
        <label
          htmlFor="details-title"
          className="text-sm font-medium text-foreground"
        >
          Titre *
        </label>
        <input
          id="details-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          disabled={pending}
          className={FIELD_CLASS}
        />
      </div>

      <div className="space-y-1">
        <label
          htmlFor="details-description"
          className="text-sm font-medium text-foreground"
        >
          Description
        </label>
        <textarea
          id="details-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          disabled={pending}
          className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label
            htmlFor="details-category"
            className="text-sm font-medium text-foreground"
          >
            Catégorie
          </label>
          <input
            id="details-category"
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            disabled={pending}
            className={FIELD_CLASS}
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="details-cuisine"
            className="text-sm font-medium text-foreground"
          >
            Cuisine
          </label>
          <input
            id="details-cuisine"
            type="text"
            value={cuisine}
            onChange={(e) => setCuisine(e.target.value)}
            disabled={pending}
            className={FIELD_CLASS}
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label
            htmlFor="details-difficulty"
            className="text-sm font-medium text-foreground"
          >
            Difficulté
          </label>
          <select
            id="details-difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty)}
            disabled={pending}
            className={FIELD_CLASS}
          >
            {DIFFICULTIES.map((d) => (
              <option key={d.value} value={d.value}>
                {d.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="details-servings"
            className="text-sm font-medium text-foreground"
          >
            Portions
          </label>
          <input
            id="details-servings"
            type="number"
            min={1}
            value={servings}
            onChange={(e) => setServings(e.target.value)}
            disabled={pending}
            className={FIELD_CLASS}
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label
            htmlFor="details-yield-qty"
            className="text-sm font-medium text-foreground"
          >
            Rendement (quantité)
          </label>
          <input
            id="details-yield-qty"
            type="number"
            step="0.001"
            min={0}
            value={yieldQuantity}
            onChange={(e) => setYieldQuantity(e.target.value)}
            disabled={pending}
            className={FIELD_CLASS}
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="details-yield-unit"
            className="text-sm font-medium text-foreground"
          >
            Rendement (unité)
          </label>
          <select
            id="details-yield-unit"
            value={yieldUnit}
            onChange={(e) => setYieldUnit(e.target.value as UnitValue | "")}
            disabled={pending}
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
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label
            htmlFor="details-prep"
            className="text-sm font-medium text-foreground"
          >
            Préparation (min)
          </label>
          <input
            id="details-prep"
            type="number"
            min={0}
            value={prepMinutes}
            onChange={(e) => setPrepMinutes(e.target.value)}
            disabled={pending}
            className={FIELD_CLASS}
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="details-cook"
            className="text-sm font-medium text-foreground"
          >
            Cuisson (min)
          </label>
          <input
            id="details-cook"
            type="number"
            min={0}
            value={cookMinutes}
            onChange={(e) => setCookMinutes(e.target.value)}
            disabled={pending}
            className={FIELD_CLASS}
          />
        </div>
      </div>

      <div className="space-y-1">
        <label
          htmlFor="details-tags"
          className="text-sm font-medium text-foreground"
        >
          Tags (séparés par des virgules)
        </label>
        <input
          id="details-tags"
          type="text"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="italien, végétarien, rapide"
          disabled={pending}
          className={FIELD_CLASS}
        />
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </form>
  );
}

export default RecipeDetailsForm;