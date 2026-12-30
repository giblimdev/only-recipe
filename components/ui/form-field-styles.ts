/*
path :           components/ui/field.ts
tag :            ["ui", "design", "form", "shared"]
projectId :      <MiamMiamListo>
type :           component
generic :        true

role :           Classes Tailwind partagées pour tous les champs de
                 formulaire (input, textarea, select, label, erreur).
                 Centralise la longue chaîne de classes dupliquée entre
                 IngredientDialog, PurchasePricingFields, RecipeDialog,
                 MenuFilters, etc.

flow :           Importé par les composants client (dialogs, forms).
                 Constantes pures, aucun runtime.

ecosystem :      Shared = [
                   "@/components/ui/field.ts",
                   "@/components/ui/status-badge.tsx",
                   "@/lib/server/store/errors.ts",
                   "@/lib/utils/search-params.ts",
                 ]

relatedFiles :   [
                   "@/components/ui/button.tsx",
                   "@/components/ui/dialog.tsx",
                 ]

imports :        []

exports :        [
                   "inputClass",
                   "textareaClass",
                   "selectClass",
                   "labelClass",
                   "errorTextClass",
                 ]

useBy :          [
                   "@/components/store/ingredients/IngredientDialog.tsx",
                   "@/components/store/ingredients/PurchasePricingFields.tsx",
                   "@/components/store/ingredients/IngredientConversionEditor.tsx",
                   "@/components/store/ingredients/IngredientImportWizard.tsx",
                   "@/components/store/ingredients/IngredientSourceRecipeTab.tsx",
                   "@/components/store/recipes/RecipeDialog.tsx",
                   "@/components/store/menus/MenuFilters.tsx",
                 ]

userStories :    ["*en tant que développeur je veux des classes de champ uniformes"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

export const inputClass =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

export const textareaClass =
  "w-full rounded-lg border border-border bg-card px-3 py-2 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

export const selectClass = inputClass;

export const labelClass = "text-sm font-medium text-foreground";

export const errorTextClass = "text-xs text-destructive";