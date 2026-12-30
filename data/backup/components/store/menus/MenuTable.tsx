/*
path :           components/store/menus/MenuTable.tsx
tag :            ["store", "menu", "table", "server-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Vue tableau des menus. Server Component. Affiche nom,
                 enseigne, statut, nombre de sections, lien vers
                 l'éditeur. Utilise le champ Prisma `MenuSlug`
                 (PascalCase).

flow :           Reçoit items (listMenus result) → rend table.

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

relatedFiles :   ["@/lib/server/store/menus/queries.ts"]

imports :        ["next/link"]

exports :        ["MenuTable"]

useBy :          ["@/app/store/[workspaceSlug]/menus/page.tsx"]

userStories :    ["*en tant que professionnel je veux lister mes menus"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import Link from "next/link";

type MenuItem = {
  readonly id: string;
  readonly name: string;
  readonly MenuSlug: string;
  readonly status: string;
  readonly brand: { readonly id: string; readonly name: string; readonly slug: string };
  readonly _count?: { readonly sections: number };
};

export type MenuTableProps = {
  readonly items: readonly MenuItem[];
  readonly workspaceSlug: string;
};

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: "Actif",
  INACTIVE: "Inactif",
  ARCHIVED: "Archivé",
};

export function MenuTable({ items, workspaceSlug }: MenuTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border/60 bg-card">
      <table className="w-full text-sm">
        <thead className="border-b border-border/60 bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th scope="col" className="px-4 py-3">Nom</th>
            <th scope="col" className="px-4 py-3">Enseigne</th>
            <th scope="col" className="px-4 py-3">Statut</th>
            <th scope="col" className="px-4 py-3 text-right">Sections</th>
            <th scope="col" className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/40">
          {items.map((item) => (
            <tr key={item.id} className="transition hover:bg-muted/30">
              <td className="px-4 py-3 font-medium text-foreground">{item.name}</td>
              <td className="px-4 py-3 text-muted-foreground">{item.brand.name}</td>
              <td className="px-4 py-3">{STATUS_LABELS[item.status] ?? item.status}</td>
              <td className="px-4 py-3 text-right tabular-nums">
                {item._count?.sections ?? 0}
              </td>
              <td className="px-4 py-3 text-right">
                <Link
                  href={`/store/${workspaceSlug}/menus/${item.MenuSlug}`}
                  className="text-primary underline-offset-4 hover:underline"
                >
                  Ouvrir
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default MenuTable;