/*
path :           components/store/menus/MenuItemPricingFields.tsx
tag :            ["store", "menu", "item", "pricing", "form-fields", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Champs contrôlés sellingPrice, taxRate, recipeMultiplier.
                 Utilisé par MenuItemDialog. Montant en euros, TVA en %,
                 multiplicateur en fraction (1 = portion entière de la
                 recette).
                 [FIX] validation visuelle taxRate ajoutée (aria-invalid
                 + message « TVA invalide » si > 100 ou < 0), alignée sur
                 menuItemCreateSchema (taxRate: z.number().min(0).max(100)).

flow :           value → inputs → onChange(next) → parent (dialog).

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

relatedFiles :   ["@/components/store/menus/MenuItemDialog.tsx"]

imports :        []

exports :        [
                   "MenuItemPricingFields",
                   "MenuItemPricingFieldsProps",
                   "MenuItemPricingValue",
                 ]

useBy :          ["@/components/store/menus/MenuItemDialog.tsx"]

userStories :    ["*en tant que professionnel je veux saisir le prix et la TVA d'un article"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

"use client";

export type MenuItemPricingValue = {
  readonly sellingPrice: string;
  readonly taxRate: string;
  readonly recipeMultiplier: string;
};

export type MenuItemPricingFieldsProps = {
  readonly value: MenuItemPricingValue;
  readonly onChange: (next: MenuItemPricingValue) => void;
  readonly disabled?: boolean;
  readonly idPrefix?: string;
};

const FIELD_CLASS =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function MenuItemPricingFields({
  value,
  onChange,
  disabled = false,
  idPrefix = "pricing",
}: MenuItemPricingFieldsProps) {
  const priceNum = Number(value.sellingPrice);
  const taxNum = Number(value.taxRate);
  const multNum = Number(value.recipeMultiplier);

  const priceInvalid =
    value.sellingPrice.trim() !== "" &&
    (!Number.isFinite(priceNum) || priceNum < 0);
  const taxInvalid =
    value.taxRate.trim() !== "" &&
    (!Number.isFinite(taxNum) || taxNum < 0 || taxNum > 100);
  const multInvalid =
    value.recipeMultiplier.trim() !== "" &&
    (!Number.isFinite(multNum) || multNum <= 0);

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <div className="space-y-1">
        <label
          htmlFor={`${idPrefix}-price`}
          className="text-sm font-medium text-foreground"
        >
          Prix de vente (€)
        </label>
        <input
          id={`${idPrefix}-price`}
          type="number"
          step="0.01"
          min={0}
          value={value.sellingPrice}
          onChange={(e) =>
            onChange({ ...value, sellingPrice: e.target.value })
          }
          disabled={disabled}
          aria-invalid={priceInvalid}
          className={FIELD_CLASS}
        />
        {priceInvalid ? (
          <p role="alert" className="text-xs text-rose-700">
            Prix invalide.
          </p>
        ) : null}
      </div>

      <div className="space-y-1">
        <label
          htmlFor={`${idPrefix}-tax`}
          className="text-sm font-medium text-foreground"
        >
          TVA (%)
        </label>
        <input
          id={`${idPrefix}-tax`}
          type="number"
          step="0.01"
          min={0}
          max={100}
          value={value.taxRate}
          onChange={(e) =>
            onChange({ ...value, taxRate: e.target.value })
          }
          disabled={disabled}
          aria-invalid={taxInvalid}
          className={FIELD_CLASS}
        />
        {taxInvalid ? (
          <p role="alert" className="text-xs text-rose-700">
            TVA invalide (0 à 100).
          </p>
        ) : null}
      </div>

      <div className="space-y-1">
        <label
          htmlFor={`${idPrefix}-mult`}
          className="text-sm font-medium text-foreground"
        >
          Multiplicateur recette
        </label>
        <input
          id={`${idPrefix}-mult`}
          type="number"
          step="0.000001"
          min={0}
          value={value.recipeMultiplier}
          onChange={(e) =>
            onChange({ ...value, recipeMultiplier: e.target.value })
          }
          disabled={disabled}
          aria-invalid={multInvalid}
          className={FIELD_CLASS}
        />
        <p className="text-xs text-muted-foreground">
          Fraction du rendement de la recette consommée par 1 article
          (ex. recette 10 portions, 1 vendue = 0.1).
        </p>
        {multInvalid ? (
          <p role="alert" className="text-xs text-rose-700">
            Multiplicateur invalide.
          </p>
        ) : null}
      </div>
    </div>
  );
}

export default MenuItemPricingFields;