/*
path :           app/genesis/list-files/page.tsx
tag :            ["genesis", "list-files", "page", "files", "ai", "copy",
                  "suspense"]
projectId:       <ultimate-genesis>
type:            page
generic:         false

role:            Page Server de l'outil « Lister les fichiers ». Encadre
                 l'accès data dynamique (listProjectFiles, lecture disque à
                 la requête) dans un <Suspense> pour satisfaire la
                 validation Cache Components / Instant Navigations de
                 Next.js 16. Un composant feuille <ProjectFilesLoader>
                 effectue la lecture ; le fallback reproduit la structure
                 finale (pas de spinner générique). Aucune persistance.

flow:            ListFilesPage (statique) → <Suspense fallback=<ListFilesSkeleton />>
                 → <ProjectFilesLoader /> (async, lit listProjectFiles()) →
                 <FilesListView files={files} />. Le filtrage, le CRUD
                 d'exclusions et la copie sont côté client.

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
relatedFiles:    ["@/app/genesis/lib/fs-utils.ts",
                  "@/app/genesis/list-files/FilesListView.tsx",
                  "@/app/genesis/lib/tools.ts"]
imports:         ["react", "@/app/genesis/lib/fs-utils",
                  "@/app/genesis/list-files/FilesListView"]
exports:         ["default (ListFilesPage)"]

userStories:     ["*en tant que développeur je veux lister les fichiers de mon app",
                  "*en tant que développeur je veux copier la liste pour la donner à une IA"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { listProjectFiles } from "@/app/genesis/lib/fs-utils";
import { FilesListView } from "@/app/genesis/list-files/FilesListView";

export default function ListFilesPage() {
  return (
    <Suspense fallback={<ListFilesSkeleton />}>
      <ProjectFilesLoader />
    </Suspense>
  );
}

async function ProjectFilesLoader() {
  const files = await listProjectFiles();
  return <FilesListView files={files} />;
}

/** Fallback déterministe qui reproduit la structure finale (évite le layout shift). */
function ListFilesSkeleton() {
  return (
    <section className="flex flex-col gap-4" aria-busy="true" aria-live="polite">
      <div className="flex flex-col gap-1">
        <div className="h-6 w-48 rounded bg-muted" />
        <div className="h-4 w-72 rounded bg-muted" />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="h-8 w-44 rounded-md bg-muted" />
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="h-3 w-32 rounded bg-muted" />
          <div className="h-8 w-20 rounded-md bg-muted" />
        </div>
        <div className="h-96 w-full rounded-lg border border-border bg-muted/40" />
      </div>
    </section>
  );
}