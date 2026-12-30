/*
path :           components/store/menus/MenuArchiveDialog.tsx
tag :            ["store", "menu", "dialog", "archive", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Confirmation d'archivage d'un menu (status → ARCHIVED).
                 Appelle archiveMenu puis toast + refresh.

flow :           open → confirm → archiveMenu → toast → refresh.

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

exports :        ["MenuArchiveDialog", "MenuArchiveDialogProps"]

useBy :          [
                   "@/components/store/menus/MenuTable.tsx",
                   "@/components/store/menus/MenuHeader.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux archiver un menu avec confirmation"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Archive } from "lucide-react";

import { archiveMenu } from "@/app/store/actions/menu-actions";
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

export type MenuArchiveDialogProps = {
  readonly menuId: string;
  readonly menuName: string;
  readonly variant?: "default" | "ghost" | "menu";
};

export function MenuArchiveDialog({
  menuId,
  menuName,
  variant = "default",
}: MenuArchiveDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleConfirm() {
    setPending(true);
    try {
      const res = await archiveMenu({ id: menuId });
      if (res.ok) {
        toast.success("Menu archivé");
        setOpen(false);
        router.refresh();
      } else {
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
        className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-sm text-destructive hover:bg-accent"
      >
        <Archive className="size-4" aria-hidden="true" />
        Archiver
      </button>
    ) : variant === "ghost" ? (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-label={`Archiver ${menuName}`}
      >
        <Archive className="size-4" aria-hidden="true" />
      </Button>
    ) : (
      <Button type="button" variant="destructive" size="sm">
        Archiver
      </Button>
    );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={triggerNode} />
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Archiver « {menuName} » ?</DialogTitle>
          <DialogDescription>
            Le menu sera marqué comme archivé. Il ne sera plus visible
            côté client et ne pourra plus être publié sans restauration
            préalable.
          </DialogDescription>
        </DialogHeader>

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
            variant="destructive"
            onClick={handleConfirm}
            disabled={pending}
          >
            {pending ? "Archivage…" : "Archiver"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default MenuArchiveDialog;