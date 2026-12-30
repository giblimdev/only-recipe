/*
path :           components/store/workspaces/WorkspaceArchiveDialog.tsx
tag :            ["store", "workspace", "dialog", "archive", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Dialog de confirmation d'archivage d'un établissement.
                 Appelle archiveWorkspace puis toast + refresh.

flow :           open → confirm → archiveWorkspace({ workspaceId }) →
                 toast → router.refresh().

ecosystem :      Store = [ ... idem page.tsx ... ]
relatedFiles :   ["@/app/store/actions/workspace-actions.ts"]
imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "lucide-react",
                   "@/app/store/actions/workspace-actions",
                   "@/components/ui/button",
                   "@/components/ui/dialog",
                 ]
exports :        ["WorkspaceArchiveDialog", "WorkspaceArchiveDialogProps"]
useBy :          [
                   "@/components/store/workspaces/WorkspaceCard.tsx",
                   "@/components/store/workspaces/WorkspaceTable.tsx",
                 ]
userStories :    ["*en tant que professionnel je veux archiver un établissement avec confirmation"]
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

// TODO: confirmer le nom exact de l'action + sa signature.
import { archiveWorkspace } from "@/app/store/actions/workspace-actions";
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

export type WorkspaceArchiveDialogProps = {
  readonly workspaceId: string;
  readonly workspaceName: string;
  readonly variant?: "default" | "ghost" | "menu";
};

export function WorkspaceArchiveDialog({
  workspaceId,
  workspaceName,
  variant = "default",
}: WorkspaceArchiveDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleConfirm() {
    setPending(true);
    try {
      const res = await archiveWorkspace({ workspaceId });
      if (res.ok) {
        toast.success("Établissement archivé");
        setOpen(false);
        router.refresh();
      } else {
        toast.error(res.error);
      }
    } finally {
      setPending(false);
    }
  }

  const trigger: React.ReactElement =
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
        aria-label={`Archiver ${workspaceName}`}
        className="size-8 p-0"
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
      <DialogTrigger render={trigger} />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Archiver « {workspaceName} » ?</DialogTitle>
          <DialogDescription>
            L&apos;établissement sera marqué comme archivé. Il n&apos;apparaîtra
            plus dans les listes par défaut et ne pourra plus recevoir de
            commandes. Vous pourrez le restaurer plus tard en le repassant en
            actif.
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

export default WorkspaceArchiveDialog;
