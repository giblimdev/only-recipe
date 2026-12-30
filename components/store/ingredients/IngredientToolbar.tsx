/*
path :           components/store/ingredients/IngredientToolbar.tsx
tag :            ["store", "ingredient", "toolbar", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Barre d'outils de la liste des ingrédients. Recherche
                 (form GET ?q=), bouton Exporter JSON (téléchargement
                 fonctionnel), bouton Importer JSON (dialog), bouton
                 Importer CSV (wizard existant), bouton Nouvel ingrédient
                 (navigation vers /store/[workspaceSlug]/ingredient/new).
                 Style Rappi/UberEats.

flow :           form GET + exportIngredientsJson → Blob download +
                 dialogs import + navigation création.

ecosystem :      Ingredient = [ ... identique à IngredientTable.tsx ... ]

relatedFiles :   ["@/app/store/[workspaceSlug]/ingredients/page.tsx"]

imports :        [
                   "next/navigation",
                   "lucide-react",
                   "sonner",
                   "@/app/store/actions/ingredient-actions",
                   "@/components/store/ingredients/IngredientImportExportJson",
                   "@/components/store/ingredients/IngredientImportWizard",
                 ]

exports :        ["IngredientToolbar"]

useBy :          ["@/app/store/[workspaceSlug]/ingredients/page.tsx"]

userStories :    [
                   "*en tant que professionnel je veux rechercher un ingrédient",
                   "*en tant que professionnel je veux créer un ingrédient",
                   "*en tant que professionnel je veux importer/exporter mes ingrédients en JSON",
                   "*en tant que professionnel je veux importer mes ingrédients en CSV",
                 ]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Download, Plus, Search } from "lucide-react";
import { toast } from "sonner";

import { exportIngredientsJson } from "@/app/store/actions/ingredient-actions";
import { IngredientImportExportJson } from "@/components/store/ingredients/IngredientImportExportJson";
import { IngredientImportWizard } from "@/components/store/ingredients/IngredientImportWizard";

export type IngredientToolbarProps = {
  readonly workspaceId: string;
  readonly workspaceSlug: string;
};

export function IngredientToolbar({
  workspaceId,
  workspaceSlug,
}: IngredientToolbarProps) {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const [exporting, setExporting] = useState(false);

  async function handleExport() {
    setExporting(true);
    try {
      const res = await exportIngredientsJson({ workspaceId });
      if (res.ok && res.data) {
        const blob = new Blob([res.data.json], {
          type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = res.data.fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success(
          `${res.data.count} ingrédient${res.data.count > 1 ? "s" : ""} exporté${res.data.count > 1 ? "s" : ""}`,
        );
      } else if (!res.ok) {
        toast.error(res.error);
      }
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <form
        method="get"
        action={`/store/${workspaceSlug}/ingredients`}
        className="relative"
      >
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#9299A5]"
          aria-hidden="true"
        />
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Rechercher un ingrédient…"
          aria-label="Rechercher un ingrédient"
          className="h-11 w-72 rounded-xl border border-[#E8EAF0] bg-[#F8F9FB] pl-10 pr-3 text-sm text-[#20242D] outline-none transition placeholder:text-[#9AA0AA] hover:border-[#D5D9E1] focus:border-[#FF5A36] focus:bg-white focus:ring-4 focus:ring-[#FF5A36]/[0.08]"
        />
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleExport}
          disabled={exporting}
          className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-[#E8EAF0] bg-white px-4 text-sm font-semibold text-[#454B56] transition hover:border-[#FFD1C5] hover:bg-[#FFF0EC] hover:text-[#FF5A36] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36] disabled:opacity-50"
        >
          <Download className="size-4" aria-hidden="true" />
          {exporting ? "Export…" : "Exporter JSON"}
        </button>

        <IngredientImportExportJson
          workspaceId={workspaceId}
          workspaceSlug={workspaceSlug}
          variant="default"
        />

        <IngredientImportWizard
          workspaceId={workspaceId}
          workspaceSlug={workspaceSlug}
          variant="default"
        />

        <Link
          href={`/store/${workspaceSlug}/ingredient/new`}
          className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-[#FF5A36] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#E94F2D] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36] focus-visible:ring-offset-2"
        >
          <Plus className="size-4" aria-hidden="true" />
          Nouvel ingrédient
        </Link>
      </div>
    </div>
  );
}

export default IngredientToolbar;