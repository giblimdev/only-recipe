/*
path :           app/genesis/lib/fs-utils.ts
tag :            ["genesis", "fs", "helper", "security", "backup", "root",
                  "list"]
projectId:       <ultimate-genesis>
type:            helper
generic:         true

role:            Helpers FS partagés par les outils Genesis. Fournit un
                 PROJECT_ROOT stable, valide un chemin cible (pas de path
                 traversal), vérifie l'existence d'un fichier, écrit un
                 fichier après BACKUP automatique dans data/backup/. Expose
                 getEffectiveRoot() pour l'UI. Fournit listProjectFiles()
                 pour l'outil Lister les fichiers : walk récursif avec
                 exclusions EN DUR côté serveur (data, public, app/dev,
                 components/ui, prisma/migrations, lib/generated, .agents,
                 .claude, .windsurf, node_modules, .git, .next, .turbo,
                 .vercel + artefacts de build) pour que la page s'affiche
                 vite et ne contienne que les fichiers utiles.

flow:            PROJECT_ROOT → path.resolve(process.cwd()) une seule fois.
                 resolveRoot(root?) → root ?? PROJECT_ROOT.
                 getEffectiveRoot(root?) → resolveRoot(root).
                 assertInsideRoot(root, target) → contrôle préfixe.
                 fileExists(absPath) → fs.stat.
                 backupFile(root, absPath) → copie vers data/backup/.
                 writeFileSafe(root, absPath, content) → backup puis écriture.
                 listProjectFiles(root?) → walk récursif avec FS_IGNORE_DIRS
                 et FS_IGNORE_FILES en dur → ProjectFile[] trié.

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
relatedFiles:    ["@/app/genesis/actions/createFile.ts",
                  "@/app/genesis/lib/header-templates.ts",
                  "@/app/genesis/lib/header-parser.ts",
                  "@/app/genesis/lib/exclusions.ts",
                  "@/app/genesis/components/RootFsPicker.tsx",
                  "@/app/genesis/list-files/page.tsx"]
imports:         ["node:fs", "node:path"]
exports:         ["PROJECT_ROOT", "resolveRoot", "getEffectiveRoot",
                  "assertInsideRoot", "fileExists", "backupFile",
                  "writeFileSafe", "listProjectFiles", "ProjectFile"]
useBy:           ["@/app/genesis/actions/createFile.ts",
                  "@/app/genesis/actions/exclusions.ts",
                  "@/app/genesis/actions/readFiles.ts",
                  "@/app/genesis/actions/history.ts",
                  "@/app/genesis/components/RootFsPicker.tsx",
                  "@/app/genesis/list-files/page.tsx"]

userStories:     ["*en tant que développeur je veux une racine projet stable et des exclusions persistantes",
                  "*en tant qu'utilisateur je veux voir la racine réellement utilisée",
                  "*en tant que développeur je veux lister les fichiers du projet rapidement"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { promises as fs } from "node:fs";
import path from "node:path";

export const PROJECT_ROOT: string = path.resolve(
  /*turbopackIgnore: true*/ process.cwd(),
);

export function resolveRoot(root?: string): string {
  if (root && root.trim()) {
    return path.resolve(root);
  }
  return PROJECT_ROOT;
}

export function getEffectiveRoot(root?: string): string {
  return resolveRoot(root);
}

export function assertInsideRoot(root: string, target: string): string {
  const absRoot = path.resolve(root);
  const absTarget = path.resolve(absRoot, target);
  if (absTarget !== absRoot && !absTarget.startsWith(absRoot + path.sep)) {
    throw new Error("Chemin invalide : sortie de la racine interdite.");
  }
  return absTarget;
}

export async function fileExists(absPath: string): Promise<boolean> {
  try {
    const stat = await fs.stat(absPath);
    return stat.isFile();
  } catch {
    return false;
  }
}

export async function backupFile(
  root: string,
  absPath: string,
): Promise<string> {
  const absRoot = path.resolve(root);
  const rel = path.relative(absRoot, absPath);
  const backupDir = path.join(absRoot, "data", "backup");
  let backupPath = path.join(backupDir, rel);

  await fs.mkdir(path.dirname(backupPath), { recursive: true });

  if (await fileExists(backupPath)) {
    const ts = new Date().toISOString().replace(/[:.]/g, "-");
    backupPath = `${backupPath}.${ts}.bak`;
  }

  await fs.copyFile(absPath, backupPath);
  return backupPath;
}

export async function writeFileSafe(
  root: string,
  absPath: string,
  content: string,
): Promise<{ written: true; backup: string | null }> {
  const exists = await fileExists(absPath);
  let backup: string | null = null;

  if (exists) {
    backup = await backupFile(root, absPath);
  }

  await fs.mkdir(path.dirname(absPath), { recursive: true });
  await fs.writeFile(absPath, content, "utf8");

  return { written: true, backup };
}

// ── AJOUT list-files ────────────────────────────────────────────────

/**
 * Dossiers ignorés EN DUR côté serveur (performance + bruit).
 * Ces dossiers ne sont même plus parcourus par listProjectFiles().
 */
const FS_IGNORE_DIRS = new Set([
  // Bruit projet / outils IA
  "node_modules",
  ".git",
  ".next",
  ".turbo",
  ".vercel",
  ".agents",
  ".claude",
  ".windsurf",
  // Bruit Genesis / données
  "data",
  "public",
  "components/ui",
  "prisma/migrations",
  "app/dev",
  "lib/generated",
]);

/**
 * Fichiers ignorés EN DUR côté serveur (artefacts / bruit).
 */
const FS_IGNORE_FILES = new Set([
  "next-env.d.ts",
  "tsconfig.tsbuildinfo",
  "skills-lock.json",
  "package-lock.json",
  "migration_lock.toml",
]);

export type ProjectFile = {
  /** Chemin relatif à la racine du projet, séparateur "/". */
  path: string;
  /** Nom du fichier. */
  name: string;
  /** Extension (sans le point), ou chaîne vide. */
  ext: string;
};

function toPosix(p: string): string {
  return p.split(path.sep).join("/");
}

async function walkProject(
  root: string,
  current: string,
  out: ProjectFile[],
): Promise<void> {
  let entries;
  try {
    entries = await fs.readdir(current, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (FS_IGNORE_DIRS.has(entry.name)) continue;
      await walkProject(root, path.join(current, entry.name), out);
    } else if (entry.isFile()) {
      if (FS_IGNORE_FILES.has(entry.name)) continue;
      const abs = path.join(current, entry.name);
      const rel = toPosix(path.relative(root, abs));
      const ext = path.extname(entry.name).replace(/^\./, "");
      out.push({ path: rel, name: entry.name, ext });
    }
  }
}

/**
 * Liste récursivement tous les fichiers du projet à partir de `root`
 * (par défaut PROJECT_ROOT), avec exclusions EN DUR côté serveur.
 * Retourne des chemins relatifs triés.
 */
export async function listProjectFiles(
  root?: string,
): Promise<ProjectFile[]> {
  const absRoot = resolveRoot(root);
  const out: ProjectFile[] = [];
  await walkProject(absRoot, absRoot, out);
  out.sort((a, b) => a.path.localeCompare(b.path));
  return out;
}