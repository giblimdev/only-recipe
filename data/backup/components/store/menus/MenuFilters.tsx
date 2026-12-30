/*
path :           components/store/menus/MenuFilters.tsx
tag :            ["store", "menu", "filters", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Filtres URL de la liste des menus. Dropdown statut
                 qui met à jour ?status=.

flow :           useSearchParams → select status → router.push.

ecosystem :      Menu = [ ... identique à MenuTable.tsx ... ]

relatedFiles :   ["@/app/store/[workspaceSlug]/menus/page.tsx"]

imports :        ["next/navigation"]

exports :        ["MenuFilters"]

useBy :          ["@/app/store/[workspaceSlug]/menus/page.tsx"]

userStories :    ["*en tant que professionnel je veux filtrer mes menus par statut"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";

export type MenuFiltersProps = {
  readonly workspaceSlug: string;
};

export function MenuFilters({ workspaceSlug: _workspaceSlug }: MenuFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function setParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        value={searchParams.get("status") ?? ""}
        onChange={(e) => setParam("status", e.target.value)}
        aria-label="Filtrer par statut"
        className="h-9 rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <option value="">Tous les statuts</option>
        <option value="ACTIVE">Actif</option>
        <option value="INACTIVE">Inactif</option>
        <option value="ARCHIVED">Archivé</option>
      </select>
    </div>
  );
}

export default MenuFilters;