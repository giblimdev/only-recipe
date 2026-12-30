/*
path :           components/store/workspaces/WorkspaceCard.tsx
tag :            ["store", "workspace", "card", "server-component", "merchant-design"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Carte de présentation d'un Workspace accessible
                 à l'utilisateur authentifié.

                 Présente :
                 - avatar généré à partir du nom ;
                 - nom et slug du Workspace ;
                 - statut opérationnel ;
                 - rôle du membre ;
                 - description ;
                 - accès au dashboard ;
                 - accès aux paramètres ;
                 - archivage conditionné au rôle OWNER.

                 Direction artistique :
                 - identité MiaMiamListo inspirée de Rappi ;
                 - orange corail #FF5A36 ;
                 - surfaces blanches ;
                 - bordures discrètes ;
                 - badges colorés ;
                 - interactions et transitions sobres.

                 Terminologie :
                 Workspace = espace professionnel.
                 Brand = marque.
                 Site = établissement physique.

flow :           WorkspaceForUser
                   → WorkspaceCard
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
                   "@/components/store/workspaces/WorkspaceTable.tsx",
                   "@/lib/server/store/workspaces/queries.ts",
                   "@/app/store/[workspaceSlug]/page.tsx",
                 ]

imports :        [
                   "next/link",
                   "lucide-react",
                   "@/lib/server/store/workspaces/queries",
                   "@/components/store/workspaces/WorkspaceArchiveDialog",
                 ]

exports :        [
                   "WorkspaceCard",
                   "WorkspaceCardProps",
                   "default"
                 ]

useBy :          [
                   "@/app/store/page.tsx"
                 ]

userStories :    [
                   "*en tant que professionnel je veux identifier mes Workspaces",
                   "*en tant que professionnel je veux consulter le statut de mes espaces",
                   "*en tant que professionnel je veux identifier mon rôle dans chaque espace",
                   "*en tant que professionnel je veux ouvrir un Workspace",
                   "*en tant que propriétaire je veux accéder aux paramètres et archiver mon Workspace"
                 ]

constraints :    [
                   "Respecter les rôles OWNER, ADMIN, MEMBER et GUEST",
                   "Ne pas afficher les actions d'administration aux membres non autorisés",
                   "Le dialogue d'archivage reste responsable de sa propre confirmation",
                   "Ne pas imbriquer les boutons d'action dans un lien",
                   "Ne pas confondre Workspace, Brand et Site",
                   "Ne pas charger de données Prisma dans ce composant"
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
} from "lucide-react";

import type { WorkspaceForUser } from "@/lib/server/store/workspaces/queries";

import { WorkspaceArchiveDialog } from "@/components/store/workspaces/WorkspaceArchiveDialog";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type WorkspaceCardProps = {
  readonly workspace: WorkspaceForUser;
};

type BadgeDefinition = {
  readonly label: string;
  readonly className: string;
  readonly icon?: typeof CheckCircle2;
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
  const normalized = name.trim();

  return normalized.charAt(0).toLocaleUpperCase("fr") || "W";
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function WorkspaceCard({ workspace }: WorkspaceCardProps) {
  /* ------------------------------ */
  /* Presentation                   */
  /* ------------------------------ */

  const statusDef = STATUS_MAP[workspace.status] ?? {
    label: workspace.status,
    className: "bg-slate-100 text-slate-700 ring-slate-200",
  };

  const roleDef = ROLE_MAP[workspace.role] ?? {
    label: workspace.role,
    className: "bg-slate-100 text-slate-700 ring-slate-200",
  };

  const StatusIcon = statusDef.icon;
  const RoleIcon = roleDef.icon;

  /* ------------------------------ */
  /* Permissions                    */
  /* ------------------------------ */

  const canManage = workspace.role === "OWNER" || workspace.role === "ADMIN";

  const canArchive =
    workspace.role === "OWNER" && workspace.status !== "ARCHIVED";

  /* ------------------------------ */
  /* Navigation                     */
  /* ------------------------------ */

  const href = `/store/${workspace.slug}`;

  const settingsHref = `${href}/settings`;

  /* ------------------------------ */
  /* Render                         */
  /* ------------------------------ */

  return (
    <article
      className="
        group relative flex h-full flex-col overflow-hidden
        rounded-2xl border border-[#EAECF0] bg-white
        shadow-[0_2px_8px_rgba(32,36,45,0.035)]
        transition-all duration-200
        hover:-translate-y-1
        hover:border-[#FFD1C5]
        hover:shadow-[0_12px_30px_rgba(32,36,45,0.08)]
      "
    >
      {/* ============================================================ */}
      {/* TOP ACCENT                                                    */}
      {/* ============================================================ */}

      <div
        aria-hidden="true"
        className="
          h-1 w-full bg-gradient-to-r
          from-[#FF5A36] via-[#FF795A] to-[#FFB09A]
          opacity-80 transition-opacity
          group-hover:opacity-100
        "
      />

      {/* ============================================================ */}
      {/* MAIN CONTENT                                                  */}
      {/* ============================================================ */}

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {/* ---------------------------------------------------------- */}
        {/* Header                                                      */}
        {/* ---------------------------------------------------------- */}

        <div className="flex items-start gap-3">
          {/* Workspace avatar */}

          <div
            aria-hidden="true"
            className="
              flex size-12 shrink-0 items-center
              justify-center rounded-2xl
              bg-[#FFF0EC] text-lg font-extrabold
              text-[#FF5A36]
              ring-1 ring-inset ring-[#FFE0D7]
              transition-transform duration-200
              group-hover:scale-105
            "
          >
            {getInitial(workspace.name)}
          </div>

          {/* Name and slug */}

          <div className="min-w-0 flex-1 pt-0.5">
            <h3
              className="
                truncate text-base font-extrabold
                tracking-tight text-[#20242D]
                transition-colors
                group-hover:text-[#FF5A36]
              "
              title={workspace.name}
            >
              {workspace.name}
            </h3>

            <p
              className="mt-1 truncate text-xs font-medium text-[#9299A5]"
              title={workspace.slug}
            >
              /{workspace.slug}
            </p>
          </div>

          {/* Open indicator */}

          <div
            aria-hidden="true"
            className="
              flex size-8 shrink-0 items-center
              justify-center rounded-lg
              bg-[#F8F9FB] text-[#9299A5]
              transition-all duration-200
              group-hover:bg-[#FFF0EC]
              group-hover:text-[#FF5A36]
            "
          >
            <ArrowUpRight size={17} />
          </div>
        </div>

        {/* ---------------------------------------------------------- */}
        {/* Status and role                                             */}
        {/* ---------------------------------------------------------- */}

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span
            className={`
              inline-flex items-center gap-1.5
              rounded-full px-3 py-1.5
              text-[11px] font-bold
              ring-1 ring-inset
              ${statusDef.className}
            `}
          >
            {StatusIcon ? <StatusIcon size={13} aria-hidden="true" /> : null}

            {statusDef.label}
          </span>

          <span
            className={`
              inline-flex items-center gap-1.5
              rounded-full px-3 py-1.5
              text-[11px] font-bold
              ring-1 ring-inset
              ${roleDef.className}
            `}
          >
            {RoleIcon ? <RoleIcon size={13} aria-hidden="true" /> : null}

            {roleDef.label}
          </span>
        </div>

        {/* ---------------------------------------------------------- */}
        {/* Description                                                 */}
        {/* ---------------------------------------------------------- */}

        <div className="mt-4 flex-1">
          {workspace.description ? (
            <p
              className="
                line-clamp-3 text-sm leading-6
                text-[#747B87]
              "
            >
              {workspace.description}
            </p>
          ) : (
            <p className="text-sm italic text-[#A1A7B1]">
              Aucun descriptif renseigné.
            </p>
          )}
        </div>

        {/* ---------------------------------------------------------- */}
        {/* Workspace identity                                          */}
        {/* ---------------------------------------------------------- */}

        <div
          className="
            mt-5 flex items-center gap-2
            border-t border-[#EEF0F3] pt-4
            text-xs text-[#9299A5]
          "
        >
          <Building2 size={14} className="shrink-0" aria-hidden="true" />

          <span className="truncate">Espace professionnel</span>
        </div>

        {/* ---------------------------------------------------------- */}
        {/* Main navigation link                                        */}
        {/* ---------------------------------------------------------- */}

        <Link
          href={href}
          aria-label={`Ouvrir l'espace professionnel ${workspace.name}`}
          className="
            mt-4 flex h-11 w-full items-center
            justify-center gap-2 rounded-xl
            bg-[#FF5A36] px-4
            text-sm font-bold text-white
            shadow-sm shadow-[#FF5A36]/15
            transition-all duration-200
            hover:bg-[#E94F2D]
            hover:shadow-md hover:shadow-[#FF5A36]/20
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-[#FF5A36]
            focus-visible:ring-offset-2
          "
        >
          Ouvrir l'espace
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>

      {/* ============================================================ */}
      {/* FOOTER ACTIONS                                                */}
      {/* ============================================================ */}

      {(canManage || canArchive) && (
        <footer
          className="
            flex min-h-14 items-center
            justify-between gap-2
            border-t border-[#EAECF0]
            bg-[#FCFCFD] px-5 py-2
            sm:px-6
          "
        >
          <span className="text-[11px] font-medium text-[#9299A5]">
            Administration
          </span>

          <div className="flex items-center gap-1">
            {/* Settings */}

            {canManage ? (
              <Link
                href={settingsHref}
                aria-label={`Paramètres de ${workspace.name}`}
                title="Paramètres du Workspace"
                className="
                  inline-flex size-9 items-center
                  justify-center rounded-xl
                  text-[#747B87]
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
        </footer>
      )}
    </article>
  );
}

export default WorkspaceCard;
