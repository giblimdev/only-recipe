/*
path :           components/store/menus/MenuSectionEditor.tsx
tag :            ["store", "menu", "section", "editor", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Section du menu avec ses articles. Header (nom,
                 description, compteurs), actions (éditer, ajouter un
                 article, supprimer, monter/descendre la section),
                 liste des articles (MenuItemCard) réordonnables.

                 Le réordonnancement des sections est géré par le
                 parent (MenuEditor). Ce composant gère le réordonnancement
                 des articles de sa propre section via reorderMenuItems.

flow :           section → header + actions + items triés par displayOrder
                 → MenuItemCard[] → move up/down → reorderMenuItems →
                 refresh.

ecosystem :      Menu = [ ... identique à menus/page.tsx ... ]

relatedFiles :   [
                   "@/app/store/actions/menu-actions.ts",
                   "@/components/store/menus/MenuItemCard.tsx",
                   "@/components/store/menus/MenuItemDialog.tsx",
                   "@/components/store/menus/MenuSectionDialog.tsx",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "lucide-react",
                   "@/app/store/actions/menu-actions",
                   "@/components/ui/button",
                   "@/components/store/menus/MenuItemCard",
                   "@/components/store/menus/MenuItemDialog",
                   "@/components/store/menus/MenuSectionDialog",
                 ]

exports :        ["MenuSectionEditor", "MenuSectionEditorProps"]

useBy :          ["@/components/store/menus/MenuEditor.tsx"]

userStories :    ["*en tant que professionnel je veux gérer les articles d'une section"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";

import {
  deleteMenuSection,
  reorderMenuItems,
} from "@/app/store/actions/menu-actions";
import { Button } from "@/components/ui/button";
import {
  MenuItemCard,
  type MenuItemCardProps,
} from "@/components/store/menus/MenuItemCard";
import { MenuItemDialog } from "@/components/store/menus/MenuItemDialog";
import { MenuSectionDialog } from "@/components/store/menus/MenuSectionDialog";

type SectionItem = MenuItemCardProps["item"] & {
  readonly displayOrder: number;
};

type SectionShape = {
  readonly id: string;
  readonly name: string;
  readonly description: string | null;
  readonly displayOrder: number;
  readonly isActive?: boolean;
  readonly items?: readonly SectionItem[];
};

export type MenuSectionEditorProps = {
  readonly section: SectionShape;
  readonly menuId: string;
  readonly brandId: string;
  readonly workspaceId: string;
  readonly index: number;
  readonly total: number;
  readonly onMoveUp: () => void;
  readonly onMoveDown: () => void;
};

export function MenuSectionEditor({
  section,
  menuId,
  brandId,
  workspaceId,
  index,
  total,
  onMoveUp,
  onMoveDown,
}: MenuSectionEditorProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const items = (section.items ?? [])
    .slice()
    .sort((a, b) => a.displayOrder - b.displayOrder);

  async function handleDeleteSection() {
    if (
      typeof window !== "undefined" &&
      !window.confirm(
        `Supprimer la section « ${section.name} » ? Tous ses articles seront également supprimés.`,
      )
    ) {
      return;
    }
    setPending(true);
    try {
      const res = await deleteMenuSection({ id: section.id });
      if (res.ok) {
        toast.success("Section supprimée");
        router.refresh();
      } else {
        toast.error(res.error);
      }
    } finally {
      setPending(false);
    }
  }

  async function handleMoveItem(itemIndex: number, direction: -1 | 1) {
    const target = itemIndex + direction;
    if (target < 0 || target >= items.length) return;

    const reordered = items.slice();
    [reordered[itemIndex], reordered[target]] = [
      reordered[target],
      reordered[itemIndex],
    ];

    setPending(true);
    try {
      const res = await reorderMenuItems({
        sectionId: section.id,
        items: reordered.map((it, i) => ({
          id: it.id,
          displayOrder: i,
        })),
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
    <section className="rounded-2xl border border-border/60 bg-card p-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
              Section {index + 1}
            </span>
            <h2 className="truncate text-base font-semibold text-foreground">
              {section.name}
            </h2>
          </div>
          {section.description ? (
            <p className="mt-1 text-xs text-muted-foreground">
              {section.description}
            </p>
          ) : null}
          <p className="mt-1 text-xs text-muted-foreground">
            {items.length} article{items.length > 1 ? "s" : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Monter la section"
            onClick={onMoveUp}
            disabled={pending || index === 0}
          >
            <ArrowUp className="size-4" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Descendre la section"
            onClick={onMoveDown}
            disabled={pending || index === total - 1}
          >
            <ArrowDown className="size-4" aria-hidden="true" />
          </Button>

          <MenuSectionDialog
            mode="edit"
            menuId={menuId}
            section={section}
            trigger={
              <Button type="button" size="sm" variant="ghost">
                <Pencil className="size-4" aria-hidden="true" />
                Éditer
              </Button>
            }
          />

          <Button
            type="button"
            size="sm"
            variant="ghost"
            aria-label="Supprimer la section"
            onClick={handleDeleteSection}
            disabled={pending}
          >
            <Trash2 className="size-4" aria-hidden="true" />
            Supprimer
          </Button>

          <MenuItemDialog
            mode="create"
            sectionId={section.id}
            brandId={brandId}
            workspaceId={workspaceId}
            trigger={
              <Button type="button" size="sm">
                <Plus className="size-4" aria-hidden="true" />
                Ajouter un article
              </Button>
            }
          />
        </div>
      </header>

      {items.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-border/60 bg-muted/30 p-6 text-center">
          <p className="text-sm text-muted-foreground">
            Aucun article dans cette section.
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-2">
          {items.map((item, i) => (
            <MenuItemCard
              key={item.id}
              item={item}
              sectionId={section.id}
              brandId={brandId}
              workspaceId={workspaceId}
              index={i}
              total={items.length}
              onMoveUp={() => handleMoveItem(i, -1)}
              onMoveDown={() => handleMoveItem(i, 1)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

export default MenuSectionEditor;