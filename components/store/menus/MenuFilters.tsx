/*
path :           components/store/menus/MenuFilters.tsx
tag :            ["store", "menu", "filters", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Filtres URL de la liste des menus : brand (slug,
                 via <select> des brands du workspace), status
                 (ACTIVE/INACTIVE/ARCHIVED), q (recherche).
                 Sync via useSearchParams + useRouter.
                 [FIX] brand passe de <input type="text"> à <select>
                 des brands (props brands: MenuBrandOption[]).
                 [FIX] handleReset fait router.push(pathname) au lieu
                 de router.push("?") (évite l'URL "/menus?").

flow :           form submit → construit URL avec query → router.push.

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

imports :        [
                   "react",
                   "next/navigation",
                   "@/components/store/menus/MenuDialog",
                 ]

exports :        ["MenuFilters", "MenuFiltersProps"]

useBy :          ["@/app/store/[workspaceSlug]/menus/page.tsx"]

userStories :    ["*en tant que professionnel je veux filtrer mes menus"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import type { MenuBrandOption } from "@/components/store/menus/MenuDialog";

export type MenuFiltersProps = {
  readonly workspaceSlug: string;
  readonly brands: readonly MenuBrandOption[];
};

const STATUS_OPTIONS = [
  { value: "", label: "Tous les statuts" },
  { value: "ACTIVE", label: "Actif" },
  { value: "INACTIVE", label: "Inactif" },
  { value: "ARCHIVED", label: "Archivé" },
];

const FIELD_CLASS =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function MenuFilters({
  workspaceSlug: _workspaceSlug,
  brands,
}: MenuFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const [brand, setBrand] = useState(sp.get("brand") ?? "");
  const [status, setStatus] = useState(sp.get("status") ?? "");
  const [q, setQ] = useState(sp.get("q") ?? "");

  function applyFilters(next: {
    brand: string;
    status: string;
    q: string;
  }) {
    const params = new URLSearchParams();
    if (next.brand) params.set("brand", next.brand);
    if (next.status) params.set("status", next.status);
    if (next.q.trim()) params.set("q", next.q.trim());
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    applyFilters({ brand, status, q });
  }

  function handleReset() {
    setBrand("");
    setStatus("");
    setQ("");
    router.push(pathname);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
    >
      <div className="space-y-1 lg:col-span-2">
        <label
          htmlFor="filter-q"
          className="text-xs font-medium text-muted-foreground"
        >
          Recherche
        </label>
        <input
          id="filter-q"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Nom du menu…"
          className={FIELD_CLASS}
        />
      </div>

      <div className="space-y-1">
        <label
          htmlFor="filter-brand"
          className="text-xs font-medium text-muted-foreground"
        >
          Enseigne
        </label>
        <select
          id="filter-brand"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className={FIELD_CLASS}
        >
          <option value="">Toutes les enseignes</option>
          {brands.map((b) => (
            <option key={b.id} value={b.slug}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <label
          htmlFor="filter-status"
          className="text-xs font-medium text-muted-foreground"
        >
          Statut
        </label>
        <select
          id="filter-status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className={FIELD_CLASS}
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-4">
        <button
          type="submit"
          className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Filtrer
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex h-10 items-center rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Réinitialiser
        </button>
      </div>
    </form>
  );
}

export default MenuFilters;