/*
path :           components/store/workspaces/StoreToolbar.tsx
tag :            ["store", "workspace", "toolbar", "filters", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Barre d'outils de /store : recherche, filtres
                 status/role, toggle cards/list, bouton Créer.

flow :           router.push(?q=&status=&role=&view=) en préservant les
                 autres params.

ecosystem :      Store = [ ... idem page.tsx ... ]
relatedFiles :   ["@/components/store/workspaces/WorkspaceCreateDialog.tsx"]
imports :        [
                   "react",
                   "next/navigation",
                   "lucide-react",
                   "@/components/ui/button",
                   "@/components/store/workspaces/WorkspaceCreateDialog",
                 ]
exports :        ["StoreToolbar", "StoreToolbarProps"]
useBy :          ["@/app/store/page.tsx"]
userStories :    ["*en tant que professionnel je veux filtrer mes établissements"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { LayoutGrid, List, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { WorkspaceCreateDialog } from "@/components/store/workspaces/WorkspaceCreateDialog";

export type StoreToolbarProps = {
  readonly view: "cards" | "list";
  readonly q: string;
  readonly status: string;
  readonly role: string;
  readonly totalCount: number;
  readonly filteredCount: number;
  readonly canCreate: boolean;
};

const FIELD_CLASS =
  "h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

const STATUS_OPTIONS = [
  { value: "", label: "Tous les statuts" },
  { value: "ACTIVE", label: "Actif" },
  { value: "PENDING_REVIEW", label: "En validation" },
  { value: "SUSPENDED", label: "Suspendu" },
  { value: "ARCHIVED", label: "Archivé" },
];

const ROLE_OPTIONS = [
  { value: "", label: "Tous les rôles" },
  { value: "OWNER", label: "Propriétaire" },
  { value: "ADMIN", label: "Admin" },
  { value: "MEMBER", label: "Membre" },
  { value: "GUEST", label: "Invité" },
];

export function StoreToolbar({
  view,
  q,
  status,
  role,
  totalCount,
  filteredCount,
  canCreate,
}: StoreToolbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  function update(key: string, value: string) {
    const params = new URLSearchParams(sp.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    update("q", String(data.get("q") ?? "").trim());
  }

  const hasFilters = Boolean(q || status || role);
  const countLabel =
    filteredCount === totalCount
      ? `${totalCount} établissement${totalCount > 1 ? "s" : ""}`
      : `${filteredCount} sur ${totalCount}`;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <form onSubmit={handleSearch} className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            key={q}
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Rechercher un établissement…"
            aria-label="Rechercher un établissement"
            className="h-10 w-72 rounded-lg border border-border bg-card pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
        </form>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Basculer l'affichage"
            className="inline-flex rounded-lg border border-border bg-card p-0.5"
          >
            <button
              type="button"
              onClick={() => update("view", "cards")}
              aria-pressed={view === "cards"}
              aria-label="Vue cartes"
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-sm font-medium transition ${
                view === "cards"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              <LayoutGrid className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Cartes</span>
            </button>
            <button
              type="button"
              onClick={() => update("view", "list")}
              aria-pressed={view === "list"}
              aria-label="Vue liste"
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-sm font-medium transition ${
                view === "list"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              <List className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Liste</span>
            </button>
          </div>

          {canCreate ? (
            <WorkspaceCreateDialog
              trigger={
                <Button type="button" size="sm">
                  Nouvel établissement
                </Button>
              }
            />
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Filtrer par statut"
          value={status}
          onChange={(e) => update("status", e.target.value)}
          className={FIELD_CLASS}
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrer par rôle"
          value={role}
          onChange={(e) => update("role", e.target.value)}
          className={FIELD_CLASS}
        >
          {ROLE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        {hasFilters ? (
          <button
            type="button"
            onClick={() => router.push(pathname)}
            className="h-10 rounded-lg border border-border bg-card px-3 text-sm font-medium text-muted-foreground transition hover:bg-accent"
          >
            Réinitialiser
          </button>
        ) : null}

        <span className="ml-auto text-xs text-muted-foreground">
          {countLabel}
        </span>
      </div>
    </div>
  );
}

export default StoreToolbar;
