/*
path :           components/store/menus/MenuSectionDialog.tsx
tag :            ["store", "menu", "section", "dialog", "form", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Dialog de création/édition d'une section de menu.
                 Appelle upsertMenuSection.

flow :           mode create|edit → form → upsertMenuSection → toast +
                 router.refresh() + close.

ecosystem :      Menu = [ ... identique à menus/page.tsx ... ]

relatedFiles :   [
                   "@/app/store/actions/menu-actions.ts",
                   "@/components/store/menus/MenuEditor.tsx",
                   "@/components/store/menus/MenuSectionEditor.tsx",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "@/app/store/actions/menu-actions",
                   "@/components/ui/button",
                   "@/components/ui/dialog",
                 ]

exports :        ["MenuSectionDialog", "MenuSectionDialogProps"]

useBy :          [
                   "@/components/store/menus/MenuEditor.tsx",
                   "@/components/store/menus/MenuSectionEditor.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux créer ou modifier une section de menu"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { upsertMenuSection } from "@/app/store/actions/menu-actions";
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

export type MenuSectionDialogProps = {
  readonly mode: "create" | "edit";
  readonly menuId: string;
  readonly section?: {
    readonly id: string;
    readonly name: string;
    readonly description: string | null;
  };
  readonly trigger?: React.ReactNode;
};

const FIELD_CLASS =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function MenuSectionDialog({
  mode,
  menuId,
  section,
  trigger,
}: MenuSectionDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const isEdit = mode === "edit" && section != null;
  const [name, setName] = useState(section?.name ?? "");
  const [description, setDescription] = useState(
    section?.description ?? "",
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      toast.error("Le nom est requis");
      return;
    }

    setPending(true);
    try {
      const res = await upsertMenuSection({
        ...(isEdit ? { id: section.id } : {}),
        menuId,
        name: name.trim(),
        description: description.trim() || undefined,
      });
      if (res.ok) {
        toast.success(
          isEdit ? "Section mise à jour" : "Section créée",
        );
        setOpen(false);
        router.refresh();
      } else {
        toast.error(res.error);
      }
    } finally {
      setPending(false);
    }
  }

  const triggerNode = trigger ?? (
    <Button type="button" size="sm" variant={isEdit ? "ghost" : "default"}>
      {isEdit ? "Modifier" : "Ajouter une section"}
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={triggerNode} />
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? `Modifier « ${section.name} »` : "Nouvelle section"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Mettez à jour les informations de la section."
              : "Créez une nouvelle section dans ce menu."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label
              htmlFor="section-name"
              className="text-sm font-medium text-foreground"
            >
              Nom *
            </label>
            <input
              id="section-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={pending}
              className={FIELD_CLASS}
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="section-description"
              className="text-sm font-medium text-foreground"
            >
              Description
            </label>
            <textarea
              id="section-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              disabled={pending}
              className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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
            <Button type="submit" disabled={pending}>
              {pending
                ? "Enregistrement…"
                : isEdit
                  ? "Enregistrer"
                  : "Créer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default MenuSectionDialog;