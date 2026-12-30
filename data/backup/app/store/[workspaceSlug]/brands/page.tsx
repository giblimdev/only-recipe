/*
path :           app/store/[workspaceSlug]/brands/page.tsx
tag :            ["store", "workspace", "brands", "organisation", "list"]
projectId:       <MiamMiamListo>
type:            page
generic:         false

role:            Page de listing des marques d'un Workspace. Vérifie la session
                 et l'appartenance au Workspace, puis récupère les marques
                 accessibles par l'utilisateur (listBrandRowsForUser) et le rôle
                 du Membership pour autoriser ou non la gestion (OWNER | ADMIN).
                 Rend l'en-tête de module, le bouton BrandDialog si autorisé, le
                 BrandTable et une note de consultation pour les rôles limités.

flow:            BrandsPage (Suspense) → BrandsContent →
                 getStoreSession (redirect login) → getStoreWorkspaceBySlug
                 (notFound) → getStoreMembership (rôle) →
                 canManage = OWNER | ADMIN → listBrandRowsForUser({ workspaceId,
                 userId }) → rendu header + BrandDialog (si canManage) +
                 BrandTable + note de limitation (si !canManage).

ecosystem:       Workspace = [
                   "@/app/store/[workspaceSlug]/brands/page.tsx",
                   "@/app/store/[workspaceSlug]/page.tsx",
                   "@/lib/server/store/workspaces/dashboard.ts",
                   "@/lib/server/store/workspaces/organization.ts",
                   "@/lib/server/store/workspaces/queries.ts",
                   "@/lib/server/store/workspaces/runtime.ts",
                 ]
relatedFiles:    ["@/lib/server/store/workspaces/runtime.ts",
                  "@/lib/server/store/workspaces/organization.ts",
                  "@/components/store/brands/BrandDialog.tsx",
                  "@/components/store/brands/BrandTable.tsx"]
imports:         ["react (Suspense)",
                  "next/navigation (notFound, redirect)",
                  "lucide-react (Tag)",
                  "@/lib/server/store/workspaces/runtime (getStoreSession, getStoreMembership, getStoreWorkspaceBySlug)",
                  "@/lib/server/store/workspaces/organization (listBrandRowsForUser)",
                  "@/components/store/brands/BrandDialog (BrandDialog)",
                  "@/components/store/brands/BrandTable (BrandTable)"]
exports:         ["default (BrandsPage)"]

useBy:           []

userStories:     ["*en tant que membre je veux consulter les marques de mon workspace",
                  "*en tant qu'administrateur je veux créer une marque depuis la liste"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { Tag } from "lucide-react";

import {
  getStoreSession,
  getStoreMembership,
  getStoreWorkspaceBySlug,
} from "@/lib/server/store/workspaces/runtime";
import { listBrandRowsForUser } from "@/lib/server/store/workspaces/organization";
import { BrandDialog } from "@/components/store/brands/BrandDialog";
import { BrandTable } from "@/components/store/brands/BrandTable";

type PageProps = { readonly params: Promise<{ workspaceSlug: string }> };

export default function BrandsPage({ params }: PageProps) {
  return (
    <Suspense fallback={<ModuleSkeleton />}>
      <BrandsContent params={params} />
    </Suspense>
  );
}

async function BrandsContent({ params }: PageProps) {
  const { workspaceSlug } = await params;
  const session = await getStoreSession();
  if (!session?.user?.id) redirect("/auth/login");

  const workspace = await getStoreWorkspaceBySlug(workspaceSlug);
  if (!workspace || workspace.deletedAt) notFound();
  const membership = await getStoreMembership(workspace.id, session.user.id);
  const canManage = membership.role === "OWNER" || membership.role === "ADMIN";
  const items = await listBrandRowsForUser({
    workspaceId: workspace.id,
    userId: session.user.id,
  });

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FF5A36]">
            <Tag size={14} /> Organisation
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#20242D]">
            Marques
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Gérez les enseignes commerciales du Workspace et leurs rattachements
            aux établissements.
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Workspace : {workspace.name} · {items.length} marque
            {items.length > 1 ? "s" : ""} accessible
            {items.length > 1 ? "s" : ""}
          </p>
        </div>
        {canManage ? <BrandDialog workspaceId={workspace.id} /> : null}
      </header>
      <section aria-label="Liste des marques">
        <BrandTable
          items={items}
          workspaceId={workspace.id}
          canManage={canManage}
        />
      </section>
      {!canManage ? (
        <p className="text-xs text-muted-foreground">
          Consultation limitée aux marques autorisées par vos équipes. Les
          modifications sont réservées aux administrateurs du Workspace.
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
