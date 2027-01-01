/*
path :           components/store/menus/MenuFilters.tsx
tag :            ["store", "menu", "filters", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Filtres URL de la liste des menus : brand (slug),
                 status (ACTIVE/INACTIVE/ARCHIVED), q (recherche).
                 Sync via useSearchParams + useRouter.

flow :           form submit → construit URL avec query → router.push.

ecosystem :      Menu = [ ... identique à menus/page.tsx ... ]

relatedFiles :   ["@/app/store/[workspaceSlug]/menus/page.tsx"]

imports :        ["react", "next/navigation"]

exports :        ["MenuFilters", "MenuFiltersProps"]

useBy :          ["@/app/store/[workspaceSlug]/menus/page.tsx"]

userStories :    ["*en tant que professionnel je veux filtrer mes menus"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export type MenuFiltersProps = {
  readonly workspaceSlug: string;
};

const STATUS_OPTIONS = [
  { value: "", label: "Tous les statuts" },
  { value: "ACTIVE", label: "Actif" },
  { value: "INACTIVE", label: "Inactif" },
  { value: "ARCHIVED", label: "Archivé" },
];

const FIELD_CLASS =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function MenuFilters({ workspaceSlug: _workspaceSlug }: MenuFiltersProps) {
  const router = useRouter();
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
    router.push(qs ? `?${qs}` : "?");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    applyFilters({ brand, status, q });
  }

  function handleReset() {
    setBrand("");
    setStatus("");
    setQ("");
    router.push("?");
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
          Enseigne (slug)
        </label>
        <input
          id="filter-brand"
          type="text"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          placeholder="forno-rosso"
          className={FIELD_CLASS}
        />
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