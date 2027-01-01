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

flow :           value → inputs → onChange(next) → parent (dialog).

ecosystem :      Menu = [ ... identique à menus/page.tsx ... ]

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
scriptChecked :  ✔true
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
  const multNum = Number(value.recipeMultiplier);

  const priceInvalid =
    value.sellingPrice.trim() !== "" &&
    (!Number.isFinite(priceNum) || priceNum < 0);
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
          onChange={(e) => onChange({ ...value, sellingPrice: e.target.value })}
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
          onChange={(e) => onChange({ ...value, taxRate: e.target.value })}
          disabled={disabled}
          className={FIELD_CLASS}
        />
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
          Fraction du rendement de la recette consommée par 1 article (ex.
          recette 10 portions, 1 vendue = 0.1).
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
/*MenuItemPricingFields.tsx — ✅ fonctionnel
Correct
3 champs : sellingPrice (€), taxRate (%), recipeMultiplier (fraction). ✅

Validation priceInvalid (négatif / non fini), multInvalid (≤ 0 / non fini). ✅

aria-invalid, role="alert", labels htmlFor. ✅

Hint sur recipeMultiplier ("Fraction du rendement de la recette consommée par 1 article"). ✅

idPrefix pour éviter les collisions d'ID. ✅

Mobile first (grid sm:grid-cols-3). ✅

Manques
#	Manque	Impact
1	taxRate non validé (pas de aria-invalid / message si > 100 ou < 0). Pourtant min={0} max={100} sur l'input, et menuItemCreateSchema a taxRate: z.number().min(0).max(100). Le composant laisse passer sans validation visuelle.	Mineur — le schéma Zod rejettera côté action. Mais UX : pas de feedback avant submit.
2	Pas de disabled sur les hints — les <p> restent visibles. OK.	—
Verdict : MenuItemPricingFields est fonctionnel. Rien à corriger côté logique. Optionnel : ajouter taxInvalid + aria-invalid sur taxRate. */
