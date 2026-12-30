/*
path :           components/store/stock/StockMovementDialog.tsx
tag :            ["store", "stock", "movement", "dialog", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Dialog de création de mouvement (IN, OUT, WASTE,
                 PRODUCTION). ADJUSTMENT a son dialog dédié
                 (StockAdjustmentDialog). Quantité saisie positive ;
                 le signe est dérivé du type : IN/PRODUCTION → +,
                 OUT/WASTE → −.

flow :           open → form → createStockMovement → toast → close →
                 router.refresh().

ecosystem :      Stock = [ ... idem StockTable ... ]
imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "@/app/store/actions/stock-actions",
                   "@/components/ui/button",
                   "@/components/ui/dialog",
                   "@/lib/generated/prisma/client",
                 ]
exports :        ["StockMovementDialog", "StockMovementDialogProps"]
useBy :          ["@/app/store/[workspaceSlug]/stock/movements/page.tsx"]
userStories :    ["*en tant que professionnel je veux enregistrer une entrée, une sortie ou une perte de stock"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { createStockMovement } from "@/app/store/actions/stock-actions";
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
import type {
  StockMovementType,
  Unit,
} from "@/lib/generated/prisma/client";

export type StockMovementDialogProps = {
  readonly sites: readonly {
    readonly id: string;
    readonly name: string;
  }[];
  readonly ingredients: readonly {
    readonly id: string;
    readonly name: string;
    readonly defaultUnit: Unit;
  }[];
  /** ReactElement obligatoire (DialogTrigger.render). */
  readonly trigger?: React.ReactElement;
};

const FIELD_CLASS =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

type MovementKind = Exclude<StockMovementType, "ADJUSTMENT">;

const KIND_OPTIONS: readonly {
  readonly value: MovementKind;
  readonly label: string;
  readonly sign: 1 | -1;
}[] = [
  { value: "IN", label: "Entrée (livraison)", sign: 1 },
  { value: "OUT", label: "Sortie (utilisation)", sign: -1 },
  { value: "WASTE", label: "Perte / casse", sign: -1 },
  { value: "PRODUCTION", label: "Production", sign: 1 },
];

export function StockMovementDialog({
  sites,
  ingredients,
  trigger,
}: StockMovementDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const [siteId, setSiteId] = useState(sites[0]?.id ?? "");
  const [ingredientId, setIngredientId] = useState(
    ingredients[0]?.id ?? "",
  );
  const [kind, setKind] = useState<MovementKind>("IN");
  const [quantity, setQuantity] = useState("");
  const [unitCost, setUnitCost] = useState("");
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");

  const selectedIngredient = ingredients.find(
    (i) => i.id === ingredientId,
  );
  const selectedKind = KIND_OPTIONS.find((k) => k.value === kind);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!siteId) {
      toast.error("Sélectionnez un site");
      return;
    }
    if (!ingredientId) {
      toast.error("Sélectionnez un ingrédient");
      return;
    }
    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      toast.error("Quantité invalide");
      return;
    }

    const sign = selectedKind?.sign ?? 1;
    const signedQuantity = sign * qty;

    const cost = unitCost.trim() ? Number(unitCost) : undefined;
    if (cost !== undefined && (!Number.isFinite(cost) || cost < 0)) {
      toast.error("Coût unitaire invalide");
      return;
    }

    setPending(true);
    try {
      const res = await createStockMovement({
        siteId,
        ingredientId,
        type: kind,
        quantity: signedQuantity,
        unitCost: cost,
        reference: reference.trim() || undefined,
        note: note.trim() || undefined,
      });

      if (res.ok) {
        toast.success("Mouvement enregistré");
        setOpen(false);
        setQuantity("");
        setUnitCost("");
        setReference("");
        setNote("");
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
        Nouveau mouvement
      </Button>
    );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={triggerNode} />
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Nouveau mouvement</DialogTitle>
          <DialogDescription>
            Enregistrez une entrée, une sortie, une perte ou une
            production. Pour un ajustement manuel, utilisez le dialog
            dédié.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label
              htmlFor="mov-site"
              className="text-sm font-medium text-foreground"
            >
              Site *
            </label>
            <select
              id="mov-site"
              value={siteId}
              onChange={(e) => setSiteId(e.target.value)}
              disabled={pending}
              className={FIELD_CLASS}
            >
              {sites.length === 0 ? (
                <option value="">Aucun site</option>
              ) : (
                sites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="mov-ingredient"
              className="text-sm font-medium text-foreground"
            >
              Ingrédient *
            </label>
            <select
              id="mov-ingredient"
              value={ingredientId}
              onChange={(e) => setIngredientId(e.target.value)}
              disabled={pending}
              className={FIELD_CLASS}
            >
              {ingredients.length === 0 ? (
                <option value="">Aucun ingrédient</option>
              ) : (
                ingredients.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name} ({i.defaultUnit})
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="mov-kind"
              className="text-sm font-medium text-foreground"
            >
              Type *
            </label>
            <select
              id="mov-kind"
              value={kind}
              onChange={(e) =>
                setKind(e.target.value as MovementKind)
              }
              disabled={pending}
              className={FIELD_CLASS}
            >
              {KIND_OPTIONS.map((k) => (
                <option key={k.value} value={k.value}>
                  {k.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="mov-quantity"
              className="text-sm font-medium text-foreground"
            >
              Quantité ({selectedIngredient?.defaultUnit ?? "unité"}) *
            </label>
            <input
              id="mov-quantity"
              type="number"
              step="0.001"
              min="0"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
              disabled={pending}
              className={FIELD_CLASS}
            />
            <p className="text-xs text-muted-foreground">
              Saisissez une quantité positive. Le signe est appliqué
              selon le type ({selectedKind?.sign === -1 ? "−" : "+"}).
            </p>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="mov-cost"
              className="text-sm font-medium text-foreground"
            >
              Coût unitaire (€)
            </label>
            <input
              id="mov-cost"
              type="number"
              step="0.000001"
              min="0"
              value={unitCost}
              onChange={(e) => setUnitCost(e.target.value)}
              disabled={pending}
              className={FIELD_CLASS}
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="mov-reference"
              className="text-sm font-medium text-foreground"
            >
              Référence
            </label>
            <input
              id="mov-reference"
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="N° BL, commande…"
              disabled={pending}
              className={FIELD_CLASS}
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="mov-note"
              className="text-sm font-medium text-foreground"
            >
              Note
            </label>
            <textarea
              id="mov-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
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
              {pending ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default StockMovementDialog;