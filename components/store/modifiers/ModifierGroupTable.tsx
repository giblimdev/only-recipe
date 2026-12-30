/*
path :           components/store/modifiers/ModifierGroupTable.tsx
tag :            ["store", "modifier", "table", "list"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Table des groupes d'options. Server Component. Colonnes :
                 nom, règles, options (liste + add/edit via ModifierDialog),
                 usage (nb d'articles), actions (edit groupe). Remplace
                 la grille inline de la page modifier-groups.

flow :           groups[] + ingredients[] → rows → dialogues client
                 (ModifierDialog, ModifierGroupDialog).

ecosystem :      ModifierGroup = [
                   "@/app/store/[workspaceSlug]/modifier-groups/page.tsx",
                   "@/app/store/actions/modifier-actions.ts",
                   "@/components/store/modifiers/ModifierDialog.tsx",
                   "@/components/store/modifiers/ModifierGroupDialog.tsx",
                   "@/components/store/modifiers/ModifierGroupTable.tsx",
                   "@/components/store/modifiers/ModifierIngredientPicker.tsx",
                   "@/components/store/modifiers/ModifierRulesEditor.tsx",
                   "@/lib/server/store/modifiers/queries.ts",
                   "@/lib/validations/store/modifier.ts",
                 ]

relatedFiles :   [
                   "@/components/store/modifiers/ModifierDialog.tsx",
                   "@/components/store/modifiers/ModifierGroupDialog.tsx",
                 ]
imports :        [
                   "@/components/store/modifiers/ModifierDialog.tsx",
                   "@/components/store/modifiers/ModifierGroupDialog.tsx",
                   "@/components/store/modifiers/ModifierIngredientPicker.tsx",
                 ]
exports :        ["ModifierGroupTable", "ModifierGroupTableProps"]
useBy :          ["@/app/store/[workspaceSlug]/modifier-groups/page.tsx"]

userStories :    ["*en tant que professionnel je veux gérer les groupes d'options et leurs modifiers"]
status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { ModifierDialog } from "@/components/store/modifiers/ModifierDialog";
import { ModifierGroupDialog } from "@/components/store/modifiers/ModifierGroupDialog";
import type { IngredientOption } from "@/components/store/modifiers/ModifierIngredientPicker";

export type ModifierGroupRow = {
  readonly id: string;
  readonly name: string;
  readonly minSelect: number;
  readonly maxSelect: number;
  readonly modifiers: readonly {
    readonly id: string;
    readonly groupId: string;
    readonly name: string;
    readonly priceDelta: string | number;
    readonly ingredientId: string | null;
    readonly quantity: string | number | null;
    readonly isAvailable: boolean;
    readonly displayOrder: number;
  }[];
  readonly _count: { readonly menuItems: number };
};

export type ModifierGroupTableProps = {
  readonly groups: readonly ModifierGroupRow[];
  readonly ingredients: readonly IngredientOption[];
  readonly workspaceId: string;
  readonly workspaceSlug: string;
};

export function ModifierGroupTable({
  groups,
  ingredients,
  workspaceId,
  workspaceSlug,
}: ModifierGroupTableProps) {
  if (groups.length === 0) {
    return (
      <div className="space-y-4 rounded-2xl border border-border/60 bg-card p-10 text-center">
        <p className="text-sm text-muted-foreground">
          Aucun groupe d&apos;options pour le moment.
        </p>
        <ModifierGroupDialog
          mode="create"
          workspaceId={workspaceId}
          workspaceSlug={workspaceSlug}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <ModifierGroupDialog
          mode="create"
          workspaceId={workspaceId}
          workspaceSlug={workspaceSlug}
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-border/60 bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-border/60 bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3">Groupe</th>
              <th scope="col" className="px-4 py-3">Règles</th>
              <th scope="col" className="px-4 py-3">Options</th>
              <th scope="col" className="px-4 py-3 text-right">Articles</th>
              <th scope="col" className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {groups.map((group) => (
              <tr key={group.id} className="align-top transition hover:bg-muted/30">
                <td className="px-4 py-3 font-medium text-foreground">
                  {group.name}
                </td>
                <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                  {group.minSelect}–{group.maxSelect}
                </td>
                <td className="px-4 py-3">
                  <ul className="space-y-1">
                    {group.modifiers.map((m) => (
                      <li
                        key={m.id}
                        className="flex items-center justify-between gap-2 text-sm"
                      >
                        <span className="truncate text-foreground">
                          {m.name}
                          {!m.isAvailable ? (
                            <span className="ml-1 text-xs text-muted-foreground">
                              (indispo.)
                            </span>
                          ) : null}
                        </span>
                        <span className="ml-2 flex shrink-0 items-center gap-1">
                          <span className="tabular-nums text-muted-foreground">
                            {Number(m.priceDelta) > 0
                              ? `+${Number(m.priceDelta).toFixed(2)} €`
                              : "—"}
                          </span>
                          <ModifierDialog
                            mode="edit"
                            modifier={m}
                            ingredients={ingredients}
                            workspaceSlug={workspaceSlug}
                            variant="ghost"
                          />
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-2">
                    <ModifierDialog
                      mode="create"
                      groupId={group.id}
                      ingredients={ingredients}
                      workspaceSlug={workspaceSlug}
                      variant="ghost"
                    />
                  </div>
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
                  {group._count.menuItems}
                </td>
                <td className="px-4 py-3 text-right">
                  <ModifierGroupDialog
                    mode="edit"
                    group={group}
                    workspaceSlug={workspaceSlug}
                    variant="ghost"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ModifierGroupTable;