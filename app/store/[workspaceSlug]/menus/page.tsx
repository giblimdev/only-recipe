/*
path :           app/store/[workspaceSlug]/menus/page.tsx
tag :            ["store", "menu", "list", "page", "server-component"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Liste des menus par enseigne. Server Component. Lit
                 params et searchParams, résout le workspace par slug,
                 vérifie la session et la membership ACTIVE, résout
                 l'enseigne par slug (helper getBrandBySlug), charge
                 listMenus (scope workspace, éventuellement filtré par
                 brand). Rend MenuTable + MenuFilters + dialogs.

flow :           GET /store/[ws]/menus?brand=x → page sync → Content
                 async → getWorkspaceBySlug → getSession →
                 assertMembershipActive → getBrandBySlug (si brand) →
                 listMenus → rendu.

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
                   "@/lib/server/store/brands/queries.ts",
                   "@/lib/server/store/workspaces/guards.ts",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "@/lib/auth/session",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/brands/queries",
                   "@/lib/server/store/menus/queries",
                   "@/components/store/menus/MenuTable",
                   "@/components/store/menus/MenuFilters",
                 ]

exports :        ["default"]

useBy :          []

userStories :    ["*en tant que professionnel je veux parcourir mes menus"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";

import { getSession } from "@/lib/auth/session";
import {
  assertMembershipActive,
  getWorkspaceBySlug,
  WorkspaceGuardError,
} from "@/lib/server/store/workspaces/guards";
import { getBrandBySlug } from "@/lib/server/store/brands/queries";
import { listMenus } from "@/lib/server/store/menus/queries";

import { MenuTable } from "@/components/store/menus/MenuTable";
import { MenuFilters } from "@/components/store/menus/MenuFilters";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type PageProps = {
  params: Promise<{ workspaceSlug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function getParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function MenusPage({ params, searchParams }: PageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Suspense fallback={<MenusListSkeleton />}>
        <MenusContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function MenusContent({ params, searchParams }: PageProps) {
  const { workspaceSlug } = await params;
  const sp = await searchParams;

  const workspace = await getWorkspaceBySlug(workspaceSlug);
  if (!workspace) notFound();

  const session = await getSession();
  if (!session?.user) redirect("/auth/login");

  try {
    await assertMembershipActive(workspace.id, session.user.id);
  } catch (error) {
    if (error instanceof WorkspaceGuardError) notFound();
    throw error;
  }

  const brandParam = getParam(sp.brand);

  // brand slug → brandId (si fourni) via le helper dédié
  let brandId: string | undefined;
  if (brandParam) {
    const brand = await getBrandBySlug(workspace.id, brandParam);
    brandId = brand?.id;
    if (!brandId) {
      // brand inexistante dans ce workspace → liste vide
      return (
        <>
          <MenusHeader total={0} />
          <MenuFilters workspaceSlug={workspaceSlug} />
          <section className="rounded-2xl border border-border/60 bg-card p-10 text-center">
            <p className="text-sm text-muted-foreground">
              Aucun menu pour cette enseigne.
            </p>
          </section>
        </>
      );
    }
  }

  const menus = await listMenus(workspace.id, brandId);

  return (
    <>
      <MenusHeader total={menus.length} />

      <MenuFilters workspaceSlug={workspaceSlug} />

      {menus.length === 0 ? (
        <section className="rounded-2xl border border-border/60 bg-card p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Aucun menu pour le moment. Créez votre première carte.
          </p>
        </section>
      ) : (
        <MenuTable items={menus} workspaceSlug={workspaceSlug} />
      )}
    </>
  );
}

function MenusHeader({ total }: { total: number }) {
  return (
    <header className="flex flex-wrap items-baseline justify-between gap-3">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Menus
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {total} menu{total > 1 ? "s" : ""}
        </p>
      </div>
    </header>
  );
}

function MenusListSkeleton() {
  return (
    <div aria-busy="true" className="space-y-6">
      <div className="space-y-2">
        <div className="h-9 w-32 animate-pulse rounded-lg bg-muted" />
        <div className="h-4 w-20 animate-pulse rounded bg-muted" />
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="h-10 w-48 animate-pulse rounded-lg bg-muted" />
        <div className="h-10 w-32 animate-pulse rounded-lg bg-muted" />
      </div>

      <div className="space-y-2">
        {Array.from({ length: 5 }, (_, i) => (
          <div
            key={i}
            className="h-16 animate-pulse rounded-xl border border-border/60 bg-muted/40"
          />
        ))}
      </div>
    </div>
  );
}
