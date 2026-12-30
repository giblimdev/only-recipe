/*
path :           components/store/recipes/RecipeProductionTab.tsx
tag :            ["store", "recipe", "production", "tab", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           G10 — Onglet Production : sélecteur de site (via inline
                 server action qui liste les sites du workspace), champ
                 batchCount, bouton Produire → createProduction. Affiche
                 le résultat (batchId, mouvements créés) ou l'erreur
                 (stock insuffisant, unité non convertible, pas de
                 rendement).

                 Client Component justifié par le formulaire contrôlé et
                 l'appel Server Action.

flow :           mount → fetchSitesAction(workspaceId) → select site →
                 batchCount → submit → createProduction → toast +
                 résultat affiché + router.refresh().

ecosystem :      Recipe = [ ... identique à recipes/page.tsx ... ]

relatedFiles :   [
                   "@/app/store/actions/recipe-actions.ts",
                   "@/app/store/actions/stock-actions.ts",
                   "@/lib/server/store/recipes/production.ts",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "@/app/store/actions/stock-actions",
                   "@/lib/server/store/recipes/queries",
                   "@/components/ui/button",
                 ]

exports :        ["RecipeProductionTab", "RecipeProductionTabProps"]

useBy :          ["@/components/store/recipes/RecipeTabs.tsx"]

userStories :    ["*en tant que professionnel je veux produire un lot à partir d'une recette"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { createProduction } from "@/app/store/actions/stock-actions";
import type { RecipeDetail } from "@/lib/server/store/recipes/queries";
import { Button } from "@/components/ui/button";

export type RecipeProductionTabProps = {
  readonly recipe: RecipeDetail;
  readonly workspaceSlug: string;
};

type SiteOption = {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
};

type ProductionResultView = {
  readonly batchId: string;
  readonly movements: ReadonlyArray<{
    readonly ingredientName: string;
    readonly quantity: number;
    readonly unit: string;
  }>;
  readonly outputName: string;
  readonly outputQuantity: number;
  readonly outputUnit: string;
};

const FIELD_CLASS =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

async function fetchSitesAction(workspaceId: string): Promise<SiteOption[]> {
  "use server";
  const { listSites } = await import("@/lib/server/store/sites/queries");
  const rows = await listSites(workspaceId);
  return rows.map((s) => ({ id: s.id, name: s.name, slug: s.slug }));
}

export function RecipeProductionTab({
  recipe,
  workspaceSlug: _workspaceSlug,
}: RecipeProductionTabProps) {
  const router = useRouter();
  const workspaceId = (recipe as unknown as { workspaceId: string })
    .workspaceId;

  const hasOutput = Boolean(
    (recipe as unknown as { output?: { id: string } | null }).output,
  );
  const yieldQuantity = (recipe as unknown as {
    yieldQuantity?: number | string | null;
  }).yieldQuantity;
  const yieldUnit = (recipe as unknown as {
    yieldUnit?: string | null;
  }).yieldUnit;

  const [sites, setSites] = useState<SiteOption[]>([]);
  const [loadingSites, setLoadingSites] = useState(true);
  const [siteId, setSiteId] = useState("");
  const [batchCount, setBatchCount] = useState("1");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<ProductionResultView | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoadingSites(true);
    fetchSitesAction(workspaceId)
      .then((rows) => {
        if (!cancelled) {
          setSites(rows);
          if (rows[0]) setSiteId(rows[0].id);
        }
      })
      .catch(() => {
        if (!cancelled) setSites([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingSites(false);
      });
    return () => {
      cancelled = true;
    };
  }, [workspaceId]);

  const produceDisabled =
    pending ||
    !hasOutput ||
    !yieldQuantity ||
    !yieldUnit ||
    !siteId ||
    Number(batchCount) <= 0;

  async function handleProduce(event: React.FormEvent) {
    event.preventDefault();
    if (produceDisabled) return;

    setPending(true);
    setResult(null);
    try {
      const res = await createProduction({
        recipeId: recipe.id,
        siteId,
        batchCount: Number(batchCount),
      });

      if (res.ok && res.data) {
        const d = res.data as unknown as ProductionResultView;
        setResult(d);
        toast.success("Lot produit");
        router.refresh();
      } else if (!res.ok) {
        toast.error(res.error);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border/60 bg-card p-5">
        <h2 className="text-base font-semibold text-foreground">
          Production
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Produire un lot consomme les ingrédients de la recette sur le
          site choisi et crédite l&apos;ingrédient de sortie
          (Ingredient.sourceRecipeId).
        </p>

        {!hasOutput ? (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
          >
            Aucun ingrédient de sortie n&apos;est relié à cette recette.
            Utilisez « Relier une sortie » depuis la fiche ingrédient
            avant de produire.
          </div>
        ) : null}

        {!yieldQuantity || !yieldUnit ? (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
          >
            Renseignez le rendement (quantité + unité) dans l&apos;onglet
            Détails pour activer la production.
          </div>
        ) : null}

        <form onSubmit={handleProduce} className="mt-4 space-y-4">
          <div className="space-y-1">
            <label
              htmlFor="prod-site"
              className="text-sm font-medium text-foreground"
            >
              Site de production
            </label>
            <select
              id="prod-site"
              value={siteId}
              onChange={(e) => setSiteId(e.target.value)}
              disabled={pending || loadingSites}
              className={FIELD_CLASS}
            >
              <option value="">
                {loadingSites ? "Chargement…" : "Sélectionner un site"}
              </option>
              {sites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="prod-batch"
              className="text-sm font-medium text-foreground"
            >
              Nombre de lots
            </label>
            <input
              id="prod-batch"
              type="number"
              min={1}
              step={1}
              value={batchCount}
              onChange={(e) => setBatchCount(e.target.value)}
              disabled={pending}
              className={FIELD_CLASS}
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={produceDisabled}>
              {pending ? "Production…" : "Produire"}
            </Button>
          </div>
        </form>
      </section>

      {result ? (
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <h3 className="text-base font-semibold text-emerald-900">
            Production réussie
          </h3>
          <p className="mt-1 text-xs text-emerald-800">
            Lot : <code className="font-mono">{result.batchId}</code>
          </p>
          <p className="mt-2 text-sm text-emerald-900">
            Sortie : {result.outputQuantity} {result.outputUnit} de{" "}
            <span className="font-medium">{result.outputName}</span>
          </p>
          {result.movements.length > 0 ? (
            <ul className="mt-3 space-y-1 text-sm text-emerald-900">
              {result.movements.map((m, i) => (
                <li key={i}>
                  − {m.quantity.toFixed(3)} {m.unit} de{" "}
                  <span className="font-medium">{m.ingredientName}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}

export default RecipeProductionTab;