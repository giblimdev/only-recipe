/*
path :           components/store/brands/BrandModuleView.tsx
tag :            [
                   "store", "brands", "view", "toggle",
                   "navigation", "client"
                 ]
projectId:       <MiamMiamListo>
type:            component
generic:         false

role:            Gestionnaire des modes de présentation du module Marques.
                 Permet de basculer entre la vue tableau et la vue cartes.
                 Transmet workspaceSlug aux composants de présentation
                 pour construire les liens vers les fiches détaillées.

flow:            BrandModuleView
                   → useState<BrandView>
                   → BrandViewToggle
                   → BrandTable ou BrandCard
                   → /store/[workspaceSlug]/brands/[brandSlug].

ecosystem:       Brand = [
                   "@/app/store/[workspaceSlug]/brands/page.tsx",
                   "@/app/store/[workspaceSlug]/brands/[brandSlug]/page.tsx",
                   "@/components/store/brands/BrandArchiveDialog.tsx",
                   "@/components/store/brands/BrandCard.tsx",
                   "@/components/store/brands/BrandDialog.tsx",
                   "@/components/store/brands/BrandModuleView.tsx",
                   "@/components/store/brands/BrandTable.tsx",
                   "@/components/store/brands/BrandViewToggle.tsx"
                 ]

relatedFiles:    [
                   "@/components/store/brands/BrandTable.tsx",
                   "@/components/store/brands/BrandCard.tsx",
                   "@/components/store/brands/BrandViewToggle.tsx"
                 ]

imports:         [
                   "react (useState)",
                   "@/components/store/brands/BrandTable",
                   "@/components/store/brands/BrandCard",
                   "@/components/store/brands/BrandViewToggle"
                 ]

exports:         ["BrandModuleView"]

useBy:           [
                   "@/app/store/[workspaceSlug]/brands/page.tsx"
                 ]

userStories:     [
                   "*en tant que membre je veux basculer entre vue tableau et vue cartes",
                   "*en tant que membre je veux ouvrir la fiche détaillée d'une marque depuis les deux vues"
                 ]

constraints:     [
                   "Transmettre workspaceSlug à BrandTable et BrandCard",
                   "Conserver workspaceId pour les dialogues de gestion",
                   "Ne pas introduire de logique métier dans ce composant",
                   "Ne pas rendre toute la carte cliquable lorsque des actions sont présentes"
                 ]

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

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

type BrandRow = Parameters<typeof BrandTable>[0]["items"][number];

type BrandModuleViewProps = {
  readonly items: readonly BrandRow[];
  readonly workspaceId: string;
  readonly workspaceSlug: string;
  readonly canManage: boolean;
};

/* ------------------------------------------------------------------ */
/* Component                                                          */
/* ------------------------------------------------------------------ */

export function BrandModuleView({
  items,
  workspaceId,
  workspaceSlug,
  canManage,
}: BrandModuleViewProps) {
  const [view, setView] = useState<BrandView>("table");

  return (
    <div className="space-y-4">

      {/* ============================================================
          VIEW TOGGLE
      ============================================================ */}

      <div className="flex justify-end">
        <BrandViewToggle
          value={view}
          onChange={setView}
        />
      </div>

      {/* ============================================================
          TABLE VIEW
      ============================================================ */}

      {view === "table" ? (
        <BrandTable
          items={items}
          workspaceId={workspaceId}
          workspaceSlug={workspaceSlug}
          canManage={canManage}
        />
      ) : (

        /* ==========================================================
           CARD VIEW
        ========================================================== */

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