/*
path :           components/store/menus/MenuHeader.tsx
tag :            ["store", "menu", "header", "actions", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Header de la fiche menu. Titre, enseigne, badge de
                 statut, actions : modifier (MenuDialog edit), dupliquer
                 (MenuDuplicateDialog), archiver (MenuArchiveDialog).

                 Client Component justifié par les actions interactives
                 et dialogs.

flow :           menu → header + actions.

ecosystem :      Menu = [ ... identique à menus/page.tsx ... ]

relatedFiles :   [
                   "@/components/store/menus/MenuDialog.tsx",
                   "@/components/store/menus/MenuDuplicateDialog.tsx",
                   "@/components/store/menus/MenuArchiveDialog.tsx",
                 ]

imports :        [
                   "react",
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
scriptChecked :  ✔true
*/

"use client";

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

        {menu.status !== "ARCHIVED" ? (
          <MenuArchiveDialog menuId={menu.id} menuName={menu.name} />
        ) : null}
      </div>
    </header>
  );
}

export default MenuHeader;
