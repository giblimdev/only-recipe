/*
path :           components/store/teams/TeamArchiveDialog.tsx
tag :            ["store", "teams", "archive", "dialog", "client"]
projectId:       <MiamMiamListo>
type:            component
generic:         false

role:            Dialogue client d'archivage d'une équipe. Confirme l'action,
                 appelle la Server Action archiveTeam, affiche un toast et
                 rafraîchit la route. Gère les états pending / succès / erreur.

flow:            TeamArchiveDialog → ouverture Dialog → handleArchive →
                 archiveTeam({ teamId }) → si !ok toast.error → sinon
                 toast.success + fermeture + router.refresh() → finally
                 setPending(false).

ecosystem:       Team = [
                   "@/app/store/[workspaceSlug]/teams/page.tsx",
                   "@/app/store/actions/team-actions.ts",
                   "@/components/store/teams/TeamArchiveDialog.tsx",
                   "@/components/store/teams/TeamDialog.tsx",
                   "@/components/store/teams/TeamTable.tsx",
                   "@/lib/server/store/workspaces/organization.ts",
                 ]
relatedFiles:    ["@/app/store/actions/team-actions.ts",
                  "@/components/store/teams/TeamTable.tsx"]
imports:         ["react (useState)",
                  "next/navigation (useRouter)",
                  "sonner (toast)",
                  "lucide-react (Archive)",
                  "@/app/store/actions/team-actions (archiveTeam)",
                  "@/components/ui/button (Button)",
                  "@/components/ui/dialog (Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger)"]
exports:         ["TeamArchiveDialog"]

useBy:           ["@/components/store/teams/TeamTable.tsx"]

userStories:     ["*en tant qu'administrateur je veux archiver une équipe depuis la liste"]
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

import { archiveTeam } from "@/app/store/actions/team-actions";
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

export function TeamArchiveDialog({
  teamId,
  teamName,
}: {
  readonly teamId: string;
  readonly teamName: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleArchive() {
    setPending(true);
    try {
      const result = await archiveTeam({ teamId });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Équipe archivée.");
      setOpen(false);
      router.refresh();
    } catch {
      toast.error("Impossible d'archiver cette équipe.");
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
          <DialogTitle>Archiver « {teamName} » ?</DialogTitle>
          <DialogDescription>
            L'équipe sera retirée de la gestion active. Les liens historiques
            restent conservés.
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