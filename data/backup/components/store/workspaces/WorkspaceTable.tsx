/*
path :           components/store/workspaces/WorkspaceTable.tsx
tag :            ["store", "workspace", "table", "server-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Vue liste (tableau) des établissements. Colonnes :
                 nom + logo, statut, rôle, description, actions.

flow :           workspaces[] → <table>.

ecosystem :      Store = [ ... idem page.tsx ... ]
relatedFiles :   ["@/components/store/workspaces/WorkspaceArchiveDialog.tsx"]
imports :        [
                   "next/link",
                   "lucide-react",
                   "@/lib/server/store/workspaces/queries",
                   "@/components/store/workspaces/WorkspaceArchiveDialog",
                 ]
exports :        ["WorkspaceTable", "WorkspaceTableProps"]
useBy :          ["@/app/store/page.tsx"]
userStories :    ["*en tant que professionnel je veux voir mes établissements en liste"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import Link from "next/link";
import { Settings } from "lucide-react";

import type { WorkspaceForUser } from "@/lib/server/store/workspaces/queries";
import { WorkspaceArchiveDialog } from "@/components/store/workspaces/WorkspaceArchiveDialog";

export type WorkspaceTableProps = {
  readonly workspaces: readonly WorkspaceForUser[];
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

export function WorkspaceTable({ workspaces }: WorkspaceTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border/60 bg-card">
      <table className="w-full text-sm">
        <thead className="border-b border-border/60 bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th scope="col" className="px-4 py-3">
              Établissement
            </th>
            <th scope="col" className="px-4 py-3">
              Statut
            </th>
            <th scope="col" className="px-4 py-3">
              Rôle
            </th>
            <th scope="col" className="px-4 py-3">
              Description
            </th>
            <th scope="col" className="px-4 py-3 text-right">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/40">
          {workspaces.map((w) => {
            const statusDef = STATUS_MAP[w.status] ?? {
              label: w.status,
              className: "bg-slate-100 text-slate-700 ring-slate-200",
            };
            const roleDef = ROLE_MAP[w.role] ?? {
              label: w.role,
              className: "bg-muted text-foreground ring-border",
            };
            const canManage = w.role === "OWNER" || w.role === "ADMIN";
            const canArchive = w.role === "OWNER" && w.status !== "ARCHIVED";

            return (
              <tr key={w.id} className="transition hover:bg-muted/30">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {w.logoUrl ? (
                      <img
                        src={w.logoUrl}
                        alt=""
                        className="size-9 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-semibold text-primary"
                      >
                        {w.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <Link
                        href={`/store/${w.slug}/menus`}
                        className="block truncate font-medium text-foreground hover:underline"
                      >
                        {w.name}
                      </Link>
                      <p className="truncate text-xs text-muted-foreground">
                        /{w.slug}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${statusDef.className}`}
                  >
                    {statusDef.label}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${roleDef.className}`}
                  >
                    {roleDef.label}
                  </span>
                </td>
                <td className="max-w-xs px-4 py-3 text-muted-foreground">
                  <p className="line-clamp-1">{w.description ?? "—"}</p>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/store/${w.slug}/menus`}
                      className="inline-flex h-8 items-center rounded-md border border-border bg-card px-2.5 text-xs font-medium transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      Ouvrir
                    </Link>
                    {canManage ? (
                      <Link
                        href={`/store/${w.slug}/settings`}
                        aria-label={`Paramètres de ${w.name}`}
                        className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        <Settings className="size-4" aria-hidden="true" />
                      </Link>
                    ) : null}
                    {canArchive ? (
                      <WorkspaceArchiveDialog
                        workspaceId={w.id}
                        workspaceName={w.name}
                        variant="ghost"
                      />
                    ) : null}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default WorkspaceTable;
