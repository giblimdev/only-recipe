/*
path :           components/store/recipes/RecipeAllergens.tsx
tag :            ["store", "recipe", "allergens", "badges"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Affichage des allergènes d'une recette (union
                 récursive — calculée côté serveur par
                 resolveRecipeAllergens, passée en prop). Badges pills
                 avec état vide.

                 Server-safe : pas de directive, pas de state.

flow :           allergens[] → ul de pills ; si vide → message.

ecosystem :      Recipe = [ ... identique à recipes/page.tsx ... ]

relatedFiles :   [
                   "@/lib/server/store/recipes/allergens.ts",
                 ]

imports :        []

exports :        ["RecipeAllergens", "RecipeAllergensProps", "RecipeAllergen"]

useBy :          [
                   "@/components/store/recipes/RecipeOverviewTab.tsx",
                   "@/components/store/recipes/RecipePrintView.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux visualiser les allergènes d'une recette"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

export type RecipeAllergen = {
  readonly id: string;
  readonly name: string;
};

export type RecipeAllergensProps = {
  readonly allergens: readonly RecipeAllergen[];
  readonly emptyLabel?: string;
};

export function RecipeAllergens({
  allergens,
  emptyLabel = "Aucun allergène détecté.",
}: RecipeAllergensProps) {
  if (allergens.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">{emptyLabel}</p>
    );
  }

  const sorted = allergens
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <ul className="flex flex-wrap gap-2">
      {sorted.map((a) => (
        <li
          key={a.id}
          className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800"
        >
          {a.name}
        </li>
      ))}
    </ul>
  );
}

export default RecipeAllergens;