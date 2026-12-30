/*
path :           components/store/recipes/RecipeTabs.tsx
tag :            ["store", "recipe", "tabs", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Navigation par onglets de la fiche recette. Affiche
                 les 9 onglets sous forme de Links ?tab=, et rend le
                 contenu de l'onglet actif. Les contenus riches
                 (éditeurs ingrédients/composants/étapes, coût détaillé,
                 production, galerie, publication) seront implémentés
                 dans des lots ultérieurs ; en attendant, chaque
                 onglet affiche un placeholder informatif.

flow :           props actives → nav Links + section content par
                 switch sur activeTab.

ecosystem :      Recipe = [ ... identique à RecipeToolbar.tsx ... ]

relatedFiles :   [
                   "@/app/store/[workspaceSlug]/recipes/[recipeSlug]/page.tsx",
                 ]

imports :        ["next/link"]

exports :        ["RecipeTabs"]

useBy :          ["@/app/store/[workspaceSlug]/recipes/[recipeSlug]/page.tsx"]

userStories :    ["*en tant que professionnel je veux naviguer entre les onglets d'une recette"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import Link from "next/link";

import type { RecipeDetail } from "@/lib/server/store/recipes/queries";

type Tab = {
  readonly id: string;
  readonly label: string;
};

const TABS: readonly Tab[] = [
  { id: "overview", label: "Général" },
  { id: "details", label: "Détails" },
  { id: "ingredients", label: "Ingrédients" },
  { id: "components", label: "Sous-recettes" },
  { id: "steps", label: "Étapes" },
  { id: "cost", label: "Coût" },
  { id: "production", label: "Production" },
  { id: "gallery", label: "Galerie" },
  { id: "publication", label: "Publication" },
];

export type RecipeTabsProps = {
  readonly recipe: RecipeDetail;
  readonly workspaceSlug: string;
  readonly activeTab: string;
  readonly costBreakdown: {
    readonly totalCost: number;
    readonly isStale: boolean;
    readonly missingCount: number;
  } | null;
};

export function RecipeTabs({
  recipe,
  workspaceSlug,
  activeTab,
  costBreakdown,
}: RecipeTabsProps) {
  return (
    <div className="space-y-4">
      <nav
        aria-label="Onglets de la fiche recette"
        className="flex flex-wrap gap-2 border-b border-border/60 pb-2"
      >
        {TABS.map((t) => {
          const active = t.id === activeTab;
          return (
            <Link
              key={t.id}
              href={`/store/${workspaceSlug}/recipes/${recipe.recipeSlug}?tab=${t.id}`}
              aria-current={active ? "page" : undefined}
              className={`inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium transition ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>

      <section className="min-w-0">
        {activeTab === "overview" ? <OverviewTab recipe={recipe} /> : null}
        {activeTab === "details" ? (
          <Placeholder title="Détails" description="Édition des métadonnées (titre, catégorie, difficulté, servings, temps, tags)." />
        ) : null}
        {activeTab === "ingredients" ? (
          <Placeholder title="Ingrédients" description={`${recipe.ingredients.length} ligne(s) — éditeur à venir.`} />
        ) : null}
        {activeTab === "components" ? (
          <Placeholder title="Sous-recettes" description={`${recipe.components.length} composant(s) — éditeur à venir.`} />
        ) : null}
        {activeTab === "steps" ? (
          <Placeholder title="Étapes" description={`${recipe.steps.length} étape(s) — éditeur à venir.`} />
        ) : null}
        {activeTab === "cost" ? (
          <Placeholder
            title="Coût"
            description={
              costBreakdown
                ? `Total estimé : ${costBreakdown.totalCost.toFixed(2)} €${costBreakdown.isStale ? " (à recalculer)" : ""}${costBreakdown.missingCount > 0 ? ` · ${costBreakdown.missingCount} ligne(s) incomplète(s)` : ""}`
                : "Non calculé."
            }
          />
        ) : null}
        {activeTab === "production" ? (
          <Placeholder title="Production" description="Créer un lot de production sur un site." />
        ) : null}
        {activeTab === "gallery" ? (
          <Placeholder title="Galerie" description={`${recipe.galleries.length} galerie(s) — éditeur à venir.`} />
        ) : null}
        {activeTab === "publication" ? (
          <Placeholder
            title="Publication"
            description={
              recipe.status === "PUBLISHED"
                ? "Recette publiée. Les contrôles de publication sont passés."
                : "Checklist de contrôles avant publication."
            }
          />
        ) : null}
      </section>
    </div>
  );
}

function OverviewTab({ recipe }: { recipe: RecipeDetail }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card p-6">
      <h2 className="text-lg font-semibold text-foreground">Général</h2>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Difficulté</dt>
          <dd className="mt-1 text-base font-semibold text-foreground">{recipe.difficulty}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Portions</dt>
          <dd className="mt-1 text-base font-semibold text-foreground">{recipe.servings ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Rendement</dt>
          <dd className="mt-1 text-base font-semibold text-foreground">
            {recipe.yieldQuantity !== null
              ? `${recipe.yieldQuantity} ${recipe.yieldUnit ?? ""}`
              : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Préparation</dt>
          <dd className="mt-1 text-base font-semibold text-foreground">
            {recipe.prepMinutes !== null ? `${recipe.prepMinutes} min` : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Cuisson</dt>
          <dd className="mt-1 text-base font-semibold text-foreground">
            {recipe.cookMinutes !== null ? `${recipe.cookMinutes} min` : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Coût estimé</dt>
          <dd className="mt-1 text-base font-semibold text-foreground">
            {recipe.estimatedCost !== null ? `${recipe.estimatedCost.toFixed(2)} €` : "—"}
          </dd>
        </div>
      </dl>
    </div>
  );
}

function Placeholder({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card p-6">
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

export default RecipeTabs;