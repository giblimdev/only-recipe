/*
path :           components/store/menus/MenuHeader.tsx
tag :            ["store", "menu", "header", "actions", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Header de la fiche menu. Titre, enseigne, badge de
                 statut, actions : modifier (MenuDialog edit), dupliquer
                 (MenuDuplicateDialog), archiver (MenuArchiveDialog) ou
                 restaurer (restoreMenu) selon le statut.
                 Client Component justifié par les actions interactives
                 et dialogs.
                 [FIX] bouton « Restaurer » ajouté pour les menus
                 ARCHIVED (restoreMenu) ; bouton « Archiver » masqué
                 si déjà archivé.

flow :           menu → header + actions. Action archive/restore selon
                 menu.status.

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
                   "@/components/store/menus/MenuDialog.tsx",
                   "@/components/store/menus/MenuDuplicateDialog.tsx",
                   "@/components/store/menus/MenuArchiveDialog.tsx",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "lucide-react",
                   "@/app/store/actions/menu-actions",
                   "@/components/store/menus/MenuDialog",
                   "@/components/store/menus/MenuDuplicateDialog",
                   "@/components/store/menus/MenuArchiveDialog",
                 ]

exports :        ["MenuHeader", "MenuHeaderProps"]

useBy :          ["@/app/store/[workspaceSlug]/menus/[menuSlug]/page.tsx"]

userStories :    ["*en tant que professionnel je veux gérer un menu depuis son en-tête"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { RotateCcw } from "lucide-react";

import { restoreMenu } from "@/app/store/actions/menu-actions";
import { MenuDialog } from "@/components/store/menus/MenuDialog";
import { MenuDuplicateDialog } from "@/components/store/menus/MenuDuplicateDialog";
import { MenuArchiveDialog } from "@/components/store/menus/MenuArchiveDialog";

type HeaderMenu = {
  readonly id: string;
  readonly workspaceId: string;
  readonly name: string;
  readonly description: string | null;
  readonly slug?: string;
  readonly MenuSlug?: string;
  readonly status: "ACTIVE" | "INACTIVE" | "ARCHIVED";
  readonly brand?: { readonly name?: string } | null;
};

export type MenuHeaderProps = {
  readonly menu: HeaderMenu;
  readonly workspaceSlug: string;
};

const STATUS_BADGE: Record<string, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700 border-emerald-200",
  INACTIVE: "bg-amber-50 text-amber-700 border-amber-200",
  ARCHIVED: "bg-neutral-100 text-neutral-600 border-neutral-200",
};

const STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Actif",
  INACTIVE: "Inactif",
  ARCHIVED: "Archivé",
};

export function MenuHeader({ menu, workspaceSlug }: MenuHeaderProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleRestore() {
    setPending(true);
    try {
      const res = await restoreMenu({ menuId: menu.id });
      if (res.ok) {
        toast.success("Menu restauré");
        router.refresh();
      } else {
        toast.error(res.error);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <header className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[menu.status] ?? STATUS_BADGE.ACTIVE}`}
            >
              {STATUS_LABEL[menu.status] ?? menu.status}
            </span>
            {menu.brand?.name ? (
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                {menu.brand.name}
              </span>
            ) : null}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {menu.name}
          </h1>
          {menu.description ? (
            <p className="max-w-2xl text-sm text-muted-foreground">
              {menu.description}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <MenuDialog
          mode="edit"
          workspaceId={menu.workspaceId}
          workspaceSlug={workspaceSlug}
          menu={menu}
          trigger={
            <button
              type="button"
              className="inline-flex h-9 items-center rounded-lg border border-border bg-card px-3 text-sm font-medium transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Modifier
            </button>
          }
        />

        <MenuDuplicateDialog
          menuId={menu.id}
          menuName={menu.name}
          workspaceSlug={workspaceSlug}
        />

        {menu.status === "ARCHIVED" ? (
          <button
            type="button"
            onClick={handleRestore}
            disabled={pending}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-sm font-medium transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            {pending ? "Restauration…" : "Restaurer"}
          </button>
        ) : (
          <MenuArchiveDialog menuId={menu.id} menuName={menu.name} />
        )}
      </div>
    </header>
  );
}

export default MenuHeader;