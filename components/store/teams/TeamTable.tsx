/*
path :           components/store/teams/TeamTable.tsx
tag :            ["store", "teams", "table", "list", "presentation"]
projectId:       <MiamMiamListo>
type:            component
generic:         false

role:            Table de présentation des équipes. Affiche un état vide si
                 aucune équipe, sinon un tableau (nom, slug, description,
                 compteurs collaborateurs / marques, statut) et, si canManage,
                 les actions TeamDialog (édition) et TeamArchiveDialog
                 (archivage). Composant de présentation sans logique métier.

flow:            TeamTable → si items vide : état vide → sinon rendu thead +
                 tbody (map sur items) → actions conditionnelles selon canManage.

ecosystem:       Team = [
                   "@/app/store/[workspaceSlug]/teams/page.tsx",
                   "@/app/store/actions/team-actions.ts",
                   "@/components/store/teams/TeamArchiveDialog.tsx",
                   "@/components/store/teams/TeamDialog.tsx",
                   "@/components/store/teams/TeamTable.tsx",
                   "@/lib/server/store/workspaces/organization.ts",
                 ]
relatedFiles:    ["@/components/store/teams/TeamDialog.tsx",
                  "@/components/store/teams/TeamArchiveDialog.tsx"]
imports:         ["@/components/store/teams/TeamArchiveDialog (TeamArchiveDialog)",
                  "@/components/store/teams/TeamDialog (TeamDialog)"]
exports:         ["TeamTable"]

useBy:           ["@/app/store/[workspaceSlug]/teams/page.tsx"]

userStories:     ["*en tant que membre je veux voir la liste des équipes de mon workspace"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { TeamArchiveDialog } from "@/components/store/teams/TeamArchiveDialog";
import { TeamDialog } from "@/components/store/teams/TeamDialog";

type TeamRow = {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly description: string | null;
  readonly displayOrder: number;
  readonly status: "ACTIVE" | "INACTIVE" | "ARCHIVED";
  readonly _count: { readonly members: number; readonly brands: number };
};

export function TeamTable({
  items,
  workspaceId,
  canManage,
}: {
  readonly items: readonly TeamRow[];
  readonly workspaceId: string;
  readonly canManage: boolean;
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
        <p className="text-sm font-semibold">Aucune équipe accessible</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Les équipes auxquelles vous appartenez apparaîtront ici.
        </p>
      </div>
    );
  }
  return (
    <div className="overflow-x-auto rounded-2xl border border-border/70 bg-card">
      <table className="w-full text-sm">
        <thead className="border-b bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-4 py-3">Équipe</th>
            <th className="px-4 py-3">Collaborateurs</th>
            <th className="px-4 py-3">Marques rattachées</th>
            <th className="px-4 py-3">Statut</th>
            {canManage ? (
              <th className="px-4 py-3 text-right">Actions</th>
            ) : null}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {items.map((team) => (
            <tr key={team.id} className="hover:bg-muted/20">
              <td className="px-4 py-3">
                <p className="font-semibold">{team.name}</p>
                <p className="text-xs text-muted-foreground">/{team.slug}</p>
                {team.description ? (
                  <p className="mt-1 max-w-md text-xs text-muted-foreground">
                    {team.description}
                  </p>
                ) : null}
              </td>
              <td className="px-4 py-3 tabular-nums">{team._count.members}</td>
              <td className="px-4 py-3 tabular-nums">{team._count.brands}</td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                    team.status === "ACTIVE"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {team.status === "ACTIVE" ? "Active" : "Inactive"}
                </span>
              </td>
              {canManage ? (
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <TeamDialog workspaceId={workspaceId} team={team} />
                    <TeamArchiveDialog
                      teamId={team.id}
                      teamName={team.name}
                    />
                  </div>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}