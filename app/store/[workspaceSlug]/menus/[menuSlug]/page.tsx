/*
path :           app/store/[workspaceSlug]/menus/[menuSlug]/page.tsx
tag :            ["store", "menu", "page", "detail"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Détail d'un menu. Charge workspace + menu via
                 getMenuBySlug. Rend MenuHeader + MenuTabs.
                 [FIX] MenuHeader props = { menu, workspaceSlug } (pas
                 de showBack ; le retour est géré par MenuHeader ou la
                 sidebar).
                 [FIX] menu passé à MenuHeader inclut status + brand.

flow :           params.{workspaceSlug, menuSlug} → getWorkspaceBySlug →
                 session → assertMembershipActive → getMenuBySlug →
                 notFound() si null → rendu.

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
                   "@/lib/server/store/menus/queries.ts",
                   "@/lib/server/store/workspaces/guards.ts",
                   "@/components/store/menus/MenuHeader.tsx",
                   "@/components/store/menus/MenuTabs.tsx",
                 ]

imports :        [
                   "next/navigation",
                   "@/lib/auth/session",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/menus/queries",
                   "@/components/store/menus/MenuHeader",
                   "@/components/store/menus/MenuTabs",
                 ]

exports :        ["MenuDetailPage"]

useBy :          []

userStories :    ["*en tant que professionnel je veux consulter un menu"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

import { notFound, redirect } from "next/navigation";

import { getSession } from "@/lib/auth/session";
import {
  getWorkspaceBySlug,
  assertMembershipActive,
  WorkspaceGuardError,
} from "@/lib/server/store/workspaces/guards";
import { getMenuBySlug } from "@/lib/server/store/menus/queries";
import { MenuHeader } from "@/components/store/menus/MenuHeader";
import { MenuTabs } from "@/components/store/menus/MenuTabs";

type MenuDetailPageProps = {
  readonly params: Promise<{
    workspaceSlug: string;
    menuSlug: string;
  }>;
  readonly searchParams: Promise<{ tab?: string }>;
};

export default async function MenuDetailPage({
  params,
  searchParams,
}: MenuDetailPageProps) {
  const { workspaceSlug, menuSlug } = await params;
  const { tab } = await searchParams;

  const workspace = await getWorkspaceBySlug(workspaceSlug);
  if (!workspace) notFound();

  const session = await getSession();
  if (!session?.user?.id) {
    redirect(
      `/auth/login?next=/store/${workspaceSlug}/menus/${menuSlug}`,
    );
  }

  try {
    await assertMembershipActive(workspace.id, session.user.id);
  } catch (error) {
    if (error instanceof WorkspaceGuardError) {
      redirect(`/store/${workspaceSlug}/menus`);
    }
    throw error;
  }

  const menu = await getMenuBySlug(workspace.id, menuSlug);
  if (!menu) notFound();

  const activeTab = tab ?? "editor";

  return (
    <div className="space-y-6">
      <MenuHeader
        workspaceSlug={workspaceSlug}
        menu={{
          id: menu.id,
          workspaceId: menu.workspaceId,
          name: menu.name,
          description: menu.description,
          slug: menu.menuSlug,
          status: menu.status,
          brand: menu.brand ? { name: menu.brand.name } : null,
        }}
      />
      <MenuTabs
        menu={{
          id: menu.id,
          workspaceId: menu.workspaceId,
          brandId: menu.brandId,
          name: menu.name,
          description: menu.description,
          slug: menu.menuSlug,
          sections: menu.sections,
        }}
        workspaceSlug={workspaceSlug}
        activeTab={activeTab}
      />
    </div>
  );
}