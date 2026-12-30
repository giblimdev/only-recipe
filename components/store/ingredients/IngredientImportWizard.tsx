/*
path :           components/store/ingredients/IngredientImportWizard.tsx
tag :            ["store", "ingredient", "import", "csv", "wizard", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Assistant d'import CSV pour les ingrédients.
                 3 états : sélection → prévisualisation → résultat.
                 Parse le CSV côté client (split virgule, header attendu :
                 name,unit,price,description). Envoie à importIngredients
                 et affiche created/failed. Client Component justifié
                 par FileReader + appels actions.

flow :           file input → parse CSV → rows[] → importIngredients → 
                 display { created, failed[] } → refresh.

ecosystem :      Ingredient = [
                   "@/app/store/[workspaceSlug]/ingredient-categories/page.tsx",
                   "@/app/store/[workspaceSlug]/ingredients/[ingredientSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/ingredients/page.tsx",
                   "@/app/store/actions/ingredient-actions.ts",
                   "@/components/store/ingredients/AllergenBadges.tsx",
                   "@/components/store/ingredients/CostCell.tsx",
                   "@/components/store/ingredients/IngredientAllergenPicker.tsx",
                   "@/components/store/ingredients/IngredientAllergensTab.tsx",
                   "@/components/store/ingredients/IngredientCategoriesTab.tsx",
                   "@/components/store/ingredients/IngredientCategoryPicker.tsx",
                   "@/components/store/ingredients/IngredientConversionEditor.tsx",
                   "@/components/store/ingredients/IngredientConversionsTab.tsx",
                   "@/components/store/ingredients/IngredientDialog.tsx",
                   "@/components/store/ingredients/IngredientFilters.tsx",
                   "@/components/store/ingredients/IngredientHeader.tsx",
                   "@/components/store/ingredients/IngredientImportWizard.tsx",
                   "@/components/store/ingredients/IngredientOverviewTab.tsx",
                   "@/components/store/ingredients/IngredientPurchaseTab.tsx",
                   "@/components/store/ingredients/IngredientRecipeUsageTab.tsx",
                   "@/components/store/ingredients/IngredientSourceRecipeTab.tsx",
                   "@/components/store/ingredients/IngredientStockTab.tsx",
                   "@/components/store/ingredients/IngredientTable.tsx",
                   "@/components/store/ingredients/IngredientToolbar.tsx",
                   "@/components/store/ingredients/PurchasePricingFields.tsx",
                   "@/components/store/ingredients/UnitBadge.tsx",
                   "@/components/store/recipes/RecipeProductionLink.tsx",
                   "@/lib/server/store/ingredients/queries.ts",
                   "@/lib/validations/store/ingredient.ts",
                 ]

relatedFiles :   [
                   "@/app/store/actions/ingredient-actions.ts",
                   "@/components/store/ingredients/IngredientToolbar.tsx",
                 ]
imports :        [
                   "react", "next/navigation", "sonner", "lucide-react",
                   "@/app/store/actions/ingredient-actions.ts",
                   "@/components/ui/button.tsx", "@/components/ui/dialog.tsx",
                   "@/components/ui/field.ts",
                 ]
exports :        ["IngredientImportWizard", "IngredientImportWizardProps"]
useBy :          ["@/components/store/ingredients/IngredientToolbar.tsx"]

userStories :    ["*en tant que professionnel je veux importer mes ingrédients depuis un fichier CSV"]
status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Upload, FileText, CheckCircle2, AlertCircle } from "lucide-react";

import { importIngredients } from "@/app/store/actions/ingredient-actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { errorTextClass } from "@/components/ui/form-field-styles";

type ParsedRow = {
  readonly name: string;
  readonly defaultUnit: string;
  readonly unitPrice?: number;
  readonly description?: string;
};

type ImportResult = {
  readonly created: number;
  readonly failed: readonly { readonly row: number; readonly error: string }[];
};

export type IngredientImportWizardProps = {
  readonly workspaceId: string;
  readonly workspaceSlug: string;
  readonly variant?: "default" | "menu";
};

function parseCsv(text: string): ParsedRow[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  // Ignore l'en-tête (première ligne). Colonnes attendues : name, unit, price, description
  const dataLines = lines.slice(1);
  const rows: ParsedRow[] = [];

  for (const line of dataLines) {
    const parts = line.split(",").map((s) => s.trim().replace(/^"|"$/g, ""));
    const name = parts[0];
    if (!name) continue;
    const defaultUnit = parts[1] || "G";
    const priceStr = parts[2];
    const price = priceStr ? Number(priceStr) : undefined;
    rows.push({
      name,
      defaultUnit,
      unitPrice:
        price !== undefined && Number.isFinite(price) ? price : undefined,
      description: parts[3] || undefined,
    });
  }

  return rows;
}

export function IngredientImportWizard({
  workspaceId,
  workspaceSlug: _workspaceSlug,
  variant = "default",
}: IngredientImportWizardProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [fileName, setFileName] = useState<string>("");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setRows([]);
    setFileName("");
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    setResult(null);
    const file = event.target.files?.[0];
    if (!file) {
      setRows([]);
      setFileName("");
      return;
    }
    setFileName(file.name);
    file
      .text()
      .then((text) => {
        const parsed = parseCsv(text);
        if (parsed.length === 0) {
          setError(
            "Le fichier est vide ou ne contient qu'un en-tête. Format attendu : name,unit,price,description",
          );
          setRows([]);
        } else {
          setRows(parsed);
        }
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : "Erreur de lecture");
      });
  }

  async function handleImport() {
    if (rows.length === 0) return;
    setPending(true);
    setError(null);
    try {
      const res = await importIngredients({
        workspaceId,
        rows: rows.map((r) => ({
          name: r.name,
          defaultUnit: r.defaultUnit,
          unitPrice: r.unitPrice,
          description: r.description,
        })),
      });
      if (res.ok && res.data) {
        setResult(res.data);
        toast.success(
          `Import terminé : ${res.data.created} créé${res.data.created > 1 ? "s" : ""}, ${res.data.failed.length} échoué${res.data.failed.length > 1 ? "s" : ""}`,
        );
        router.refresh();
      } else if (!res.ok) {
        setError(res.error);
      }
    } finally {
      setPending(false);
    }
  }

  const trigger =
    variant === "menu" ? (
      <button
        type="button"
        className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-sm hover:bg-accent"
      >
        <Upload className="size-4" aria-hidden="true" />
        Importer CSV
      </button>
    ) : (
      <Button type="button" variant="outline" size="sm">
        <Upload className="size-4" aria-hidden="true" />
        Importer CSV
      </Button>
    );

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger render={trigger} />
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Importer des ingrédients (CSV)</DialogTitle>
          <DialogDescription>
            Format attendu : une ligne d&apos;en-tête puis des lignes{" "}
            <span className="font-mono text-xs">
              name,unit,price,description
            </span>
            . Unités : G, KG, MG, ML, CL, L, PIECE, CUILLERE_A_CAFE,
            CUILLERE_A_SOUPE, PINCEE, PORTION, BOTTLE, PACK.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {!result ? (
            <>
              <div className="flex items-center gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileChange}
                  disabled={pending}
                  className="block w-full text-sm text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-primary file:px-3 file:py-2 file:text-sm file:font-medium file:text-primary-foreground hover:file:bg-primary/90"
                />
              </div>

              {error ? (
                <p className={errorTextClass} role="alert">
                  {error}
                </p>
              ) : null}

              {rows.length > 0 ? (
                <div className="rounded-xl border border-border/60 bg-card">
                  <div className="flex items-center justify-between border-b border-border/60 px-4 py-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <FileText className="size-3.5" aria-hidden="true" />
                      {fileName}
                    </span>
                    <span>
                      {rows.length} ligne{rows.length > 1 ? "s" : ""} à importer
                    </span>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    <table className="w-full text-xs">
                      <thead className="border-b border-border/60 bg-muted/40 text-left uppercase tracking-wide text-muted-foreground">
                        <tr>
                          <th className="px-3 py-2">Nom</th>
                          <th className="px-3 py-2">Unité</th>
                          <th className="px-3 py-2 text-right">Prix</th>
                          <th className="px-3 py-2">Description</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/40">
                        {rows.slice(0, 20).map((r, i) => (
                          <tr key={i}>
                            <td className="px-3 py-1.5 font-medium text-foreground">
                              {r.name}
                            </td>
                            <td className="px-3 py-1.5 text-muted-foreground">
                              {r.defaultUnit}
                            </td>
                            <td className="px-3 py-1.5 text-right tabular-nums text-muted-foreground">
                              {r.unitPrice !== undefined
                                ? `${r.unitPrice.toFixed(4)} €`
                                : "—"}
                            </td>
                            <td className="px-3 py-1.5 text-muted-foreground">
                              {r.description ?? "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {rows.length > 20 ? (
                      <p className="px-3 py-2 text-xs text-muted-foreground">
                        + {rows.length - 20} autre
                        {rows.length - 20 > 1 ? "s" : ""}…
                      </p>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
                <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
                <span>
                  <strong>{result.created}</strong> ingrédient
                  {result.created > 1 ? "s" : ""} créé
                  {result.created > 1 ? "s" : ""}.
                </span>
              </div>

              {result.failed.length > 0 ? (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
                  <p className="inline-flex items-center gap-1.5 font-medium">
                    <AlertCircle className="size-4" aria-hidden="true" />
                    {result.failed.length} ligne
                    {result.failed.length > 1 ? "s" : ""} en échec
                  </p>
                  <ul className="mt-2 space-y-1 text-xs">
                    {result.failed.map((f, i) => (
                      <li key={i}>
                        Ligne {f.row} : {f.error}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          )}
        </div>

        <DialogFooter>
          {result ? (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  reset();
                }}
              >
                Nouvel import
              </Button>
              <Button type="button" onClick={() => setOpen(false)}>
                Fermer
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={pending}
              >
                Annuler
              </Button>
              <Button
                type="button"
                onClick={handleImport}
                disabled={pending || rows.length === 0}
              >
                {pending
                  ? "Import en cours…"
                  : `Importer ${rows.length} ligne${rows.length > 1 ? "s" : ""}`}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default IngredientImportWizard;
