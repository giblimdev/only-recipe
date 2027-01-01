/*
path :           components/store/menus/MenuItemDialog.tsx
tag :            ["store", "menu", "item", "dialog", "form", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Dialog de création/édition d'un article. Édition par id
                 (pas de route dédiée). Champs : nom, description,
                 image, flags alimentaires, prix (MenuItemPricingFields),
                 recette (MenuItemRecipePicker), multiplicateur,
                 statut (Disponible/Indisponible/Archivé),
                 ordre d'affichage.
                 Affiche MenuItemMarginPreview (G13) à jour à chaque
                 modification. Appelle upsertMenuItem.
                 [FIX] description et imageUrl envoyées `null` (et non
                 `undefined`) pour permettre l'effacement en edit.
                 [FIX] select `status` ajouté (manque Lot 3 — un article
                 créé était toujours AVAILABLE).
                 [FIX] champ `displayOrder` ajouté (accepté par
                 menuItemCreateSchema/menuItemUpdateSchema).

flow :           mode create|edit → form → upsertMenuItem → toast +
                 router.refresh() + close.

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
                   "@/app/store/actions/menu-actions.ts",
                   "@/components/store/menus/MenuItemPricingFields.tsx",
                   "@/components/store/menus/MenuItemRecipePicker.tsx",
                   "@/components/store/menus/MenuItemMarginPreview.tsx",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "@/app/store/actions/menu-actions",
                   "@/components/ui/button",
                   "@/components/ui/dialog",
                   "@/components/store/menus/MenuItemPricingFields",
                   "@/components/store/menus/MenuItemRecipePicker",
                   "@/components/store/menus/MenuItemMarginPreview",
                 ]

exports :        ["MenuItemDialog", "MenuItemDialogProps", "MenuItemShape"]

useBy :          [
                   "@/components/store/menus/MenuSectionEditor.tsx",
                   "@/components/store/menus/MenuItemCard.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux ajouter ou modifier un article de menu"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { upsertMenuItem } from "@/app/store/actions/menu-actions";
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
  MenuItemPricingFields,
  type MenuItemPricingValue,
} from "@/components/store/menus/MenuItemPricingFields";
import { MenuItemRecipePicker } from "@/components/store/menus/MenuItemRecipePicker";
import { MenuItemMarginPreview } from "@/components/store/menus/MenuItemMarginPreview";

export type MenuItemShape = {
  readonly id: string;
  readonly name: string;
  readonly description: string | null;
  readonly imageUrl: string | null;
  readonly sellingPrice: number | string;
  readonly taxRate: number | string;
  readonly recipeMultiplier: number | string;
  readonly recipeId: string | null;
  readonly isVegetarian: boolean;
  readonly isVegan: boolean;
  readonly isSpicy: boolean;
  readonly isGlutenFree: boolean;
  readonly isAlcoholic: boolean;
  readonly displayOrder: number;
  readonly status?: "AVAILABLE" | "UNAVAILABLE" | "ARCHIVED";
  readonly recipe?: {
    readonly id: string;
    readonly title: string;
    readonly estimatedCost: number | string | null;
    readonly costStale: boolean;
    readonly yieldQuantity: number | string | null;
    readonly yieldUnit: string | null;
  } | null;
};

export type MenuItemDialogProps = {
  readonly mode: "create" | "edit";
  readonly sectionId: string;
  readonly brandId: string;
  readonly workspaceId: string;
  readonly item?: MenuItemShape;
  readonly trigger?: React.ReactElement;
};

const FIELD_CLASS =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

const FLAG_FIELDS = [
  { key: "isVegetarian" as const, label: "Végétarien" },
  { key: "isVegan" as const, label: "Végan" },
  { key: "isSpicy" as const, label: "Épicé" },
  { key: "isGlutenFree" as const, label: "Sans gluten" },
  { key: "isAlcoholic" as const, label: "Alcoolisé" },
];

const STATUS_OPTIONS = [
  { value: "AVAILABLE", label: "Disponible" },
  { value: "UNAVAILABLE", label: "Indisponible" },
  { value: "ARCHIVED", label: "Archivé" },
] as const;

export function MenuItemDialog({
  mode,
  sectionId,
  brandId,
  workspaceId,
  item,
  trigger,
}: MenuItemDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const isEdit = mode === "edit" && item != null;

  const [name, setName] = useState(item?.name ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [imageUrl, setImageUrl] = useState(item?.imageUrl ?? "");
  const [pricing, setPricing] = useState<MenuItemPricingValue>({
    sellingPrice: item ? String(item.sellingPrice) : "",
    taxRate: item ? String(item.taxRate) : "10",
    recipeMultiplier: item ? String(item.recipeMultiplier) : "1",
  });
  const [recipeId, setRecipeId] = useState<string | null>(
    item?.recipeId ?? null,
  );
  const [recipe, setRecipe] = useState<
    | {
        estimatedCost: number | null;
        costStale: boolean;
        yieldQuantity: number | null;
      }
    | null
  >(() =>
    item?.recipe
      ? {
          estimatedCost:
            item.recipe.estimatedCost != null
              ? Number(item.recipe.estimatedCost)
              : null,
          costStale: item.recipe.costStale,
          yieldQuantity:
            item.recipe.yieldQuantity != null
              ? Number(item.recipe.yieldQuantity)
              : null,
        }
      : null,
  );
  const [status, setStatus] = useState<"AVAILABLE" | "UNAVAILABLE" | "ARCHIVED">(
    item?.status ?? "AVAILABLE",
  );
  const [displayOrder, setDisplayOrder] = useState(
    item?.displayOrder != null ? String(item.displayOrder) : "",
  );

  const [flags, setFlags] = useState({
    isVegetarian: item?.isVegetarian ?? false,
    isVegan: item?.isVegan ?? false,
    isSpicy: item?.isSpicy ?? false,
    isGlutenFree: item?.isGlutenFree ?? false,
    isAlcoholic: item?.isAlcoholic ?? false,
  });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!name.trim()) {
      toast.error("Le nom est requis");
      return;
    }
    const price = Number(pricing.sellingPrice);
    if (!Number.isFinite(price) || price < 0) {
      toast.error("Prix de vente invalide");
      return;
    }
    const tax = Number(pricing.taxRate);
    if (!Number.isFinite(tax) || tax < 0 || tax > 100) {
      toast.error("TVA invalide");
      return;
    }
    const mult = Number(pricing.recipeMultiplier);
    if (!Number.isFinite(mult) || mult <= 0) {
      toast.error("Multiplicateur invalide");
      return;
    }
    const parsedOrder =
      displayOrder.trim() === "" ? undefined : Number(displayOrder);
    if (
      parsedOrder !== undefined &&
      (!Number.isInteger(parsedOrder) || parsedOrder < 0)
    ) {
      toast.error("Ordre d'affichage invalide");
      return;
    }

    setPending(true);
    try {
      const res = await upsertMenuItem({
        ...(isEdit ? { id: item.id } : {}),
        sectionId,
        recipeId,
        name: name.trim(),
        description: description.trim() || null,
        imageUrl: imageUrl.trim() || null,
        sellingPrice: price,
        taxRate: tax,
        recipeMultiplier: mult,
        status,
        ...(parsedOrder !== undefined ? { displayOrder: parsedOrder } : {}),
        ...flags,
      });

      if (res.ok) {
        toast.success(isEdit ? "Article mis à jour" : "Article créé");
        setOpen(false);
        router.refresh();
      } else {
        toast.error(res.error);
      }
    } finally {
      setPending(false);
    }
  }

  const triggerNode: React.ReactElement =
    trigger ?? (
      <Button type="button" size="sm">
        {isEdit ? "Modifier" : "Ajouter un article"}
      </Button>
    );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={triggerNode} />
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? `Modifier « ${item.name} »` : "Nouvel article"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Mettez à jour les informations de l'article."
              : "Créez un article dans cette section."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label
              htmlFor="item-name"
              className="text-sm font-medium text-foreground"
            >
              Nom *
            </label>
            <input
              id="item-name"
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
              htmlFor="item-description"
              className="text-sm font-medium text-foreground"
            >
              Description
            </label>
            <textarea
              id="item-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              disabled={pending}
              className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="item-image"
              className="text-sm font-medium text-foreground"
            >
              Image (URL)
            </label>
            <input
              id="item-image"
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              disabled={pending}
              className={FIELD_CLASS}
            />
          </div>

          <MenuItemRecipePicker
            workspaceId={workspaceId}
            brandId={brandId}
            value={recipeId}
            onChange={(id, picked) => {
              setRecipeId(id);
              setRecipe(
                picked
                  ? {
                      estimatedCost: picked.estimatedCost,
                      costStale: picked.costStale,
                      yieldQuantity: picked.yieldQuantity,
                    }
                  : null,
              );
            }}
            disabled={pending}
          />

          <MenuItemPricingFields
            value={pricing}
            onChange={setPricing}
            disabled={pending}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor="item-status"
                className="text-sm font-medium text-foreground"
              >
                Statut
              </label>
              <select
                id="item-status"
                value={status}
                onChange={(e) =>
                  setStatus(
                    e.target.value as
                      | "AVAILABLE"
                      | "UNAVAILABLE"
                      | "ARCHIVED",
                  )
                }
                disabled={pending}
                className={FIELD_CLASS}
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="item-display-order"
                className="text-sm font-medium text-foreground"
              >
                Ordre d&apos;affichage
              </label>
              <input
                id="item-display-order"
                type="number"
                min={0}
                step={1}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
                placeholder="0"
                disabled={pending}
                className={FIELD_CLASS}
              />
            </div>
          </div>

          <MenuItemMarginPreview
            sellingPrice={pricing.sellingPrice}
            recipeMultiplier={pricing.recipeMultiplier}
            recipe={recipe}
          />

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-foreground">
              Attributs
            </legend>
            <div className="flex flex-wrap gap-3">
              {FLAG_FIELDS.map(({ key, label }) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center gap-2 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={flags[key]}
                    onChange={(e) =>
                      setFlags((prev) => ({
                        ...prev,
                        [key]: e.target.checked,
                      }))
                    }
                    disabled={pending}
                    className="size-4 rounded border-border"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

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

export default MenuItemDialog;