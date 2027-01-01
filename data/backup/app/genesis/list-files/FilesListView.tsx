/*
path :           app/genesis/list-files/FilesListView.tsx
tag :            ["genesis", "list-files", "component", "client", "exclusions",
                  "copy", "ai"]
projectId:       <ultimate-genesis>
type:            component
generic:         false

role:            Vue client de l'outil Lister les fichiers. Maintient en état
                 React la liste d'exclusions (patterns par défaut + ajouts),
                 applique le filtrage sur la liste reçue du serveur, affiche
                 la liste filtrée et un textarea éditable (un chemin par
                 ligne) avec bouton Copier. Ouvre ExclusionsManager (CRUD en
                 mémoire). Aucune persistance.

flow:            props.files + useState(exclusions) → useMemo(filtered) →
                 rendu : barre d'actions (Gérer exclusions, Copier) → liste
                 filtrée → textarea (value = lines, éditable) → ExclusionsManager
                 si ouvert. Copier → navigator.clipboard.writeText → état copié.

ecosystem:       Genesis = [
                   "@/app/genesis/actions/createFile.ts",
                   "@/app/genesis/actions/exclusions.ts",
                   "@/app/genesis/actions/readFiles.ts",
                   "@/app/genesis/components/FileTypeSelect.tsx",
                   "@/app/genesis/components/RootFsPicker.tsx",
                   "@/app/genesis/create-files/CreateFileForm.tsx",
                   "@/app/genesis/create-files/page.tsx",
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
relatedFiles:    ["@/app/genesis/list-files/page.tsx",
                  "@/app/genesis/list-files/ExclusionsManager.tsx",
                  "@/app/genesis/lib/fs-utils.ts"]
imports:         ["react", "@/app/genesis/lib/fs-utils",
                  "@/app/genesis/list-files/ExclusionsManager",
                  "@/components/ui/button", "@/lib/utils"]
exports:         ["FilesListView"]

userStories:     ["*en tant que développeur je veux filtrer les fichiers inutiles",
                  "*en tant que développeur je veux copier la liste pour une IA"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

// "use client" justifié : useState/useMemo + accès navigator.clipboard.

import * as React from "react";
import type { ProjectFile } from "@/app/genesis/lib/fs-utils";
import { ExclusionsManager } from "@/app/genesis/list-files/ExclusionsManager";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type FilesListViewProps = {
  files: ProjectFile[];
};

/** Patterns d'exclusion par défaut (éditables en mémoire). */
const DEFAULT_EXCLUSIONS: string[] = [
  "node_modules",
  ".agents",
  ".claude",
  ".windsurf",
  "lib/generated",
  ".next",
  ".git",
  "dist",
  "build",
  ".turbo",
  ".vercel",
  "*.lock",
  "package-lock.json",
  "pnpm-lock.yaml",
  "yarn.lock",
];

/**
 * Matcher simple : une exclusion est
 *  - un nom de dossier -> exclut tout segment de chemin égal (sous-arbre)
 *  - un chemin exact   -> exclut ce chemin précis
 *  - un glob suffixe   -> "*.ext" exclut tout fichier finissant par ".ext"
 */
function isExcluded(filePath: string, exclusions: string[]): boolean {
  for (const raw of exclusions) {
    const ex = raw.trim();
    if (!ex) continue;

    if (ex.startsWith("*.")) {
      if (filePath.endsWith(ex.slice(1))) return true;
      continue;
    }

    if (ex.includes("/")) {
      // chemin exact ou préfixe de dossier
      if (filePath === ex || filePath.startsWith(ex + "/")) return true;
      continue;
    }

    // nom de dossier ou fichier simple : match sur un segment
    const segments = filePath.split("/");
    if (segments.includes(ex)) return true;
  }
  return false;
}

export function FilesListView({ files }: FilesListViewProps) {
  const [exclusions, setExclusions] = React.useState<string[]>(DEFAULT_EXCLUSIONS);
  const [managerOpen, setManagerOpen] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [output, setOutput] = React.useState<string>("");
  const copyTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const filtered = React.useMemo(
    () => files.filter((f) => !isExcluded(f.path, exclusions)),
    [files, exclusions],
  );

  const computedOutput = React.useMemo(
    () => filtered.map((f) => f.path).join("\n"),
    [filtered],
  );

  // Synchronise le textarea quand la liste filtrée change (sauf édition manuelle en cours).
  React.useEffect(() => {
    setOutput(computedOutput);
  }, [computedOutput]);

  React.useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          Lister les fichiers
        </h2>
        <p className="text-sm text-muted-foreground">
          {filtered.length} fichier{filtered.length > 1 ? "s" : ""} retenu
          {filtered.length > 1 ? "s" : ""} sur {files.length}. Un chemin par
          ligne — prêt à coller dans un prompt IA.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setManagerOpen((v) => !v)}
          aria-expanded={managerOpen}
          aria-controls="exclusions-manager"
        >
          Gérer les exclusions ({exclusions.length})
        </Button>
        <Button type="button" size="sm" onClick={handleCopy}>
          {copied ? "Copié ✓" : "Copier"}
        </Button>
        <span className="sr-only" role="status" aria-live="polite">
          {copied ? "Liste copiée dans le presse-papiers." : ""}
        </span>
      </div>

      {managerOpen && (
        <div id="exclusions-manager">
          <ExclusionsManager exclusions={exclusions} onChange={setExclusions} />
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">
          Aucun fichier retenu. Réduis les exclusions pour en voir davantage.
        </p>
      ) : (
        <div className="rounded-lg border border-border bg-card">
          <ul
            role="list"
            className="max-h-64 overflow-y-auto divide-y divide-border text-sm"
          >
            {filtered.map((f) => (
              <li key={f.path} className="px-3 py-1.5 font-mono text-xs">
                {f.path}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="list-files-output"
          className="text-xs font-medium uppercase tracking-wide text-muted-foreground"
        >
          Sortie (éditable)
        </label>
        <textarea
          id="list-files-output"
          value={output}
          onChange={(e) => setOutput(e.target.value)}
          spellCheck={false}
          className={cn(
            "min-h-64 w-full resize-y rounded-lg border border-border bg-background p-3",
            "font-mono text-xs leading-5 text-foreground",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          )}
        />
      </div>
    </section>
  );
}