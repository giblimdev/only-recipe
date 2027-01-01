/*
path :           app/genesis/list-files/page.tsx
tag :            ["genesis", "list-files", "page", "files", "ai", "copy"]
projectId:       <ultimate-genesis>
type:            page
generic:         false

role:            Page Server de l'outil « Lister les fichiers ». Lit
                 récursivement les fichiers via listProjectFiles() puis
                 délègue l'UI interactive (exclusions + textarea + copie)
                 à FilesListView (client). Aucune persistance.

flow:            Server Component → await listProjectFiles() → rend
                 <FilesListView files={files} />. Le filtrage, le CRUD
                 d'exclusions et la copie sont côté client (état React).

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
relatedFiles:    ["@/app/genesis/lib/fs-utils.ts",
                  "@/app/genesis/list-files/FilesListView.tsx",
                  "@/app/genesis/lib/tools.ts"]
imports:         ["@/app/genesis/lib/fs-utils",
                  "@/app/genesis/list-files/FilesListView"]
exports:         ["default (ListFilesPage)"]

userStories:     ["*en tant que développeur je veux lister les fichiers de mon app",
                  "*en tant que développeur je veux copier la liste pour la donner à une IA"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { listProjectFiles } from "@/app/genesis/lib/fs-utils";
import { FilesListView } from "@/app/genesis/list-files/FilesListView";

export default async function ListFilesPage() {
  const files = await listProjectFiles();
  return <FilesListView files={files} />;
}