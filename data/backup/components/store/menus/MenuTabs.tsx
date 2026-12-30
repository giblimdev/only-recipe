/*
path :           components/store/menus/MenuTabs.tsx
tag :            ["store", "menu", "tabs", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Navigation par onglets de l'éditeur de menu (Éditeur /
                 Paramètres / Aperçu client / Affectation sites). Rend
                 le contenu placeholder de l'onglet actif en attendant
                 les éditeurs complets.

flow :           props actives → nav Links ?tab= + content par switch.

ecosystem :      Menu = [ ... identique à MenuTable.tsx ... ]

relatedFiles :   ["@/app/store/[workspaceSlug]/menus/[menuSlug]/page.tsx"]

imports :        ["next/link"]

exports :        ["MenuTabs"]

useBy :          ["@/app/store/[workspaceSlug]/menus/[menuSlug]/page.tsx"]

userStories :    ["*en tant que professionnel je veux naviguer entre les onglets d'un menu"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import Link from "next/link";

type Tab = { readonly id: string; readonly label: string };

const TABS: readonly Tab[] = [
  { id: "editor", label: "Éditeur" },
  { id: "settings", label: "Paramètres" },
  { id: "preview", label: "Aperçu client" },
  { id: "sites", label: "Affectation sites" },
];

type MenuLite = {
  readonly MenuSlug: string;
  readonly sections: readonly unknown[];
};

export type MenuTabsProps = {
  readonly menu: MenuLite;
  readonly workspaceSlug: string;
  readonly activeTab: string;
};

export function MenuTabs({ menu, workspaceSlug, activeTab }: MenuTabsProps) {
  return (
    <div className="space-y-4">
      <nav
        aria-label="Onglets de l'éditeur de menu"
        className="flex flex-wrap gap-2 border-b border-border/60 pb-2"
      >
        {TABS.map((t) => {
          const active = t.id === activeTab;
          return (
            <Link
              key={t.id}
              href={`/store/${workspaceSlug}/menus/${menu.MenuSlug}?tab=${t.id}`}
              aria-current={active ? "page" : undefined}
              className={`inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium transition ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>

      <section className="min-w-0">
        {activeTab === "editor" ? (
          <Placeholder
            title="Éditeur"
            description={`${menu.sections.length} section(s) — éditeur drag-and-drop à venir.`}
          />
        ) : null}
        {activeTab === "settings" ? (
          <Placeholder title="Paramètres" description="Nom, slug, période de validité, statut." />
        ) : null}
        {activeTab === "preview" ? (
          <Placeholder title="Aperçu client" description="Vue client du menu." />
        ) : null}
        {activeTab === "sites" ? (
          <Placeholder title="Affectation sites" description="Disponibilité et prix par établissement." />
        ) : null}
      </section>
    </div>
  );
}

function Placeholder({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card p-6">
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

export default MenuTabs;