/*
path :           app/store/[workspaceSlug]/menus/[menuSlug]/page.tsx
tag :            ["store", "menu", "editor", "tabs", "page"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Éditeur de menu. Server Component. Résout workspace +
                 session + membership, charge le menu via getMenuBySlug
                 (menuSlug scopé au workspace via
                 @@unique([workspaceId, menuSlug])). Rend MenuHeader +
                 MenuTabs (Éditeur / Paramètres / Aperçu client /
                 Affectation sites). notFound() si le menu est hors tenant.

flow :           GET /store/[ws]/menus/[slug]?tab=editor → page sync →
                 MenuDetailContent async → getWorkspaceBySlug →
                 getSession → assertMembershipActive →
                 getMenuBySlug(workspace.id, menuSlug) → if null notFound
                 → rendu.

ecosystem :      Menu = [ ... tableau identique à menus/page.tsx ... ]

relatedFiles :   [
                   "@/lib/server/store/menus/queries.ts",
                   "@/components/store/menus/MenuHeader.tsx",
                   "@/components/store/menus/MenuTabs.tsx",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "@/lib/auth/session",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/menus/queries",
                   "@/components/store/menus/MenuHeader",
                   "@/components/store/menus/MenuTabs",
                 ]

exports :        ["default"]

useBy :          []

userStories :    [
                   "*en tant que professionnel je veux éditer ma carte",
                   "*en tant que professionnel je veux gérer les sections et articles",
                 ]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";

import { getSession } from "@/lib/auth/session";
import {
  assertMembershipActive,
  getWorkspaceBySlug,
  WorkspaceGuardError,
} from "@/lib/server/store/workspaces/guards";
import { getMenuBySlug } from "@/lib/server/store/menus/queries";

import { MenuHeader } from "@/components/store/menus/MenuHeader";
import { MenuTabs } from "@/components/store/menus/MenuTabs";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type PageProps = {
  params: Promise<{ workspaceSlug: string; menuSlug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const VALID_TABS = new Set(["editor", "settings", "preview", "sites"]);

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function getParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function MenuDetailPage({ params, searchParams }: PageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Suspense fallback={<MenuDetailSkeleton />}>
        <MenuDetailContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function MenuDetailContent({ params, searchParams }: PageProps) {
  const { workspaceSlug, menuSlug } = await params;
  const sp = await searchParams;
  const tabRaw = getParam(sp.tab);
  const tab = tabRaw && VALID_TABS.has(tabRaw) ? tabRaw : "editor";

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

  const menu = await getMenuBySlug(workspace.id, menuSlug);
  if (!menu) notFound();
  if (menu.workspaceId !== workspace.id) notFound();
  if (menu.deletedAt) notFound();

  return (
    <>
      <MenuHeader menu={menu} workspaceSlug={workspaceSlug} />

      <MenuTabs menu={menu} workspaceSlug={workspaceSlug} activeTab={tab} />
    </>
  );
}

function MenuDetailSkeleton() {
  return (
    <div aria-busy="true" className="space-y-6">
      <div className="space-y-3">
        <div className="h-5 w-20 animate-pulse rounded-full bg-muted" />
        <div className="h-9 w-72 animate-pulse rounded-lg bg-muted" />
        <div className="h-4 w-full max-w-xl animate-pulse rounded bg-muted" />
      </div>

      <div className="flex gap-2 border-b border-border/60 pb-2">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-8 w-24 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>

      <div className="h-96 animate-pulse rounded-2xl border border-border/60 bg-muted/40" />
    </div>
  );
}