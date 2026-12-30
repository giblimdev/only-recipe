/*
path :           components/store/teams/TeamDialog.tsx
tag :            ["store", "teams", "create", "update", "dialog", "client"]
projectId:       <MiamMiamListo>
type:            component
generic:         false

role:            Dialogue client de création / édition d'une équipe. Gère le
                 formulaire (nom, slug auto-généré via slugify sauf édition
                 manuelle, description, ordre d'affichage), valide côté client,
                 appelle createTeam ou updateTeam, affiche un toast et
                 rafraîchit la route. Gère les états pending / succès / erreur.

flow:            TeamDialog → soumission form → handleSubmit → slugify(slug) +
                 validation (nom, slug ≥2, displayOrder entier ≥0) → si team :
                 updateTeam({ teamId, ... }) sinon createTeam({ workspaceId, ... })
                 → si !ok toast.error → sinon toast.success + fermeture +
                 router.refresh() → finally setPending(false).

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
imports:         ["react (useState, FormEvent)",
                  "next/navigation (useRouter)",
                  "sonner (toast)",
                  "lucide-react (Pencil, Plus)",
                  "@/app/store/actions/team-actions (createTeam, updateTeam)",
                  "@/components/ui/button (Button)",
                  "@/components/ui/dialog (Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger)"]
exports:         ["TeamDialog", "TeamDialogRecord"]

useBy:           ["@/components/store/teams/TeamTable.tsx"]

userStories:     ["*en tant qu'administrateur je veux créer une équipe depuis la liste",
                  "*en tant qu'administrateur je veux modifier une équipe existante"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";
// "use client" : formulaire contrôlé (useState), hooks router/toast, gestion d'événements.

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Pencil, Plus } from "lucide-react";

import { createTeam, updateTeam } from "@/app/store/actions/team-actions";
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

export type TeamDialogRecord = {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly description: string | null;
  readonly displayOrder: number;
};

type TeamDialogProps = {
  readonly workspaceId: string;
  readonly team?: TeamDialogRecord;
};

const inputClass =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36] focus-visible:ring-offset-2";
const labelClass = "text-xs font-semibold text-foreground";

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function TeamDialog({ workspaceId, team }: TeamDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [name, setName] = useState(team?.name ?? "");
  const [slug, setSlug] = useState(team?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(team));
  const [description, setDescription] = useState(team?.description ?? "");
  const [displayOrder, setDisplayOrder] = useState(
    String(team?.displayOrder ?? 0),
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedSlug = slugify(slug);
    const order = Number(displayOrder);
    if (
      !name.trim() ||
      normalizedSlug.length < 2 ||
      !Number.isInteger(order) ||
      order < 0
    ) {
      toast.error("Vérifiez le nom, le slug et l'ordre d'affichage.");
      return;
    }

    setPending(true);
    try {
      const result = team
        ? await updateTeam({
            teamId: team.id,
            name: name.trim(),
            slug: normalizedSlug,
            description: description.trim() || null,
            displayOrder: order,
          })
        : await createTeam({
            workspaceId,
            name: name.trim(),
            slug: normalizedSlug,
            description: description.trim() || undefined,
            displayOrder: order,
          });

      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(team ? "Équipe mise à jour." : "Équipe créée.");
      setOpen(false);
      router.refresh();
    } catch {
      toast.error("Une erreur est survenue pendant l'enregistrement.");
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
            variant={team ? "outline" : "default"}
          >
            {team ? (
              <Pencil className="mr-2 size-4" />
            ) : (
              <Plus className="mr-2 size-4" />
            )}
            {team ? "Modifier" : "Nouvelle équipe"}
          </Button>
        }
      />
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {team ? "Modifier l'équipe" : "Créer une équipe"}
          </DialogTitle>
          <DialogDescription>
            Une équipe regroupe des collaborateurs et peut être associée à
            plusieurs marques du Workspace.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="team-name" className={labelClass}>
              Nom *
            </label>
            <input
              id="team-name"
              className={inputClass}
              value={name}
              onChange={(event) => {
                const next = event.target.value;
                setName(next);
                if (!slugEdited) setSlug(slugify(next));
              }}
              maxLength={200}
              required
              disabled={pending}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="team-slug" className={labelClass}>
              Slug *
            </label>
            <input
              id="team-slug"
              className={inputClass}
              value={slug}
              onChange={(event) => {
                setSlug(event.target.value);
                setSlugEdited(true);
              }}
              minLength={2}
              maxLength={80}
              pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
              required
              disabled={pending}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="team-description" className={labelClass}>
              Description
            </label>
            <textarea
              id="team-description"
              className="min-h-24 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36]"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={2000}
              disabled={pending}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="team-order" className={labelClass}>
              Ordre d'affichage
            </label>
            <input
              id="team-order"
              type="number"
              min={0}
              step={1}
              className={inputClass}
              value={displayOrder}
              onChange={(event) => setDisplayOrder(event.target.value)}
              disabled={pending}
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
              {pending
                ? "Enregistrement…"
                : team
                  ? "Enregistrer"
                  : "Créer l'équipe"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}