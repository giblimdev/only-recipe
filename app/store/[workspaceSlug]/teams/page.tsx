/*
path :           app/store/[workspaceSlug]/teams/page.tsx
tag :            ["store", "workspace", "teams", "organisation", "list"]
projectId:       <MiamMiamListo>
type:            page
generic:         false

role:            Page de listing des équipes d'un Workspace. Vérifie la session
                 et l'appartenance au Workspace, récupère les équipes
                 accessibles selon le rôle (listTeamRowsForUser), autorise la
                 gestion aux OWNER | ADMIN (TeamDialog) et rend le TeamTable
                 avec une note de consultation pour les rôles limités (MEMBER,
                 GUEST).

flow:            TeamsPage (Suspense) → TeamsContent →
                 getStoreSession (redirect login) → getStoreWorkspaceBySlug
                 (notFound) → getStoreMembership (rôle) →
                 canManage = OWNER | ADMIN →
                 listTeamRowsForUser({ workspaceId, userId, role }) → rendu
                 header + TeamDialog (si canManage) + TeamTable + note (si
                 !canManage).

ecosystem:       Workspace = [
                   "@/app/store/[workspaceSlug]/brands/page.tsx",
                   "@/app/store/[workspaceSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/sites/page.tsx",
                   "@/app/store/[workspaceSlug]/teams/page.tsx",
                   "@/lib/server/store/workspaces/dashboard.ts",
                   "@/lib/server/store/workspaces/organization.ts",
                   "@/lib/server/store/workspaces/queries.ts",
                   "@/lib/server/store/workspaces/runtime.ts",
                 ]
relatedFiles:    ["@/lib/server/store/workspaces/runtime.ts",
                  "@/lib/server/store/workspaces/organization.ts",
                  "@/components/store/teams/TeamDialog.tsx",
                  "@/components/store/teams/TeamTable.tsx"]
imports:         ["react (Suspense)",
                  "next/navigation (notFound, redirect)",
                  "lucide-react (Users)",
                  "@/lib/server/store/workspaces/runtime (getStoreSession, getStoreMembership, getStoreWorkspaceBySlug)",
                  "@/lib/server/store/workspaces/organization (listTeamRowsForUser)",
                  "@/components/store/teams/TeamDialog (TeamDialog)",
                  "@/components/store/teams/TeamTable (TeamTable)"]
exports:         ["default (TeamsPage)"]

useBy:           []

userStories:     ["*en tant que membre je veux consulter les équipes de mon workspace",
                  "*en tant qu'administrateur je veux créer une équipe depuis la liste"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { Users } from "lucide-react";

import {
  getStoreSession,
  getStoreMembership,
  getStoreWorkspaceBySlug,
} from "@/lib/server/store/workspaces/runtime";
import { listTeamRowsForUser } from "@/lib/server/store/workspaces/organization";
import { TeamDialog } from "@/components/store/teams/TeamDialog";
import { TeamTable } from "@/components/store/teams/TeamTable";

type PageProps = { readonly params: Promise<{ workspaceSlug: string }> };

export default function TeamsPage({ params }: PageProps) {
  return (
    <Suspense fallback={<ModuleSkeleton />}>
      <TeamsContent params={params} />
    </Suspense>
  );
}

async function TeamsContent({ params }: PageProps) {
  const { workspaceSlug } = await params;
  const session = await getStoreSession();
  if (!session?.user?.id) redirect("/auth/login");

  const workspace = await getStoreWorkspaceBySlug(workspaceSlug);
  if (!workspace || workspace.deletedAt) notFound();
  const membership = await getStoreMembership(workspace.id, session.user.id);
  const canManage = membership.role === "OWNER" || membership.role === "ADMIN";
  const items = await listTeamRowsForUser({
    workspaceId: workspace.id,
    userId: session.user.id,
    role: membership.role,
  });

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FF5A36]">
            <Users size={14} /> Organisation
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#20242D]">
            Équipes
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Organisez les collaborateurs et rattachez les équipes aux marques du
            Workspace.
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Workspace : {workspace.name} · {items.length} équipe
            {items.length > 1 ? "s" : ""}
          </p>
        </div>
        {canManage ? <TeamDialog workspaceId={workspace.id} /> : null}
      </header>
      <section aria-label="Liste des équipes">
        <TeamTable
          items={items}
          workspaceId={workspace.id}
          canManage={canManage}
        />
      </section>
      {!canManage ? (
        <p className="text-xs text-muted-foreground">
          Vous consultez uniquement les équipes auxquelles vous êtes affecté.
          Les modifications sont réservées aux administrateurs du Workspace.
        </p>
      ) : null}
    </div>
  );
}

function ModuleSkeleton() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="h-8 w-48 rounded-lg bg-muted" />
      <div className="h-12 rounded-xl bg-muted" />
      <div className="h-64 rounded-2xl bg-muted" />
    </div>
  );
}