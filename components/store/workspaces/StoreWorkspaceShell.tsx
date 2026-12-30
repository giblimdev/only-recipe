/*
path :           components/store/workspaces/StoreWorkspaceShell.tsx
tag :            ["store", "workspace", "shell", "layout", "server-component"]
projectId:       <MiamMiamListo>
type:            component
generic:         false

role:            Shell visuel du Workspace : grille sidebar + contenu, header
                 de contexte (fil d'Ariane Merchant Center / Workspace + badge
                 de statut), nav mobile, zone main et pied. Server Component de
                 présentation ; ne fait aucun contrôle d'accès (assuré par le
                 layout).

flow:            StoreWorkspaceShell({ workspace, workspaceSlug, children })
                 → statut via getWorkspaceStatus → rendu WorkspaceSidebar +
                 header contexte + nav mobile (NavigationGroups variant
                 "mobile") + main{children} + footer.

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
relatedFiles:    ["@/components/store/workspaces/WorkspaceSidebar.tsx",
                  "@/components/store/workspaces/WorkspaceNavigation.tsx",
                  "@/components/store/workspaces/workspace-status.ts"]
imports:         ["react (ReactNode)",
                  "next/link (Link)",
                  "lucide-react (ChevronRight, Store)",
                  "@/components/store/workspaces/WorkspaceSidebar (WorkspaceSidebar)",
                  "@/components/store/workspaces/WorkspaceNavigation (NavigationGroups)",
                  "@/components/store/workspaces/workspace-status (getWorkspaceStatus)"]
exports:         ["StoreWorkspaceShell"]

useBy:           ["@/app/store/[workspaceSlug]/layout.tsx"]

userStories:     ["*en tant que professionnel je veux retrouver une navigation cohérente dans mon Workspace",
                  "*en tant que professionnel je veux identifier clairement le Workspace courant"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight, Store } from "lucide-react";

import { WorkspaceSidebar } from "@/components/store/workspaces/WorkspaceSidebar";
import { NavigationGroups } from "@/components/store/workspaces/WorkspaceNavigation";
import { getWorkspaceStatus } from "@/components/store/workspaces/workspace-status";

export function StoreWorkspaceShell({
  workspaceName,
  workspaceSlug,
  workspaceStatus,
  children,
}: {
  readonly workspaceName: string;
  readonly workspaceSlug: string;
  readonly workspaceStatus: string;
  readonly children: ReactNode;
}) {
  const status = getWorkspaceStatus(workspaceStatus);
  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#20242D]">
      <div className="mx-auto w-full max-w-[1800px] px-3 py-4 sm:px-5 lg:px-7">
        <div className="grid min-w-0 gap-4 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-6">
          <WorkspaceSidebar
            workspaceName={workspaceName}
            workspaceSlug={workspaceSlug}
            workspaceStatus={workspaceStatus}
          />

          <div className="min-w-0 space-y-4">
            <header className="flex min-h-[72px] items-center justify-between gap-3 rounded-2xl border border-[#EAECF0] bg-white px-4 py-3 shadow-sm sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0EC] text-[#FF5A36] lg:hidden">
                  <Store size={19} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#9299A5]">
                    <Link
                      href="/store"
                      className="transition hover:text-[#FF5A36]"
                    >
                      Merchant Center
                    </Link>
                    <ChevronRight size={12} aria-hidden="true" />
                    <span className="truncate font-semibold text-[#747B87]">
                      {workspaceName}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-sm font-bold text-[#20242D]">
                    Espace professionnel
                  </p>
                </div>
              </div>
              <div
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-[11px] font-bold ring-1 ring-inset ${status.className}`}
              >
                <span className={`size-2 rounded-full ${status.dotClassName}`} />
                <span className="hidden sm:inline">{status.label}</span>
              </div>
            </header>

            <nav
              aria-label="Navigation rapide"
              className="overflow-x-auto rounded-xl border border-[#EAECF0] bg-white p-2 shadow-sm lg:hidden"
            >
              <NavigationGroups workspaceSlug={workspaceSlug} variant="mobile" />
            </nav>

            <main className="min-w-0">{children}</main>

            <footer className="flex flex-col gap-1 border-t border-[#E8EAF0] px-1 py-4 text-[10px] text-[#9AA0AA] sm:flex-row sm:items-center sm:justify-between">
              <span>MiaMiamListo Merchant Center</span>
              <span>Espace : {workspaceName}</span>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}