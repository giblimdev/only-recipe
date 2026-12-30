/*
path :           components/store/workspaces/workspace-status.ts
tag :            ["store", "workspace", "status", "config"]
projectId:       <MiamMiamListo>
type:            config
generic:         false

role:            Table de correspondance statut Workspace → libellés et classes
                 Tailwind (badge + point coloré). Partagée entre le layout, la
                 sidebar et le header de contexte pour éviter la duplication.

flow:            import { WORKSPACE_STATUS, getWorkspaceStatus } → usage direct.

ecosystem:       Workspace = [
                   "@/app/store/[workspaceSlug]/layout.tsx",
                   "@/app/store/[workspaceSlug]/page.tsx",
                   "@/components/store/workspaces/StoreWorkspaceShell.tsx",
                   "@/components/store/workspaces/WorkspaceSidebar.tsx",
                   "@/components/store/workspaces/workspace-status.ts",
                   "@/lib/server/store/workspaces/queries.ts",
                   "@/lib/server/store/workspaces/runtime.ts",
                 ]
relatedFiles:    ["@/components/store/workspaces/StoreWorkspaceShell.tsx",
                  "@/components/store/workspaces/WorkspaceSidebar.tsx"]
imports:         []
exports:         ["WORKSPACE_STATUS", "getWorkspaceStatus", "WorkspaceStatusMeta"]

useBy:           ["@/components/store/workspaces/StoreWorkspaceShell.tsx",
                  "@/components/store/workspaces/WorkspaceSidebar.tsx"]

userStories:     ["*en tant que professionnel je veux identifier clairement le statut de mon Workspace"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

export type WorkspaceStatusMeta = {
  readonly label: string;
  readonly className: string;
  readonly dotClassName: string;
};

export const WORKSPACE_STATUS: Record<string, WorkspaceStatusMeta> = {
  ACTIVE: {
    label: "Actif",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dotClassName: "bg-emerald-500",
  },
  PENDING_REVIEW: {
    label: "En validation",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
    dotClassName: "bg-amber-500",
  },
  SUSPENDED: {
    label: "Suspendu",
    className: "bg-rose-50 text-rose-700 ring-rose-200",
    dotClassName: "bg-rose-500",
  },
  ARCHIVED: {
    label: "Archivé",
    className: "bg-slate-100 text-slate-700 ring-slate-200",
    dotClassName: "bg-slate-500",
  },
};

export function getWorkspaceStatus(status: string): WorkspaceStatusMeta {
  return (
    WORKSPACE_STATUS[status] ?? {
      label: status,
      className: "bg-slate-100 text-slate-700 ring-slate-200",
      dotClassName: "bg-slate-500",
    }
  );
}