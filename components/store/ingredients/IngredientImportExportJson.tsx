/*
path :           components/store/ingredients/IngredientImportExportJson.tsx
tag :            ["store", "ingredient", "import", "json", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Dialog d'import JSON d'ingrédients. Sélection fichier →
                 parse JSON → prévisualisation → importIngredientsJson →
                 résultat (created/failed). Client Component justifié par
                 FileReader + appels server actions.

flow :           file input → JSON.parse → validation locale →
                 importIngredientsJson → display created/failed.

ecosystem :      Ingredient = [ ... identique à IngredientTable.tsx ... ]

relatedFiles :   [
                   "@/app/store/actions/ingredient-actions.ts",
                   "@/components/store/ingredients/IngredientToolbar.tsx",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "lucide-react",
                   "@/app/store/actions/ingredient-actions",
                 ]

exports :        [
                   "IngredientImportExportJson",
                   "IngredientImportExportJsonProps",
                 ]

useBy :          ["@/components/store/ingredients/IngredientToolbar.tsx"]

userStories :    ["*en tant que professionnel je veux importer mes ingrédients depuis un fichier JSON"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Upload, FileJson, CheckCircle2, AlertCircle } from "lucide-react";

import { importIngredientsJson } from "@/app/store/actions/ingredient-actions";

type ParsedIngredient = {
  readonly name: string;
  readonly defaultUnit: string;
  readonly unitPrice?: number;
  readonly description?: string;
  readonly purchaseUnit?: string | null;
  readonly purchaseQuantity?: number | null;
  readonly purchasePrice?: number | null;
  readonly isActive?: boolean;
};

type ImportResult = {
  readonly created: number;
  readonly failed: readonly { readonly row: number; readonly error: string }[];
};

export type IngredientImportExportJsonProps = {
  readonly workspaceId: string;
  readonly workspaceSlug: string;
  readonly variant?: "default" | "menu";
};

function parseJson(text: string): {
  ingredients: ParsedIngredient[];
  error?: string;
} {
  try {
    const data = JSON.parse(text) as { ingredients?: unknown };
    if (!Array.isArray(data.ingredients)) {
      return {
        ingredients: [],
        error: "Le JSON doit contenir un tableau 'ingredients'",
      };
    }
    const ingredients: ParsedIngredient[] = [];
    for (const item of data.ingredients) {
      if (typeof item !== "object" || item === null) continue;
      const obj = item as Record<string, unknown>;
      if (typeof obj.name !== "string" || obj.name.trim().length === 0) continue;
      if (typeof obj.defaultUnit !== "string") continue;
      ingredients.push({
        name: obj.name,
        defaultUnit: obj.defaultUnit,
        unitPrice: typeof obj.unitPrice === "number" ? obj.unitPrice : undefined,
        description:
          typeof obj.description === "string" ? obj.description : undefined,
        purchaseUnit:
          typeof obj.purchaseUnit === "string" ? obj.purchaseUnit : null,
        purchaseQuantity:
          typeof obj.purchaseQuantity === "number"
            ? obj.purchaseQuantity
            : null,
        purchasePrice:
          typeof obj.purchasePrice === "number" ? obj.purchasePrice : null,
        isActive: typeof obj.isActive === "boolean" ? obj.isActive : true,
      });
    }
    return { ingredients };
  } catch (e) {
    return {
      ingredients: [],
      error: e instanceof Error ? e.message : "JSON invalide",
    };
  }
}

export function IngredientImportExportJson({
  workspaceId,
  workspaceSlug: _workspaceSlug,
  variant = "default",
}: IngredientImportExportJsonProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<ParsedIngredient[]>([]);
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
        const { ingredients, error: parseError } = parseJson(text);
        if (parseError) {
          setError(parseError);
          setRows([]);
          return;
        }
        if (ingredients.length === 0) {
          setError("Aucun ingrédient valide trouvé dans le fichier.");
          setRows([]);
          return;
        }
        setRows(ingredients);
      })
      .catch(() => setError("Impossible de lire le fichier."));
  }

  async function handleImport() {
    if (rows.length === 0) return;
    setPending(true);
    setError(null);
    try {
      const res = await importIngredientsJson({
        workspaceId,
        ingredients: rows.map((r) => ({
          name: r.name,
          defaultUnit: r.defaultUnit,
          unitPrice: r.unitPrice,
          description: r.description,
          purchaseUnit: r.purchaseUnit ?? undefined,
          purchaseQuantity: r.purchaseQuantity ?? undefined,
          purchasePrice: r.purchasePrice ?? undefined,
          isActive: r.isActive,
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
        Importer JSON
      </button>
    ) : (
      <button
        type="button"
        className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-[#E8EAF0] bg-white px-4 text-sm font-semibold text-[#454B56] transition hover:border-[#FFD1C5] hover:bg-[#FFF0EC] hover:text-[#FF5A36] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36]"
      >
        <Upload className="size-4" aria-hidden="true" />
        Importer JSON
      </button>
    );

  return (
    <>
      <span onClick={() => setOpen(true)}>{trigger}</span>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="import-json-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#EAECF0] bg-white p-6 shadow-xl">
            <h2
              id="import-json-title"
              className="text-lg font-extrabold text-[#20242D]"
            >
              Importer des ingrédients (JSON)
            </h2>
            <p className="mt-1 text-sm text-[#747B87]">
              Sélectionnez un fichier JSON exporté depuis MiaMiamListo.
            </p>

            <div className="mt-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                disabled={pending}
                className="block w-full cursor-pointer rounded-xl border border-[#E8EAF0] bg-[#F8F9FB] p-3 text-sm text-[#454B56] file:mr-3 file:rounded-lg file:border-0 file:bg-[#FF5A36] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white hover:file:bg-[#E94F2D]"
              />
            </div>

            {fileName ? (
              <div className="mt-3 flex items-center gap-2 text-xs text-[#747B87]">
                <FileJson className="size-4" aria-hidden="true" />
                {fileName} · {rows.length} ingrédient
                {rows.length > 1 ? "s" : ""}
              </div>
            ) : null}

            {error ? (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-700"
              >
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                {error}
              </div>
            ) : null}

            {result ? (
              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  {result.created} ingrédient{result.created > 1 ? "s" : ""} créé
                  {result.created > 1 ? "s" : ""}
                </div>
                {result.failed.length > 0 ? (
                  <ul className="max-h-32 space-y-1 overflow-y-auto rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
                    {result.failed.map((f) => (
                      <li key={f.row}>
                        Ligne {f.row} : {f.error}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  reset();
                  setOpen(false);
                }}
                disabled={pending}
                className="inline-flex h-10 items-center rounded-xl border border-[#E8EAF0] bg-white px-4 text-sm font-semibold text-[#454B56] transition hover:bg-[#F8F9FB]"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleImport}
                disabled={pending || rows.length === 0}
                className="inline-flex h-10 items-center rounded-xl bg-[#FF5A36] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#E94F2D] disabled:opacity-50"
              >
                {pending ? "Import…" : `Importer ${rows.length}`}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

export default IngredientImportExportJson;