/*
path :           components/store/menus/MenuDialog.tsx
tag :            ["store", "menu", "dialog", "form", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Dialog de création/édition de menu. En mode create,
                 sélectionne une enseigne (parmi brands) et appelle
                 createMenu. En mode edit, appelle updateMenu.
                 [FIX] envoie `menuSlug` (pas `slug`) et `menuId` (pas
                 `id`) — aligné sur menuCreateSchema/menuUpdateSchema.
                 [FIX] lit `res.data.menuSlug` (pas `slug`/`MenuSlug`)
                 pour rediriger vers le détail.
                 [FIX] champs `status`, `validFrom`, `validUntil`,
                 `displayOrder` ajoutés (create + edit) — alignés sur
                 menuCreateSchema/menuUpdateSchema.

flow :           open → form → createMenu|updateMenu → toast → close
                 → router.push détail (create) ou refresh (edit).

ecosystem :      Menu = [
                   "@/app/store/[workspaceSlug]/menus/[menuSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/menus/page.tsx",
                   "@/app/store/actions/menu-actions.ts",
                   "@/components/store/menus/MenuArchiveDialog.tsx",
                   "@/components/store/menus/MenuCustomerPreview.tsx",
                   "@/components/store/menus/MenuDialog.tsx",
                   "@/components/store/menus/MenuDuplicateDialog.tsx",
                   "@/components/store/menus/MenuEditor.tsx",
                   "@/components/store/menus/MenuFilters.tsx",
                   "@/components/store/menus/MenuHeader.tsx",
                   "@/components/store/menus/MenuItemCard.tsx",
                   "@/components/store/menus/MenuItemDialog.tsx",
                   "@/components/store/menus/MenuItemMarginPreview.tsx",
                   "@/components/store/menus/MenuItemModifierEditor.tsx",
                   "@/components/store/menus/MenuItemPricingFields.tsx",
                   "@/components/store/menus/MenuItemRecipePicker.tsx",
                   "@/components/store/menus/MenuSectionDialog.tsx",
                   "@/components/store/menus/MenuSectionEditor.tsx",
                   "@/components/store/menus/MenuSiteAvailability.tsx",
                   "@/components/store/menus/MenuTable.tsx",
                   "@/components/store/menus/MenuTabs.tsx",
                   "@/lib/server/store/menus/queries.ts",
                   "@/lib/validations/store/menu.ts",
                 ]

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
scriptChecked :  ✘false
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { createMenu, updateMenu } from "@/app/store/actions/menu-actions";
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

type MenuForEdit = {
  readonly id: string;
  readonly name: string;
  readonly description: string | null;
  readonly slug?: string;
  readonly MenuSlug?: string;
  readonly status?: "ACTIVE" | "INACTIVE" | "ARCHIVED";
  readonly validFrom?: string | Date | null;
  readonly validUntil?: string | Date | null;
  readonly displayOrder?: number;
};

export type MenuDialogProps =
  | {
      readonly mode: "create";
      readonly workspaceId: string;
      readonly workspaceSlug: string;
      readonly brands: readonly MenuBrandOption[];
      readonly trigger?: React.ReactElement;
    }
  | {
      readonly mode: "edit";
      readonly workspaceId: string;
      readonly workspaceSlug: string;
      readonly menu: MenuForEdit;
      readonly trigger?: React.ReactElement;
    };

const FIELD_CLASS =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Actif" },
  { value: "INACTIVE", label: "Inactif" },
  { value: "ARCHIVED", label: "Archivé" },
] as const;

function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 80);
}

function toDateInputValue(v: string | Date | null | undefined): string {
  if (!v) return "";
  const d = typeof v === "string" ? new Date(v) : v;
  if (Number.isNaN(d.getTime())) return "";
  // format YYYY-MM-DD pour <input type="date">
  return d.toISOString().slice(0, 10);
}

export function MenuDialog(props: MenuDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const isEdit = props.mode === "edit";
  const initial = isEdit ? props.menu : null;

  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [menuSlug, setMenuSlug] = useState(
    initial?.MenuSlug ?? initial?.slug ?? "",
  );
  const [brandId, setBrandId] = useState(
    props.mode === "create" ? (props.brands[0]?.id ?? "") : "",
  );
  const [status, setStatus] = useState<"ACTIVE" | "INACTIVE" | "ARCHIVED">(
    initial?.status ?? "ACTIVE",
  );
  const [validFrom, setValidFrom] = useState(
    toDateInputValue(initial?.validFrom),
  );
  const [validUntil, setValidUntil] = useState(
    toDateInputValue(initial?.validUntil),
  );
  const [displayOrder, setDisplayOrder] = useState(
    initial?.displayOrder != null ? String(initial.displayOrder) : "",
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Le nom est requis");
      return;
    }

    const finalSlug = menuSlug.trim() || slugify(name);
    const validFromDate = validFrom ? new Date(validFrom) : null;
    const validUntilDate = validUntil ? new Date(validUntil) : null;
    const parsedOrder =
      displayOrder.trim() === "" ? undefined : Number(displayOrder);
    const orderInvalid =
      parsedOrder !== undefined &&
      (!Number.isInteger(parsedOrder) || parsedOrder < 0);

    if (orderInvalid) {
      toast.error("displayOrder doit être un entier positif");
      return;
    }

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
          menuSlug: finalSlug,
          description: description.trim() || null,
          status,
          validFrom: validFromDate,
          validUntil: validUntilDate,
          ...(parsedOrder !== undefined ? { displayOrder: parsedOrder } : {}),
        });
        if (res.ok && res.data) {
          toast.success("Menu créé");
          setOpen(false);
          const targetSlug = res.data.menuSlug;
          if (targetSlug) {
            router.push(`/store/${props.workspaceSlug}/menus/${targetSlug}`);
          } else {
            router.refresh();
          }
        } else if (!res.ok) {
          toast.error(res.error);
        }
      } else {
        const res = await updateMenu({
          menuId: props.menu.id,
          name: name.trim(),
          menuSlug: finalSlug,
          description: description.trim() || null,
          status,
          validFrom: validFromDate,
          validUntil: validUntilDate,
          ...(parsedOrder !== undefined ? { displayOrder: parsedOrder } : {}),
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

  const triggerNode: React.ReactElement = props.trigger ?? (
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
              value={menuSlug}
              onChange={(e) => setMenuSlug(e.target.value)}
              placeholder={slugify(name) || "auto-généré"}
              disabled={pending}
              className={FIELD_CLASS}
            />
            <p className="text-xs text-muted-foreground">
              Laissez vide pour auto-générer depuis le nom. Doit être unique
              dans le workspace.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor="menu-status"
                className="text-sm font-medium text-foreground"
              >
                Statut
              </label>
              <select
                id="menu-status"
                value={status}
                onChange={(e) =>
                  setStatus(
                    e.target.value as "ACTIVE" | "INACTIVE" | "ARCHIVED",
                  )
                }
                disabled={pending}
                className={FIELD_CLASS}
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="menu-display-order"
                className="text-sm font-medium text-foreground"
              >
                Ordre d&apos;affichage
              </label>
              <input
                id="menu-display-order"
                type="number"
                min={0}
                step={1}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
                placeholder="0"
                disabled={pending}
                className={FIELD_CLASS}
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="menu-valid-from"
                className="text-sm font-medium text-foreground"
              >
                Valide à partir du
              </label>
              <input
                id="menu-valid-from"
                type="date"
                value={validFrom}
                onChange={(e) => setValidFrom(e.target.value)}
                disabled={pending}
                className={FIELD_CLASS}
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="menu-valid-until"
                className="text-sm font-medium text-foreground"
              >
                Valide jusqu&apos;au
              </label>
              <input
                id="menu-valid-until"
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                disabled={pending}
                className={FIELD_CLASS}
              />
            </div>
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
              {pending ? "Enregistrement…" : isEdit ? "Enregistrer" : "Créer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default MenuDialog;