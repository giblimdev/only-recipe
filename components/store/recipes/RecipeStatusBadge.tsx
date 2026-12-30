/*
path :           components/store/recipes/RecipeStatusBadge.tsx
tag :            ["store", "recipe", "badge", "status", "server-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Badge de statut recette (DRAFT / PUBLISHED / ARCHIVED).
                 Server Component pur, aucune logique. Couleurs alignées
                 sur la palette Tailwind (amber / emerald / slate).

flow :           Reçoit status → map libellé + classes → rend span.

ecosystem :      Recipe = [ ... identique à recipes/page.tsx ... ]

relatedFiles :   []

imports :        []

exports :        ["RecipeStatusBadge"]

useBy :          [
                   "@/components/store/recipes/RecipeTable.tsx",
                   "@/components/store/recipes/RecipeHeader.tsx",
                   "@/components/store/recipes/RecipeGrid.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux voir le statut d'une recette en un coup d'œil"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

export type RecipeStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

const STATUS_STYLES: Record<
  RecipeStatus,
  { label: string; className: string }
> = {
  DRAFT: {
    label: "Brouillon",
    className: "bg-amber-100 text-amber-800 ring-amber-200",
  },
  PUBLISHED: {
    label: "Publié",
    className: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  },
  ARCHIVED: {
    label: "Archivé",
    className: "bg-slate-100 text-slate-700 ring-slate-200",
  },
};

export type RecipeStatusBadgeProps = {
  readonly status: RecipeStatus;
};

export function RecipeStatusBadge({ status }: RecipeStatusBadgeProps) {
  const { label, className } = STATUS_STYLES[status];

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${className}`}
    >
      {label}
    </span>
  );
}

export default RecipeStatusBadge;