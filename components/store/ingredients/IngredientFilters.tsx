/*
path :           components/store/ingredients/IngredientFilters.tsx
tag :            ["store", "ingredient", "filters", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Filtres URL de la liste des ingrédients. Dropdown
                 "actif/inactif" qui met à jour ?active=.

flow :           useSearchParams → select active → router.push.

ecosystem :      Ingredient = [ ... identique à IngredientTable.tsx ... ]

relatedFiles :   ["@/app/store/[workspaceSlug]/ingredients/page.tsx"]

imports :        ["next/navigation"]

exports :        ["IngredientFilters"]

useBy :          ["@/app/store/[workspaceSlug]/ingredients/page.tsx"]

userStories :    ["*en tant que professionnel je veux filtrer les ingrédients par statut"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";

export type IngredientFiltersProps = {
  readonly workspaceSlug: string;
};

export function IngredientFilters({
  workspaceSlug: _workspaceSlug,
}: IngredientFiltersProps) {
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

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        value={searchParams.get("active") ?? ""}
        onChange={(e) => setParam("active", e.target.value)}
        aria-label="Filtrer par statut"
        className="h-9 rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <option value="">Tous</option>
        <option value="true">Actifs</option>
        <option value="false">Inactifs</option>
      </select>
    </div>
  );
}

export default IngredientFilters;