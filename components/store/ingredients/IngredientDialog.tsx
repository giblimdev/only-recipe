/*
path :           components/store/ingredients/IngredientDialog.tsx
tag :            ["store", "ingredient", "dialog", "form", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Dialog de création/édition d'un ingrédient. Mode "create"
                 → createIngredient. Mode "edit" → updateIngredient.
                 Inclut PurchasePricingFields (aperçu unitPrice).
                 Import Unit depuis @/lib/generated/prisma.
                 Client Component justifié par le form contrôlé.

flow :           open → form → submit → action → toast → close → refresh.

ecosystem :      Ingredient = [
                   "@/app/store/[workspaceSlug]/ingredient-categories/page.tsx",
                   "@/app/store/[workspaceSlug]/ingredients/[ingredientSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/ingredients/page.tsx",
                   "@/app/store/actions/ingredient-actions.ts",
                   "@/components/store/ingredients/AllergenBadges.tsx",
                   "@/components/store/ingredients/CostCell.tsx",
                   "@/components/store/ingredients/IngredientAllergenPicker.tsx",
                   "@/components/store/ingredients/IngredientAllergensTab.tsx",
                   "@/components/store/ingredients/IngredientCategoriesTab.tsx",
                   "@/components/store/ingredients/IngredientCategoryPicker.tsx",
                   "@/components/store/ingredients/IngredientConversionEditor.tsx",
                   "@/components/store/ingredients/IngredientConversionsTab.tsx",
                   "@/components/store/ingredients/IngredientDialog.tsx",
                   "@/components/store/ingredients/IngredientFilters.tsx",
                   "@/components/store/ingredients/IngredientHeader.tsx",
                   "@/components/store/ingredients/IngredientImportWizard.tsx",
                   "@/components/store/ingredients/IngredientOverviewTab.tsx",
                   "@/components/store/ingredients/IngredientPurchaseTab.tsx",
                   "@/components/store/ingredients/IngredientRecipeUsageTab.tsx",
                   "@/components/store/ingredients/IngredientSourceRecipeTab.tsx",
                   "@/components/store/ingredients/IngredientStockTab.tsx",
                   "@/components/store/ingredients/IngredientTable.tsx",
                   "@/components/store/ingredients/IngredientToolbar.tsx",
                   "@/components/store/ingredients/PurchasePricingFields.tsx",
                   "@/components/store/ingredients/UnitBadge.tsx",
                   "@/components/store/recipes/RecipeProductionLink.tsx",
                   "@/lib/server/store/ingredients/queries.ts",
                   "@/lib/validations/store/ingredient.ts",
                 ]

relatedFiles :   [
                   "@/app/store/actions/ingredient-actions.ts",
                   "@/components/store/ingredients/PurchasePricingFields.tsx",
                   "@/lib/server/store/ingredients/queries.ts",
                 ]
imports :        [
                   "react", "next/navigation", "sonner", "lucide-react",
                   "@/lib/generated/prisma",
                   "@/app/store/actions/ingredient-actions.ts",
                   "@/lib/server/store/ingredients/queries.ts",
                   "@/components/ui/button.tsx", "@/components/ui/dialog.tsx",
                   "@/components/ui/field.ts",
                   "@/components/store/ingredients/PurchasePricingFields.tsx",
                 ]
exports :        ["IngredientDialog", "IngredientDialogProps"]
useBy :          [
                   "@/components/store/ingredients/IngredientToolbar.tsx",
                   "@/components/store/ingredients/IngredientHeader.tsx",
                 ]

userStories :    [
                   "*en tant que professionnel je veux créer un ingrédient",
                   "*en tant que professionnel je veux modifier un ingrédient",
                 ]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Pencil } from "lucide-react";
import type { Unit } from "@/lib/generated/prisma/client";

import {
  createIngredient,
  updateIngredient,
} from "@/app/store/actions/ingredient-actions";
import type { getIngredientDetail } from "@/lib/server/store/ingredients/queries";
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
import {
  inputClass,
  labelClass,
  selectClass,
  textareaClass,
} from "@/components/ui/form-field-styles";
import {
  PurchasePricingFields,
  type PurchasePricingValue,
} from "@/components/store/ingredients/PurchasePricingFields";

type IngredientDetail = NonNullable<
  Awaited<ReturnType<typeof getIngredientDetail>>
>;

const UNITS: readonly Unit[] = [
  "G",
  "KG",
  "MG",
  "ML",
  "CL",
  "L",
  "PIECE",
  "CUILLERE_A_CAFE",
  "CUILLERE_A_SOUPE",
  "PINCEE",
  "PORTION",
  "BOTTLE",
  "PACK",
];

export type IngredientDialogProps =
  | {
      readonly mode: "create";
      readonly workspaceId: string;
      readonly workspaceSlug: string;
      readonly variant?: "default" | "menu";
    }
  | {
      readonly mode: "edit";
      readonly workspaceSlug: string;
      readonly ingredient: IngredientDetail;
      readonly variant?: "default" | "menu";
    };

export function IngredientDialog(props: IngredientDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const isEdit = props.mode === "edit";
  const initial = isEdit ? props.ingredient : null;

  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [defaultUnit, setDefaultUnit] = useState<Unit>(
    (initial?.defaultUnit as Unit | undefined) ?? "G",
  );
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [displayOrder, setDisplayOrder] = useState(
    initial?.displayOrder?.toString() ?? "0",
  );

  const [purchase, setPurchase] = useState<PurchasePricingValue>({
    purchaseUnit: (initial?.purchaseUnit as Unit | null) ?? "",
    purchaseQuantity: initial?.purchaseQuantity?.toString() ?? "",
    purchasePrice: initial?.purchasePrice?.toString() ?? "",
  });

  const conversions =
    initial?.conversions?.map((c) => ({
      unit: c.unit as Unit,
      factor: Number(c.factor),
    })) ?? [];

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      toast.error("Le nom est requis");
      return;
    }
    const displayOrderNum = Number(displayOrder);
    if (!Number.isFinite(displayOrderNum) || displayOrderNum < 0) {
      toast.error("displayOrder doit être un entier positif");
      return;
    }

    setPending(true);
    try {
      if (props.mode === "create") {
        const result = await createIngredient({
          workspaceId: props.workspaceId,
          name: name.trim(),
          description: description.trim() || undefined,
          imageUrl: imageUrl.trim() || undefined,
          defaultUnit,
          isActive,
          displayOrder: displayOrderNum,
          purchaseUnit: purchase.purchaseUnit || undefined,
          purchaseQuantity: purchase.purchaseQuantity
            ? Number(purchase.purchaseQuantity)
            : undefined,
          purchasePrice: purchase.purchasePrice
            ? Number(purchase.purchasePrice)
            : undefined,
          unitPrice: 0,
        });
        if (result.ok) {
          toast.success("Ingrédient créé");
          setOpen(false);
          router.refresh();
        } else {
          toast.error(result.error);
        }
      } else {
        const result = await updateIngredient({
          ingredientId: props.ingredient.id,
          name: name.trim(),
          description: description.trim() || undefined,
          imageUrl: imageUrl.trim() || undefined,
          defaultUnit,
          isActive,
          displayOrder: displayOrderNum,
          purchaseUnit: purchase.purchaseUnit || undefined,
          purchaseQuantity: purchase.purchaseQuantity
            ? Number(purchase.purchaseQuantity)
            : undefined,
          purchasePrice: purchase.purchasePrice
            ? Number(purchase.purchasePrice)
            : undefined,
        });
        if (result.ok) {
          toast.success("Ingrédient mis à jour");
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
    props.variant === "menu" ? (
      <button
        type="button"
        className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-sm hover:bg-accent"
      >
        {isEdit ? (
          <Pencil className="size-4" aria-hidden="true" />
        ) : (
          <Plus className="size-4" aria-hidden="true" />
        )}
        {isEdit ? "Modifier" : "Nouvel ingrédient"}
      </button>
    ) : (
      <Button type="button" size="sm">
        {isEdit ? "Modifier" : "Nouvel ingrédient"}
      </Button>
    );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEdit
              ? `Modifier « ${props.ingredient.name} »`
              : "Nouvel ingrédient"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Mettez à jour les informations de l'ingrédient."
              : "Créez un ingrédient dans le référentiel de votre établissement."}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="max-h-[70vh] space-y-4 overflow-y-auto pr-1"
        >
          <div className="space-y-1">
            <label htmlFor="ing-name" className={labelClass}>
              Nom *
            </label>
            <input
              id="ing-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={pending}
              className={inputClass}
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="ing-description" className={labelClass}>
              Description
            </label>
            <textarea
              id="ing-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              disabled={pending}
              className={textareaClass}
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="ing-image" className={labelClass}>
              URL d&apos;image
            </label>
            <input
              id="ing-image"
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              disabled={pending}
              placeholder="https://…"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="ing-unit" className={labelClass}>
                Unité par défaut *
              </label>
              <select
                id="ing-unit"
                value={defaultUnit}
                onChange={(e) => setDefaultUnit(e.target.value as Unit)}
                disabled={pending}
                className={selectClass}
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="ing-order" className={labelClass}>
                Ordre d&apos;affichage
              </label>
              <input
                id="ing-order"
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
                disabled={pending}
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="ing-active"
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              disabled={pending}
              className="size-4 rounded border-border"
            />
            <label htmlFor="ing-active" className={labelClass}>
              Actif
            </label>
          </div>

          <PurchasePricingFields
            defaultUnit={defaultUnit}
            conversions={conversions}
            value={purchase}
            onChange={setPurchase}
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
              {pending ? "Enregistrement…" : isEdit ? "Enregistrer" : "Créer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default IngredientDialog;
