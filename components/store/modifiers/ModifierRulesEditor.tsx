/*
path :           components/store/modifiers/ModifierRulesEditor.tsx
tag :            ["store", "modifier", "rules", "form", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Éditeur des règles minSelect / maxSelect d'un groupe
                 d'options. Contrôlé par le parent (ModifierGroupDialog).
                 Client Component justifié par les handlers de saisie.

flow :           props (minSelect, maxSelect, onChange) → deux inputs
                 numériques + validation locale (min <= max) → onChange.

ecosystem :      ModifierGroup = [
                   "@/app/store/[workspaceSlug]/modifier-groups/page.tsx",
                   "@/app/store/actions/modifier-actions.ts",
                   "@/components/store/modifiers/ModifierDialog.tsx",
                   "@/components/store/modifiers/ModifierGroupDialog.tsx",
                   "@/components/store/modifiers/ModifierGroupTable.tsx",
                   "@/components/store/modifiers/ModifierIngredientPicker.tsx",
                   "@/components/store/modifiers/ModifierRulesEditor.tsx",
                   "@/lib/server/store/modifiers/queries.ts",
                   "@/lib/validations/store/modifier.ts",
                 ]

relatedFiles :   ["@/components/store/modifiers/ModifierGroupDialog.tsx"]
imports :        ["react", "@/components/ui/field.ts"]
exports :        ["ModifierRulesEditor", "ModifierRulesEditorProps"]
useBy :          ["@/components/store/modifiers/ModifierGroupDialog.tsx"]

userStories :    ["*en tant que professionnel je veux définir combien d'options sont obligatoires ou maximum"]
status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import { inputClass, labelClass } from "@/components/ui/form-field-styles";

export type ModifierRulesEditorProps = {
  readonly minSelect: number;
  readonly maxSelect: number;
  readonly onChange: (next: {
    readonly minSelect: number;
    readonly maxSelect: number;
  }) => void;
  readonly disabled?: boolean;
};

export function ModifierRulesEditor({
  minSelect,
  maxSelect,
  onChange,
  disabled = false,
}: ModifierRulesEditorProps) {
  const invalid = minSelect < 0 || maxSelect < minSelect;

  function setMin(value: string) {
    const n = Number(value);
    if (!Number.isFinite(n) || n < 0) return;
    onChange({ minSelect: Math.floor(n), maxSelect });
  }

  function setMax(value: string) {
    const n = Number(value);
    if (!Number.isFinite(n) || n < 0) return;
    onChange({ minSelect, maxSelect: Math.floor(n) });
  }

  return (
    <fieldset
      disabled={disabled}
      className="space-y-3 rounded-xl border border-border/60 bg-muted/20 p-4"
    >
      <legend className="px-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Règles de sélection
      </legend>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label htmlFor="rules-min" className={labelClass}>
            Minimum requis
          </label>
          <input
            id="rules-min"
            type="number"
            min={0}
            value={minSelect}
            onChange={(e) => setMin(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="rules-max" className={labelClass}>
            Maximum autorisé
          </label>
          <input
            id="rules-max"
            type="number"
            min={0}
            value={maxSelect}
            onChange={(e) => setMax(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      {invalid ? (
        <p className="text-xs text-destructive" role="alert">
          Le minimum doit être inférieur ou égal au maximum.
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">
          {minSelect === 0
            ? "Groupe optionnel."
            : `L'utilisateur doit choisir au moins ${minSelect} option${minSelect > 1 ? "s" : ""}, sans dépasser ${maxSelect}.`}
        </p>
      )}
    </fieldset>
  );
}

export default ModifierRulesEditor;
