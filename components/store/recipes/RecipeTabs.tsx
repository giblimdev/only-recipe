/*
path :           components/store/recipes/RecipeTabs.tsx
tag :            ["store", "recipe", "tabs", "navigation", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Navigation par onglets (via ?tab=) + montage du composant
                 de l'onglet actif. Les 9 onglets de l'écosystème Recipe
                 sont branchés : overview, details, ingredients,
                 components, steps, cost, production, gallery,
                 publication.

flow :           props.recipe + props.activeTab + props.costBreakdown →
                 nav (Links ?tab=) → switch sur activeTab → rendu du
                 composant correspondant.

ecosystem :      Recipe = [ ... identique à recipes/page.tsx ... ]

relatedFiles :   [
                   "@/components/store/recipes/RecipeOverviewTab.tsx",
                   "@/components/store/recipes/RecipeDetailsForm.tsx",
                   "@/components/store/recipes/RecipeIngredientsEditor.tsx",
                   "@/components/store/recipes/RecipeComponentsEditor.tsx",
                   "@/components/store/recipes/RecipeStepsEditor.tsx",
                   "@/components/store/recipes/RecipeCostTab.tsx",
                   "@/components/store/recipes/RecipeProductionTab.tsx",
                   "@/components/store/recipes/RecipeGalleryTab.tsx",
                   "@/components/store/recipes/RecipePublicationTab.tsx",
                 ]

imports :        [
                   "next/link",
                   "@/lib/server/store/recipes/queries",
                   "@/lib/server/store/recipes/cost",
                   "@/components/store/recipes/RecipeOverviewTab",
                   "@/components/store/recipes/RecipeDetailsForm",
                   "@/components/store/recipes/RecipeIngredientsEditor",
                   "@/components/store/recipes/RecipeComponentsEditor",
                   "@/components/store/recipes/RecipeStepsEditor",
                   "@/components/store/recipes/RecipeCostTab",
                   "@/components/store/recipes/RecipeProductionTab",
                   "@/components/store/recipes/RecipeGalleryTab",
                   "@/components/store/recipes/RecipePublicationTab",
                 ]

exports :        ["RecipeTabs", "RecipeTabsProps"]

useBy :          ["@/app/store/[workspaceSlug]/recipes/[recipeSlug]/page.tsx"]

userStories :    [
                   "*en tant que professionnel je veux naviguer entre les sections d'une recette",
                 ]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import Link from "next/link";

import type { RecipeDetail } from "@/lib/server/store/recipes/queries";
import type { RecipeCostBreakdown } from "@/lib/server/store/recipes/cost";

import { RecipeOverviewTab } from "@/components/store/recipes/RecipeOverviewTab";
import { RecipeDetailsForm } from "@/components/store/recipes/RecipeDetailsForm";
import { RecipeIngredientsEditor } from "@/components/store/recipes/RecipeIngredientsEditor";
import { RecipeComponentsEditor } from "@/components/store/recipes/RecipeComponentsEditor";
import { RecipeStepsEditor } from "@/components/store/recipes/RecipeStepsEditor";
import { RecipeCostTab } from "@/components/store/recipes/RecipeCostTab";
import { RecipeProductionTab } from "@/components/store/recipes/RecipeProductionTab";
import { RecipeGalleryTab } from "@/components/store/recipes/RecipeGalleryTab";
import { RecipePublicationTab } from "@/components/store/recipes/RecipePublicationTab";

export type RecipeTabsProps = {
  readonly recipe: RecipeDetail;
  readonly workspaceSlug: string;
  readonly activeTab: string;
  readonly costBreakdown: RecipeCostBreakdown | null;
};

type TabDef = { readonly id: string; readonly label: string };

const TABS: readonly TabDef[] = [
  { id: "overview", label: "Aperçu" },
  { id: "details", label: "Détails" },
  { id: "ingredients", label: "Ingrédients" },
  { id: "components", label: "Sous-recettes" },
  { id: "steps", label: "Étapes" },
  { id: "cost", label: "Coût" },
  { id: "production", label: "Production" },
  { id: "gallery", label: "Galerie" },
  { id: "publication", label: "Publication" },
];

export function RecipeTabs({
  recipe,
  workspaceSlug,
  activeTab,
  costBreakdown,
}: RecipeTabsProps) {
  const recipeSlug = recipe.recipeSlug;

  return (
    <>
      <nav
        aria-label="Onglets de la recette"
        className="flex flex-wrap gap-2 border-b border-border/60 pb-2"
      >
        {TABS.map((tab) => {
          const active = tab.id === activeTab;
          return (
            <Link
              key={tab.id}
              href={`/store/${workspaceSlug}/recipes/${recipeSlug}?tab=${tab.id}`}
              aria-current={active ? "page" : undefined}
              className={[
                "inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium transition",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              ].join(" ")}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      <section className="min-w-0">
        <RecipeActiveTab
          tab={activeTab}
          recipe={recipe}
          workspaceSlug={workspaceSlug}
          costBreakdown={costBreakdown}
        />
      </section>
    </>
  );
}

function RecipeActiveTab({
  tab,
  recipe,
  workspaceSlug,
  costBreakdown,
}: {
  readonly tab: string;
  readonly recipe: RecipeDetail;
  readonly workspaceSlug: string;
  readonly costBreakdown: RecipeCostBreakdown | null;
}) {
  switch (tab) {
    case "overview":
      return (
        <RecipeOverviewTab
          recipe={recipe}
          costBreakdown={costBreakdown}
        />
      );

    case "details":
      return (
        <RecipeDetailsForm
          recipe={recipe}
          workspaceSlug={workspaceSlug}
        />
      );

    case "ingredients":
      return (
        <RecipeIngredientsEditor
          recipe={recipe}
          workspaceSlug={workspaceSlug}
        />
      );

    case "components":
      return (
        <RecipeComponentsEditor
          recipe={recipe}
          workspaceSlug={workspaceSlug}
        />
      );

    case "steps":
      return <RecipeStepsEditor recipe={recipe} />;

    case "cost":
      return (
        <RecipeCostTab
          recipe={recipe}
          costBreakdown={costBreakdown}
        />
      );

    case "production":
      return (
        <RecipeProductionTab
          recipe={recipe}
          workspaceSlug={workspaceSlug}
        />
      );

    case "gallery":
      return (
        <RecipeGalleryTab
          recipe={recipe}
          workspaceSlug={workspaceSlug}
        />
      );

    case "publication":
      return (
        <RecipePublicationTab
          recipe={recipe}
          workspaceSlug={workspaceSlug}
        />
      );

    default:
      return null;
  }
}

export default RecipeTabs;