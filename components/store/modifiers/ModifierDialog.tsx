/*
path :           components/store/modifiers/ModifierDialog.tsx
tag :            ["store", "modifier", "dialog", "form", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Dialog de création/édition/suppression d'un modifier
                 (option) au sein d'un groupe. Utilise upsertModifier
                 pour create/edit et deleteModifier pour suppression.
                 Client Component justifié par le form + état.

flow :           open → form → submit → upsertModifier → toast → close →
                 router.refresh(). En mode edit, propose "Supprimer" qui
                 appelle deleteModifier.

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
                   "@/components/store/modifiers/ModifierIngredientPicker.tsx",
                 ]
imports :        [
                   "react", "next/navigation", "sonner", "lucide-react",
                   "@/app/store/actions/modifier-actions.ts",
                   "@/components/ui/button.tsx", "@/components/ui/dialog.tsx",
                   "@/components/ui/field.ts",
                   "@/components/store/modifiers/ModifierIngredientPicker.tsx",
                 ]
exports :        ["ModifierDialog", "ModifierDialogProps"]
useBy :          ["@/components/store/modifiers/ModifierGroupTable.tsx"]

userStories :    [
                   "*en tant que professionnel je veux créer ou modifier une option",
                   "*en tant que professionnel je veux supprimer une option",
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
import { Plus, Pencil, Trash2 } from "lucide-react";

import {
  upsertModifier,
  deleteModifier,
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
import {
  ModifierIngredientPicker,
  type IngredientOption,
} from "@/components/store/modifiers/ModifierIngredientPicker";

export type ModifierDialogProps =
  | {
      readonly mode: "create";
      readonly groupId: string;
      readonly ingredients: readonly IngredientOption[];
      readonly workspaceSlug: string;
      readonly variant?: "default" | "ghost";
    }
  | {
      readonly mode: "edit";
      readonly modifier: {
        readonly id: string;
        readonly groupId: string;
        readonly name: string;
        readonly priceDelta: string | number;
        readonly ingredientId: string | null;
        readonly quantity: string | number | null;
        readonly isAvailable: boolean;
        readonly displayOrder: number;
      };
      readonly ingredients: readonly IngredientOption[];
      readonly workspaceSlug: string;
      readonly variant?: "default" | "ghost";
    };

export function ModifierDialog(props: ModifierDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const isEdit = props.mode === "edit";
  const initial = isEdit ? props.modifier : null;

  const [name, setName] = useState(initial?.name ?? "");
  const [priceDelta, setPriceDelta] = useState(
    initial?.priceDelta?.toString() ?? "0",
  );
  const [ingredientId, setIngredientId] = useState<string | null>(
    initial?.ingredientId ?? null,
  );
  const [quantity, setQuantity] = useState(
    initial?.quantity?.toString() ?? "",
  );
  const [isAvailable, setIsAvailable] = useState(
    initial?.isAvailable ?? true,
  );
  const [displayOrder, setDisplayOrder] = useState(
    initial?.displayOrder?.toString() ?? "0",
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      toast.error("Le nom est requis");
      return;
    }
    const priceNum = Number(priceDelta);
    if (!Number.isFinite(priceNum)) {
      toast.error("Le prix doit être un nombre");
      return;
    }

    setPending(true);
    try {
      const result = await upsertModifier({
        ...(isEdit ? { id: props.modifier.id } : {}),
        groupId: isEdit ? props.modifier.groupId : props.groupId,
        name: name.trim(),
        priceDelta: priceNum,
        ingredientId,
        quantity: ingredientId && quantity ? Number(quantity) : null,
        isAvailable,
        displayOrder: Number(displayOrder) || 0,
      });
      if (result.ok) {
        toast.success(isEdit ? "Option mise à jour" : "Option créée");
        setOpen(false);
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  async function handleDelete() {
    if (!isEdit) return;
    setPending(true);
    try {
      const result = await deleteModifier({ modifierId: props.modifier.id });
      if (result.ok) {
        toast.success("Option supprimée");
        setOpen(false);
        router.refresh();
      } else {
        toast.error(result.error);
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
        aria-label={isEdit ? `Modifier ${initial?.name}` : "Ajouter une option"}
      >
        {isEdit ? (
          <Pencil className="size-4" aria-hidden="true" />
        ) : (
          <Plus className="size-4" aria-hidden="true" />
        )}
      </Button>
    ) : (
      <Button type="button" size="sm" variant="outline">
        {isEdit ? (
          <>
            <Pencil className="size-4" aria-hidden="true" /> Modifier
          </>
        ) : (
          <>
            <Plus className="size-4" aria-hidden="true" /> Ajouter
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
            {isEdit ? `Modifier « ${props.modifier.name} »` : "Nouvelle option"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Mettez à jour l'option ou supprimez-la."
              : "Ajoutez une option au groupe (ex. « Sauce blanche »)."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="mod-name" className={labelClass}>
              Nom *
            </label>
            <input
              id="mod-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={pending}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="mod-price" className={labelClass}>
                Supplément (€)
              </label>
              <input
                id="mod-price"
                type="number"
                step="0.01"
                min={0}
                value={priceDelta}
                onChange={(e) => setPriceDelta(e.target.value)}
                disabled={pending}
                className={inputClass}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="mod-order" className={labelClass}>
                Ordre d&apos;affichage
              </label>
              <input
                id="mod-order"
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
                disabled={pending}
                className={inputClass}
              />
            </div>
          </div>

          <ModifierIngredientPicker
            ingredients={props.ingredients}
            ingredientId={ingredientId}
            quantity={quantity}
            onChangeIngredient={setIngredientId}
            onChangeQuantity={setQuantity}
            disabled={pending}
          />

          <div className="flex items-center gap-2">
            <input
              id="mod-available"
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
              disabled={pending}
              className="size-4 rounded border-border"
            />
            <label htmlFor="mod-available" className={labelClass}>
              Disponible
            </label>
          </div>

          <DialogFooter className="flex-wrap gap-2">
            {isEdit ? (
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={pending}
                className="sm:mr-auto"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Supprimer
              </Button>
            ) : null}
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

export default ModifierDialog;