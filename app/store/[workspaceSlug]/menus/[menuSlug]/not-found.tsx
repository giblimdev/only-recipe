/*
path :           app/store/[workspaceSlug]/menus/[menuSlug]/not-found.tsx
tag :            ["store", "menu", "page", "not-found"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           404 d'un menu introuvable (convention Next.js).
                 [FIX] Button asChild n'existe pas (base-ui) → Link
                 stylé avec les classes du bouton.

flow :           rendu quand menus/[menuSlug]/page.tsx appelle notFound().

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

relatedFiles :   ["@/app/store/[workspaceSlug]/menus/[menuSlug]/page.tsx"]

imports :        ["next/link"]

exports :        ["MenuNotFound"]

useBy :          []

userStories :    ["*en tant que professionnel je veux être informé si un menu est introuvable"]

status :         planned
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

import Link from "next/link";

export default function MenuNotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <p className="text-5xl font-bold text-muted-foreground">404</p>
      <h1 className="text-xl font-semibold text-foreground">
        Menu introuvable
      </h1>
      <p className="max-w-md text-sm text-muted-foreground">
        Ce menu n&apos;existe pas ou a été archivé. Retournez à la liste
        des menus pour en choisir un autre.
      </p>
      <Link
        href=".."
        className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        Retour aux menus
      </Link>
    </div>
  );
}