/*
path :           components/store/menus/MenuDialog.tsx
tag :            ["store", "menu", "dialog", "form", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Dialog de création/édition de menu. En mode create,
                 sélectionne une enseigne (parmi brands) et appelle
                 createMenu. En mode edit, appelle updateMenu.

flow :           open → form → createMenu|updateMenu → toast → close
                 → router.refresh() (create : push vers la fiche).

ecosystem :      Menu = [ ... identique à menus/page.tsx ... ]

relatedFiles :   [
                   "@/app/store/actions/menu-actions.ts",
                   "@/components/store/menus/MenuHeader.tsx",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "@/app/store/actions/menu-actions",
                   "@/components/ui/button",
                   "@/components/ui/dialog",
                 ]

exports :        ["MenuDialog", "MenuDialogProps", "MenuBrandOption"]

useBy :          [
                   "@/app/store/[workspaceSlug]/menus/page.tsx",
                   "@/components/store/menus/MenuHeader.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux créer ou modifier un menu"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  createMenu,
  updateMenu,
} from "@/app/store/actions/menu-actions";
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

export type MenuBrandOption = {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
};

/**
 * Reflète `model Menu` du schéma Prisma (id, name, description,
 * MenuSlug). MenuSlug est OPTIONNEL pour rester assignable depuis
 * `MenuHeader.HeaderMenu` (qui le déclare optionnel) ; le state
 * retombe sur "" si absent.
 */
type MenuForEdit = {
  readonly id: string;
  readonly name: string;
  readonly description: string | null;
  readonly slug?: string;
  readonly MenuSlug?: string;
};

export type MenuDialogProps =
  | {
      readonly mode: "create";
      readonly workspaceId: string;
      readonly workspaceSlug: string;
      readonly brands: readonly MenuBrandOption[];
      /** DialogTrigger.render exige un ReactElement, pas un ReactNode. */
      readonly trigger?: React.ReactElement;
    }
  | {
      readonly mode: "edit";
      readonly workspaceId: string;
      readonly workspaceSlug: string;
      readonly menu: MenuForEdit;
      /** DialogTrigger.render exige un ReactElement, pas un ReactNode. */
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

export function MenuDialog(props: MenuDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const isEdit = props.mode === "edit";
  const initial = isEdit ? props.menu : null;

  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(
    initial?.description ?? "",
  );
  // Le champ Prisma s'appelle MenuSlug ; on lit le canonique d'abord,
  // puis on retombe sur l'alias slug si l'action normalise.
  const [slug, setSlug] = useState(
    initial?.MenuSlug ?? initial?.slug ?? "",
  );
  const [brandId, setBrandId] = useState(
    props.mode === "create" ? props.brands[0]?.id ?? "" : "",
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Le nom est requis");
      return;
    }

    const finalSlug = slug.trim() || slugify(name);

    setPending(true);
    try {
      if (props.mode === "create") {
        if (!brandId) {
          toast.error("Sélectionnez une enseigne");
          return;
        }
        const res = await createMenu({
          workspaceId: props.workspaceId,
          brandId,
          name: name.trim(),
          description: description.trim() || undefined,
          slug: finalSlug,
        });
        if (res.ok && res.data) {
          toast.success("Menu créé");
          setOpen(false);
          const created = res.data as {
            slug?: string;
            MenuSlug?: string;
          };
          const targetSlug = created.slug ?? created.MenuSlug;
          if (targetSlug) {
            router.push(
              `/store/${props.workspaceSlug}/menus/${targetSlug}`,
            );
          } else {
            router.refresh();
          }
        } else if (!res.ok) {
          toast.error(res.error);
        }
      } else {
        const res = await updateMenu({
          id: props.menu.id,
          name: name.trim(),
          description: description.trim() || undefined,
          slug: finalSlug,
        });
        if (res.ok) {
          toast.success("Menu mis à jour");
          setOpen(false);
          router.refresh();
        } else {
          toast.error(res.error);
        }
      }
    } finally {
      setPending(false);
    }
  }

  // ReactElement obligatoire : DialogTrigger.render l'exige.
  const triggerNode: React.ReactElement =
    props.trigger ?? (
      <Button type="button" size="sm">
        {isEdit ? "Modifier" : "Nouveau menu"}
      </Button>
    );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={triggerNode} />
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? `Modifier « ${props.menu.name} »` : "Nouveau menu"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Mettez à jour les paramètres du menu."
              : "Créez une nouvelle carte pour l'une de vos enseignes."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {props.mode === "create" ? (
            <div className="space-y-1">
              <label
                htmlFor="menu-brand"
                className="text-sm font-medium text-foreground"
              >
                Enseigne
              </label>
              <select
                id="menu-brand"
                value={brandId}
                onChange={(e) => setBrandId(e.target.value)}
                disabled={pending}
                className={FIELD_CLASS}
              >
                {props.brands.length === 0 ? (
                  <option value="">Aucune enseigne disponible</option>
                ) : (
                  props.brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))
                )}
              </select>
            </div>
          ) : null}

          <div className="space-y-1">
            <label
              htmlFor="menu-name"
              className="text-sm font-medium text-foreground"
            >
              Nom *
            </label>
            <input
              id="menu-name"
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
              htmlFor="menu-description"
              className="text-sm font-medium text-foreground"
            >
              Description
            </label>
            <textarea
              id="menu-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              disabled={pending}
              className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="menu-slug"
              className="text-sm font-medium text-foreground"
            >
              Slug
            </label>
            <input
              id="menu-slug"
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder={slugify(name) || "auto-généré"}
              disabled={pending}
              className={FIELD_CLASS}
            />
            <p className="text-xs text-muted-foreground">
              Laissez vide pour auto-générer depuis le nom. Doit être
              unique dans l&apos;enseigne.
            </p>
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
                : isEdit
                  ? "Enregistrer"
                  : "Créer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default MenuDialog;