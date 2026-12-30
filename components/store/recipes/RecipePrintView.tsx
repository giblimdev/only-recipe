/*
path :           components/store/recipes/RecipePrintView.tsx
tag :            ["store", "recipe", "print", "view"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Vue imprimable d'une recette : titre, métadonnées,
                 ingrédients (tableau), étapes (liste numérotée),
                 allergènes, notes. Server-safe. Le CSS print est
                 appliqué via les classes Tailwind
                 `print:...` (le bouton Imprimer du Header fait
                 window.print()).

flow :           recipe → sections rendues ; aucune interactivité.

ecosystem :      Recipe = [ ... identique à recipes/page.tsx ... ]

relatedFiles :   [
                   "@/lib/server/store/recipes/queries.ts",
                   "@/components/store/recipes/RecipeAllergens.tsx",
                 ]

imports :        [
                   "@/lib/server/store/recipes/queries",
                   "@/components/store/recipes/RecipeAllergens",
                 ]

exports :        ["RecipePrintView", "RecipePrintViewProps"]

useBy :          []

userStories :    ["*en tant que professionnel je veux imprimer une fiche technique"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type { RecipeDetail } from "@/lib/server/store/recipes/queries";
import {
  RecipeAllergens,
  type RecipeAllergen,
} from "@/components/store/recipes/RecipeAllergens";

export type RecipePrintViewProps = {
  readonly recipe: RecipeDetail;
  readonly allergens?: readonly RecipeAllergen[];
};

type PrintRecipe = {
  title: string;
  description?: string | null;
  category?: string | null;
  cuisine?: string | null;
  difficulty?: string;
  servings?: number | null;
  prepMinutes?: number | null;
  cookMinutes?: number | null;
  yieldQuantity?: number | string | null;
  yieldUnit?: string | null;
  ingredients?: Array<{
    id: string;
    name: string;
    quantity: number | string;
    unit: string;
    wastePercent?: number | string;
  }>;
  steps?: Array<{
    id: string;
    displayOrder: number;
    instruction: string;
  }>;
};

const DIFFICULTY_LABELS: Record<string, string> = {
  EASY: "Facile",
  MEDIUM: "Moyen",
  HARD: "Difficile",
};

export function RecipePrintView({
  recipe,
  allergens = [],
}: RecipePrintViewProps) {
  const r = recipe as unknown as PrintRecipe;

  const ingredients = (r.ingredients ?? [])
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name));

  const steps = (r.steps ?? [])
    .slice()
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <article className="mx-auto max-w-3xl space-y-6 bg-white p-6 text-black print:p-0">
      <header className="border-b border-neutral-300 pb-4">
        <h1 className="text-2xl font-bold">{r.title}</h1>
        {r.description ? (
          <p className="mt-1 text-sm text-neutral-700">{r.description}</p>
        ) : null}

        <dl className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
          {r.category ? (
            <div>
              <dt className="font-medium text-neutral-500">Catégorie</dt>
              <dd>{r.category}</dd>
            </div>
          ) : null}
          {r.cuisine ? (
            <div>
              <dt className="font-medium text-neutral-500">Cuisine</dt>
              <dd>{r.cuisine}</dd>
            </div>
          ) : null}
          {r.difficulty ? (
            <div>
              <dt className="font-medium text-neutral-500">Difficulté</dt>
              <dd>
                {DIFFICULTY_LABELS[r.difficulty] ?? r.difficulty}
              </dd>
            </div>
          ) : null}
          {r.servings != null ? (
            <div>
              <dt className="font-medium text-neutral-500">Portions</dt>
              <dd>{r.servings}</dd>
            </div>
          ) : null}
          {r.prepMinutes != null ? (
            <div>
              <dt className="font-medium text-neutral-500">Préparation</dt>
              <dd>{r.prepMinutes} min</dd>
            </div>
          ) : null}
          {r.cookMinutes != null ? (
            <div>
              <dt className="font-medium text-neutral-500">Cuisson</dt>
              <dd>{r.cookMinutes} min</dd>
            </div>
          ) : null}
          {r.yieldQuantity != null && r.yieldUnit ? (
            <div>
              <dt className="font-medium text-neutral-500">Rendement</dt>
              <dd>
                {r.yieldQuantity} {r.yieldUnit}
              </dd>
            </div>
          ) : null}
        </dl>
      </header>

      <section>
        <h2 className="text-lg font-semibold">Ingrédients</h2>
        {ingredients.length === 0 ? (
          <p className="mt-1 text-sm text-neutral-600">
            Aucun ingrédient.
          </p>
        ) : (
          <table className="mt-2 w-full text-sm">
            <thead className="border-b border-neutral-300 text-left text-xs uppercase text-neutral-500">
              <tr>
                <th className="py-1">Ingrédient</th>
                <th className="py-1 text-right">Quantité</th>
                <th className="py-1">Unité</th>
                <th className="py-1 text-right">Perte %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {ingredients.map((i) => (
                <tr key={i.id}>
                  <td className="py-1">{i.name}</td>
                  <td className="py-1 text-right tabular-nums">
                    {Number(i.quantity).toFixed(3)}
                  </td>
                  <td className="py-1">{i.unit}</td>
                  <td className="py-1 text-right tabular-nums">
                    {Number(i.wastePercent ?? 0).toFixed(1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold">Étapes</h2>
        {steps.length === 0 ? (
          <p className="mt-1 text-sm text-neutral-600">
            Aucune étape.
          </p>
        ) : (
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm">
            {steps.map((s) => (
              <li key={s.id}>{s.instruction}</li>
            ))}
          </ol>
        )}
      </section>

      {allergens.length > 0 ? (
        <section>
          <h2 className="text-lg font-semibold">Allergènes</h2>
          <div className="mt-2">
            <RecipeAllergens allergens={allergens} />
          </div>
        </section>
      ) : null}
    </article>
  );
}

export default RecipePrintView;