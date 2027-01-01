/*
path :           components/store/menus/MenuItemModifierEditor.tsx
tag :            ["store", "menu", "item", "modifiers", "editor", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Attach/detach des ModifierGroup sur un MenuItem.
                 Dialog qui charge listModifierGroupsForMenu, affiche
                 une liste de cases à cocher, et appelle
                 attachModifierGroup / detachModifierGroup selon les
                 changements.
                 [FIX] res.data ?? [].
                 [FIX] setLoading(true) retiré de l'effect (React 19).
                 loading dérivé : open && !loaded.
                 [FIX] setSelected déplacé dans handleOpenChange
                 (callback événementiel) — plus de setState synchrone
                 dans useEffect.

flow :           open → listModifierGroupsForMenu(workspaceId) →
                 cases à cocher → save → diff → attach/detach par
                 groupe → toast → router.refresh().

ecosystem :      Menu = [
                   "@/app/store/[workspaceSlug]/menus/[menuSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/menus/page.tsx",
                   "@/app/store/actions/menu-actions.ts",
                   "@/components/store/menus/MenuArchiveDialog.tsx",
                   "@/components/store/menus/MenuCustomerPreview.tsx",
                   "@/components/store/menus/MenuDialog.tsx",
                   "@/components/store/menus/MenuDuplicateDialog.tsx",
                   "@/components/store/menus/MenuEditor.tsx",
                   "@/components/store/menus/MenuFilters.tsx",
                   "@/components/store/menus/MenuHeader.tsx",
                   "@/components/store/menus/MenuItemCard.tsx",
                   "@/components/store/menus/MenuItemDialog.tsx",
                   "@/components/store/menus/MenuItemMarginPreview.tsx",
                   "@/components/store/menus/MenuItemModifierEditor.tsx",
                   "@/components/store/menus/MenuItemPricingFields.tsx",
                   "@/components/store/menus/MenuItemRecipePicker.tsx",
                   "@/components/store/menus/MenuSectionDialog.tsx",
                   "@/components/store/menus/MenuSectionEditor.tsx",
                   "@/components/store/menus/MenuSiteAvailability.tsx",
                   "@/components/store/menus/MenuTable.tsx",
                   "@/components/store/menus/MenuTabs.tsx",
                   "@/lib/server/store/menus/queries.ts",
                   "@/lib/validations/store/menu.ts",
                 ]

relatedFiles :   [
                   "@/app/store/actions/modifier-actions.ts",
                   "@/app/store/actions/menu-picker-actions.ts",
                   "@/components/store/menus/MenuItemCard.tsx",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "lucide-react",
                   "@/app/store/actions/modifier-actions",
                   "@/app/store/actions/menu-picker-actions",
                   "@/components/ui/button",
                   "@/components/ui/dialog",
                 ]

exports :        [
                   "MenuItemModifierEditor",
                   "MenuItemModifierEditorProps",
                 ]

useBy :          ["@/components/store/menus/MenuItemCard.tsx"]

userStories :    ["*en tant que professionnel je veux attacher des groupes d'options à un article"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Settings2 } from "lucide-react";

import {
  attachModifierGroup,
  detachModifierGroup,
} from "@/app/store/actions/modifier-actions";
import {
  listModifierGroupsForMenu,
  type PickerModifierGroup,
} from "@/app/store/actions/menu-picker-actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export type MenuItemModifierEditorProps = {
  readonly menuItemId: string;
  readonly itemName: string;
  readonly workspaceId: string;
  readonly currentGroupIds: readonly string[];
};

export function MenuItemModifierEditor({
  menuItemId,
  itemName,
  workspaceId,
  currentGroupIds,
}: MenuItemModifierEditorProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [groups, setGroups] = useState<PickerModifierGroup[]>([]);
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(currentGroupIds),
  );

  const loading = open && !loaded;

  useEffect(() => {
    if (!open || loaded) return;
    let cancelled = false;

    listModifierGroupsForMenu(workspaceId)
      .then((res) => {
        if (cancelled) return;
        if (res.ok) setGroups(res.data ?? []);
        else {
          setGroups([]);
          toast.error(res.error);
        }
      })
      .catch(() => {
        if (!cancelled) setGroups([]);
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, [open, loaded, workspaceId]);

  function handleOpenChange(next: boolean) {
    if (next) {
      setSelected(new Set(currentGroupIds));
    }
    setOpen(next);
  }

  function toggle(groupId: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  }

  async function handleSave() {
    setPending(true);
    const initial = new Set(currentGroupIds);
    const toAttach = Array.from(selected).filter((id) => !initial.has(id));
    const toDetach = Array.from(initial).filter((id) => !selected.has(id));

    try {
      let failed: string | null = null;

      for (const groupId of toAttach) {
        const res = await attachModifierGroup({ menuItemId, groupId });
        if (!res.ok) {
          failed = res.error;
          break;
        }
      }
      if (!failed) {
        for (const groupId of toDetach) {
          const res = await detachModifierGroup({ menuItemId, groupId });
          if (!res.ok) {
            failed = res.error;
            break;
          }
        }
      }

      if (failed) {
        toast.error(failed);
      } else {
        toast.success("Groupes d'options mis à jour");
        setOpen(false);
        router.refresh();
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button
            type="button"
            size="sm"
            variant="ghost"
            aria-label={`Modifier les options de ${itemName}`}
          >
            <Settings2 className="size-4" aria-hidden="true" />
            Options
          </Button>
        }
      />
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Groupes d&apos;options</DialogTitle>
          <DialogDescription>
            Sélectionnez les groupes à proposer pour « {itemName} ».
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-72 overflow-y-auto rounded-lg border border-border/60 bg-card">
          {loading ? (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">
              Chargement…
            </p>
          ) : groups.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">
              Aucun groupe d&apos;options dans ce workspace.
            </p>
          ) : (
            <ul className="divide-y divide-border/40">
              {groups.map((g) => (
                <li key={g.id} className="px-3 py-2">
                  <label className="flex cursor-pointer items-center justify-between gap-2">
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selected.has(g.id)}
                        onChange={() => toggle(g.id)}
                        disabled={pending}
                        className="size-4 rounded border-border"
                      />
                      <span className="text-sm text-foreground">{g.name}</span>
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {g.minSelect}–{g.maxSelect} · {g.modifierCount} option
                      {g.modifierCount > 1 ? "s" : ""}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={pending}
          >
            Annuler
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={pending || loading}
          >
            {pending ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default MenuItemModifierEditor;
