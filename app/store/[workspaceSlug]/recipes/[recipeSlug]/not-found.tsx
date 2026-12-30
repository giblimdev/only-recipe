/*
path :           app/store/[workspaceSlug]/recipes/[recipeSlug]/not-found.tsx
tag :            ["store", "recipe", "not-found", "404"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Page 404 affichée quand notFound() est appelé dans la
                 fiche recette (recette inexistante, archivée ou hors
                 tenant).

flow :           Next.js rend ce composant suite à un notFound() dans
                 recipes/[recipeSlug]/page.tsx.

ecosystem :      Recipe = [ ... tableau identique à recipes/page.tsx ... ]

relatedFiles :   ["@/app/store/[workspaceSlug]/recipes/[recipeSlug]/page.tsx"]

imports :        ["next/link"]

exports :        ["default"]

useBy :          []

userStories :    ["*en tant qu'utilisateur je veux voir une page claire si la recette est introuvable"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import Link from "next/link";

export default function RecipeNotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-lg flex-col items-center justify-center space-y-4 px-4 text-center">
      <h1 className="text-4xl font-bold tracking-tight text-foreground">
        404
      </h1>
      <p className="text-base font-semibold text-foreground">
        Recette introuvable
      </p>
      <p className="text-sm text-muted-foreground">
        Cette recette n&apos;existe pas ou n&apos;est plus accessible depuis
        votre espace.
      </p>
      <Link
        href=".."
        className="mt-2 inline-flex h-9 items-center justify-center rounded-lg border border-border bg-card px-4 text-sm font-medium transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        Retour aux recettes
      </Link>
    </main>
  );
}