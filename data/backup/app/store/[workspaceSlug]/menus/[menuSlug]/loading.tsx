/*
path :           app/store/[workspaceSlug]/menus/[menuSlug]/loading.tsx
tag :            ["store", "menu", "page", "loading"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Skeleton du détail d'un menu (convention Next.js).

flow :           rendu pendant le chargement de menus/[menuSlug]/page.tsx.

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

imports :        []

exports :        ["MenuDetailLoading"]

useBy :          []

userStories :    ["*en tant que professionnel je veux voir un état de chargement en attendant le détail d'un menu"]

status :         planned
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

export default function MenuDetailLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-muted" />
        <div className="h-4 w-96 animate-pulse rounded bg-muted/60" />
      </div>

      <div className="flex gap-2 border-b border-border/60 pb-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-9 w-24 animate-pulse rounded-lg bg-muted/50"
          />
        ))}
      </div>

      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-32 w-full animate-pulse rounded-2xl bg-muted/40"
          />
        ))}
      </div>
    </div>
  );
}