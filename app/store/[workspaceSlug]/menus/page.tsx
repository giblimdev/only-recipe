/*
path :           app/store/[workspaceSlug]/menus/page.tsx
tag :            ["store", "menu", "page", "list"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Liste des menus du workspace. Charge workspace via
                 getWorkspaceBySlug, vérifie membership, charge les
                 brands du workspace (pour le <select> de MenuFilters),
                 résout le filtre brand (slug → id) depuis cette liste,
                 et applique status/q.
                 Rend MenuFilters (avec brands) + MenuTable.
                 [FIX] MenuFilters props = { workspaceSlug, brands }
                 (brands: MenuBrandOption[]).
                 [FIX] MenuTable props = { items, workspaceSlug }.
                 [FIX] searchParams: brand (slug), status, q.
                 [FIX] brandId résolu depuis la liste brands déjà
                 chargée (plus de findUnique supplémentaire par slug).

flow :           params.workspaceSlug → getWorkspaceBySlug → session →
                 assertMembershipActive → prisma.brand.findMany
                 (workspace) → résolution brandId depuis la liste →
                 listMenus(workspaceId, { brandId, status, q }) → rendu.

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
                   "@/components/store/menus/MenuFilters.tsx",
                   "@/components/store/menus/MenuTable.tsx",
                 ]

imports :        [
                   "next/navigation",
                   "@/lib/auth/session",
                   "@/lib/prisma",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/menus/queries",
                   "@/components/store/menus/MenuFilters",
                   "@/components/store/menus/MenuTable",
                 ]

exports :        ["MenusPage"]

useBy :          []

userStories :    ["*en tant que professionnel je veux lister mes menus"]

status :         wip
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
import { listMenus } from "@/lib/server/store/menus/queries";
import { MenuFilters } from "@/components/store/menus/MenuFilters";
import { MenuTable } from "@/components/store/menus/MenuTable";

type MenusPageProps = {
  readonly params: Promise<{ workspaceSlug: string }>;
  readonly searchParams: Promise<{
    brand?: string;
    status?: string;
    q?: string;
  }>;
};

export default async function MenusPage({
  params,
  searchParams,
}: MenusPageProps) {
  const { workspaceSlug } = await params;
  const { brand, status, q } = await searchParams;

  const workspace = await getWorkspaceBySlug(workspaceSlug);
  if (!workspace) notFound();

  const session = await getSession();
  if (!session?.user?.id) {
    redirect(`/auth/login?next=/store/${workspaceSlug}/menus`);
  }

  try {
    await assertMembershipActive(workspace.id, session.user.id);
  } catch (error) {
    if (error instanceof WorkspaceGuardError) {
      redirect(`/store/${workspaceSlug}`);
    }
    throw error;
  }

  // Charge les brands du workspace une seule fois :
  // - pour le <select> de MenuFilters (props brands)
  // - pour résoudre le filtre brand (slug → id) sans requête supplémentaire
  const brands = await prisma.brand.findMany({
    where: { workspaceId: workspace.id, deletedAt: null },
    select: { id: true, name: true, slug: true },
    orderBy: { name: "asc" },
  });

  let brandId: string | undefined;
  if (brand) {
    brandId = brands.find((b) => b.slug === brand)?.id;
  }

  const statusFilter =
    status === "ACTIVE" ||
    status === "INACTIVE" ||
    status === "ARCHIVED"
      ? status
      : undefined;

  const menus = await listMenus(workspace.id, {
    ...(brandId ? { brandId } : {}),
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(q ? { q } : {}),
  });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Menus
          </h1>
          <p className="text-sm text-muted-foreground">
            Gérez les cartes de vos enseignes : sections, articles,
            options et disponibilité par site.
          </p>
        </div>
      </header>

      <MenuFilters workspaceSlug={workspaceSlug} brands={brands} />

      <MenuTable items={menus} workspaceSlug={workspaceSlug} />
    </div>
  );
}