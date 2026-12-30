/*
path :           components/store/menus/MenuTabs.tsx
tag :            ["store", "menu", "tabs", "navigation", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Navigation par onglets (via ?tab=) + montage du composant
                 de l'onglet actif. 4 onglets : editor, settings, preview,
                 sites. Client Component justifié par la navigation + le
                 montage conditionnel des sous-composants.

                 [FIX] MenuShape déclaré explicitement (au lieu de dériver
                 de React.ComponentProps<typeof MenuEditor>) pour accepter
                 les Decimal renvoyés par getMenuBySlug. Les sous-composants
                 (MenuEditor / MenuCustomerPreview / MenuSiteAvailability)
                 reçoivent `menu` casté à leur type attendu — découplage
                 entre le typage interne de chaque onglet et le typage
                 du parent.

flow :           menu + activeTab → nav (Links ?tab=) → switch sur activeTab
                 → rendu du composant correspondant (cast à la frontière).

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
                   "@/components/store/menus/MenuEditor.tsx",
                   "@/components/store/menus/MenuCustomerPreview.tsx",
                   "@/components/store/menus/MenuSiteAvailability.tsx",
                 ]

imports :        [
                   "next/link",
                   "@/components/store/menus/MenuEditor.tsx",
                   "@/components/store/menus/MenuCustomerPreview.tsx",
                   "@/components/store/menus/MenuSiteAvailability.tsx",
                 ]

exports :        ["MenuTabs", "MenuTabsProps"]

useBy :          ["@/app/store/[workspaceSlug]/menus/[menuSlug]/page.tsx"]

userStories :    ["*en tant que professionnel je veux naviguer entre les sections d'un menu"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import Link from "next/link";

import { MenuEditor } from "@/components/store/menus/MenuEditor";
import { MenuCustomerPreview } from "@/components/store/menus/MenuCustomerPreview";
import { MenuSiteAvailability } from "@/components/store/menus/MenuSiteAvailability";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

/**
 * MenuShape : strict minimum lu par MenuTabs + SettingsSummary.
 * L'index signature `[extra: string]: unknown` accepte tout champ
 * supplémentaire du query (sections, brand, brandId, timestamps, etc.)
 * sans imposer leur typage exact — les sous-composants reçoivent un cast
 * vers leur type attendu.
 */
type MenuShape = {
  readonly id: string;
  readonly workspaceId: string;
  readonly brandId: string;
  readonly name: string;
  readonly description: string | null;
  readonly slug?: string;
  readonly MenuSlug?: string;
  readonly [extra: string]: unknown;
};

// Types attendus par chaque sous-composant, extraits via Parameters<>.
// On n'importe pas le type de prop explicitement : on dérive la prop `menu`
// du composant lui-même, ce qui reste aligné automatiquement si le
// composant change de signature.
type MenuEditorProp = Parameters<typeof MenuEditor>[0];
type MenuEditorMenu = MenuEditorProp["menu"];

type PreviewProp = Parameters<typeof MenuCustomerPreview>[0];
type PreviewMenu = PreviewProp["menu"];

type SitesProp = Parameters<typeof MenuSiteAvailability>[0];
type SitesMenu = SitesProp["menu"];

export type MenuTabsProps = {
  readonly menu: MenuShape;
  readonly workspaceSlug: string;
  readonly activeTab: string;
};

type TabDef = { readonly id: string; readonly label: string };

const TABS: readonly TabDef[] = [
  { id: "editor", label: "Éditeur" },
  { id: "settings", label: "Paramètres" },
  { id: "preview", label: "Aperçu client" },
  { id: "sites", label: "Sites" },
];

/* ------------------------------------------------------------------ */
/* Composant                                                           */
/* ------------------------------------------------------------------ */

export function MenuTabs({
  menu,
  workspaceSlug,
  activeTab,
}: MenuTabsProps) {
  const slug = menu.slug ?? menu.MenuSlug ?? menu.id;

  return (
    <>
      <nav
        aria-label="Onglets du menu"
        className="flex flex-wrap gap-2 border-b border-border/60 pb-2"
      >
        {TABS.map((tab) => {
          const active = tab.id === activeTab;
          return (
            <Link
              key={tab.id}
              href={`/store/${workspaceSlug}/menus/${slug}?tab=${tab.id}`}
              aria-current={active ? "page" : undefined}
              className={[
                "inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium transition",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              ].join(" ")}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      <section className="min-w-0">
        <ActiveTab
          tab={activeTab}
          menu={menu}
          workspaceSlug={workspaceSlug}
        />
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Switch d'onglet (Server Component interne au client boundary)       */
/* ------------------------------------------------------------------ */

function ActiveTab({
  tab,
  menu,
  workspaceSlug,
}: {
  readonly tab: string;
  readonly menu: MenuShape;
  readonly workspaceSlug: string;
}) {
  switch (tab) {
    case "editor":
      return (
        <MenuEditor
          menu={menu as unknown as MenuEditorMenu}
          workspaceId={menu.workspaceId}
          workspaceSlug={workspaceSlug}
          brandId={menu.brandId}
        />
      );

    case "settings":
      return <SettingsSummary menu={menu} />;

    case "preview":
      return (
        <MenuCustomerPreview menu={menu as unknown as PreviewMenu} />
      );

    case "sites":
      return (
        <MenuSiteAvailability
          menu={menu as unknown as SitesMenu}
          workspaceSlug={workspaceSlug}
        />
      );

    default:
      return null;
  }
}

/* ------------------------------------------------------------------ */
/* Onglet "Paramètres" (lecture seule)                                 */
/* ------------------------------------------------------------------ */

function SettingsSummary({ menu }: { readonly menu: MenuShape }) {
  const slug = menu.slug ?? menu.MenuSlug ?? menu.id;

  return (
    <div className="space-y-4 rounded-2xl border border-border/60 bg-card p-5">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Nom
        </p>
        <p className="mt-1 text-base font-semibold text-foreground">
          {menu.name}
        </p>
      </div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Description
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {menu.description ?? "—"}
        </p>
      </div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Slug
        </p>
        <p className="mt-1 font-mono text-sm text-foreground">{slug}</p>
      </div>
      <p className="text-xs text-muted-foreground">
        Pour modifier ces valeurs, utilisez le bouton « Modifier » dans
        l&apos;en-tête.
      </p>
    </div>
  );
}

export default MenuTabs;