/*
path :           components/store/modifiers/ModifierGroupDialog.tsx
tag :            ["store", "modifier", "dialog", "form", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Dialog de création/édition d'un groupe d'options. Mode
                 "create" → createModifierGroup (workspaceId requis).
                 Mode "edit" → updateModifierGroup (group complet requis).
                 Client Component justifié par le form contrôlé.

flow :           open → form → submit → createModifierGroup |
                 updateModifierGroup → toast → close → router.refresh().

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
                   "@/app/store/actions/modifier-actions.ts",
                   "@/components/store/modifiers/ModifierRulesEditor.tsx",
                 ]
imports :        [
                   "react", "next/navigation", "sonner", "lucide-react",
                   "@/app/store/actions/modifier-actions.ts",
                   "@/components/ui/button.tsx", "@/components/ui/dialog.tsx",
                   "@/components/ui/field.ts",
                   "@/components/store/modifiers/ModifierRulesEditor.tsx",
                 ]
exports :        ["ModifierGroupDialog", "ModifierGroupDialogProps"]
useBy :          ["@/components/store/modifiers/ModifierGroupTable.tsx"]

userStories :    [
                   "*en tant que professionnel je veux créer un groupe d'options",
                   "*en tant que professionnel je veux modifier un groupe d'options",
                 ]
status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Pencil } from "lucide-react";

import {
  createModifierGroup,
  updateModifierGroup,
} from "@/app/store/actions/modifier-actions";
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
import { inputClass, labelClass } from "@/components/ui/field";
import { ModifierRulesEditor } from "@/components/store/modifiers/ModifierRulesEditor";

export type ModifierGroupDialogProps =
  | {
      readonly mode: "create";
      readonly workspaceId: string;
      readonly workspaceSlug: string;
      readonly variant?: "default" | "ghost";
    }
  | {
      readonly mode: "edit";
      readonly group: {
        readonly id: string;
        readonly name: string;
        readonly minSelect: number;
        readonly maxSelect: number;
      };
      readonly workspaceSlug: string;
      readonly variant?: "default" | "ghost";
    };

export function ModifierGroupDialog(props: ModifierGroupDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const isEdit = props.mode === "edit";
  const initial = isEdit ? props.group : null;

  const [name, setName] = useState(initial?.name ?? "");
  const [minSelect, setMinSelect] = useState(initial?.minSelect ?? 0);
  const [maxSelect, setMaxSelect] = useState(initial?.maxSelect ?? 1);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      toast.error("Le nom est requis");
      return;
    }
    if (minSelect > maxSelect) {
      toast.error("minSelect doit être <= maxSelect");
      return;
    }

    setPending(true);
    try {
      if (props.mode === "create") {
        const result = await createModifierGroup({
          workspaceId: props.workspaceId,
          name: name.trim(),
          minSelect,
          maxSelect,
        });
        if (result.ok) {
          toast.success("Groupe créé");
          setOpen(false);
          router.refresh();
        } else {
          toast.error(result.error);
        }
      } else {
        const result = await updateModifierGroup({
          groupId: props.group.id,
          name: name.trim(),
          minSelect,
          maxSelect,
        });
        if (result.ok) {
          toast.success("Groupe mis à jour");
          setOpen(false);
          router.refresh();
        } else {
          toast.error(result.error);
        }
      }
    } finally {
      setPending(false);
    }
  }

  const trigger =
    props.variant === "ghost" ? (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-label={isEdit ? `Modifier ${initial?.name}` : "Nouveau groupe"}
      >
        {isEdit ? (
          <Pencil className="size-4" aria-hidden="true" />
        ) : (
          <Plus className="size-4" aria-hidden="true" />
        )}
      </Button>
    ) : (
      <Button type="button" size="sm">
        {isEdit ? (
          <>
            <Pencil className="size-4" aria-hidden="true" /> Modifier
          </>
        ) : (
          <>
            <Plus className="size-4" aria-hidden="true" /> Nouveau groupe
          </>
        )}
      </Button>
    );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? `Modifier « ${props.group.name} »` : "Nouveau groupe"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Mettez à jour les règles du groupe."
              : "Créez un groupe d'options (ex. « Choisis ta sauce »)."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="group-name" className={labelClass}>
              Nom *
            </label>
            <input
              id="group-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={pending}
              className={inputClass}
            />
          </div>

          <ModifierRulesEditor
            minSelect={minSelect}
            maxSelect={maxSelect}
            onChange={(next) => {
              setMinSelect(next.minSelect);
              setMaxSelect(next.maxSelect);
            }}
            disabled={pending}
          />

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

export default ModifierGroupDialog;