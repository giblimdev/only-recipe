/*
path :           components/store/menus/MenuDuplicateDialog.tsx
tag :            ["store", "menu", "dialog", "duplicate", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Confirmation de duplication d'un menu. Champ optionnel
                 "nom du clone". Appelle duplicateMenu (slug auto-généré
                 par l'action) puis toast + navigation vers le clone.

flow :           open → saisir nom → duplicateMenu → toast →
                 router.push vers la fiche du clone.

ecosystem :      Menu = [ ... identique à menus/page.tsx ... ]

relatedFiles :   ["@/app/store/actions/menu-actions.ts"]

imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "lucide-react",
                   "@/app/store/actions/menu-actions",
                   "@/components/ui/button",
                   "@/components/ui/dialog",
                 ]

exports :        ["MenuDuplicateDialog", "MenuDuplicateDialogProps"]

useBy :          [
                   "@/components/store/menus/MenuTable.tsx",
                   "@/components/store/menus/MenuHeader.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux dupliquer un menu"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Copy } from "lucide-react";

import { duplicateMenu } from "@/app/store/actions/menu-actions";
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

export type MenuDuplicateDialogProps = {
  readonly menuId: string;
  readonly menuName: string;
  readonly workspaceSlug: string;
  readonly variant?: "default" | "ghost" | "menu";
};

const FIELD_CLASS =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function MenuDuplicateDialog({
  menuId,
  menuName,
  workspaceSlug,
  variant = "default",
}: MenuDuplicateDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [newName, setNewName] = useState(`${menuName} (copie)`);

  async function handleConfirm() {
    setPending(true);
    try {
      const res = await duplicateMenu({
        id: menuId,
        newName: newName.trim() || undefined,
      });
      if (res.ok && res.data) {
        toast.success("Menu dupliqué");
        setOpen(false);
        router.push(`/store/${workspaceSlug}/menus/${res.data.MenuSlug}`);
      } else if (!res.ok) {
        toast.error(res.error);
      }
    } finally {
      setPending(false);
    }
  }

  const triggerNode =
    variant === "menu" ? (
      <button
        type="button"
        className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-sm hover:bg-accent"
      >
        <Copy className="size-4" aria-hidden="true" />
        Dupliquer
      </button>
    ) : variant === "ghost" ? (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-label={`Dupliquer ${menuName}`}
      >
        <Copy className="size-4" aria-hidden="true" />
      </Button>
    ) : (
      <Button type="button" variant="outline" size="sm">
        Dupliquer
      </Button>
    );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={triggerNode} />
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Dupliquer « {menuName} » ?</DialogTitle>
          <DialogDescription>
            Une copie sera créée avec toutes les sections et articles. Le slug
            sera auto-généré.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-1">
          <label
            htmlFor="dup-menu-name"
            className="text-sm font-medium text-foreground"
          >
            Nom du clone
          </label>
          <input
            id="dup-menu-name"
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            disabled={pending}
            className={FIELD_CLASS}
          />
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
          <Button type="button" onClick={handleConfirm} disabled={pending}>
            {pending ? "Duplication…" : "Dupliquer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default MenuDuplicateDialog;
