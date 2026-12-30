/*
path :           components/store/ingredients/IngredientToolbar.tsx
tag :            ["store", "ingredient", "toolbar", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Barre d'outils de la liste des ingrédients. Recherche
                 (form GET ?q=), bouton Importer CSV (toast placeholder
                 en attendant IngredientImportWizard), bouton Nouvel
                 ingrédient (toast placeholder en attendant
                 IngredientDialog).

flow :           form GET + deux handlers toast.

ecosystem :      Ingredient = [ ... identique à IngredientTable.tsx ... ]

relatedFiles :   ["@/app/store/[workspaceSlug]/ingredients/page.tsx"]

imports :        ["next/navigation", "lucide-react", "sonner"]

exports :        ["IngredientToolbar"]

useBy :          ["@/app/store/[workspaceSlug]/ingredients/page.tsx"]

userStories :    [
                   "*en tant que professionnel je veux rechercher un ingrédient",
                   "*en tant que professionnel je veux créer un ingrédient",
                   "*en tant que professionnel je veux importer un CSV",
                 ]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import { useSearchParams } from "next/navigation";
import { Plus, Search, Upload } from "lucide-react";
import { toast } from "sonner";

export type IngredientToolbarProps = {
  readonly workspaceSlug: string;
};

export function IngredientToolbar({
  workspaceSlug,
}: IngredientToolbarProps) {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") ?? "";

  function handleCreate() {
    toast.info("Dialog de création à venir");
  }

  function handleImport() {
    toast.info("Assistant d'import CSV à venir");
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <form
        method="get"
        action={`/store/${workspaceSlug}/ingredients`}
        className="relative"
      >
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Rechercher un ingrédient…"
          aria-label="Rechercher un ingrédient"
          className="h-10 w-64 rounded-lg border border-border bg-card pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        />
      </form>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleImport}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-card px-4 text-sm font-medium transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Upload className="size-4" aria-hidden="true" />
          Importer CSV
        </button>
        <button
          type="button"
          onClick={handleCreate}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Plus className="size-4" aria-hidden="true" />
          Nouvel ingrédient
        </button>
      </div>
    </div>
  );
}

export default IngredientToolbar;