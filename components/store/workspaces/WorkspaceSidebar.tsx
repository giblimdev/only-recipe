/*
path :           components/store/workspaces/WorkspaceSidebar.tsx
tag :            ["store", "workspace", "sidebar", "navigation", "server-component"]
projectId:       <MiamMiamListo>
type:            component
generic:         false

role:            Sidebar desktop du Workspace : marque, identité du Workspace
                 courant (nom, slug, statut), navigation verticale et pied.
                 Server Component de présentation, affiché en lg+.

flow:            WorkspaceSidebar({ workspace, workspaceSlug }) → statut via
                 getWorkspaceStatus → rendu brand + identity (Link /store) +
                 NavigationGroups variant="sidebar" + footer.

ecosystem:       Workspace = [
                   "@/app/store/[workspaceSlug]/layout.tsx",
                   "@/app/store/[workspaceSlug]/page.tsx",
                   "@/components/store/workspaces/StoreWorkspaceShell.tsx",
                   "@/components/store/workspaces/WorkspaceNavigation.tsx",
                   "@/components/store/workspaces/WorkspaceSidebar.tsx",
                   "@/components/store/workspaces/workspace-status.ts",
                   "@/lib/server/store/workspaces/queries.ts",
                   "@/lib/server/store/workspaces/runtime.ts",
                 ]
relatedFiles:    ["@/components/store/workspaces/WorkspaceNavigation.tsx",
                  "@/components/store/workspaces/workspace-status.ts",
                  "@/components/store/workspaces/StoreWorkspaceShell.tsx"]
imports:         ["next/link (Link)",
                  "lucide-react (ArrowLeftRight, ChevronRight, Store)",
                  "@/components/store/workspaces/WorkspaceNavigation (NavigationGroups)",
                  "@/components/store/workspaces/workspace-status (getWorkspaceStatus)"]
exports:         ["WorkspaceSidebar"]

useBy:           ["@/components/store/workspaces/StoreWorkspaceShell.tsx"]

userStories:     ["*en tant que professionnel je veux identifier clairement le Workspace courant",
                  "*en tant que professionnel je veux retrouver les modules de gestion depuis toutes les pages"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import Link from "next/link";
import { ArrowLeftRight, ChevronRight, Store } from "lucide-react";

import { NavigationGroups } from "@/components/store/workspaces/WorkspaceNavigation";
import { getWorkspaceStatus } from "@/components/store/workspaces/workspace-status";

export function WorkspaceSidebar({
  workspaceName,
  workspaceSlug,
  workspaceStatus,
}: {
  readonly workspaceName: string;
  readonly workspaceSlug: string;
  readonly workspaceStatus: string;
}) {
  const status = getWorkspaceStatus(workspaceStatus);
  return (
    <aside
      aria-label="Navigation du Workspace"
      className="hidden min-w-0 flex-col overflow-hidden rounded-2xl bg-[#20242D] text-white shadow-[0_8px_28px_rgba(32,36,45,0.12)] lg:sticky lg:top-4 lg:flex lg:h-[calc(100dvh-6rem)] lg:max-h-[900px]"
    >
      <div className="flex h-[76px] shrink-0 items-center gap-3 border-b border-white/10 px-5">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#FF5A36] text-lg font-black text-white shadow-lg shadow-[#FF5A36]/20">
          M
        </div>
        <div className="min-w-0">
          <p className="truncate text-base font-extrabold tracking-tight">
            MiaMiamListo
          </p>
          <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.18em] text-white/40">
            Merchant Center
          </p>
        </div>
      </div>

      <div className="shrink-0 border-b border-white/10 p-4">
        <Link
          href="/store"
          className="mb-3 inline-flex items-center gap-2 text-xs font-medium text-white/45 transition hover:text-white"
        >
          <ArrowLeftRight size={14} aria-hidden="true" />
          Mes espaces professionnels
        </Link>
        <div className="flex min-w-0 items-center gap-3 rounded-xl bg-white/[0.08] p-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#FF5A36] text-sm font-bold text-white">
            {workspaceName.trim().charAt(0).toUpperCase() || "W"}
          </div>
          <div className="min-w-0 flex-1">
            <p
              className="truncate text-sm font-bold text-white"
              title={workspaceName}
            >
              {workspaceName}
            </p>
            <p className="mt-0.5 truncate text-[10px] text-white/45">
              {workspaceSlug}
            </p>
          </div>
          <ChevronRight
            size={15}
            className="shrink-0 text-white/35"
            aria-hidden="true"
          />
        </div>
        <div className="mt-3 flex items-center gap-2 px-1">
          <span className={`size-2 rounded-full ${status.dotClassName}`} />
          <span className="text-[11px] font-semibold text-white/55">
            {status.label}
          </span>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-5">
        <NavigationGroups workspaceSlug={workspaceSlug} variant="sidebar" />
      </div>

      <div className="shrink-0 border-t border-white/10 p-4">
        <div className="flex items-center gap-2 text-[10px] text-white/35">
          <Store size={13} aria-hidden="true" />
          <span>Gestion professionnelle</span>
        </div>
      </div>
    </aside>
  );
}