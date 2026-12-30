/*
path :           components/store/ingredients/IngredientCreateForm.tsx
tag :            ["store", "ingredient", "create", "form", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Formulaire de création d'ingrédient (page dédiée).
                 Champs alignés sur ingredientCreateSchema + sélection
                 multi-catégories. Appelle createIngredient, toast, puis
                 redirige vers la liste.

flow :           submit → validation locale → createIngredient →
                 toast → router.push(/ingredients) + refresh.

ecosystem :      Ingredient = [ ... identique à IngredientDialog.tsx ... ]

relatedFiles :   [
                   "@/app/store/[workspaceSlug]/ingredient/new/page.tsx",
                   "@/app/store/actions/ingredient-actions.ts",
                   "@/components/store/ingredients/PurchasePricingFields.tsx",
                 ]

imports :        [
                   "react", "next/navigation", "sonner",
                   "@/lib/generated/prisma",
                   "@/app/store/actions/ingredient-actions.ts",
                   "@/components/ui/button.tsx",
                   "@/components/ui/form-field-styles.ts",
                   "@/components/store/ingredients/PurchasePricingFields.tsx",
                 ]

exports :        ["IngredientCreateForm", "IngredientCreateFormProps"]

useBy :          ["@/app/store/[workspaceSlug]/ingredient/new/page.tsx"]

userStories :    ["*en tant que professionnel je veux créer un ingrédient"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Unit } from "@/lib/generated/prisma/client";

import { createIngredient } from "@/app/store/actions/ingredient-actions";
import { Button } from "@/components/ui/button";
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
import type { CategoryOption } from "@/components/store/ingredients/IngredientCategoryPicker";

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

export type IngredientCreateFormProps = {
  readonly workspaceId: string;
  readonly workspaceSlug: string;
  readonly categories: readonly CategoryOption[];
};

export function IngredientCreateForm({
  workspaceId,
  workspaceSlug,
  categories,
}: IngredientCreateFormProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [defaultUnit, setDefaultUnit] = useState<Unit>("G");
  const [isActive, setIsActive] = useState(true);
  const [displayOrder, setDisplayOrder] = useState("0");
  const [categoryIds, setCategoryIds] = useState<Set<string>>(() => new Set());

  const [purchase, setPurchase] = useState<PurchasePricingValue>({
    purchaseUnit: "",
    purchaseQuantity: "",
    purchasePrice: "",
  });

  function toggleCategory(id: string) {
    setCategoryIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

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

    const hasQty = purchase.purchaseQuantity !== "";
    const hasPrice = purchase.purchasePrice !== "";
    if (hasQty !== hasPrice) {
      toast.error(
        "purchaseQuantity et purchasePrice doivent être fournis ensemble",
      );
      return;
    }

    setPending(true);
    try {
      const result = await createIngredient({
        workspaceId,
        name: name.trim(),
        description: description.trim() || undefined,
        imageUrl: imageUrl.trim() || undefined,
        defaultUnit,
        isActive,
        displayOrder: displayOrderNum,
        purchaseUnit: purchase.purchaseUnit || undefined,
        purchaseQuantity: hasQty ? Number(purchase.purchaseQuantity) : undefined,
        purchasePrice: hasPrice ? Number(purchase.purchasePrice) : undefined,
        unitPrice: 0,
        categoryIds: categoryIds.size > 0 ? Array.from(categoryIds) : undefined,
      });

      if (result.ok) {
        toast.success("Ingrédient créé");
        router.push(`/store/${workspaceSlug}/ingredients`);
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-[#E8EAF0] bg-white p-5 sm:p-6"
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
          rows={3}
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

      <fieldset disabled={pending} className="space-y-2">
        <legend className={labelClass}>Catégories</legend>
        {categories.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Aucune catégorie disponible.
          </p>
        ) : (
          <ul className="grid gap-2 rounded-xl border border-border/60 bg-muted/20 p-3 sm:grid-cols-2">
            {categories.map((cat) => (
              <li key={cat.id}>
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={categoryIds.has(cat.id)}
                    onChange={() => toggleCategory(cat.id)}
                    className="size-4 rounded border-border"
                  />
                  <span className="text-foreground">{cat.name}</span>
                  {cat.workspaceId === null ? (
                    <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                      global
                    </span>
                  ) : null}
                </label>
              </li>
            ))}
          </ul>
        )}
      </fieldset>

      <PurchasePricingFields
        defaultUnit={defaultUnit}
        conversions={[]}
        value={purchase}
        onChange={setPurchase}
        disabled={pending}
      />

      <div className="flex items-center justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(`/store/${workspaceSlug}/ingredients`)}
          disabled={pending}
        >
          Annuler
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : "Créer"}
        </Button>
      </div>
    </form>
  );
}

export default IngredientCreateForm;