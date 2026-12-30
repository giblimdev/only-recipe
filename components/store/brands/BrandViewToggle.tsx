/*
path :           components/store/brands/BrandViewToggle.tsx
tag :            ["store", "brands", "view", "toggle", "client"]
projectId:       <MiamMiamListo>
type:            component
generic:         false

role:            Toggle client de type de vue (tableau / cartes) pour la liste
                 des marques. Contrôlé par l'état parent via value/onChange.
                 Boutons segmentés accessibles (aria-pressed).

flow:            BrandViewToggle → deux boutons → onClick(value) → onChange
                 remonte le choix au parent.

ecosystem:       Brand = [
                   "@/app/store/[workspaceSlug]/brands/page.tsx",
                   "@/app/store/actions/brand-actions.ts",
                   "@/components/store/brands/BrandArchiveDialog.tsx",
                   "@/components/store/brands/BrandCard.tsx",
                   "@/components/store/brands/BrandDialog.tsx",
                   "@/components/store/brands/BrandTable.tsx",
                   "@/components/store/brands/BrandViewToggle.tsx",
                   "@/lib/server/store/workspaces/organization.ts",
                 ]
relatedFiles:    ["@/app/store/[workspaceSlug]/brands/page.tsx"]
imports:         ["lucide-react (LayoutGrid, List)"]
exports:         ["BrandViewToggle", "BrandView"]

useBy:           ["@/app/store/[workspaceSlug]/brands/page.tsx"]

userStories:     ["*en tant que membre je veux basculer entre vue tableau et vue cartes"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";
// "use client" : boutons contrôlés + gestion d'événements onClick.

import { LayoutGrid, List } from "lucide-react";

export type BrandView = "table" | "cards";

export function BrandViewToggle({
  value,
  onChange,
}: {
  readonly value: BrandView;
  readonly onChange: (next: BrandView) => void;
}) {
  const baseClass =
    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36]";
  return (
    <div
      role="group"
      aria-label="Type de vue"
      className="inline-flex rounded-xl border border-border bg-background p-1"
    >
      <button
        type="button"
        aria-pressed={value === "table"}
        onClick={() => onChange("table")}
        className={`${baseClass} ${
          value === "table"
            ? "bg-[#FFF0EC] text-[#FF5A36]"
            : "text-muted-foreground hover:bg-muted/40"
        }`}
      >
        <List size={14} />
        Tableau
      </button>
      <button
        type="button"
        aria-pressed={value === "cards"}
        onClick={() => onChange("cards")}
        className={`${baseClass} ${
          value === "cards"
            ? "bg-[#FFF0EC] text-[#FF5A36]"
            : "text-muted-foreground hover:bg-muted/40"
        }`}
      >
        <LayoutGrid size={14} />
        Cartes
      </button>
    </div>
  );
}