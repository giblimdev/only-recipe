/*
path :           components/store/recipes/RecipeDuplicateDialog.tsx
tag :            ["store", "recipe", "dialog", "duplicate", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Dialog de confirmation de duplication d'une recette.
                 Bouton trigger intégré. Champ optionnel "titre du
                 clone". Appelle duplicateRecipe (slug auto-généré par
                 l'action G8) puis toast + navigation vers la nouvelle
                 recette.

                 [FIX] DialogTrigger utilise la prop `render` (Base UI /
                 shadcn base) au lieu de `asChild` (Radix, déprécié).

flow :           open → (optionnel) saisir titre → confirm →
                 duplicateRecipe({ recipeId, newTitle? }) → toast →
                 router.push vers le clone.

ecosystem :      Recipe = [ ... identique à recipes/page.tsx ... ]

relatedFiles :   [
                   "@/app/store/actions/recipe-actions.ts",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "lucide-react",
                   "@/app/store/actions/recipe-actions",
                   "@/components/ui/button",
                   "@/components/ui/dialog",
                 ]

exports :        ["RecipeDuplicateDialog"]

useBy :          [
                   "@/components/store/recipes/RecipeTable.tsx",
                   "@/components/store/recipes/RecipeHeader.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux dupliquer une recette"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Copy } from "lucide-react";

import { duplicateRecipe } from "@/app/store/actions/recipe-actions";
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

export type RecipeDuplicateDialogProps = {
  readonly recipeId: string;
  readonly recipeTitle: string;
  readonly workspaceSlug: string;
  readonly variant?: "default" | "ghost" | "menu";
};

export function RecipeDuplicateDialog({
  recipeId,
  recipeTitle,
  workspaceSlug,
  variant = "default",
}: RecipeDuplicateDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [newTitle, setNewTitle] = useState(`${recipeTitle} (copie)`);

  async function handleConfirm() {
    setPending(true);
    const result = await duplicateRecipe({
      recipeId,
      newTitle: newTitle.trim() || undefined,
    });
    setPending(false);

    if (result.ok && result.data) {
      toast.success("Recette dupliquée");
      setOpen(false);
      router.push(
        `/store/${workspaceSlug}/recipes/${result.data.recipeSlug}`,
      );
    } else if (!result.ok) {
      toast.error(result.error);
    }
  }

  const trigger =
    variant === "menu" ? (
      <button
        type="button"
        className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-sm hover:bg-accent"
      >
        <Copy className="size-4" aria-hidden="true" />
        Dupliquer
      </button>
    ) : variant === "ghost" ? (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-label={`Dupliquer ${recipeTitle}`}
      >
        <Copy className="size-4" aria-hidden="true" />
      </Button>
    ) : (
      <Button type="button" variant="outline" size="sm">
        Dupliquer
      </Button>
    );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {/* [FIX] Base UI / shadcn base : composition via `render`, pas `asChild` */}
      <DialogTrigger render={trigger} />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Dupliquer « {recipeTitle} » ?</DialogTitle>
          <DialogDescription>
            Une copie sera créée avec le statut brouillon. Le slug sera
            généré automatiquement (suffixe numérique en cas de collision).
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <label
            htmlFor="duplicate-title"
            className="text-sm font-medium text-foreground"
          >
            Titre du clone
          </label>
          <input
            id="duplicate-title"
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            disabled={pending}
            className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={pending}
          >
            {pending ? "Duplication…" : "Dupliquer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default RecipeDuplicateDialog;