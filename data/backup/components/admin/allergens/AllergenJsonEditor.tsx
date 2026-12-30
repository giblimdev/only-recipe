/*
path :           components/admin/allergens/AllergenJsonEditor.tsx
tag :            ["admin", "allergen", "json", "editor", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Éditeur JSON pour importer/mettre à jour en bloc les
                 allergènes. Bouton Copier. id existant → update,
                 sinon → create. Aucune suppression.

flow :           textarea → Copier (clipboard) ou Importer → rapport.

ecosystem :      Admin = [
                   "@/app/admin/allergens/page.tsx",
                   "@/app/admin/allergens/new/page.tsx",
                   "@/app/admin/allergens/[allergenId]/page.tsx",
                 ]

relatedFiles :   ["@/app/store/actions/allergen-actions.ts"]

imports :        [
                   "react", "next/navigation", "sonner", "lucide-react",
                   "@/app/store/actions/allergen-actions.ts",
                   "@/components/ui/button.tsx",
                   "@/components/ui/form-field-styles.ts",
                 ]

exports :        ["AllergenJsonEditor", "AllergenJsonEditorProps"]

useBy :          ["@/app/admin/allergens/page.tsx"]

userStories :    ["*en tant que superadmin je veux gérer les allergènes"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Copy, Upload } from "lucide-react";

import { importAllergens } from "@/app/store/actions/allergen-actions";
import { Button } from "@/components/ui/button";
import {
  textareaClass,
  errorTextClass,
} from "@/components/ui/form-field-styles";

export type AllergenJsonEditorProps = {
  readonly defaultJson?: string;
};

export function AllergenJsonEditor({
  defaultJson = "[]",
}: AllergenJsonEditorProps) {
  const router = useRouter();
  const [json, setJson] = useState(defaultJson);
  const [pending, setPending] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(json);
      toast.success("JSON copié dans le presse-papiers");
    } catch {
      toast.error("Impossible de copier le JSON");
    }
  }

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
      const result = await importAllergens({ items: parsed });
      if (result.ok && result.data) {
        const { created, updated, failed } = result.data;
        toast.success(
          `Import terminé : ${created} créé${created > 1 ? "s" : ""}, ${updated} mis à jour${failed.length > 0 ? `, ${failed.length} échec${failed.length > 1 ? "s" : ""}` : ""}`,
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
          Collez un tableau d&apos;objets. Les allergènes avec un{" "}
          <span className="font-mono">id</span> existant sont mis à jour,
          les autres sont créés. Aucun allergène n&apos;est supprimé.
        </p>
      </header>

      <textarea
        value={json}
        onChange={(e) => setJson(e.target.value)}
        rows={12}
        disabled={pending}
        spellCheck={false}
        className={`${textareaClass} font-mono text-xs`}
        aria-label="JSON des allergènes"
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

      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={handleCopy}
          disabled={pending}
        >
          <Copy className="size-4" aria-hidden="true" />
          Copier
        </Button>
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

export default AllergenJsonEditor;