/*
path :           components/store/menus/MenuItemMarginPreview.tsx
tag :            ["store", "menu", "item", "margin", "preview"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           G13 — Aperçu coût + marge d'un MenuItem. Calcule
                 coût = Recipe.estimatedCost × recipeMultiplier.
                 Affiche CostStaleBadge si costStale. Affiche « coût
                 incomplet » si yieldQuantity null (jamais 0).
                 Affiche marge € et %.

                 Server-safe : pas de state, pas de directive.

flow :           (sellingPrice, recipeMultiplier, recipe) → coût →
                 marge → rendu.

ecosystem :      Menu = [ ... identique à menus/page.tsx ... ]

relatedFiles :   [
                   "@/components/store/recipes/CostStaleBadge.tsx",
                   "@/components/store/menus/MenuItemDialog.tsx",
                 ]

imports :        ["@/components/store/recipes/CostStaleBadge"]

exports :        [
                   "MenuItemMarginPreview",
                   "MenuItemMarginPreviewProps",
                 ]

useBy :          [
                   "@/components/store/menus/MenuItemDialog.tsx",
                   "@/components/store/menus/MenuItemCard.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux connaître la marge d'un article"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { CostStaleBadge } from "@/components/store/recipes/CostStaleBadge";

type RecipeCostInfo = {
  readonly estimatedCost?: number | string | null;
  readonly costStale?: boolean;
  readonly yieldQuantity?: number | string | null;
};

export type MenuItemMarginPreviewProps = {
  readonly sellingPrice: number | string | null;
  readonly recipeMultiplier: number | string | null;
  readonly recipe?: RecipeCostInfo | null;
};

function toNum(v: unknown): number | null {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export function MenuItemMarginPreview({
  sellingPrice,
  recipeMultiplier,
  recipe,
}: MenuItemMarginPreviewProps) {
  const price = toNum(sellingPrice);
  const mult = toNum(recipeMultiplier) ?? 1;
  const estCost = toNum(recipe?.estimatedCost);
  const hasYield =
    recipe?.yieldQuantity != null && toNum(recipe.yieldQuantity) != null;
  const stale = Boolean(recipe?.costStale);

  let status: "no_recipe" | "incomplete" | "stale_no_cost" | "ok";
  if (!recipe) status = "no_recipe";
  else if (!hasYield) status = "incomplete";
  else if (estCost == null) status = "stale_no_cost";
  else status = "ok";

  const cost = status === "ok" && estCost != null ? estCost * mult : null;
  const marginAmount = cost != null && price != null ? price - cost : null;
  const marginPct =
    marginAmount != null && price != null && price > 0
      ? (marginAmount / price) * 100
      : null;

  return (
    <div className="space-y-2 rounded-xl border border-border/60 bg-card p-4 text-sm">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium text-foreground">Coût &amp; marge</span>
        <CostStaleBadge stale={stale} />
      </header>

      {status === "no_recipe" ? (
        <p className="text-muted-foreground">
          Aucune recette liée : impossible de calculer le coût.
        </p>
      ) : null}

      {status === "incomplete" ? (
        <p className="text-amber-700">
          Coût incomplet : le rendement de la recette n&apos;est pas défini
          (yieldQuantity manquant).
        </p>
      ) : null}

      {status === "stale_no_cost" ? (
        <p className="text-muted-foreground">
          Coût non calculé. Utilisez « Recalculer » depuis la fiche recette.
        </p>
      ) : null}

      {status === "ok" && cost != null ? (
        <dl className="grid grid-cols-2 gap-2">
          <div>
            <dt className="text-xs text-muted-foreground">Coût</dt>
            <dd className="tabular-nums font-medium text-foreground">
              {cost.toFixed(2)} €
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Marge</dt>
            <dd className="tabular-nums font-medium text-foreground">
              {marginAmount != null ? `${marginAmount.toFixed(2)} €` : "—"}
              {marginPct != null ? (
                <span className="ml-1 text-xs text-muted-foreground">
                  ({marginPct.toFixed(1)} %)
                </span>
              ) : null}
            </dd>
          </div>
        </dl>
      ) : null}
    </div>
  );
}

export default MenuItemMarginPreview;
/*MenuItemMarginPreview.tsx — ✅ fonctionnel
Correct
Calcul cost = estimatedCost × recipeMultiplier. ✅

4 états : no_recipe, incomplete (yieldQuantity null), stale_no_cost (estimatedCost null), ok. ✅

CostStaleBadge si costStale. ✅

Marge € + % (si price > 0). ✅

toNum défensif (gère null, "", NaN). ✅

Server-safe (pas de directive, pas de state). ✅

Mobile first (grid-cols-2). ✅

Manques
#	Manque	Impact
1	Pas de gestion du cas price == null — si sellingPrice est null, marginAmount est null, marginPct est null → la marge affiche "—" (OK), mais le coût est affiché quand même. OK.	—
2	recipe prop peut avoir estimatedCost: 0 — toNum(0) retourne 0 (pas null), donc estCost == null est false, status = "ok", cost = 0 * mult = 0. OK.	—
3	Pas d'affichage du yieldUnit dans le message incomplete — le message dit "yieldQuantity manquant" mais pas l'unité. Mineur.	—
Verdict : MenuItemMarginPreview est fonctionnel. Rien à corriger. */
