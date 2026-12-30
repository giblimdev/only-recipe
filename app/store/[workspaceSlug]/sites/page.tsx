/*
path :           app/store/[workspaceSlug]/sites/page.tsx
tag :            ["store", "workspace", "sites", "organisation", "list"]
projectId:       <MiamMiamListo>
type:            page
generic:         false

role:            Page de listing des établissements d'un Workspace. Vérifie la
                 session et l'appartenance au Workspace, récupère les sites
                 accessibles selon le rôle (listSiteRowsForUser), autorise la
                 gestion aux OWNER | ADMIN (SiteDialog) et masque les compteurs
                 opérationnels aux MEMBER (isBrandScoped) via
                 showOperationalCounts. Rend l'en-tête de module, le SiteDialog
                 si autorisé, le SiteTable et une note de consultation pour les
                 rôles limités.

flow:            SitesPage (Suspense) → SitesContent →
                 getStoreSession (redirect login) → getStoreWorkspaceBySlug
                 (notFound) → getStoreMembership (rôle) →
                 canManage = OWNER | ADMIN · isBrandScoped = MEMBER →
                 listSiteRowsForUser({ workspaceId, userId, role }) → rendu
                 header + SiteDialog (si canManage) + SiteTable
                 (showOperationalCounts = !isBrandScoped) + note (si !canManage).

ecosystem:       Workspace = [
                   "@/app/store/[workspaceSlug]/brands/page.tsx",
                   "@/app/store/[workspaceSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/sites/page.tsx",
                   "@/lib/server/store/workspaces/dashboard.ts",
                   "@/lib/server/store/workspaces/organization.ts",
                   "@/lib/server/store/workspaces/queries.ts",
                   "@/lib/server/store/workspaces/runtime.ts",
                 ]
relatedFiles:    ["@/lib/server/store/workspaces/runtime.ts",
                  "@/lib/server/store/workspaces/organization.ts",
                  "@/components/store/sites/SiteDialog.tsx",
                  "@/components/store/sites/SiteTable.tsx"]
imports:         ["react (Suspense)",
                  "next/navigation (notFound, redirect)",
                  "lucide-react (MapPin)",
                  "@/lib/server/store/workspaces/runtime (getStoreSession, getStoreMembership, getStoreWorkspaceBySlug)",
                  "@/lib/server/store/workspaces/organization (listSiteRowsForUser)",
                  "@/components/store/sites/SiteDialog (SiteDialog)",
                  "@/components/store/sites/SiteTable (SiteTable)"]
exports:         ["default (SitesPage)"]

useBy:           []

userStories:     ["*en tant que membre je veux consulter les établissements de mon workspace",
                  "*en tant qu'administrateur je veux créer un établissement depuis la liste"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { MapPin } from "lucide-react";

import {
  getStoreSession,
  getStoreMembership,
  getStoreWorkspaceBySlug,
} from "@/lib/server/store/workspaces/runtime";
import { listSiteRowsForUser } from "@/lib/server/store/workspaces/organization";
import { SiteDialog } from "@/components/store/sites/SiteDialog";
import { SiteTable } from "@/components/store/sites/SiteTable";

type PageProps = { readonly params: Promise<{ workspaceSlug: string }> };

export default function SitesPage({ params }: PageProps) {
  return (
    <Suspense fallback={<ModuleSkeleton />}>
      <SitesContent params={params} />
    </Suspense>
  );
}

async function SitesContent({ params }: PageProps) {
  const { workspaceSlug } = await params;
  const session = await getStoreSession();
  if (!session?.user?.id) redirect("/auth/login");

  const workspace = await getStoreWorkspaceBySlug(workspaceSlug);
  if (!workspace || workspace.deletedAt) notFound();
  const membership = await getStoreMembership(workspace.id, session.user.id);
  const canManage = membership.role === "OWNER" || membership.role === "ADMIN";
  const isBrandScoped = membership.role === "MEMBER";
  const items = await listSiteRowsForUser({
    workspaceId: workspace.id,
    userId: session.user.id,
    role: membership.role,
  });

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FF5A36]">
            <MapPin size={14} /> Organisation
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#20242D]">
            Établissements
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Consultez les cuisines, points de retrait et établissements associés
            aux marques.
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Workspace : {workspace.name} · {items.length} établissement
            {items.length > 1 ? "s" : ""}
          </p>
        </div>
        {canManage ? <SiteDialog workspaceId={workspace.id} /> : null}
      </header>
      <section aria-label="Liste des établissements">
        <SiteTable
          items={items}
          workspaceId={workspace.id}
          canManage={canManage}
          showOperationalCounts={!isBrandScoped}
        />
      </section>
      {!canManage ? (
        <p className="text-xs text-muted-foreground">
          Consultation limitée aux établissements associés aux marques de votre
          périmètre. Les modifications sont réservées aux administrateurs du
          Workspace.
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