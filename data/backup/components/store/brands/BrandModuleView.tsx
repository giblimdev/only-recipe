/*
path :           components/store/brands/BrandModuleView.tsx
tag :            ["store", "brands", "view", "toggle", "client"]
projectId:       <MiamMiamListo>
type:            component
generic:         false

role:            Vue client de la liste des marques. Maintient l'état du type
                 de vue (tableau / cartes) et rend BrandViewToggle + BrandTable
                 ou une grille de BrandCard.

flow:            BrandModuleView → useState<BrandView>("table") →
                 BrandViewToggle(onChange) → rendu conditionnel BrandTable /
                 grille BrandCard.

ecosystem:       Brand = [
                   "@/app/store/[workspaceSlug]/brands/page.tsx",
                   "@/app/store/actions/brand-actions.ts",
                   "@/components/store/brands/BrandArchiveDialog.tsx",
                   "@/components/store/brands/BrandCard.tsx",
                   "@/components/store/brands/BrandDialog.tsx",
                   "@/components/store/brands/BrandModuleView.tsx",
                   "@/components/store/brands/BrandTable.tsx",
                   "@/components/store/brands/BrandViewToggle.tsx",
                   "@/lib/server/store/workspaces/organization.ts",
                 ]
relatedFiles:    ["@/components/store/brands/BrandTable.tsx",
                  "@/components/store/brands/BrandCard.tsx",
                  "@/components/store/brands/BrandViewToggle.tsx"]
imports:         ["react (useState)",
                  "@/components/store/brands/BrandTable (BrandTable)",
                  "@/components/store/brands/BrandCard (BrandCard)",
                  "@/components/store/brands/BrandViewToggle (BrandViewToggle, BrandView)"]
exports:         ["BrandModuleView"]

useBy:           ["@/app/store/[workspaceSlug]/brands/page.tsx"]

userStories:     ["*en tant que membre je veux basculer entre vue tableau et vue cartes"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";
// "use client" : état local (useState) du type de vue.

import { useState } from "react";

import { BrandTable } from "@/components/store/brands/BrandTable";
import { BrandCard } from "@/components/store/brands/BrandCard";
import {
  BrandViewToggle,
  type BrandView,
} from "@/components/store/brands/BrandViewToggle";

type BrandModuleViewProps = {
  readonly items: readonly Parameters<typeof BrandTable>[0]["items"][number][];
  readonly workspaceId: string;
  readonly canManage: boolean;
};

export function BrandModuleView({
  items,
  workspaceId,
  canManage,
}: BrandModuleViewProps) {
  const [view, setView] = useState<BrandView>("table");
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <BrandViewToggle value={view} onChange={setView} />
      </div>
      {view === "table" ? (
        <BrandTable
          items={items}
          workspaceId={workspaceId}
          canManage={canManage}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((brand) => (
            <BrandCard
              key={brand.id}
              brand={brand}
              workspaceId={workspaceId}
              canManage={canManage}
            />
          ))}
        </div>
      )}
    </div>
  );
}
