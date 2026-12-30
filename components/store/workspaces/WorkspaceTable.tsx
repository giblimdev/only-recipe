/*
path :           components/store/workspaces/WorkspaceTable.tsx
tag :            ["store", "workspace", "table", "server-component", "merchant-design"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Vue liste des Workspaces accessibles à l'utilisateur.

                 Présente :
                 - avatar et nom du Workspace ;
                 - slug ;
                 - statut ;
                 - rôle du membre ;
                 - description ;
                 - accès au dashboard ;
                 - accès aux paramètres ;
                 - archivage conditionné au rôle OWNER.

                 Direction artistique :
                 - identité MiaMiamListo inspirée de Rappi ;
                 - orange corail #FF5A36 ;
                 - surfaces blanches ;
                 - en-tête gris clair ;
                 - badges sémantiques ;
                 - bordures discrètes ;
                 - interactions accessibles.

                 La vue liste conserve les mêmes informations
                 et les mêmes règles d'autorisation que WorkspaceCard.

flow :           workspaces[]
                   → WorkspaceTable
                     → ligne Workspace
                       → /store/[workspaceSlug]
                       → /store/[workspaceSlug]/settings
                       → WorkspaceArchiveDialog

ecosystem :      Workspace = [
                   "@/app/store/page.tsx",
                   "@/components/store/workspaces/WorkspaceCard.tsx",
                   "@/components/store/workspaces/WorkspaceTable.tsx",
                   "@/components/store/workspaces/WorkspaceArchiveDialog.tsx",
                   "@/lib/server/store/workspaces/queries.ts",
                 ]

relatedFiles :   [
                   "@/components/store/workspaces/WorkspaceArchiveDialog.tsx",
                   "@/components/store/workspaces/WorkspaceCard.tsx",
                   "@/lib/server/store/workspaces/queries.ts",
                 ]

imports :        [
                   "next/link",
                   "lucide-react",
                   "@/lib/server/store/workspaces/queries",
                   "@/components/store/workspaces/WorkspaceArchiveDialog",
                 ]

exports :        [
                   "WorkspaceTable",
                   "WorkspaceTableProps",
                   "default"
                 ]

useBy :          ["@/app/store/page.tsx"]

userStories :    [
                   "*en tant que professionnel je veux consulter mes Workspaces en liste",
                   "*en tant que professionnel je veux identifier le statut et le rôle de chaque Workspace",
                   "*en tant que professionnel je veux accéder au dashboard d'un Workspace",
                   "*en tant que propriétaire je veux administrer et archiver mon Workspace"
                 ]

constraints :    [
                   "Respecter les rôles OWNER, ADMIN, MEMBER et GUEST",
                   "Les paramètres sont accessibles uniquement à OWNER et ADMIN",
                   "L'archivage est accessible uniquement à OWNER",
                   "Ne pas confondre Workspace, Brand et Site",
                   "Ne pas charger de données Prisma dans ce composant",
                   "Conserver les actions de confirmation dans WorkspaceArchiveDialog"
                 ]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import Link from "next/link";

import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock3,
  Crown,
  Settings2,
  ShieldCheck,
  UserRound,
  UserRoundPlus,
  type LucideIcon,
} from "lucide-react";

import type { WorkspaceForUser } from "@/lib/server/store/workspaces/queries";

import { WorkspaceArchiveDialog } from "@/components/store/workspaces/WorkspaceArchiveDialog";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type WorkspaceTableProps = {
  readonly workspaces: readonly WorkspaceForUser[];
};

type BadgeDefinition = {
  readonly label: string;
  readonly className: string;
  readonly icon?: LucideIcon;
};

/* ------------------------------------------------------------------ */
/* Status configuration                                                */
/* ------------------------------------------------------------------ */

const STATUS_MAP: Record<string, BadgeDefinition> = {
  ACTIVE: {
    label: "Actif",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
    icon: CheckCircle2,
  },

  PENDING_REVIEW: {
    label: "En validation",
    className: "bg-amber-50 text-amber-700 ring-amber-200/70",
    icon: Clock3,
  },

  SUSPENDED: {
    label: "Suspendu",
    className: "bg-rose-50 text-rose-700 ring-rose-200/70",
  },

  ARCHIVED: {
    label: "Archivé",
    className: "bg-slate-100 text-slate-600 ring-slate-200",
  },
};

/* ------------------------------------------------------------------ */
/* Role configuration                                                  */
/* ------------------------------------------------------------------ */

const ROLE_MAP: Record<string, BadgeDefinition> = {
  OWNER: {
    label: "Propriétaire",
    className: "bg-violet-50 text-violet-700 ring-violet-200/70",
    icon: Crown,
  },

  ADMIN: {
    label: "Administrateur",
    className: "bg-sky-50 text-sky-700 ring-sky-200/70",
    icon: ShieldCheck,
  },

  MEMBER: {
    label: "Membre",
    className: "bg-slate-100 text-slate-700 ring-slate-200",
    icon: UserRound,
  },

  GUEST: {
    label: "Invité",
    className: "bg-[#F6F7F9] text-[#747B87] ring-[#E8EAF0]",
    icon: UserRoundPlus,
  },
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function getInitial(name: string): string {
  return name.trim().charAt(0).toLocaleUpperCase("fr") || "W";
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function WorkspaceTable({ workspaces }: WorkspaceTableProps) {
  return (
    <div
      className="
        w-full overflow-hidden rounded-2xl
        border border-[#EAECF0] bg-white
        shadow-[0_2px_8px_rgba(32,36,45,0.035)]
      "
    >
      {/* ============================================================ */}
      {/* TABLE CONTAINER                                               */}
      {/* ============================================================ */}

      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse text-sm">
          <caption className="sr-only">
            Liste des espaces professionnels accessibles à l'utilisateur, avec
            leur statut, leur rôle et les actions disponibles.
          </caption>

          {/* ======================================================== */}
          {/* HEADER                                                    */}
          {/* ======================================================== */}

          <thead>
            <tr className="border-b border-[#EAECF0] bg-[#F8F9FB]">
              <th
                scope="col"
                className="
                  px-5 py-4 text-left
                  text-[10px] font-bold uppercase
                  tracking-[0.13em] text-[#89909B]
                  sm:px-6
                "
              >
                Espace professionnel
              </th>

              <th
                scope="col"
                className="
                  px-4 py-4 text-left
                  text-[10px] font-bold uppercase
                  tracking-[0.13em] text-[#89909B]
                "
              >
                Statut
              </th>

              <th
                scope="col"
                className="
                  px-4 py-4 text-left
                  text-[10px] font-bold uppercase
                  tracking-[0.13em] text-[#89909B]
                "
              >
                Votre rôle
              </th>

              <th
                scope="col"
                className="
                  px-4 py-4 text-left
                  text-[10px] font-bold uppercase
                  tracking-[0.13em] text-[#89909B]
                "
              >
                Description
              </th>

              <th
                scope="col"
                className="
                  px-5 py-4 text-right
                  text-[10px] font-bold uppercase
                  tracking-[0.13em] text-[#89909B]
                  sm:px-6
                "
              >
                Actions
              </th>
            </tr>
          </thead>

          {/* ======================================================== */}
          {/* BODY                                                      */}
          {/* ======================================================== */}

          <tbody className="divide-y divide-[#EEF0F3]">
            {workspaces.map((workspace) => {
              /* ---------------------------------------------------- */
              /* Status                                                */
              /* ---------------------------------------------------- */

              const statusDef = STATUS_MAP[workspace.status] ?? {
                label: workspace.status,
                className: "bg-slate-100 text-slate-700 ring-slate-200",
              };

              const StatusIcon = statusDef.icon;

              /* ---------------------------------------------------- */
              /* Role                                                  */
              /* ---------------------------------------------------- */

              const roleDef = ROLE_MAP[workspace.role] ?? {
                label: workspace.role,
                className: "bg-slate-100 text-slate-700 ring-slate-200",
              };

              const RoleIcon = roleDef.icon;

              /* ---------------------------------------------------- */
              /* Permissions                                           */
              /* ---------------------------------------------------- */

              const canManage =
                workspace.role === "OWNER" || workspace.role === "ADMIN";

              const canArchive =
                workspace.role === "OWNER" && workspace.status !== "ARCHIVED";

              /* ---------------------------------------------------- */
              /* URLs                                                  */
              /* ---------------------------------------------------- */

              const href = `/store/${workspace.slug}`;

              const settingsHref = `${href}/settings`;

              /* ---------------------------------------------------- */
              /* Row                                                  */
              /* ---------------------------------------------------- */

              return (
                <tr
                  key={workspace.id}
                  className="
                    group transition-colors duration-150
                    hover:bg-[#FFFAF8]
                  "
                >
                  {/* ------------------------------------------------ */}
                  {/* Workspace identity                               */}
                  {/* ------------------------------------------------ */}

                  <td className="px-5 py-4 sm:px-6">
                    <div className="flex min-w-[220px] items-center gap-3">
                      <div
                        aria-hidden="true"
                        className="
                          flex size-11 shrink-0
                          items-center justify-center
                          rounded-xl bg-[#FFF0EC]
                          text-base font-extrabold
                          text-[#FF5A36]
                          ring-1 ring-inset ring-[#FFE0D7]
                          transition-colors
                          group-hover:bg-[#FFE6DE]
                        "
                      >
                        {getInitial(workspace.name)}
                      </div>

                      <div className="min-w-0 flex-1">
                        <Link
                          href={href}
                          className="
                            inline-flex max-w-full items-center gap-1
                            font-bold text-[#20242D]
                            transition-colors
                            hover:text-[#FF5A36]
                            focus-visible:rounded-sm
                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-[#FF5A36]
                          "
                        >
                          <span className="truncate">{workspace.name}</span>

                          <ArrowUpRight
                            size={14}
                            aria-hidden="true"
                            className="
                              shrink-0 opacity-0
                              transition-opacity
                              group-hover:opacity-100
                            "
                          />
                        </Link>

                        <p
                          className="mt-1 truncate text-xs text-[#9299A5]"
                          title={workspace.slug}
                        >
                          /{workspace.slug}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* ------------------------------------------------ */}
                  {/* Status                                            */}
                  {/* ------------------------------------------------ */}

                  <td className="px-4 py-4">
                    <span
                      className={`
                        inline-flex items-center gap-1.5
                        whitespace-nowrap rounded-full
                        px-3 py-1.5 text-[11px] font-bold
                        ring-1 ring-inset
                        ${statusDef.className}
                      `}
                    >
                      {StatusIcon ? (
                        <StatusIcon size={13} aria-hidden="true" />
                      ) : null}

                      {statusDef.label}
                    </span>
                  </td>

                  {/* ------------------------------------------------ */}
                  {/* Role                                              */}
                  {/* ------------------------------------------------ */}

                  <td className="px-4 py-4">
                    <span
                      className={`
                        inline-flex items-center gap-1.5
                        whitespace-nowrap rounded-full
                        px-3 py-1.5 text-[11px] font-bold
                        ring-1 ring-inset
                        ${roleDef.className}
                      `}
                    >
                      {RoleIcon ? (
                        <RoleIcon size={13} aria-hidden="true" />
                      ) : null}

                      {roleDef.label}
                    </span>
                  </td>

                  {/* ------------------------------------------------ */}
                  {/* Description                                       */}
                  {/* ------------------------------------------------ */}

                  <td className="max-w-[280px] px-4 py-4">
                    <p
                      className="truncate text-sm text-[#747B87]"
                      title={workspace.description ?? undefined}
                    >
                      {workspace.description || (
                        <span className="italic text-[#A1A7B1]">
                          Aucune description
                        </span>
                      )}
                    </p>
                  </td>

                  {/* ------------------------------------------------ */}
                  {/* Actions                                           */}
                  {/* ------------------------------------------------ */}

                  <td className="px-5 py-4 sm:px-6">
                    <div className="flex items-center justify-end gap-1.5">
                      {/* Open Workspace */}

                      <Link
                        href={href}
                        className="
                          inline-flex h-9 items-center
                          justify-center gap-1.5
                          whitespace-nowrap rounded-lg
                          bg-[#FF5A36] px-3
                          text-xs font-bold text-white
                          shadow-sm shadow-[#FF5A36]/10
                          transition-all
                          hover:bg-[#E94F2D]
                          hover:shadow-md
                          focus-visible:outline-none
                          focus-visible:ring-2
                          focus-visible:ring-[#FF5A36]
                          focus-visible:ring-offset-2
                        "
                      >
                        Ouvrir
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </Link>

                      {/* Settings */}

                      {canManage ? (
                        <Link
                          href={settingsHref}
                          aria-label={`Paramètres de ${workspace.name}`}
                          title="Paramètres du Workspace"
                          className="
                            inline-flex size-9 shrink-0
                            items-center justify-center
                            rounded-lg text-[#747B87]
                            transition-colors
                            hover:bg-[#FFF0EC]
                            hover:text-[#FF5A36]
                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-[#FF5A36]
                            focus-visible:ring-offset-2
                          "
                        >
                          <Settings2 size={17} aria-hidden="true" />
                        </Link>
                      ) : null}

                      {/* Archive */}

                      {canArchive ? (
                        <WorkspaceArchiveDialog
                          workspaceId={workspace.id}
                          workspaceName={workspace.name}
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

      {/* ============================================================ */}
      {/* FOOTER                                                       */}
      {/* ============================================================ */}

      <div
        className="
          flex flex-col gap-2
          border-t border-[#EAECF0]
          bg-[#FCFCFD] px-5 py-3
          sm:flex-row sm:items-center
          sm:justify-between sm:px-6
        "
      >
        <div className="flex items-center gap-2 text-xs text-[#9299A5]">
          <Building2 size={14} aria-hidden="true" />

          <span>
            {workspaces.length} espace{workspaces.length > 1 ? "s" : ""}{" "}
            professionnel{workspaces.length > 1 ? "s" : ""}
          </span>
        </div>

        <p className="text-xs text-[#9299A5]">MiaMiamListo Merchant Center</p>
      </div>
    </div>
  );
}

export default WorkspaceTable;
