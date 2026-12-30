/*
path :           components/store/brands/BrandArchiveDialog.tsx
tag :            ["store", "brands", "archive", "dialog", "client"]
projectId:       <MiamMiamListo>
type:            component
generic:         false

role:            Dialogue client d'archivage d'une marque. Confirme l'action,
                 appelle la Server Action archiveBrand, affiche un toast et
                 rafraîchit la route. Gère les états pending / succès / erreur.

flow:            BrandArchiveDialog → ouverture Dialog → handleArchive →
                 archiveBrand({ brandId }) → si !ok toast.error → sinon
                 toast.success + fermeture + router.refresh() → finally
                 setPending(false).

ecosystem:       Brand = [
                   "@/app/store/[workspaceSlug]/brands/page.tsx",
                   "@/app/store/actions/brand-actions.ts",
                   "@/components/store/brands/BrandArchiveDialog.tsx",
                   "@/components/store/brands/BrandDialog.tsx",
                   "@/components/store/brands/BrandTable.tsx",
                   "@/lib/server/store/workspaces/organization.ts",
                 ]
relatedFiles:    ["@/app/store/actions/brand-actions.ts",
                  "@/components/store/brands/BrandTable.tsx"]
imports:         ["react (useState)",
                  "next/navigation (useRouter)",
                  "sonner (toast)",
                  "lucide-react (Archive)",
                  "@/app/store/actions/brand-actions (archiveBrand)",
                  "@/components/ui/button (Button)",
                  "@/components/ui/dialog (Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger)"]
exports:         ["BrandArchiveDialog"]

useBy:           ["@/components/store/brands/BrandTable.tsx"]

userStories:     ["*en tant qu'administrateur je veux archiver une marque depuis la liste"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";
// "use client" : état local (open/pending) + hooks router/toast + gestion d'événements.

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Archive } from "lucide-react";

import { archiveBrand } from "@/app/store/actions/brand-actions";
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

export function BrandArchiveDialog({
  brandId,
  brandName,
}: {
  readonly brandId: string;
  readonly brandName: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleArchive() {
    setPending(true);
    try {
      const result = await archiveBrand({ brandId });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Marque archivée.");
      setOpen(false);
      router.refresh();
    } catch {
      toast.error("Impossible d'archiver cette marque.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="text-destructive"
          >
            <Archive className="mr-1 size-4" />
            Archiver
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Archiver « {brandName} » ?</DialogTitle>
          <DialogDescription>
            La marque sera retirée des listes actives. Les données historiques
            liées ne sont pas supprimées.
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
            onClick={handleArchive}
            disabled={pending}
          >
            {pending ? "Archivage…" : "Confirmer l'archivage"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}