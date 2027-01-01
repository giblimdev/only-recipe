/*
path :           app/store/[workspaceSlug]/menus/new/page.tsx
tag :            ["store", "menu", "page", "create"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Page de création d'un menu. Charge workspace + brands
                 du workspace, vérifie membership, rend MenuDialog en
                 mode create (sans trigger — le dialog s'ouvre au clic
                 sur le bouton interne).
                 [FIX] MenuDialog props réelles : mode, workspaceId,
                 workspaceSlug, brands (pas de redirectTo ; la
                 redirection est gérée en interne par MenuDialog via
                 router.push vers le détail créé).

flow :           params.workspaceSlug → getWorkspaceBySlug → session →
                 assertMembershipActive → liste brands → MenuDialog
                 (create) → createMenu → router.push détail.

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
                   "@/lib/server/store/workspaces/guards.ts",
                   "@/lib/prisma.ts",
                   "@/components/store/menus/MenuDialog.tsx",
                 ]

imports :        [
                   "next/navigation",
                   "@/lib/auth/session",
                   "@/lib/prisma",
                   "@/lib/server/store/workspaces/guards",
                   "@/components/store/menus/MenuDialog",
                 ]

exports :        ["NewMenuPage"]

useBy :          []

userStories :    ["*en tant que professionnel je veux créer un menu"]

status :         planned
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

import { notFound, redirect } from "next/navigation";

import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import {
  getWorkspaceBySlug,
  assertMembershipActive,
  WorkspaceGuardError,
} from "@/lib/server/store/workspaces/guards";
import { MenuDialog } from "@/components/store/menus/MenuDialog";

type NewMenuPageProps = {
  readonly params: Promise<{ workspaceSlug: string }>;
};

export default async function NewMenuPage({ params }: NewMenuPageProps) {
  const { workspaceSlug } = await params;

  const workspace = await getWorkspaceBySlug(workspaceSlug);
  if (!workspace) notFound();

  const session = await getSession();
  if (!session?.user?.id) {
    redirect(`/auth/login?next=/store/${workspaceSlug}/menus/new`);
  }

  try {
    await assertMembershipActive(workspace.id, session.user.id);
  } catch (error) {
    if (error instanceof WorkspaceGuardError) {
      redirect(`/store/${workspaceSlug}/menus`);
    }
    throw error;
  }

  const brands = await prisma.brand.findMany({
    where: { workspaceId: workspace.id, deletedAt: null },
    select: { id: true, name: true, slug: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-xl font-semibold text-foreground">
          Nouveau menu
        </h1>
        <p className="text-sm text-muted-foreground">
          Créez un menu pour l&apos;une de vos enseignes. Vous pourrez
          ajouter des sections et des articles ensuite.
        </p>
      </header>

      <MenuDialog
        mode="create"
        workspaceId={workspace.id}
        workspaceSlug={workspaceSlug}
        brands={brands}
        trigger={
          <button
            type="button"
            className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Créer un menu
          </button>
        }
      />
    </div>
  );
}