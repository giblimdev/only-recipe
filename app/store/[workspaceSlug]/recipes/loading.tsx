/*
path :           app/store/[workspaceSlug]/recipes/loading.tsx
tag :            ["store", "recipe", "loading", "skeleton"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Squelette affiché pendant le chargement de la liste des
                 recettes (Suspense boundary de route).

flow :           Utilisé automatiquement par Next.js pendant le streaming
                 de RecipesPage.

ecosystem :      Recipe = [ ... tableau identique à recipes/page.tsx ... ]

relatedFiles :   ["@/app/store/[workspaceSlug]/recipes/page.tsx"]

imports :        []

exports :        ["default"]

useBy :          []

userStories :    []

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

export default function RecipesLoading() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div aria-busy="true" className="space-y-6">
        <div className="space-y-2">
          <div className="h-9 w-40 animate-pulse rounded-lg bg-muted" />
          <div className="h-4 w-24 animate-pulse rounded bg-muted" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="h-10 w-64 animate-pulse rounded-lg bg-muted" />
          <div className="h-10 w-40 animate-pulse rounded-lg bg-muted" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div
              key={i}
              className="h-48 animate-pulse rounded-2xl border border-border/60 bg-muted/40"
            />
          ))}
        </div>
      </div>
    </main>
  );
}