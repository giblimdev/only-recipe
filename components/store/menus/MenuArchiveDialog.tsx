/*
path :           components/store/menus/MenuArchiveDialog.tsx
tag :            ["store", "menu", "dialog", "archive", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Confirmation d'archivage d'un menu (status → ARCHIVED).
                 Appelle archiveMenu puis toast + refresh.
                 [FIX] archiveMenu attend { menuId } (cf. menu-actions.ts
                 z.object({ menuId: z.string().cuid() })) — l'ancien
                 `{ id: menuId }` échouait à la validation Zod au runtime.

flow :           open → confirm → archiveMenu({ menuId }) → toast →
                 refresh.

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
      const res = await archiveMenu({ menuId });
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