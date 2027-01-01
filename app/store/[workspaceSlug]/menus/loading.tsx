/*
path :           app/store/[workspaceSlug]/menus/loading.tsx
tag :            ["store", "menu", "page", "loading"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Skeleton de la liste des menus (convention Next.js).

flow :           rendu pendant le chargement de menus/page.tsx.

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

relatedFiles :   ["@/app/store/[workspaceSlug]/menus/page.tsx"]

imports :        []

exports :        ["MenusLoading"]

useBy :          []

userStories :    ["*en tant que professionnel je veux voir un état de chargement en attendant mes menus"]

status :         planned
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

export default function MenusLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-muted" />
        <div className="h-4 w-72 animate-pulse rounded bg-muted/60" />
      </div>

      <div className="h-10 w-full animate-pulse rounded-lg bg-muted/60" />

      <ul className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <li
            key={i}
            className="h-16 w-full animate-pulse rounded-xl bg-muted/40"
          />
        ))}
      </ul>
    </div>
  );
}