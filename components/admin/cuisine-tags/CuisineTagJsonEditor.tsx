/*
path :           components/admin/cuisine-tags/CuisineTagJsonEditor.tsx
tag :            ["admin", "cuisine-tag", "json", "editor", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Éditeur JSON repliable (chevron) pour importer/mettre à
                 jour en bloc les tags de cuisine. Bouton Copier. id
                 existant → update, sinon → create. Aucune suppression.
                 Le textarea se synchronise avec la prop defaultJson
                 quand elle change (après refresh/navigation).

flow :           bouton chevron cliqué → ouverture → textarea → Copier ou
                 Importer → rapport. useEffect sync defaultJson → json.

ecosystem :      Admin = [
                   "@/app/admin/cuisine-tags/page.tsx",
                   "@/app/admin/cuisine-tags/new/page.tsx",
                   "@/app/admin/cuisine-tags/[tagId]/page.tsx",
                 ]

relatedFiles :   ["@/app/store/actions/cuisine-tag-actions.ts"]

imports :        [
                   "react", "next/navigation", "sonner", "lucide-react",
                   "@/app/store/actions/cuisine-tag-actions.ts",
                   "@/components/ui/button.tsx",
                   "@/components/ui/form-field-styles.ts",
                 ]

exports :        ["CuisineTagJsonEditor", "CuisineTagJsonEditorProps"]

useBy :          ["@/app/admin/cuisine-tags/page.tsx"]

userStories :    ["*en tant que superadmin je veux gérer les tags de cuisine"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ChevronRight, Copy, Upload } from "lucide-react";

import { importCuisineTags } from "@/app/store/actions/cuisine-tag-actions";
import { Button } from "@/components/ui/button";
import {
  textareaClass,
  errorTextClass,
} from "@/components/ui/form-field-styles";

export type CuisineTagJsonEditorProps = {
  readonly defaultJson?: string;
};

export function CuisineTagJsonEditor({
  defaultJson = "[]",
}: CuisineTagJsonEditorProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [json, setJson] = useState(defaultJson);
  const [pending, setPending] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  // Synchronise le textarea quand la prop change (après refresh/navigation).
  useEffect(() => {
    setJson(defaultJson);
  }, [defaultJson]);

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
      const result = await importCuisineTags({ items: parsed });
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
    <section className="rounded-2xl border border-[#E8EAF0] bg-white">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="cuisine-tag-json-editor"
        className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-semibold text-[#454B56] transition hover:bg-[#FFF0EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36]"
      >
        <ChevronRight
          className={`size-4 shrink-0 text-[#9299A5] transition-transform ${
            open ? "rotate-90" : ""
          }`}
          aria-hidden="true"
        />
        Import / mise à jour en bloc (JSON)
      </button>

      {open ? (
        <div
          id="cuisine-tag-json-editor"
          className="space-y-3 border-t border-[#E8EAF0] p-4 sm:p-5"
        >
          <p className="text-xs text-[#9299A5]">
            Collez un tableau d&apos;objets. Les tags avec un{" "}
            <span className="font-mono">id</span> existant sont mis à jour,
            les autres sont créés. Aucun tag n&apos;est supprimé.
          </p>

          <textarea
            value={json}
            onChange={(e) => setJson(e.target.value)}
            rows={12}
            disabled={pending}
            spellCheck={false}
            className={`${textareaClass} font-mono text-xs`}
            aria-label="JSON des tags de cuisine"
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
        </div>
      ) : null}
    </section>
  );
}

export default CuisineTagJsonEditor;