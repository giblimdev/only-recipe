/*
path :           components/ui/status-badge.tsx
tag :            ["ui", "design", "badge", "status", "shared"]
projectId :      <MiamMiamListo>
type :           component
generic :        true

role :           Badge de statut unifié pour Recipe / Menu / Ingredient
                 (+ helper getStatusLabel). Remplace les 3 implémenta-
                 tions divergentes (RecipeStatusBadge, MenuHeader,
                 MenuTable) par une seule source de vérité de styles +
                 labels. Server Component (aucune logique client).

flow :           <StatusBadge kind="recipe" status="PUBLISHED" /> →
                 lookup style/label → rendu <span role="status">.

ecosystem :      Shared = [
                   "@/components/ui/field.ts",
                   "@/components/ui/status-badge.tsx",
                   "@/lib/server/store/errors.ts",
                   "@/lib/utils/search-params.ts",
                 ]

relatedFiles :   [
                   "@/components/store/recipes/RecipeStatusBadge.tsx",
                   "@/components/store/menus/MenuHeader.tsx",
                   "@/components/store/menus/MenuTable.tsx",
                 ]

imports :        []

exports :        [
                   "StatusBadge",
                   "StatusBadgeProps",
                   "getStatusLabel",
                   "RecipeStatus",
                   "MenuStatus",
                 ]

useBy :          [
                   "@/components/store/recipes/RecipeTable.tsx",
                   "@/components/store/recipes/RecipeGrid.tsx",
                   "@/components/store/recipes/RecipeHeader.tsx",
                   "@/components/store/menus/MenuHeader.tsx",
                   "@/components/store/menus/MenuTable.tsx",
                   "@/components/store/ingredients/IngredientTable.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux voir un statut lisible et cohérent partout"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import type { RecipeStatus as PrismaRecipeStatus } from "@/lib/generated/prisma/client";

export type RecipeStatus = PrismaRecipeStatus;
export type MenuStatus = "ACTIVE" | "INACTIVE" | "ARCHIVED";
export type IngredientStatus = "ACTIVE" | "INACTIVE";

type Kind = "recipe" | "menu" | "ingredient";

type StyleDef = { readonly label: string; readonly className: string };

const STYLE_TOKENS = {
  // Palette unique : emerald = actif/publié, amber = draft/inactif,
  // slate = archivé, rose = suppression.
  published: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  draft: "bg-amber-100 text-amber-800 ring-amber-200",
  archived: "bg-slate-100 text-slate-700 ring-slate-200",
  inactive: "bg-amber-100 text-amber-800 ring-amber-200",
  active: "bg-emerald-100 text-emerald-800 ring-emerald-200",
} as const;

const RECIPE_STYLES: Record<RecipeStatus, StyleDef> = {
  DRAFT: { label: "Brouillon", className: STYLE_TOKENS.draft },
  PUBLISHED: { label: "Publié", className: STYLE_TOKENS.published },
  ARCHIVED: { label: "Archivé", className: STYLE_TOKENS.archived },
};

const MENU_STYLES: Record<MenuStatus, StyleDef> = {
  ACTIVE: { label: "Actif", className: STYLE_TOKENS.active },
  INACTIVE: { label: "Inactif", className: STYLE_TOKENS.inactive },
  ARCHIVED: { label: "Archivé", className: STYLE_TOKENS.archived },
};

const INGREDIENT_STYLES: Record<IngredientStatus, StyleDef> = {
  ACTIVE: { label: "Actif", className: STYLE_TOKENS.active },
  INACTIVE: { label: "Inactif", className: STYLE_TOKENS.inactive },
};

function getStyle(kind: Kind, status: string): StyleDef {
  if (kind === "recipe") {
    return (
      RECIPE_STYLES[status as RecipeStatus] ?? {
        label: status,
        className: STYLE_TOKENS.draft,
      }
    );
  }
  if (kind === "menu") {
    return (
      MENU_STYLES[status as MenuStatus] ?? {
        label: status,
        className: STYLE_TOKENS.draft,
      }
    );
  }
  return (
    INGREDIENT_STYLES[status as IngredientStatus] ?? {
      label: status,
      className: STYLE_TOKENS.draft,
    }
  );
}

export function getStatusLabel(kind: Kind, status: string): string {
  return getStyle(kind, status).label;
}

export type StatusBadgeProps = {
  readonly kind: Kind;
  readonly status: string;
  readonly className?: string;
};

export function StatusBadge({ kind, status, className }: StatusBadgeProps) {
  const style = getStyle(kind, status);

  return (
    <span
      role="status"
      aria-label={`Statut : ${style.label}`}
      className={[
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        style.className,
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {style.label}
    </span>
  );
}
