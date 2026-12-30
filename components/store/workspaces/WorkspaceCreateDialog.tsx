/*
path :           components/store/workspaces/WorkspaceCreateDialog.tsx
tag :            ["store", "workspace", "dialog", "create", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Dialog de création d'établissement. Champs : nom,
                 slug (auto-généré), description. Appelle
                 createWorkspace puis redirige vers l'établissement.

flow :           open → form → createWorkspace → toast → push
                 /store/[slug].

ecosystem :      Store = [ ... idem page.tsx ... ]
relatedFiles :   ["@/app/store/actions/workspace-actions.ts"]
imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "@/app/store/actions/workspace-actions",
                   "@/components/ui/button",
                   "@/components/ui/dialog",
                 ]
exports :        ["WorkspaceCreateDialog", "WorkspaceCreateDialogProps"]
useBy :          ["@/components/store/workspaces/StoreToolbar.tsx"]
userStories :    ["*en tant que professionnel je veux créer un établissement"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

// TODO: confirmer le nom exact de l'action + sa signature.
import { createWorkspace } from "@/app/store/actions/workspace-actions";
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

export type WorkspaceCreateDialogProps = {
  readonly trigger?: React.ReactElement;
};

const FIELD_CLASS =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 80);
}

export function WorkspaceCreateDialog({
  trigger,
}: WorkspaceCreateDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Le nom est requis");
      return;
    }
    const finalSlug = slug.trim() || slugify(name);
    if (!finalSlug) {
      toast.error("Slug invalide");
      return;
    }

    setPending(true);
    try {
      const res = await createWorkspace({
        name: name.trim(),
        slug: finalSlug,
        description: description.trim() || undefined,
      });

      if (res.ok && res.data) {
        toast.success("Établissement créé");
        setOpen(false);
        setName("");
        setSlug("");
        setDescription("");
        // Ouvre l'établissement, pas ses menus.
        router.push(`/store/${res.data.slug}`);
      } else if (!res.ok) {
        toast.error(res.error);
      }
    } finally {
      setPending(false);
    }
  }

  const triggerNode: React.ReactElement = trigger ?? (
    <Button type="button" size="sm">
      Nouvel établissement
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={triggerNode} />
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Nouvel établissement</DialogTitle>
          <DialogDescription>
            Créez un espace de travail pour votre établissement. Vous
            pourrez compléter les informations légales plus tard depuis
            les paramètres.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label
              htmlFor="ws-name"
              className="text-sm font-medium text-foreground"
            >
              Nom *
            </label>
            <input
              id="ws-name"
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
              htmlFor="ws-slug"
              className="text-sm font-medium text-foreground"
            >
              Slug
            </label>
            <input
              id="ws-slug"
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder={slugify(name) || "auto-généré"}
              disabled={pending}
              className={FIELD_CLASS}
            />
            <p className="text-xs text-muted-foreground">
              Laissez vide pour auto-générer depuis le nom. Doit être
              unique sur la plateforme.
            </p>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="ws-description"
              className="text-sm font-medium text-foreground"
            >
              Description
            </label>
            <textarea
              id="ws-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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
              {pending ? "Création…" : "Créer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default WorkspaceCreateDialog;