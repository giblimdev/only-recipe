/*
path :           app/genesis/list-files/FilesListView.tsx
tag :            ["genesis", "list-files", "component", "client", "exclusions",
                  "copy", "ai"]
projectId:       <ultimate-genesis>
type:            component
generic:         false

role:            Vue client de l'outil Lister les fichiers. Un seul textarea
                 éditable contient les chemins filtrés (un par ligne), avec
                 le bouton Copier juste au-dessus. Les exclusions sont gérées
                 en mémoire via ExclusionsManager. Aucune persistance.

flow:            props.files + useState(exclusions) → useMemo(filtered) →
                 rendu : en-tête → bouton « Gérer les exclusions » → bloc
                 « Sortie (éditable) » avec bouton Copier → textarea →
                 ExclusionsManager si ouvert. Copier →
                 navigator.clipboard.writeText.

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

/**
 * Exclusions par défaut côté client — alignées sur les exclusions EN DUR
 * serveur (FS_IGNORE_DIRS / FS_IGNORE_FILES dans fs-utils) + bruit restant
 * (config/outillage/secret) pour une liste propre destinée à une IA.
 */
const DEFAULT_EXCLUSIONS: string[] = [
  // ── Exclusions déjà en dur côté serveur (rappel visuel) ──
  "node_modules",
  ".git",
  ".next",
  ".turbo",
  ".vercel",
  ".agents",
  ".claude",
  ".windsurf",
  "data",
  "public",
  "components/ui",
  "prisma/migrations",
  "app/dev",
  "lib/generated",
  "next-env.d.ts",
  "tsconfig.tsbuildinfo",
  "skills-lock.json",
  "package-lock.json",
  "migration_lock.toml",
  "*.lock",
  // ── Bruit restant à exclure côté client ──
  ".env",
  "AGENTS.md",
  "CONTRIBUTING.md",
  "components.json",
  "eslint.config.mjs",
  "prisma7.config.ts",
  "app/favicon.ico",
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
      if (filePath === ex || filePath.startsWith(ex + "/")) return true;
      continue;
    }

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
      </div>

      {managerOpen && (
        <div id="exclusions-manager">
          <ExclusionsManager exclusions={exclusions} onChange={setExclusions} />
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="list-files-output"
            className="text-xs font-medium uppercase tracking-wide text-muted-foreground"
          >
            Sortie (éditable)
          </label>
          <Button type="button" size="sm" onClick={handleCopy}>
            {copied ? "Copié ✓" : "Copier"}
          </Button>
        </div>
        <textarea
          id="list-files-output"
          value={output}
          onChange={(e) => setOutput(e.target.value)}
          spellCheck={false}
          className={cn(
            "min-h-96 w-full resize-y rounded-lg border border-border bg-background p-3",
            "font-mono text-xs leading-5 text-foreground",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          )}
        />
        <span className="sr-only" role="status" aria-live="polite">
          {copied ? "Liste copiée dans le presse-papiers." : ""}
        </span>
      </div>
    </section>
  );
}