/*
path :           app/store/[workspaceSlug]/recipes/[recipeSlug]/loading.tsx
tag :            ["store", "recipe", "loading", "skeleton"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Squelette affiché pendant le chargement d'une fiche
                 recette.

flow :           Utilisé par Next.js pendant le streaming de la fiche.

ecosystem :      Recipe = [ ... tableau identique à recipes/page.tsx ... ]

relatedFiles :   ["@/app/store/[workspaceSlug]/recipes/[recipeSlug]/page.tsx"]

imports :        []

exports :        ["default"]

useBy :          []

userStories :    []

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

export default function RecipeDetailLoading() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div aria-busy="true" className="space-y-6">
        <div className="space-y-3">
          <div className="h-5 w-24 animate-pulse rounded-full bg-muted" />
          <div className="h-10 w-96 animate-pulse rounded-lg bg-muted" />
          <div className="h-4 w-full max-w-xl animate-pulse rounded bg-muted" />
        </div>

        <div className="flex gap-2 border-b border-border/60 pb-2">
          {Array.from({ length: 5 }, (_, i) => (
            <div
              key={i}
              className="h-8 w-24 animate-pulse rounded-lg bg-muted"
            />
          ))}
        </div>

        <div className="h-96 animate-pulse rounded-2xl border border-border/60 bg-muted/40" />
      </div>
    </main>
  );
}