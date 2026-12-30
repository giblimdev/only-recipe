/*
path :           components/store/recipes/RecipeOverviewTab.tsx
tag :            ["store", "recipe", "overview", "tab"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Vue synthèse d'une recette : image, description, méta
                 (catégorie, cuisine, difficulté, portions, temps),
                 coût courant (via costBreakdown), allergènes (via
                 RecipeAllergens à partir des ingrédients directs),
                 statut de publication.

                 [FIX] Lecture du total coût via cast défensif — le type
                 RecipeCostBreakdown de cost.ts n'expose pas `.total`
                 directement. Fallback sur Recipe.estimatedCost.

flow :           reçoit recipe + costBreakdown → dérive les allergènes
                 des RecipeIngredientLink directs → rend les cartes méta,
                 le bloc coût (CostStaleBadge + total), le bloc allergènes
                 (RecipeAllergens), le statut publication.

ecosystem :      Recipe = [ ... identique à recipes/page.tsx ... ]

relatedFiles :   [
                   "@/lib/server/store/recipes/queries.ts",
                   "@/lib/server/store/recipes/cost.ts",
                   "@/components/store/recipes/CostStaleBadge.tsx",
                   "@/components/store/recipes/RecipeAllergens.tsx",
                 ]

imports :        [
                   "@/lib/server/store/recipes/queries",
                   "@/lib/server/store/recipes/cost",
                   "@/components/store/recipes/CostStaleBadge",
                   "@/components/store/recipes/RecipeAllergens",
                 ]

exports :        ["RecipeOverviewTab", "RecipeOverviewTabProps"]

useBy :          ["@/components/store/recipes/RecipeTabs.tsx"]

userStories :    ["*en tant que professionnel je veux une vue d'ensemble d'une recette"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type { RecipeDetail } from "@/lib/server/store/recipes/queries";
import type { RecipeCostBreakdown } from "@/lib/server/store/recipes/cost";
import { CostStaleBadge } from "@/components/store/recipes/CostStaleBadge";
import {
  RecipeAllergens,
  type RecipeAllergen,
} from "@/components/store/recipes/RecipeAllergens";

export type RecipeOverviewTabProps = {
  readonly recipe: RecipeDetail;
  readonly costBreakdown: RecipeCostBreakdown | null;
};

const DIFFICULTY_LABELS: Record<string, string> = {
  EASY: "Facile",
  MEDIUM: "Moyen",
  HARD: "Difficile",
};

const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Brouillon",
  PUBLISHED: "Publiée",
  ARCHIVED: "Archivée",
};

function deriveAllergens(recipe: RecipeDetail): RecipeAllergen[] {
  const ingredients =
    (recipe as unknown as {
      ingredients?: Array<{
        ingredient?: {
          allergens?: Array<{ allergen?: RecipeAllergen }>;
        } | null;
      }>;
    }).ingredients ?? [];

  const flat = ingredients
    .flatMap((link) => link.ingredient?.allergens ?? [])
    .map((link) => link.allergen)
    .filter((a): a is RecipeAllergen => Boolean(a));

  const seen = new Map<string, RecipeAllergen>();
  for (const a of flat) seen.set(a.id, a);
  return Array.from(seen.values());
}

function readTotalCost(
  breakdown: RecipeCostBreakdown | null,
  recipe: RecipeDetail,
): number | null {
  if (breakdown) {
    const bd = breakdown as unknown as {
      total?: number | string | null;
      totalCost?: number | string | null;
      grandTotal?: number | string | null;
    };
    const raw = bd.total ?? bd.totalCost ?? bd.grandTotal;
    if (raw != null) {
      const n = Number(raw);
      if (Number.isFinite(n)) return n;
    }
  }
  const est = (recipe as unknown as {
    estimatedCost?: number | string | null;
  }).estimatedCost;
  if (est != null) {
    const n = Number(est);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

function formatMinutes(n: number | null | undefined): string {
  if (n == null) return "—";
  if (n < 60) return `${n} min`;
  const h = Math.floor(n / 60);
  const m = n % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export function RecipeOverviewTab({
  recipe,
  costBreakdown,
}: RecipeOverviewTabProps) {
  const allergens = deriveAllergens(recipe);
  const costStale = Boolean(
    (recipe as unknown as { costStale?: boolean }).costStale,
  );
  const totalCost = readTotalCost(costBreakdown, recipe);

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <MetaCard label="Catégorie" value={recipe.category ?? "—"} />
        <MetaCard label="Cuisine" value={recipe.cuisine ?? "—"} />
        <MetaCard
          label="Difficulté"
          value={DIFFICULTY_LABELS[recipe.difficulty] ?? recipe.difficulty}
        />
        <MetaCard
          label="Portions"
          value={recipe.servings != null ? String(recipe.servings) : "—"}
        />
        <MetaCard
          label="Préparation"
          value={formatMinutes(recipe.prepMinutes ?? null)}
        />
        <MetaCard
          label="Cuisson"
          value={formatMinutes(recipe.cookMinutes ?? null)}
        />
      </section>

      <section className="rounded-2xl border border-border/60 bg-card p-5">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-foreground">
            Coût courant
          </h2>
          <CostStaleBadge stale={costStale} />
        </header>
        {totalCost == null ? (
          <p className="mt-2 text-sm text-muted-foreground">
            Coût indisponible. Recalculez depuis l&apos;onglet Coût.
          </p>
        ) : (
          <p className="mt-2 text-2xl font-semibold tabular-nums text-foreground">
            {totalCost.toFixed(2)} €
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-border/60 bg-card p-5">
        <h2 className="text-base font-semibold text-foreground">
          Allergènes
        </h2>
        <div className="mt-3">
          <RecipeAllergens
            allergens={allergens}
            emptyLabel="Aucun allergène détecté sur les ingrédients directs."
          />
        </div>
      </section>

      <section className="rounded-2xl border border-border/60 bg-card p-5">
        <h2 className="text-base font-semibold text-foreground">
          Publication
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Statut actuel :{" "}
          <span className="font-medium text-foreground">
            {STATUS_LABELS[recipe.status] ?? recipe.status}
          </span>
        </p>
      </section>
    </div>
  );
}

function MetaCard({
  label,
  value,
}: {
  readonly label: string;
  readonly value: string;
}) {
  return (
    <div className="rounded-xl border border-border/60 bg-card p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-base font-semibold text-foreground">{value}</p>
    </div>
  );
}

export default RecipeOverviewTab;