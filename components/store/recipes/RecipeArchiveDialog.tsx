/*
path :           components/store/recipes/RecipeArchiveDialog.tsx
tag :            ["store", "recipe", "dialog", "archive", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Dialog de confirmation d'archivage d'une recette.
                 Bouton trigger intégré (variante destructive). Appelle
                 archiveRecipe (status → ARCHIVED) puis toast + refresh.
                 Client Component justifié par l'état du dialog et
                 l'appel Server Action.

                 [FIX] DialogTrigger utilise la prop `render` (Base UI /
                 shadcn base) au lieu de `asChild` (Radix, déprécié).

flow :           open → confirm → archiveRecipe({ recipeId }) →
                 toast → router.refresh().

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

exports :        ["RecipeArchiveDialog"]

useBy :          [
                   "@/components/store/recipes/RecipeTable.tsx",
                   "@/components/store/recipes/RecipeHeader.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux archiver une recette avec confirmation"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Archive } from "lucide-react";

import { archiveRecipe } from "@/app/store/actions/recipe-actions";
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

export type RecipeArchiveDialogProps = {
  readonly recipeId: string;
  readonly recipeTitle: string;
  readonly variant?: "default" | "ghost" | "menu";
};

export function RecipeArchiveDialog({
  recipeId,
  recipeTitle,
  variant = "default",
}: RecipeArchiveDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleConfirm() {
    setPending(true);
    const result = await archiveRecipe({ recipeId });
    setPending(false);

    if (result.ok) {
      toast.success("Recette archivée");
      setOpen(false);
      router.refresh();
    } else {
      toast.error(result.error);
    }
  }

  const trigger =
    variant === "menu" ? (
      <button
        type="button"
        className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-sm text-destructive hover:bg-accent"
      >
        <Archive className="size-4" aria-hidden="true" />
        Archiver
      </button>
    ) : variant === "ghost" ? (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-label={`Archiver ${recipeTitle}`}
      >
        <Archive className="size-4" aria-hidden="true" />
      </Button>
    ) : (
      <Button type="button" variant="destructive" size="sm">
        Archiver
      </Button>
    );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {/* [FIX] Base UI / shadcn base : composition via `render`, pas `asChild` */}
      <DialogTrigger render={trigger} />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Archiver « {recipeTitle} » ?</DialogTitle>
          <DialogDescription>
            La recette sera marquée comme archivée. Elle ne sera plus
            visible dans la liste par défaut et ne pourra plus être
            publiée. Vous pourrez la restaurer plus tard en la repassant
            en brouillon.
          </DialogDescription>
        </DialogHeader>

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
            variant="destructive"
            onClick={handleConfirm}
            disabled={pending}
          >
            {pending ? "Archivage…" : "Archiver"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default RecipeArchiveDialog;