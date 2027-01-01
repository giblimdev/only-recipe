/*
path :           app/store/[workspaceSlug]/settings/page.tsx
tag :            ["store", "workspace", "page", "settings", "stub"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Page « Paramètres » du workspace (stub propre).
                 Charge workspace + settings via getWorkspaceBySlug,
                 vérifie membership. Affiche les informations en lecture
                 seule (nom, slug, statut, locale, timezone) + un message
                 « édition à venir ». Comble le 404 depuis la sidebar.

flow :           params.workspaceSlug → getWorkspaceBySlug → session →
                 assertMembershipActive → rendu lecture seule.

ecosystem :      Workspace = [
                   "@/app/store/[workspaceSlug]/layout.tsx",
                   "@/app/store/[workspaceSlug]/page.tsx",
                   "@/components/store/workspaces/StoreWorkspaceShell.tsx",
                   "@/components/store/workspaces/WorkspaceNavigation.tsx",
                   "@/components/store/workspaces/WorkspaceSidebar.tsx",
                   "@/components/store/workspaces/workspace-status.ts",
                   "@/lib/server/store/workspaces/queries.ts",
                   "@/lib/server/store/workspaces/runtime.ts",
                 ]

relatedFiles :   [
                   "@/lib/server/store/workspaces/guards.ts",
                   "@/components/store/workspaces/workspace-status.ts",
                 ]

imports :        [
                   "next/navigation",
                   "@/lib/auth/session",
                   "@/lib/server/store/workspaces/guards",
                   "@/components/store/workspaces/workspace-status",
                 ]

exports :        ["SettingsPage"]

useBy :          []

userStories :    ["*en tant que professionnel je veux consulter les paramètres de mon espace"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

import { notFound, redirect } from "next/navigation";

import { getSession } from "@/lib/auth/session";
import {
  getWorkspaceBySlug,
  assertMembershipActive,
  WorkspaceGuardError,
} from "@/lib/server/store/workspaces/guards";
import { getWorkspaceStatus } from "@/components/store/workspaces/workspace-status";

type SettingsPageProps = {
  readonly params: Promise<{ workspaceSlug: string }>;
};

export default async function SettingsPage({
  params,
}: SettingsPageProps) {
  const { workspaceSlug } = await params;

  const workspace = await getWorkspaceBySlug(workspaceSlug);
  if (!workspace) notFound();

  const session = await getSession();
  if (!session?.user?.id) {
    redirect(`/auth/login?next=/store/${workspaceSlug}/settings`);
  }

  try {
    await assertMembershipActive(workspace.id, session.user.id);
  } catch (error) {
    if (error instanceof WorkspaceGuardError) {
      redirect(`/store/${workspaceSlug}`);
    }
    throw error;
  }

  const status = getWorkspaceStatus(workspace.status);
  const settings = workspace.settings;

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-xl font-semibold text-foreground">
          Paramètres
        </h1>
        <p className="text-sm text-muted-foreground">
          Informations de votre espace professionnel.
        </p>
      </header>

      <section className="space-y-4 rounded-2xl border border-border/60 bg-card p-5">
        <h2 className="text-base font-semibold text-foreground">
          Identité
        </h2>

        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Nom
            </dt>
            <dd className="mt-1 text-sm font-medium text-foreground">
              {workspace.name}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Slug
            </dt>
            <dd className="mt-1 font-mono text-sm text-foreground">
              {workspace.slug}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Statut
            </dt>
            <dd className="mt-1 flex items-center gap-2 text-sm text-foreground">
              <span
                className={`size-2 rounded-full ${status.dotClassName}`}
                aria-hidden="true"
              />
              {status.label}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Description
            </dt>
            <dd className="mt-1 text-sm text-muted-foreground">
              {workspace.description ?? "—"}
            </dd>
          </div>
        </dl>
      </section>

      <section className="space-y-4 rounded-2xl border border-border/60 bg-card p-5">
        <h2 className="text-base font-semibold text-foreground">
          Préférences
        </h2>

        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Langue
            </dt>
            <dd className="mt-1 text-sm text-foreground">
              {settings?.locale ?? "fr"}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Fuseau horaire
            </dt>
            <dd className="mt-1 text-sm text-foreground">
              {settings?.timezone ?? "Europe/Paris"}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Format de date
            </dt>
            <dd className="mt-1 text-sm text-foreground">
              {settings?.dateFormat ?? "DD/MM/YYYY"}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Commission plateforme
            </dt>
            <dd className="mt-1 text-sm text-foreground">
              {Number(workspace.commissionRate).toFixed(2)} %
            </dd>
          </div>
        </dl>
      </section>

      <p className="text-xs text-muted-foreground">
        L&apos;édition des paramètres sera disponible prochainement.
      </p>
    </div>
  );
}