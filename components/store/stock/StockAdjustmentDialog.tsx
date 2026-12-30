/*
path :           components/store/stock/StockAdjustmentDialog.tsx
tag :            ["store", "stock", "adjustment", "dialog", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Dialog d'ajustement manuel de stock. Passe par
                 createStockMovement avec type ADJUSTMENT (quantité
                 signée : + entrée, − sortie).

flow :           open → form → createStockMovement(ADJUSTMENT) → toast
                 → close → refresh.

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
exports :        ["StockAdjustmentDialog", "StockAdjustmentDialogProps"]
useBy :          ["@/app/store/[workspaceSlug]/stock/page.tsx"]
userStories :    ["*en tant que professionnel je veux corriger manuellement un stock"]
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
import type { Unit } from "@/lib/generated/prisma/client";

export type StockAdjustmentDialogProps = {
  readonly siteId: string;
  readonly ingredientId: string;
  readonly ingredientName: string;
  readonly unit: Unit;
  readonly currentQuantity: number;
  /** ReactElement obligatoire (DialogTrigger.render). */
  readonly trigger?: React.ReactElement;
};

const FIELD_CLASS =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function StockAdjustmentDialog({
  siteId,
  ingredientId,
  ingredientName,
  unit,
  currentQuantity,
  trigger,
}: StockAdjustmentDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const delta = Number(quantity);
    if (!Number.isFinite(delta) || delta === 0) {
      toast.error("Quantité invalide (non nulle)");
      return;
    }

    setPending(true);
    try {
      const res = await createStockMovement({
        siteId,
        ingredientId,
        type: "ADJUSTMENT",
        quantity: delta,
        note: note.trim() || undefined,
      });
      if (res.ok) {
        toast.success("Stock ajusté");
        setOpen(false);
        setQuantity("");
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
      <Button type="button" size="sm" variant="outline">
        Ajuster
      </Button>
    );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={triggerNode} />
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Ajuster « {ingredientName} »</DialogTitle>
          <DialogDescription>
            Stock actuel : {currentQuantity} {unit}. Entrez un delta
            signé : + pour ajouter, − pour retirer.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label
              htmlFor="adjust-quantity"
              className="text-sm font-medium text-foreground"
            >
              Delta ({unit}) *
            </label>
            <input
              id="adjust-quantity"
              type="number"
              step="0.001"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="ex : -2.5 ou +10"
              required
              disabled={pending}
              className={FIELD_CLASS}
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="adjust-note"
              className="text-sm font-medium text-foreground"
            >
              Note
            </label>
            <textarea
              id="adjust-note"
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
              {pending ? "Enregistrement…" : "Ajuster"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default StockAdjustmentDialog;