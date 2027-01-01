/*
path :           components/store/menus/MenuTable.tsx
tag :            ["store", "menu", "table", "list"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Table des menus. Server-safe. Colonnes : nom,
                 enseigne, sections, statut, actions.
                 Actions par ligne : ouvrir (Link), dupliquer
                 (MenuDuplicateDialog), archiver (MenuArchiveDialog).
                 [FIX] colonne « Articles » retirée — Menu n'a pas de
                 relation items directe (_count.items inexistant, les
                 items sont sous MenuSection). _count.sections conservé.

flow :           items[] → rows → Link + dialogs.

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
                   "@/components/store/menus/MenuDuplicateDialog.tsx",
                   "@/components/store/menus/MenuArchiveDialog.tsx",
                 ]

imports :        [
                   "next/link",
                   "@/components/store/menus/MenuDuplicateDialog",
                   "@/components/store/menus/MenuArchiveDialog",
                 ]

exports :        ["MenuTable", "MenuTableProps"]

useBy :          ["@/app/store/[workspaceSlug]/menus/page.tsx"]

userStories :    ["*en tant que professionnel je veux parcourir mes menus"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

import Link from "next/link";

import { MenuDuplicateDialog } from "@/components/store/menus/MenuDuplicateDialog";
import { MenuArchiveDialog } from "@/components/store/menus/MenuArchiveDialog";

type MenuRow = {
  readonly id: string;
  readonly name: string;
  readonly slug?: string;
  readonly MenuSlug?: string;
  readonly status: "ACTIVE" | "INACTIVE" | "ARCHIVED";
  readonly brand?: { readonly name?: string } | null;
  readonly _count?: {
    readonly sections?: number;
  };
};

export type MenuTableProps = {
  readonly items: readonly MenuRow[];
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

function getSlug(menu: MenuRow): string {
  return menu.slug ?? menu.MenuSlug ?? menu.id;
}

export function MenuTable({ items, workspaceSlug }: MenuTableProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-border/60 bg-card p-10 text-center">
        <p className="text-sm text-muted-foreground">
          Aucun menu pour le moment. Créez votre première carte.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border/60 bg-card">
      <table className="w-full text-sm">
        <thead className="border-b border-border/60 bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th scope="col" className="px-4 py-3">Nom</th>
            <th scope="col" className="px-4 py-3">Enseigne</th>
            <th scope="col" className="px-4 py-3 text-right">Sections</th>
            <th scope="col" className="px-4 py-3">Statut</th>
            <th scope="col" className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/40">
          {items.map((menu) => {
            const slug = getSlug(menu);
            const href = `/store/${workspaceSlug}/menus/${slug}`;
            return (
              <tr
                key={menu.id}
                className="transition hover:bg-muted/30"
              >
                <td className="px-4 py-3">
                  <Link
                    href={href}
                    className="font-medium text-foreground hover:underline"
                  >
                    {menu.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {menu.brand?.name ?? "—"}
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
                  {menu._count?.sections ?? "—"}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[menu.status] ?? STATUS_BADGE.ACTIVE}`}
                  >
                    {STATUS_LABEL[menu.status] ?? menu.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <MenuDuplicateDialog
                      menuId={menu.id}
                      menuName={menu.name}
                      workspaceSlug={workspaceSlug}
                    />
                    <MenuArchiveDialog
                      menuId={menu.id}
                      menuName={menu.name}
                    />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default MenuTable;