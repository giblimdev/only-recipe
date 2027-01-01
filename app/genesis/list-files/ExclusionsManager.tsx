/*
path :           app/genesis/list-files/ExclusionsManager.tsx
tag :            ["genesis", "list-files", "component", "client", "exclusions",
                  "crud"]
projectId:       <ultimate-genesis>
type:            component
generic:         false

role:            CRUD en mémoire des exclusions pour l'outil Lister les
                 fichiers. Permet d'ajouter une exclusion (dossier, chemin,
                 glob *.ext), de la modifier inline et de la supprimer.
                 Contrôlé : reçoit exclusions + onChange (état parent).
                 Aucune persistance.

flow:            props(exclusions, onChange) → input d'ajout → add() →
                 onChange([...exclusions, value]) → liste éditable → edit()
                 / remove() → onChange(nouveau tableau).

ecosystem:       Genesis = [
                   "@/app/genesis/actions/createFile.ts",
                   "@/app/genesis/actions/exclusions.ts",
                   "@/app/genesis/actions/history.ts",
                   "@/app/genesis/actions/readFiles.ts",
                   "@/app/genesis/components/FileTypeSelect.tsx",
                   "@/app/genesis/components/RootFsPicker.tsx",
                   "@/app/genesis/create-files/CreateFileForm.tsx",
                   "@/app/genesis/create-files/page.tsx",
                   "@/app/genesis/history/HistoryView.tsx",
                   "@/app/genesis/history/page.tsx",
                   "@/app/genesis/lib/exclusions.ts",
                   "@/app/genesis/lib/fs-utils.ts",
                   "@/app/genesis/lib/header-parser.ts",
                   "@/app/genesis/lib/header-templates.ts",
                   "@/app/genesis/lib/script-integrity.ts",
                   "@/app/genesis/lib/tools.ts",
                   "@/app/genesis/list-files/ExclusionsManager.tsx",
                   "@/app/genesis/list-files/FilesListView.tsx",
                   "@/app/genesis/list-files/page.tsx",
                   "@/app/genesis/page.tsx",
                   "@/app/genesis/read-files/ReadFilesView.tsx",
                   "@/app/genesis/read-files/page.tsx",
                 ]
relatedFiles:    ["@/app/genesis/list-files/FilesListView.tsx"]
imports:         ["react", "@/components/ui/button", "@/lib/utils"]
exports:         ["ExclusionsManager"]

userStories:     ["*en tant que développeur je veux gérer les exclusions de fichiers"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

// "use client" justifié : état local (input) + interactions.

import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ExclusionsManagerProps = {
  exclusions: string[];
  onChange: (next: string[]) => void;
};

export function ExclusionsManager({ exclusions, onChange }: ExclusionsManagerProps) {
  const [draft, setDraft] = React.useState("");

  function add() {
    const value = draft.trim();
    if (!value) return;
    if (exclusions.includes(value)) {
      setDraft("");
      return;
    }
    onChange([...exclusions, value]);
    setDraft("");
  }

  function update(index: number, value: string) {
    const next = exclusions.slice();
    next[index] = value;
    onChange(next);
  }

  function remove(index: number) {
    onChange(exclusions.filter((_, i) => i !== index));
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-foreground">Exclusions</p>
        <p className="text-xs text-muted-foreground">
          Dossier (<code>node_modules</code>), chemin exact
          (<code>app/genesis/page.tsx</code>) ou glob suffixe
          (<code>*.test.ts</code>).
        </p>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder="Ajouter une exclusion…"
          aria-label="Nouvelle exclusion"
          className={cn(
            "h-9 flex-1 rounded-md border border-border bg-background px-2.5 text-sm",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          )}
        />
        <Button type="button" size="sm" onClick={add} disabled={!draft.trim()}>
          Ajouter
        </Button>
      </div>

      {exclusions.length === 0 ? (
        <p className="text-xs text-muted-foreground">Aucune exclusion.</p>
      ) : (
        <ul role="list" className="flex flex-col gap-1.5">
          {exclusions.map((ex, i) => (
            <li key={`${ex}-${i}`} className="flex items-center gap-2">
              <input
                type="text"
                value={ex}
                onChange={(e) => update(i, e.target.value)}
                aria-label={`Exclusion ${i + 1}`}
                className={cn(
                  "h-8 flex-1 rounded-md border border-border bg-background px-2 font-mono text-xs",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                )}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => remove(i)}
                aria-label={`Supprimer ${ex}`}
              >
                Supprimer
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}