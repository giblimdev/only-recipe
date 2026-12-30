/*
path :           components/store/workspaces/StoreToolbar.tsx
tag :            ["store", "workspace", "toolbar", "filters", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Barre d'outils de /store.

                 Permet de rechercher et filtrer les Workspaces
                 accessibles à l'utilisateur, de basculer entre
                 les vues cartes et liste et de créer un Workspace.

                 Direction artistique :
                 - identité MiaMiamListo inspirée de Rappi ;
                 - orange corail #FF5A36 ;
                 - arrière-plan clair ;
                 - champs et contrôles arrondis ;
                 - interface responsive.

                 Terminologie :
                 Workspace = espace professionnel.
                 Brand = marque.
                 Site = établissement physique.

flow :           interactions utilisateur
                   → update URLSearchParams
                   → router.push()
                   → préservation des autres paramètres
                   → relecture des filtres par /store/page.tsx.

ecosystem :      StoreToolbar = [
                   "@/app/store/page.tsx",
                   "@/components/store/workspaces/WorkspaceCreateDialog.tsx",
                 ]

relatedFiles :   [
                   "@/app/store/page.tsx",
                   "@/components/store/workspaces/WorkspaceCreateDialog.tsx",
                   "@/components/ui/button",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "lucide-react",
                   "@/components/ui/button",
                   "@/components/store/workspaces/WorkspaceCreateDialog",
                 ]

exports :        ["StoreToolbar", "StoreToolbarProps"]

useBy :          ["@/app/store/page.tsx"]

userStories :    [
                   "*en tant que professionnel je veux rechercher mes Workspaces",
                   "*en tant que professionnel je veux filtrer mes Workspaces par statut",
                   "*en tant que professionnel je veux filtrer mes Workspaces par rôle",
                   "*en tant que professionnel je veux choisir un mode d'affichage",
                   "*en tant que professionnel je veux créer un Workspace"
                 ]

constraints :    [
                   "Préserver les autres paramètres de l'URL",
                   "Ne pas confondre Workspace, Brand et Site",
                   "Conserver les composants existants",
                   "Le formulaire de création reste délégué à WorkspaceCreateDialog",
                   "Ne pas charger Prisma dans le Client Component"
                 ]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import type { FormEvent } from "react";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import {
  LayoutGrid,
  List,
  Search,
  Plus,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { WorkspaceCreateDialog } from "@/components/store/workspaces/WorkspaceCreateDialog";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type StoreToolbarProps = {
  readonly view: "cards" | "list";
  readonly q: string;
  readonly status: string;
  readonly role: string;
  readonly totalCount: number;
  readonly filteredCount: number;
  readonly canCreate: boolean;
};

/* ------------------------------------------------------------------ */
/* Configuration                                                      */
/* ------------------------------------------------------------------ */

const STATUS_OPTIONS = [
  { value: "", label: "Tous les statuts" },
  { value: "ACTIVE", label: "Actif" },
  { value: "PENDING_REVIEW", label: "En validation" },
  { value: "SUSPENDED", label: "Suspendu" },
  { value: "ARCHIVED", label: "Archivé" },
] as const;

const ROLE_OPTIONS = [
  { value: "", label: "Tous les rôles" },
  { value: "OWNER", label: "Propriétaire" },
  { value: "ADMIN", label: "Administrateur" },
  { value: "MEMBER", label: "Membre" },
  { value: "GUEST", label: "Invité" },
] as const;

const SELECT_CLASS =
  "h-10 min-w-0 w-full rounded-xl border border-[#E8EAF0] bg-white px-3 text-sm font-medium text-[#454B56] outline-none transition hover:border-[#D5D9E1] focus-visible:border-[#FF5A36] focus-visible:ring-2 focus-visible:ring-[#FF5A36]/15 sm:w-auto";

const ACTIVE_TOGGLE_CLASS = "bg-[#FF5A36] text-white shadow-sm";

const INACTIVE_TOGGLE_CLASS =
  "text-[#747B87] hover:bg-[#F6F7F9] hover:text-[#20242D]";

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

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
  const searchParams = useSearchParams();

  /* ---------------------------------------------------------------- */
  /* URL management                                                    */
  /* ---------------------------------------------------------------- */

  /**
   * Modifie un paramètre sans supprimer les autres.
   *
   * Exemples :
   * /store?q=pizza&view=cards
   * /store?q=pizza&view=list
   *
   * Le changement de vue conserve la recherche et les filtres.
   */
  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    const queryString = params.toString();

    router.push(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: false,
    });
  }

  /**
   * Réinitialise uniquement les filtres fonctionnels.
   *
   * Les paramètres indépendants, notamment view, sont conservés.
   */
  function resetFilters() {
    const params = new URLSearchParams(searchParams.toString());

    params.delete("q");
    params.delete("status");
    params.delete("role");

    const queryString = params.toString();

    router.push(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: false,
    });
  }

  /* ---------------------------------------------------------------- */
  /* Search                                                            */
  /* ---------------------------------------------------------------- */

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const searchValue = String(formData.get("q") ?? "").trim();

    update("q", searchValue);
  }

  /* ---------------------------------------------------------------- */
  /* Derived values                                                    */
  /* ---------------------------------------------------------------- */

  const hasFilters = Boolean(q || status || role);

  const countLabel =
    filteredCount === totalCount
      ? `${totalCount} Workspace${totalCount > 1 ? "s" : ""}`
      : `${filteredCount} sur ${totalCount} Workspaces`;

  /* ---------------------------------------------------------------- */
  /* Render                                                            */
  /* ---------------------------------------------------------------- */

  return (
    <div className="space-y-4">
      {/* ============================================================ */}
      {/* MAIN TOOLBAR                                                  */}
      {/* ============================================================ */}

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        {/* ---------------------------------------------------------- */}
        {/* Search                                                      */}
        {/* ---------------------------------------------------------- */}

        <form
          onSubmit={handleSearch}
          role="search"
          className="flex min-w-0 flex-1"
        >
          <div className="group relative flex h-11 w-full max-w-[520px] items-center">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 size-[18px] text-[#9299A5] transition-colors group-focus-within:text-[#FF5A36]"
            />

            <input
              key={q}
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Rechercher un espace professionnel..."
              aria-label="Rechercher un Workspace"
              autoComplete="off"
              className="h-full w-full rounded-xl border border-[#E8EAF0] bg-[#F8F9FB] pl-11 pr-4 text-sm text-[#20242D] outline-none transition placeholder:text-[#9AA0AA] hover:border-[#D5D9E1] focus:border-[#FF5A36] focus:bg-white focus:ring-4 focus:ring-[#FF5A36]/[0.08]"
            />
          </div>
        </form>

        {/* ---------------------------------------------------------- */}
        {/* Actions                                                     */}
        {/* ---------------------------------------------------------- */}

        <div className="flex flex-wrap items-center justify-between gap-3 xl:justify-end">
          {/* View switch */}

          <div
            role="group"
            aria-label="Mode d'affichage des Workspaces"
            className="inline-flex h-11 items-center gap-1 rounded-xl border border-[#E8EAF0] bg-[#F8F9FB] p-1"
          >
            <button
              type="button"
              onClick={() => update("view", "cards")}
              aria-pressed={view === "cards"}
              aria-label="Afficher les Workspaces en cartes"
              title="Vue cartes"
              className={`inline-flex h-full items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition ${
                view === "cards" ? ACTIVE_TOGGLE_CLASS : INACTIVE_TOGGLE_CLASS
              }`}
            >
              <LayoutGrid size={17} aria-hidden="true" />
              <span className="hidden sm:inline">Cartes</span>
            </button>

            <button
              type="button"
              onClick={() => update("view", "list")}
              aria-pressed={view === "list"}
              aria-label="Afficher les Workspaces en liste"
              title="Vue liste"
              className={`inline-flex h-full items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition ${
                view === "list" ? ACTIVE_TOGGLE_CLASS : INACTIVE_TOGGLE_CLASS
              }`}
            >
              <List size={17} aria-hidden="true" />
              <span className="hidden sm:inline">Liste</span>
            </button>
          </div>

          {/* Create Workspace */}

          {canCreate ? (
            <WorkspaceCreateDialog
              trigger={
                <Button
                  type="button"
                  size="sm"
                  className="h-11 rounded-xl bg-[#FF5A36] px-4 font-bold text-white shadow-sm transition hover:bg-[#E94F2D] hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#FF5A36] focus-visible:ring-offset-2"
                >
                  <Plus size={17} className="mr-1.5" />
                  <span className="hidden sm:inline">Créer un espace</span>
                  <span className="sm:hidden">Créer</span>
                </Button>
              }
            />
          ) : null}
        </div>
      </div>

      {/* ============================================================ */}
      {/* FILTERS                                                       */}
      {/* ============================================================ */}

      <div className="flex flex-col gap-3 border-t border-[#EEF0F3] pt-4 sm:flex-row sm:flex-wrap sm:items-center">
        {/* Filter label */}

        <div className="flex items-center gap-2 text-[#747B87]">
          <SlidersHorizontal size={16} aria-hidden="true" />

          <span className="text-xs font-bold uppercase tracking-[0.12em]">
            Filtres
          </span>
        </div>

        {/* Status */}

        <div className="min-w-0 flex-1 sm:flex-none">
          <select
            aria-label="Filtrer les Workspaces par statut"
            value={status}
            onChange={(event) => update("status", event.target.value)}
            className={SELECT_CLASS}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Role */}

        <div className="min-w-0 flex-1 sm:flex-none">
          <select
            aria-label="Filtrer les Workspaces par rôle"
            value={role}
            onChange={(event) => update("role", event.target.value)}
            className={SELECT_CLASS}
          >
            {ROLE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Reset */}

        {hasFilters ? (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl px-3 text-xs font-semibold text-[#FF5A36] transition hover:bg-[#FFF1EC]"
          >
            <RotateCcw size={14} aria-hidden="true" />
            Réinitialiser
          </button>
        ) : null}

        {/* Results count */}

        <div
          className="flex items-center justify-between gap-2 sm:ml-auto"
          aria-live="polite"
          aria-atomic="true"
        >
          <span className="text-xs font-medium text-[#89909B]">
            {countLabel}
          </span>
        </div>
      </div>
    </div>
  );
}

export default StoreToolbar;
