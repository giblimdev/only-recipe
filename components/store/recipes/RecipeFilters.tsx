/*
path :           components/store/recipes/RecipeFilters.tsx
tag :            ["store", "recipe", "filters", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Filtres URL de la liste des recettes. Dropdown statut
                 (DRAFT/PUBLISHED/ARCHIVED) qui met à jour ?status= via
                 router.push. Client Component justifié par l'écoute des
                 searchParams et la mutation URL.

flow :           useSearchParams → select status → router.push avec
                 paramètre mis à jour, reset page.

ecosystem :      Recipe = [ ... identique à RecipeToolbar.tsx ... ]

relatedFiles :   ["@/app/store/[workspaceSlug]/recipes/page.tsx"]

imports :        ["next/navigation"]

exports :        ["RecipeFilters"]

useBy :          ["@/app/store/[workspaceSlug]/recipes/page.tsx"]

userStories :    ["*en tant que professionnel je veux filtrer les recettes par statut"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";

export type RecipeFiltersProps = {
  readonly workspaceSlug: string;
};

export function RecipeFilters({ workspaceSlug: _workspaceSlug }: RecipeFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function setParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  const status = searchParams.get("status") ?? "";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        value={status}
        onChange={(e) => setParam("status", e.target.value)}
        aria-label="Filtrer par statut"
        className="h-9 rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <option value="">Tous les statuts</option>
        <option value="DRAFT">Brouillon</option>
        <option value="PUBLISHED">Publié</option>
        <option value="ARCHIVED">Archivé</option>
      </select>
    </div>
  );
}

export default RecipeFilters;