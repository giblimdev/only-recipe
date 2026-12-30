/*
path :           app/store/[workspaceSlug]/layout.tsx
tag :            ["store", "workspace", "layout", "guard", "server-component"]
projectId:       <MiamMiamListo>
type:            layout
generic:         false

role:            Frontière d'authentification, d'autorisation et de rendu du
                 Workspace. Vérifie la session, récupère le Workspace par slug,
                 refuse les Workspaces absents/supprimés, vérifie le Membership
                 ACTIVE, puis assemble StoreWorkspaceShell (sidebar, header, nav
                 mobile, main, footer) autour de children. Tous les accès
                 dynamiques sont sous Suspense (layout exporté synchrone).

flow:            WorkspaceLayout (synchrone) → Suspense
                   ├── WorkspaceLayoutFallback
                   └── WorkspaceLayoutContent → await params → getSession →
                         getWorkspaceBySlug → deletedAt ? notFound →
                         assertMembershipActive (WorkspaceGuardError → notFound)
                         → StoreWorkspaceShell.

ecosystem:       Workspace = [
                   "@/app/store/[workspaceSlug]/layout.tsx",
                   "@/app/store/[workspaceSlug]/page.tsx",
                   "@/components/store/workspaces/StoreWorkspaceShell.tsx",
                   "@/components/store/workspaces/WorkspaceLayoutFallback.tsx",
                   "@/components/store/workspaces/WorkspaceNavigation.tsx",
                   "@/components/store/workspaces/WorkspaceSidebar.tsx",
                   "@/components/store/workspaces/workspace-status.ts",
                   "@/lib/server/store/workspaces/queries.ts",
                   "@/lib/server/store/workspaces/runtime.ts",
                 ]
relatedFiles:    ["@/lib/auth/session.ts",
                  "@/lib/server/store/workspaces/guards.ts",
                  "@/lib/server/store/workspaces/queries.ts",
                  "@/components/store/workspaces/StoreWorkspaceShell.tsx",
                  "@/components/store/workspaces/WorkspaceLayoutFallback.tsx"]
imports:         ["react (Suspense, ReactNode)",
                  "next/navigation (notFound, redirect)",
                  "@/lib/auth/session (getSession)",
                  "@/lib/server/store/workspaces/guards (assertMembershipActive, WorkspaceGuardError)",
                  "@/lib/server/store/workspaces/queries (getWorkspaceBySlug)",
                  "@/components/store/workspaces/StoreWorkspaceShell (StoreWorkspaceShell)",
                  "@/components/store/workspaces/WorkspaceLayoutFallback (WorkspaceLayoutFallback)"]
exports:         ["default (WorkspaceLayout)"]

useBy:           ["Toutes les pages de app/store/[workspaceSlug]/"]

userStories:     ["*en tant que professionnel je veux accéder uniquement aux Workspaces dont je suis membre actif",
                  "*en tant que professionnel je veux retrouver une navigation cohérente dans mon Workspace"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { Suspense, type ReactNode } from "react";
import { notFound, redirect } from "next/navigation";

import { getSession } from "@/lib/auth/session";
import {
  assertMembershipActive,
  WorkspaceGuardError,
} from "@/lib/server/store/workspaces/guards";
import { getWorkspaceBySlug } from "@/lib/server/store/workspaces/queries";
import { StoreWorkspaceShell } from "@/components/store/workspaces/StoreWorkspaceShell";
import { WorkspaceLayoutFallback } from "@/components/store/workspaces/WorkspaceLayoutFallback";

type WorkspaceLayoutProps = {
  readonly children: ReactNode;
  readonly params: Promise<{ workspaceSlug: string }>;
};

export default function WorkspaceLayout({
  children,
  params,
}: WorkspaceLayoutProps) {
  return (
    <Suspense fallback={<WorkspaceLayoutFallback />}>
      <WorkspaceLayoutContent params={params}>
        {children}
      </WorkspaceLayoutContent>
    </Suspense>
  );
}

async function WorkspaceLayoutContent({
  children,
  params,
}: WorkspaceLayoutProps) {
  const { workspaceSlug } = await params;

  const session = await getSession();
  if (!session?.user?.id) redirect("/auth/login");

  const workspace = await getWorkspaceBySlug(workspaceSlug);
  if (!workspace || workspace.deletedAt) notFound();

  try {
    await assertMembershipActive(workspace.id, session.user.id);
  } catch (error) {
    if (error instanceof WorkspaceGuardError) notFound();
    throw error;
  }

  return (
    <StoreWorkspaceShell
      workspaceName={workspace.name}
      workspaceSlug={workspaceSlug}
      workspaceStatus={workspace.status}
    >
      {children}
    </StoreWorkspaceShell>
  );
}