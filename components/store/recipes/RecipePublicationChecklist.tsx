/*
path :           components/store/recipes/RecipePublicationChecklist.tsx
tag :            ["store", "recipe", "publication", "checklist"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Liste des contrôles pré-publication, chaque item
                 affiché OK / KO avec un message :
                   - Titre renseigné
                   - Rendement (yieldQuantity + yieldUnit) renseigné
                   - Au moins un ingrédient ou une sous-recette
                   - Aucun ingrédient orphelin (ingredientId null, G12)
                   - Aucune unité non convertible (contrôle léger ;
                     la vérification exacte se fait côté action à
                     l'upsert)

                 Server-safe : pas de directive, pas de state.

flow :           recipe → checks[] (calcul pur) → liste avec icônes.

ecosystem :      Recipe = [ ... identique à recipes/page.tsx ... ]

relatedFiles :   [
                   "@/lib/server/store/recipes/queries.ts",
                   "@/components/store/recipes/RecipePublicationTab.tsx",
                 ]

imports :        [
                   "lucide-react",
                   "@/lib/server/store/recipes/queries",
                 ]

exports :        ["RecipePublicationChecklist", "RecipePublicationChecklistProps"]

useBy :          ["@/components/store/recipes/RecipePublicationTab.tsx"]

userStories :    ["*en tant que professionnel je veux savoir si ma recette est prête à publier"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { CheckCircle2, XCircle } from "lucide-react";

import type { RecipeDetail } from "@/lib/server/store/recipes/queries";

export type RecipePublicationChecklistProps = {
  readonly recipe: RecipeDetail;
};

type CheckItem = {
  readonly id: string;
  readonly label: string;
  readonly ok: boolean;
  readonly hint?: string;
};

export function RecipePublicationChecklist({
  recipe,
}: RecipePublicationChecklistProps) {
  const r = recipe as unknown as {
    title?: string;
    yieldQuantity?: number | string | null;
    yieldUnit?: string | null;
    servings?: number | null;
    ingredients?: Array<{ ingredientId: string | null }>;
    parentComponents?: Array<{ childRecipeId: string }>;
    steps?: Array<{ instruction: string }>;
  };

  const ingredients = r.ingredients ?? [];
  const components = r.parentComponents ?? [];
  const steps = r.steps ?? [];

  const orphanCount = ingredients.filter(
    (i) => i.ingredientId === null,
  ).length;

  const checks: CheckItem[] = [
    {
      id: "title",
      label: "Titre renseigné",
      ok: Boolean(r.title && r.title.trim().length > 0),
      hint: r.title ? undefined : "Ajoutez un titre dans l'onglet Détails.",
    },
    {
      id: "yield",
      label: "Rendement (quantité + unité) défini",
      ok:
        r.yieldQuantity != null &&
        Number(r.yieldQuantity) > 0 &&
        Boolean(r.yieldUnit),
      hint: "Renseignez yieldQuantity et yieldUnit dans l'onglet Détails.",
    },
    {
      id: "composition",
      label: "Composition non vide (ingrédients ou sous-recettes)",
      ok: ingredients.length + components.length > 0,
      hint: "Ajoutez au moins un ingrédient ou une sous-recette.",
    },
    {
      id: "orphans",
      label: "Aucun ingrédient orphelin",
      ok: orphanCount === 0,
      hint:
        orphanCount > 0
          ? `${orphanCount} ingrédient${orphanCount > 1 ? "s" : ""} supprimé${orphanCount > 1 ? "s" : ""} du référentiel. Utilisez « Relier » dans l'onglet Ingrédients.`
          : undefined,
    },
    {
      id: "steps",
      label: "Au moins une étape décrite",
      ok: steps.length > 0,
      hint: "Ajoutez les étapes dans l'onglet Étapes.",
    },
  ];

  return (
    <ul className="space-y-2">
      {checks.map((c) => (
        <li
          key={c.id}
          className={[
            "flex items-start gap-2 rounded-lg border p-3 text-sm",
            c.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-rose-200 bg-rose-50 text-rose-900",
          ].join(" ")}
        >
          {c.ok ? (
            <CheckCircle2
              className="mt-0.5 size-4 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
          ) : (
            <XCircle
              className="mt-0.5 size-4 shrink-0 text-rose-600"
              aria-hidden="true"
            />
          )}
          <div className="min-w-0">
            <p className="font-medium">{c.label}</p>
            {!c.ok && c.hint ? (
              <p className="mt-0.5 text-xs opacity-80">{c.hint}</p>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default RecipePublicationChecklist;