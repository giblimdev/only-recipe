/*
path :           components/store/recipes/RecipeStepsEditor.tsx
tag :            ["store", "recipe", "steps", "editor", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Éditeur des étapes de préparation. Liste numérotée avec
                 réordonnancement (up/down), ajout, édition inline
                 (titre, instruction, durée, température) et suppression.

flow :           Ajouter → upsertRecipeStep (avec displayOrder max+1).
                 Éditer → upsertRecipeStep (id existant). Supprimer →
                 removeRecipeStep. Réordonner → reorderRecipeSteps.

ecosystem :      Recipe = [ ... identique à recipes/page.tsx ... ]

relatedFiles :   [
                   "@/app/store/actions/recipe-actions.ts",
                   "@/lib/server/store/recipes/queries.ts",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "lucide-react",
                   "@/app/store/actions/recipe-actions",
                   "@/lib/server/store/recipes/queries",
                   "@/components/ui/button",
                 ]

exports :        ["RecipeStepsEditor", "RecipeStepsEditorProps"]

useBy :          ["@/components/store/recipes/RecipeTabs.tsx"]

userStories :    ["*en tant que professionnel je veux décrire les étapes d'une recette"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  Plus,
  Trash2,
} from "lucide-react";

import {
  upsertRecipeStep,
  removeRecipeStep,
  reorderRecipeSteps,
} from "@/app/store/actions/recipe-actions";
import type { RecipeDetail } from "@/lib/server/store/recipes/queries";
import { Button } from "@/components/ui/button";

export type RecipeStepsEditorProps = {
  readonly recipe: RecipeDetail;
};

type Step = {
  readonly id: string;
  readonly displayOrder: number;
  readonly title: string | null;
  readonly instruction: string;
  readonly durationMin: number | null;
  readonly temperatureC: string | number | null;
};

const FIELD_CLASS =
  "h-9 w-full rounded-lg border border-border bg-card px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function RecipeStepsEditor({ recipe }: RecipeStepsEditorProps) {
  const router = useRouter();
  const steps = ((recipe as unknown as { steps?: Step[] }).steps ?? [])
    .slice()
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const [pending, setPending] = useState(false);
  const [newInstruction, setNewInstruction] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newDuration, setNewDuration] = useState("");
  const [newTemperature, setNewTemperature] = useState("");

  async function handleAdd(event: React.FormEvent) {
    event.preventDefault();
    if (!newInstruction.trim()) {
      toast.error("L'instruction est requise");
      return;
    }

    const nextOrder =
      steps.length === 0
        ? 0
        : Math.max(...steps.map((s) => s.displayOrder)) + 1;

    setPending(true);
    try {
      const result = await upsertRecipeStep({
        recipeId: recipe.id,
        displayOrder: nextOrder,
        title: newTitle.trim() || undefined,
        instruction: newInstruction.trim(),
        durationMin: newDuration ? Number(newDuration) : undefined,
        temperatureC: newTemperature ? Number(newTemperature) : undefined,
      });
      if (result.ok) {
        toast.success("Étape ajoutée");
        setNewInstruction("");
        setNewTitle("");
        setNewDuration("");
        setNewTemperature("");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  async function handleSave(step: Step, next: {
    title: string;
    instruction: string;
    durationMin: string;
    temperatureC: string;
  }) {
    if (!next.instruction.trim()) {
      toast.error("L'instruction est requise");
      return;
    }

    setPending(true);
    try {
      const result = await upsertRecipeStep({
        id: step.id,
        recipeId: recipe.id,
        displayOrder: step.displayOrder,
        title: next.title.trim() || undefined,
        instruction: next.instruction.trim(),
        durationMin: next.durationMin ? Number(next.durationMin) : undefined,
        temperatureC: next.temperatureC
          ? Number(next.temperatureC)
          : undefined,
      });
      if (result.ok) {
        toast.success("Étape enregistrée");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  async function handleDelete(step: Step) {
    setPending(true);
    try {
      const result = await removeRecipeStep({ id: step.id });
      if (result.ok) {
        toast.success("Étape supprimée");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= steps.length) return;

    const reordered = steps.slice();
    [reordered[index], reordered[target]] = [
      reordered[target],
      reordered[index],
    ];

    setPending(true);
    try {
      const result = await reorderRecipeSteps({
        recipeId: recipe.id,
        items: reordered.map((s, i) => ({
          id: s.id,
          displayOrder: i,
        })),
      });
      if (result.ok) {
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-foreground">
          Étapes ({steps.length})
        </h2>
      </header>

      {steps.length === 0 ? (
        <div className="rounded-2xl border border-border/60 bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">
            Aucune étape. Ajoutez la première ci-dessous.
          </p>
        </div>
      ) : (
        <ol className="space-y-2">
          {steps.map((step, index) => (
            <StepRow
              key={step.id}
              step={step}
              index={index}
              total={steps.length}
              pending={pending}
              onSave={(next) => handleSave(step, next)}
              onDelete={() => handleDelete(step)}
              onMoveUp={() => handleMove(index, -1)}
              onMoveDown={() => handleMove(index, 1)}
            />
          ))}
        </ol>
      )}

      <form
        onSubmit={handleAdd}
        className="rounded-xl border border-dashed border-border/60 bg-card p-4"
      >
        <p className="mb-3 text-sm font-medium text-foreground">
          Ajouter une étape
        </p>
        <div className="space-y-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Titre (optionnel)"
            disabled={pending}
            className={FIELD_CLASS}
          />
          <textarea
            value={newInstruction}
            onChange={(e) => setNewInstruction(e.target.value)}
            rows={2}
            placeholder="Instruction *"
            disabled={pending}
            className="w-full rounded-lg border border-border bg-card px-2 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              type="number"
              min={0}
              value={newDuration}
              onChange={(e) => setNewDuration(e.target.value)}
              placeholder="Durée (min)"
              disabled={pending}
              className={FIELD_CLASS}
            />
            <input
              type="number"
              step="0.1"
              value={newTemperature}
              onChange={(e) => setNewTemperature(e.target.value)}
              placeholder="Température (°C)"
              disabled={pending}
              className={FIELD_CLASS}
            />
          </div>
        </div>
        <div className="mt-3 flex justify-end">
          <Button type="submit" size="sm" disabled={pending}>
            <Plus className="size-4" aria-hidden="true" />
            Ajouter
          </Button>
        </div>
      </form>
    </div>
  );
}

function StepRow({
  step,
  index,
  total,
  pending,
  onSave,
  onDelete,
  onMoveUp,
  onMoveDown,
}: {
  readonly step: Step;
  readonly index: number;
  readonly total: number;
  readonly pending: boolean;
  readonly onSave: (next: {
    title: string;
    instruction: string;
    durationMin: string;
    temperatureC: string;
  }) => void;
  readonly onDelete: () => void;
  readonly onMoveUp: () => void;
  readonly onMoveDown: () => void;
}) {
  const [title, setTitle] = useState(step.title ?? "");
  const [instruction, setInstruction] = useState(step.instruction);
  const [durationMin, setDurationMin] = useState(
    step.durationMin?.toString() ?? "",
  );
  const [temperatureC, setTemperatureC] = useState(
    step.temperatureC?.toString() ?? "",
  );

  return (
    <li className="rounded-xl border border-border/60 bg-card p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
          #{index + 1}
        </span>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Monter"
            onClick={onMoveUp}
            disabled={pending || index === 0}
          >
            <ArrowUp className="size-4" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Descendre"
            onClick={onMoveDown}
            disabled={pending || index === total - 1}
          >
            <ArrowDown className="size-4" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Supprimer"
            onClick={onDelete}
            disabled={pending}
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="mt-3 space-y-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Titre (optionnel)"
          disabled={pending}
          className={FIELD_CLASS}
        />
        <textarea
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          rows={2}
          placeholder="Instruction *"
          disabled={pending}
          className="w-full rounded-lg border border-border bg-card px-2 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        />
        <div className="grid gap-2 sm:grid-cols-3">
          <input
            type="number"
            min={0}
            value={durationMin}
            onChange={(e) => setDurationMin(e.target.value)}
            placeholder="Durée (min)"
            disabled={pending}
            className={FIELD_CLASS}
          />
          <input
            type="number"
            step="0.1"
            value={temperatureC}
            onChange={(e) => setTemperatureC(e.target.value)}
            placeholder="Température (°C)"
            disabled={pending}
            className={FIELD_CLASS}
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              onSave({ title, instruction, durationMin, temperatureC })
            }
            disabled={pending}
            className="w-full"
          >
            Enregistrer
          </Button>
        </div>
      </div>
    </li>
  );
}

export default RecipeStepsEditor;