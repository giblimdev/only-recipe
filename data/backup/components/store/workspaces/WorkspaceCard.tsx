/*
path :           components/store/workspaces/WorkspaceCard.tsx
tag :            ["store", "workspace", "card", "server-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Carte d'un établissement : logo/avatar, nom, slug,
                 badges statut + rôle, description, actions
                 (Ouvrir, Paramètres, Archiver).

flow :           workspace → carte avec actions conditionnées au rôle.

ecosystem :      Store = [ ... idem page.tsx ... ]
relatedFiles :   [
                   "@/components/store/workspaces/WorkspaceArchiveDialog.tsx",
                   "@/components/store/workspaces/WorkspaceStatusPill.tsx",
                 ]
imports :        [
                   "next/link",
                   "lucide-react",
                   "@/lib/server/store/workspaces/queries",
                   "@/components/store/workspaces/WorkspaceArchiveDialog",
                 ]
exports :        ["WorkspaceCard", "WorkspaceCardProps"]
useBy :          ["@/app/store/page.tsx"]
userStories :    ["*en tant que professionnel je veux voir une carte par établissement"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import Link from "next/link";
import { Settings } from "lucide-react";

import type { WorkspaceForUser } from "@/lib/server/store/workspaces/queries";
import { WorkspaceArchiveDialog } from "@/components/store/workspaces/WorkspaceArchiveDialog";

export type WorkspaceCardProps = {
  readonly workspace: WorkspaceForUser;
};

const STATUS_MAP: Record<string, { label: string; className: string }> = {
  ACTIVE: {
    label: "Actif",
    className: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  },
  PENDING_REVIEW: {
    label: "En validation",
    className: "bg-amber-100 text-amber-800 ring-amber-200",
  },
  SUSPENDED: {
    label: "Suspendu",
    className: "bg-rose-100 text-rose-800 ring-rose-200",
  },
  ARCHIVED: {
    label: "Archivé",
    className: "bg-slate-100 text-slate-700 ring-slate-200",
  },
};

const ROLE_MAP: Record<string, { label: string; className: string }> = {
  OWNER: {
    label: "Propriétaire",
    className: "bg-violet-100 text-violet-800 ring-violet-200",
  },
  ADMIN: { label: "Admin", className: "bg-sky-100 text-sky-800 ring-sky-200" },
  MEMBER: {
    label: "Membre",
    className: "bg-muted text-foreground ring-border",
  },
  GUEST: {
    label: "Invité",
    className: "bg-muted text-muted-foreground ring-border",
  },
};

export function WorkspaceCard({ workspace }: WorkspaceCardProps) {
  const statusDef = STATUS_MAP[workspace.status] ?? {
    label: workspace.status,
    className: "bg-slate-100 text-slate-700 ring-slate-200",
  };
  const roleDef = ROLE_MAP[workspace.role] ?? {
    label: workspace.role,
    className: "bg-muted text-foreground ring-border",
  };

  const canManage = workspace.role === "OWNER" || workspace.role === "ADMIN";
  const canArchive =
    workspace.role === "OWNER" && workspace.status !== "ARCHIVED";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm transition hover:-translate-y-0.5 hover:border-border hover:shadow-md">
      <Link
        href={`/store/${workspace.slug}/menus`}
        className="flex flex-1 flex-col p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <div className="flex items-start gap-3">
          {workspace.logoUrl ? (
            <img
              src={workspace.logoUrl}
              alt=""
              className="size-11 shrink-0 rounded-lg object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-base font-semibold text-primary"
            >
              {workspace.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-base font-semibold text-foreground group-hover:text-primary">
              {workspace.name}
            </h3>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              /{workspace.slug}
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${statusDef.className}`}
          >
            {statusDef.label}
          </span>
          <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${roleDef.className}`}
          >
            {roleDef.label}
          </span>
        </div>

        {workspace.description ? (
          <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
            {workspace.description}
          </p>
        ) : null}
      </Link>

      <div className="flex items-center justify-between gap-2 border-t border-border/60 px-5 py-3">
        <Link
          href={`/store/${workspace.slug}/menus`}
          className="text-sm font-medium text-primary hover:underline"
        >
          Ouvrir →
        </Link>

        <div className="flex items-center gap-1">
          {canManage ? (
            <Link
              href={`/store/${workspace.slug}/settings`}
              aria-label={`Paramètres de ${workspace.name}`}
              className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <Settings className="size-4" aria-hidden="true" />
            </Link>
          ) : null}

          {canArchive ? (
            <WorkspaceArchiveDialog
              workspaceId={workspace.id}
              workspaceName={workspace.name}
              variant="ghost"
            />
          ) : null}
        </div>
      </div>
    </article>
  );
}

export default WorkspaceCard;
