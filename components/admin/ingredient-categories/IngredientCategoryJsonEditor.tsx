/*
path :           components/admin/ingredient-categories/IngredientCategoryJsonEditor.tsx
tag :            ["admin", "ingredient", "category", "json", "editor", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Éditeur JSON pour importer/mettre à jour en bloc les
                 catégories d'ingrédients. Colle un tableau d'objets.
                 id existant → update, sinon → create. Globales uniquement
                 (pas de workspaceId). Aucune suppression.

flow :           textarea → parse local → importIngredientCategories →
                 rapport created/updated/failed.

ecosystem :      Admin = [
                   "@/app/admin/ingredient-categories/page.tsx",
                   "@/app/admin/ingredient-categories/new/page.tsx",
                   "@/app/admin/ingredient-categories/[categoryId]/page.tsx",
                 ]

relatedFiles :   [
                   "@/app/store/actions/ingredient-category-actions.ts",
                 ]

imports :        [
                   "react", "next/navigation", "sonner", "lucide-react",
                   "@/app/store/actions/ingredient-category-actions.ts",
                   "@/components/ui/button.tsx",
                   "@/components/ui/form-field-styles.ts",
                 ]

exports :        [
                   "IngredientCategoryJsonEditor",
                   "IngredientCategoryJsonEditorProps",
                 ]

useBy :          ["@/app/admin/ingredient-categories/page.tsx"]

userStories :    ["*en tant que superadmin je veux gérer les catégories d'ingrédients"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Upload } from "lucide-react";

import { importIngredientCategories } from "@/app/store/actions/ingredient-category-actions";
import { Button } from "@/components/ui/button";
import {
  textareaClass,
  errorTextClass,
} from "@/components/ui/form-field-styles";

export type IngredientCategoryJsonEditorProps = {
  readonly defaultJson?: string;
};

export function IngredientCategoryJsonEditor({
  defaultJson = "[]",
}: IngredientCategoryJsonEditorProps) {
  const router = useRouter();
  const [json, setJson] = useState(defaultJson);
  const [pending, setPending] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  async function handleImport() {
    setParseError(null);

    let parsed: unknown;
    try {
      parsed = JSON.parse(json);
    } catch (e) {
      setParseError(
        e instanceof Error ? `JSON invalide : ${e.message}` : "JSON invalide",
      );
      return;
    }

    if (!Array.isArray(parsed)) {
      setParseError(
        "Le JSON doit être un tableau d'objets : [ { ... }, { ... } ]",
      );
      return;
    }

    setPending(true);
    try {
      const result = await importIngredientCategories({ items: parsed });
      if (result.ok && result.data) {
        const { created, updated, failed } = result.data;
        toast.success(
          `Import terminé : ${created} créée${created > 1 ? "s" : ""}, ${updated} mise${updated > 1 ? "s" : ""} à jour${failed.length > 0 ? `, ${failed.length} échec${failed.length > 1 ? "s" : ""}` : ""}`,
        );
        if (failed.length > 0) {
          setParseError(
            failed.map((f) => `Item ${f.index + 1} : ${f.error}`).join("\n"),
          );
        }
        router.refresh();
      } else if (!result.ok) {
        setParseError(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="space-y-3">
      <header>
        <h2 className="text-sm font-semibold text-[#20242D]">
          Import / mise à jour en bloc (JSON)
        </h2>
        <p className="mt-1 text-xs text-[#9299A5]">
          Collez un tableau d&apos;objets. Les catégories avec un{" "}
          <span className="font-mono">id</span> existant sont mises à jour, les
          autres sont créées. Aucune catégorie n&apos;est supprimée. Catégories
          globales uniquement.
        </p>
      </header>

      <textarea
        value={json}
        onChange={(e) => setJson(e.target.value)}
        rows={12}
        disabled={pending}
        spellCheck={false}
        className={`${textareaClass} font-mono text-xs`}
        aria-label="JSON des catégories"
      />

      {parseError ? (
        <p
          className={errorTextClass}
          role="alert"
          style={{ whiteSpace: "pre-wrap" }}
        >
          {parseError}
        </p>
      ) : null}

      <div className="flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setJson("[]")}
          disabled={pending}
        >
          Réinitialiser
        </Button>
        <Button type="button" onClick={handleImport} disabled={pending}>
          <Upload className="size-4" aria-hidden="true" />
          {pending ? "Import…" : "Importer"}
        </Button>
      </div>
    </section>
  );
}

export default IngredientCategoryJsonEditor;
