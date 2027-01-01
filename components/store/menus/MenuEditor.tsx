/*
path :           components/store/menus/MenuEditor.tsx
tag :            ["store", "menu", "editor", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Éditeur principal du menu : liste des sections
                 réordonnables, chacune rendue par MenuSectionEditor.
                 Bouton « Ajouter une section » qui ouvre
                 MenuSectionDialog (création).
                 [FIX] reorderMenuSections reçoit { menuId, type,
                 orderedIds } (aligné sur menuReorderSchema).
                 [FIX] workspaceSlug retiré des props (inutilisé).

flow :           menu → sections triées par displayOrder →
                 MenuSectionEditor[] ; réordonnancement via up/down →
                 reorderMenuSections → refresh ; ajout →
                 MenuSectionDialog (create) → refresh.

ecosystem :      Menu = [ ... identique à lib/validations/store/menu.ts ... ]

relatedFiles :   [
                   "@/app/store/actions/menu-actions.ts",
                   "@/components/store/menus/MenuSectionEditor.tsx",
                   "@/components/store/menus/MenuSectionDialog.tsx",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "lucide-react",
                   "@/app/store/actions/menu-actions",
                   "@/components/ui/button",
                   "@/components/store/menus/MenuSectionEditor",
                   "@/components/store/menus/MenuSectionDialog",
                 ]

exports :        ["MenuEditor", "MenuEditorProps"]

useBy :          ["@/components/store/menus/MenuTabs.tsx"]

userStories :    ["*en tant que professionnel je veux organiser les sections de mon menu"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus } from "lucide-react";

import { reorderMenuSections } from "@/app/store/actions/menu-actions";
import { Button } from "@/components/ui/button";
import { MenuSectionEditor } from "@/components/store/menus/MenuSectionEditor";
import { MenuSectionDialog } from "@/components/store/menus/MenuSectionDialog";

type EditorSection = React.ComponentProps<typeof MenuSectionEditor>["section"];

type MenuShape = {
  readonly id: string;
  readonly workspaceId: string;
  readonly brandId: string;
  readonly name: string;
  readonly sections?: readonly EditorSection[];
};

export type MenuEditorProps = {
  readonly menu: MenuShape;
  readonly workspaceId: string;
  readonly brandId: string;
};

export function MenuEditor({
  menu,
  workspaceId,
  brandId,
}: MenuEditorProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const sections = (menu.sections ?? [])
    .slice()
    .sort((a, b) => a.displayOrder - b.displayOrder);

  async function handleMoveSection(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;

    const reordered = sections.slice();
    [reordered[index], reordered[target]] = [
      reordered[target],
      reordered[index],
    ];

    setPending(true);
    try {
      const res = await reorderMenuSections({
        menuId: menu.id,
        type: "sections",
        orderedIds: reordered.map((s) => s.id),
      });
      if (res.ok) {
        router.refresh();
      } else {
        toast.error(res.error);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Sections ({sections.length})
          </h2>
          <p className="text-xs text-muted-foreground">
            Réorganisez les sections et leurs articles.
          </p>
        </div>

        <MenuSectionDialog
          mode="create"
          menuId={menu.id}
          trigger={
            <Button type="button" size="sm" disabled={pending}>
              <Plus className="size-4" aria-hidden="true" />
              Ajouter une section
            </Button>
          }
        />
      </header>

      {sections.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/60 bg-muted/30 p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Aucune section. Ajoutez-en une pour commencer à construire le
            menu.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {sections.map((section, index) => (
            <MenuSectionEditor
              key={section.id}
              section={section}
              menuId={menu.id}
              brandId={brandId}
              workspaceId={workspaceId}
              index={index}
              total={sections.length}
              onMoveUp={() => handleMoveSection(index, -1)}
              onMoveDown={() => handleMoveSection(index, 1)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default MenuEditor;