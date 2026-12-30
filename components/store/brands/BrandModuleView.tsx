/*
path :           components/store/brands/BrandModuleView.tsx
tag :            ["store", "brands", "view", "toggle", "navigation", "client"]
projectId:       <MiamMiamListo>
type:            component
generic:         false

role:            Vue cliente du module des marques. Gère le basculement
                 entre la présentation tableau et la présentation cartes.
                 Transmet les informations de Workspace nécessaires à la
                 navigation vers les fiches détaillées des marques.

flow:            BrandModuleView → useState<BrandView>("table") →
                 BrandViewToggle(onChange) → rendu conditionnel :
                 BrandTable ou grille BrandCard.
                 workspaceSlug est transmis aux deux composants.

ecosystem:       Brand = [
                   "@/app/store/[workspaceSlug]/brands/page.tsx",
                   "@/app/store/[workspaceSlug]/brands/[brandSlug]/page.tsx",
                   "@/components/store/brands/BrandCard.tsx",
                   "@/components/store/brands/BrandTable.tsx",
                   "@/components/store/brands/BrandViewToggle.tsx",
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

userStories:     ["*en tant que membre je veux basculer entre vue tableau et vue cartes",
                  "*en tant que membre je veux accéder à la fiche détaillée d'une marque depuis les deux vues"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";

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
  readonly workspaceSlug: string;
  readonly canManage: boolean;
};

export function BrandModuleView({
  items,
  workspaceId,
  workspaceSlug,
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
          workspaceSlug={workspaceSlug}
          canManage={canManage}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((brand) => (
            <BrandCard
              key={brand.id}
              brand={brand}
              workspaceId={workspaceId}
              workspaceSlug={workspaceSlug}
              canManage={canManage}
            />
          ))}
        </div>
      )}
    </div>
  );
}